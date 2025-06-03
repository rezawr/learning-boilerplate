import { HttpException, Inject, Injectable } from '@nestjs/common';
import { ChatwootContactDbRepository } from '../adapters/database/chatwoot-contact.repository';
import {
  IContactDbRepository,
  IContactRepository,
  IWhatsappMessageDbRepository,
  IWhatsappMessageTemplateDbRepository,
  IWhatsappMessageTemplateRepository,
} from './messages.repository';
import { ChatwootContactRepository } from '../adapters/external/thirdparty/chatwoot-contact.repository';
import { ChatwootContactPrincipal } from './models/contacts.model';
import {
  CustomerProfileAndKycService,
  ICustomerProfileAndKyc,
} from 'src/customers/domain/customer-profile-kyc.service';
import { CustomerUserRepository } from 'src/users/adapters/database/customer-user.repository';
import { ContactService, IContactService } from './contacts.service';
import {
  PaginatedTemplatePrincipal,
  TemplatePrincipal,
  TemplateRecord,
} from './models/whatsapp-template.model';
import { WhatsappMessageTemplateRepository } from '../adapters/external/thirdparty/whatsapp-message.repository';
import {
  Button,
  TemplateComponent,
} from '../adapters/external/thirdparty/whatsapp-message.req';
import { WhatsappMessageTemplateRepository as WhatsappMessageTemplateDbRepository } from '../adapters/database/whatsapp-message-template.repository';
import {
  Category,
  Language,
  Status,
  WhatsappMessageTemplateEntity,
} from '../adapters/database/entities/main/whatsapp-message-template.entity';
import {
  Format,
  Type,
} from '../adapters/database/entities/main/whatsapp-message-template-component.entity';
import { SearchOptions } from 'src/common/utils.repository';
import {
  Message,
  RecipientPrincipal,
  RecipientRecord,
  MessageRecord,
  PaginatedMessagePrincipal,
  VariableMapping,
} from './models/message.model';
import { DeliveryStatus } from '../adapters/database/entities/main/whatsapp-message-recipient.entity';
import { WhatsappMessageRepository } from '../adapters/database/whatsapp-message.repository';
import { ButtonType } from '../adapters/database/entities/main/whatsapp-message-template-button.entity';
import { File as FileModel } from 'src/file/domain/models/files.model';
import { FileService, IFileService } from 'src/file/domain/files.service';
import { Temporal } from '@js-temporal/polyfill';

interface IMessageService {
  broadcastMessage(
    name: string,
    template_id: number,
    recipientIds: number[],
  ): Promise<Message>;
  listMessages(limit: number, page: number): Promise<PaginatedMessagePrincipal>;
  getWhatsappTemplateLanguage(): Promise<string[]>;
  getWhatsappTemplateCategory(): Promise<string[]>;
  getWhatsappTemplateType(): Promise<string[]>;
  getWhatsappTemplateFormat(): Promise<string[]>;
  getWhatsappVariableMapping(): Promise<string[]>;
  createWhatsappTemplate(props: TemplateRecord): Promise<TemplatePrincipal>;
  listWhatsappTemplate(
    options?: SearchOptions<WhatsappMessageTemplateEntity>,
  ): Promise<PaginatedTemplatePrincipal>;
}

@Injectable()
class MessageService implements IMessageService {
  constructor(
    @Inject(ChatwootContactRepository)
    private readonly chatwootContactRepo: IContactRepository,
    @Inject(ChatwootContactDbRepository)
    private readonly repo: IContactDbRepository,
    @Inject(CustomerProfileAndKycService)
    private readonly customerService: ICustomerProfileAndKyc,
    @Inject(CustomerUserRepository)
    private customerUserRepo: CustomerUserRepository,
    @Inject(ContactService)
    private contactService: IContactService,
    @Inject(WhatsappMessageTemplateRepository)
    private whatsappMessageTemplateRepo: IWhatsappMessageTemplateRepository,
    @Inject(WhatsappMessageTemplateDbRepository)
    private whatsappMessageTemplateDbRepo: IWhatsappMessageTemplateDbRepository,
    @Inject(WhatsappMessageRepository)
    private whatsappMessageRepo: IWhatsappMessageDbRepository,
    @Inject(FileService)
    private fileService: IFileService,
  ) {}

