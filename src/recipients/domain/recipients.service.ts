import { Inject, Injectable } from '@nestjs/common';
import {
  CustomerRecipients,
  PaginatedRecipientsPrincipal,
  RecipientsPrincipal,
  RecipientsRecord,
} from './models/recipients.model';
import { IRecipientsRepository } from './recipients.repository';
import { RecipientsRepository } from '../adapters/database/recipients.repository';
import { CustomerCallPriorityRepository } from 'src/customer-call-priority/adapters/database/customer-call-priority.repository';
import { ICustomerCallPriorityRepository } from 'src/customer-call-priority/domain/models/customer-call-priority.repository';
import { CustomerCallPriorityPrincipal } from 'src/customer-call-priority/domain/models/customer-call-priority.model';
import {
  ContactService,
  IContactService,
} from 'src/messages/domain/contacts.service';
import { RecipientsEntity } from '../adapters/database/entities/main/recipients.entity';
import { SearchOptions } from 'src/common/utils.repository';
import { GtiCustomerRepository } from 'src/customers/adapters/database/gti/customer.repository';
import { IGtiCustomerRepository } from 'src/customers/domain/gti-customer.repository';
import { GtiCustomerPrincipal } from 'src/customers/domain/models/customer.model';

interface IRecipientService {
  create(props: RecipientsRecord): Promise<RecipientsPrincipal | null>;
  search(
    options: SearchOptions<RecipientsEntity>,
  ): Promise<PaginatedRecipientsPrincipal>;
  checkAvailabilityUploadedUserId(
    props: CustomerRecipients[],
  ): Promise<CustomerRecipients[]>;
}

@Injectable()
class RecipientService implements IRecipientService {
  constructor(
    @Inject(RecipientsRepository) private readonly repo: IRecipientsRepository,
    @Inject(ContactService)
    private readonly contactService: IContactService,
    @Inject(CustomerCallPriorityRepository)
    private readonly customerCallPriorityRepo: ICustomerCallPriorityRepository,
    @Inject(GtiCustomerRepository)
    private readonly gtiCustomerRepository: IGtiCustomerRepository,
  ) {}

  async create(props: RecipientsRecord): Promise<RecipientsPrincipal | null> {
    const recipientIds: number[] = props.recipients.map(x => x.customerId);

    const resContact = await this.contactService.createContacts(recipientIds);
    if (!resContact)
      throw new Error(
        'Failed to create contacts for the provided recipient IDs. Please check the recipient IDs and try again.',
      );

    const filters = {
      userId: {
        $in: recipientIds,
      },
    };
    const callPriorities = await this.customerCallPriorityRepo.search({
      filters,
    });
    // map the call priorities
    const mappedCallPriorities = callPriorities.data.reduce(
      (acc, priority) => {
        acc[priority.record.customerId] = priority;
        return acc;
      },
      {} as { [key: string]: CustomerCallPriorityPrincipal },
    );

    // mapped into the props
    props.recipients.forEach(x => {
      const callPriorities = mappedCallPriorities[x.customerId];
      x.name = callPriorities.record.userName;
      x.phoneNumber = callPriorities.record.phoneNumber;
      x.callUrgencyCategory = callPriorities.record.callUrgencyCategory;
    });

    const res = await this.repo.create(props);
    return res;
  }

  async search(
    options: SearchOptions<RecipientsEntity>,
  ): Promise<PaginatedRecipientsPrincipal> {
    const res = await this.repo.search(options);
    return res;
  }

  async checkAvailabilityUploadedUserId(
    props: CustomerRecipients[],
  ): Promise<CustomerRecipients[]> {
    const customerIds: number[] = props.map(x => x.customerId);
    const filters = {
      id: { $in: customerIds },
    };

    const users = await this.gtiCustomerRepository.search(filters);
    const userMappedByCustomerId: { [key: number]: GtiCustomerPrincipal } = {};
    users.forEach(user => {
      userMappedByCustomerId[user.id] = user;
    });

    props.forEach(x => {
      x.status = 'FAILED';
      if (userMappedByCustomerId[x.customerId]) {
        x.name = userMappedByCustomerId[x.customerId].record.fullName;
        x.phoneNumber = userMappedByCustomerId[x.customerId].record.phoneNumber;
        x.status = 'UPLOADED';
      }

      return x;
    });

    return props;
  }
}

export { RecipientService, IRecipientService };
