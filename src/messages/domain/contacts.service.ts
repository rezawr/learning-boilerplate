import { Inject, Injectable } from '@nestjs/common';
import {
  ChatwootContact,
  ChatwootContactPrincipal,
  ContactRecord,
} from './models/contacts.model';
import { Agent, AgentRecord } from './models/agents.model';
import { ChatwootContactRepository } from '../adapters/external/thirdparty/chatwoot-contact.repository';
import {
  IContactDbRepository,
  IContactRepository,
} from './messages.repository';
import { ChatwootContactDbRepository } from '../adapters/database/chatwoot-contact.repository';
import {
  CustomerProfileAndKycService,
  ICustomerProfileAndKyc,
} from 'src/customers/domain/customer-profile-kyc.service';
import { ChatwootAgentRepository } from '../adapters/database/chatwoot-agent.repository';
import { IAgentRepository } from './agents.repository';
import { IUserService, UserService } from 'src/users/domain/user.service';
import { Temporal } from '@js-temporal/polyfill';

interface IContactService {
  createContacts(userIds: number[]): Promise<ChatwootContact[]>;
  createAgent(rmId: string): Promise<Agent>;
}

@Injectable()
class ContactService implements IContactService {
  constructor(
    @Inject(ChatwootContactRepository)
    private readonly chatwootContactRepo: IContactRepository,
    @Inject(ChatwootContactDbRepository)
    private readonly repo: IContactDbRepository,
    @Inject(CustomerProfileAndKycService)
    private readonly customerService: ICustomerProfileAndKyc,
    @Inject(ChatwootAgentRepository)
    private readonly agentRepo: IAgentRepository,
    @Inject(UserService)
    private readonly userService: IUserService,
  ) {}

  async createContacts(userIds: number[]): Promise<ChatwootContact[]> {
    const result = [];
    const filters = {
      customer: {
        id: { $in: userIds },
      },
    };

    const users = await this.repo.search({ filters });
    const userMappedByCustomerId: { [key: number]: ChatwootContactPrincipal } =
      {};
    users.forEach(user => {
      userMappedByCustomerId[user.record.userId] = user;
    });

    for (const id of userIds) {
      if (userMappedByCustomerId[id]) {
        result.push(new ChatwootContact(userMappedByCustomerId[id]));
      } else {
        const user = await this.customerService.getCustomerProfileAndKyc(id);
        if (!user) {
          throw new Error(
            `No user entity found for ID: ${id}. Check if the ID is correct or if the user has been deleted.`,
          );
        } else {
          const res = await this.chatwootContactRepo.createContact(
            id,
            user.gtiCustomerPrincipal.record.fullName,
            user.gtiCustomerPrincipal.record.email,
            user.gtiCustomerPrincipal.record.phoneNumber,
            user.gtiCustomerPrincipal.record.gotradeAccountNumber,
          );

          try {
            // The user need to be sure that recorded in GTI main customer to avoid
            // mislead while map the data from chatwoot
            const contactMap = await this.repo.create(
              user.mainCustomerPrincipal!,
              new ContactRecord(
                res.chatwootId,
                res.sourceId,
                res.inboxId,
                id,
                Temporal.Now.instant(),
                Temporal.Now.instant(),
              ),
            );

            result.push(
              new ChatwootContact(
                new ChatwootContactPrincipal(
                  contactMap.id,
                  contactMap.record,
                  res,
                ),
              ),
            );
          } catch (error) {
            throw error;
          }
        }
      }
    }

    return result;
  }

  async createAgent(rmId: string): Promise<Agent> {
    const agentMapped = await this.agentRepo.getByRmId(rmId);
    if (!agentMapped) {
      const agent = await this.userService.get(rmId);
      if (!agent) {
        throw new Error(`agent with id ${rmId} not found`);
      }

      const response = await this.chatwootContactRepo.createAgent(
        agent.principal.record.email,
        agent.principal.record.fullName,
        'agent',
      );
      const agentMapped = await this.agentRepo.create(
        agent.principal,
        new AgentRecord(
          response.chatwootAgentId,
          Temporal.Now.instant(),
          Temporal.Now.instant(),
        ),
      );

      return agentMapped;
    }

    return agentMapped;
  }
}

export { ContactService, IContactService };