  async broadcastMessage(
    name: string,
    template_id: number,
    recipientIds: number[],
  ): Promise<Message> {
    let senderName: string = '';

    const recipientRecord: RecipientRecord[] = recipientIds.map(x => {
      return new RecipientRecord(x, DeliveryStatus.PENDING);
    });

    const props = new MessageRecord(
      name,
      template_id,
      Temporal.Now.instant(),
      recipientRecord,
    );
    const whatsappRecipients: RecipientPrincipal[] = [];
    const customerIds = props.messageRecipientsRecord.map(
      recipient => recipient.customerId,
    );
    const filters = {
      customer: {
        id: { $in: customerIds },
      },
    };
    const users = await this.repo.search({ filters });
    const userMappedByCustomerId: { [key: number]: ChatwootContactPrincipal } =
      {};
    users.forEach(user => {
      userMappedByCustomerId[user.record.userId] = user;
    });

    const templateContent = await this.getAndUpdateWhatsappTemplate(
      props.messageTemplateId,
    );
    if (templateContent.record.status != Status.APPROVED)
      throw new Error('The template message need to be approved before used');

    for (const id of customerIds) {
      if (!userMappedByCustomerId[id]) {
        throw new Error(`user with id : ${id} is not created in chatwoot yet.`);
      } else {
        const chatwootContact = userMappedByCustomerId[id];
        const user = await this.customerService.getCustomerProfileAndKyc(id);
        if (!user) {
          throw new Error(`user with id : ${id} is not found.`);
        }

        if (!user.mainCustomerPrincipal)
          throw new Error(
            'main customer principal object do not found in result',
          );
        const rms = await this.customerUserRepo.getByCustomerId(
          user.mainCustomerPrincipal.id,
        );
        let assignAgentId: number | undefined;
        if (rms) {
          // Get first agent because the endpoint just allow a single agent is assign to a certain room
          const rm = rms[0];
          const assignAgent = await this.contactService.createAgent(rm.rmId);
          assignAgentId = assignAgent.record.chatwootAgentId;
        }

        const processedParams: { [key: string]: string } = {};
        let index = 0;
        let content: string = '';
        templateContent.record.messageComponents.forEach(item => {
          if (item.type == 'BODY') {
            content = item.text;
          }

          item.example?.forEach(example => {
            if (example == VariableMapping.CUSTOMER_NAME) {
              index += 1;
              processedParams[`${index}`] =
                user.gtiCustomerPrincipal.record.fullName;
              content = content.replace(
                `{{${index}}}`,
                user.gtiCustomerPrincipal.record.fullName,
              );
            } else if (example == VariableMapping.COMPANY) {
              index += 1;
              processedParams[`${index}`] = 'GOTRADE';
              content = content.replace(`{{${index}}}`, 'GOTRADE');
            } else if (example == VariableMapping.PHONE_NUMBER) {
              index += 1;
              processedParams[`${index}`] =
                user.gtiCustomerPrincipal.record.phoneNumber;
              content = content.replace(
                `{{${index}}}`,
                user.gtiCustomerPrincipal.record.phoneNumber,
              );
            } else if (example == VariableMapping.USER_ID) {
              index += 1;
              processedParams[`${index}`] =
                user.gtiCustomerPrincipal.id.toString();
              content = content.replace(
                `{{${index}}}`,
                user.gtiCustomerPrincipal.id.toString(),
              );
            } else if (example == VariableMapping.FIRST_NAME) {
              index += 1;
              processedParams[`${index}`] =
                user.gtiCustomerPrincipal.record.firstName;
              content = content.replace(
                `{{${index}}}`,
                user.gtiCustomerPrincipal.record.firstName,
              );
            } else if (example == VariableMapping.LAST_NAME) {
              index += 1;
              processedParams[`${index}`] =
                user.gtiCustomerPrincipal.record.lastName;
              content = content.replace(
                `{{${index}}}`,
                user.gtiCustomerPrincipal.record.lastName,
              );
            }
          });
        });
        const message = await this.chatwootContactRepo.sendMessage(
          Number(chatwootContact.record.chatwootContactId),
          chatwootContact.record.sourceId,
          content,
          assignAgentId,
          {
            name: templateContent.record.name,
            category: templateContent.record.category,
            language: templateContent.record.language,
            processed_params: processedParams,
          },
        );

        senderName = message.messages[0].sender.name;

        let status: DeliveryStatus;
        if (message.messages[0].status == 'sent') {
          status = DeliveryStatus.DELIVERED;
        } else {
          status = DeliveryStatus.FAILED;
        }
        const recipientPrincipal = new RecipientPrincipal(
          message.id,
          new RecipientRecord(id, status),
        );

        whatsappRecipients.push(recipientPrincipal);
      }
    }

    props.senderName = senderName;
    props.messageRecipientsPrincipal = whatsappRecipients;

    const result = await this.whatsappMessageRepo.create(
      templateContent,
      props,
    );

    const response = await this.addGtiCustomerToMessage([
      new Message(result, templateContent),
    ]);
    return response[0];
  }

  async listMessages(
    limit: number,
    page: number,
  ): Promise<PaginatedMessagePrincipal> {
    const response = await this.whatsappMessageRepo.search({
      limit: limit,
      offset: page,
    });

    response.data = await this.addGtiCustomerToMessage(response.data);

    return response;
  }

  async getAndUpdateWhatsappTemplate(
    templateId: number,
  ): Promise<TemplatePrincipal> {
    const template = await this.whatsappMessageTemplateDbRepo.get(templateId);
    if (!template)
      throw new Error(`Template with id ${templateId} is not found`);

    const whatsappTemplate =
      await this.whatsappMessageTemplateRepo.getWhatsappTemplate(
        template.record.name,
      );

    template.record.status = whatsappTemplate.status;
    template.record.category = whatsappTemplate.category;

    if (!template.id)
      throw new Error(`template principal does not contain the id`);
    const result = await this.whatsappMessageTemplateDbRepo.update(
      template.id,
      template,
    );

    template.record.status = result.record.status;
    template.record.category = result.record.category;
    return template;
  }

  async createWhatsappTemplate(
    props: TemplateRecord,
  ): Promise<TemplatePrincipal> {
    const messageComponents: TemplateComponent[] = [];
    let fileReference: FileModel | undefined;

    await Promise.all(
      props.messageComponents.map(async item => {
        const component: TemplateComponent = {
          text: item.text,
          format: item.format as Format,
          type: item.type as Type,
        };

        if (item.example) {
          // If there is no example, just don't append anything to avoid the request error
          if (item.example.length > 0) {
            component.example = {};

            if (item.type == 'HEADER') {
              component.example.header_text = item.example;
            } else if (item.type == 'BODY') {
              component.example.body_text =
                item.example.length > 1 ? [item.example] : item.example;
            }
          }
        }

        if (item.fileId) {
          component.example = {};
          if (
            item.format == 'IMAGE' ||
            item.format == 'VIDEO' ||
            item.format == 'DOCUMENT'
          ) {
            if (!item.fileId)
              throw new Error(`file_id is missing for format ${item.format}`);

            fileReference = await this.fileService.get(item.fileId);
            if (!fileReference.principal.record.externalUrl)
              throw new Error('no external file url is found');

            component.example.header_handle = [
              fileReference.principal.record.externalUrl,
            ];
          }
        }

        if (item.buttons) {
          const buttons: Button[] = [];

          item.buttons.forEach(x => {
            const btn: Button = {
              text: x.text,
              type: x.type as ButtonType,
              phone_number: x.phone_number,
              url: x.url,
            };

            buttons.push(btn);
          });

          component.buttons = buttons;
        }

        messageComponents.push(component);
      }),
    );

    const response =
      await this.whatsappMessageTemplateRepo.createWhatsappTemplate(
        props.name,
        props.category as Category,
        props.language as Language,
        messageComponents,
        props.allowCategoryChange,
      );

    props.status = response.status;
    props.category = response.category;

    const principal = new TemplatePrincipal(response.id, props);

    const templatePrincipal = await this.whatsappMessageTemplateDbRepo.create(
      principal,
      fileReference,
    );
    const result = await this.addFileDomainToWhatsappMessageTemplate(
      templatePrincipal,
    );
    return result;
  }

  async listWhatsappTemplate(
    options?: SearchOptions<WhatsappMessageTemplateEntity>,
  ): Promise<PaginatedTemplatePrincipal> {
    if (!options) {
      throw new Error('Options must include "limit" and "offset" parameters.');
    }

    const result = await this.whatsappMessageTemplateDbRepo.search({
      limit: options.limit,
      offset: options.offset,
      fields: options.fields,
      filters: options.filters,
      orderBy: options.orderBy,
    });

    result.data = await Promise.all(
      result.data.map(async x => {
        x = await this.addFileDomainToWhatsappMessageTemplate(x);
        if (!x.id) throw new Error('ID is missing in principal');
        const template = await this.getAndUpdateWhatsappTemplate(x.id);
        x.record.status = template.record.status;
        x.record.category = template.record.category;

        return x;
      }),
    );

    return result;
  }

  async getWhatsappTemplateLanguage(): Promise<string[]> {
    return Object.values(Language);
  }

  async getWhatsappTemplateCategory(): Promise<string[]> {
    return Object.values(Category);
  }

  async getWhatsappTemplateType(): Promise<string[]> {
    return Object.values(Type);
  }

  async getWhatsappTemplateFormat(): Promise<string[]> {
    return Object.values(Format);
  }

  async getWhatsappVariableMapping(): Promise<string[]> {
    return Object.values(VariableMapping);
  }

  private async addGtiCustomerToMessage(
    messages: Message[],
  ): Promise<Message[]> {
    const res: Message[] = [];
    const gtiCustomerMap: any = {};

    for (const message of messages) {
      if (!message.principal.record.messageRecipientsPrincipal)
        throw new Error('message recipient principal is not found in message');

      for (const recipient of message.principal.record
        .messageRecipientsPrincipal) {
        const customerId = recipient.record.customerId;
        if (customerId && !gtiCustomerMap[customerId]) {
          const customerProfile =
            await this.customerService.getCustomerProfileAndKyc(customerId);
          if (customerProfile == null)
            throw new HttpException('Customer not found', 404);

          gtiCustomerMap[customerId] = customerProfile.gtiCustomerPrincipal;
        }

        recipient.gtiCustomer = gtiCustomerMap[customerId];
      }

      res.push(message);
    }

    return res;
  }

  private async addFileDomainToWhatsappMessageTemplate(
    templatePrincipal: TemplatePrincipal,
  ): Promise<TemplatePrincipal> {
    await Promise.all(
      templatePrincipal.record.messageComponents.map(async x => {
        const fileReference = x.fileId
          ? await this.fileService.get(x.fileId)
          : undefined;
        x.file = fileReference;
      }),
    );

    return templatePrincipal;
  }
}

export { IMessageService, MessageService };
