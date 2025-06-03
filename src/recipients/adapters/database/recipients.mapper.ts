import { Injectable } from '@nestjs/common';
import {
  CustomerRecipients,
  RecipientsPrincipal,
  RecipientsRecord,
} from '../../domain/models/recipients.model';
import { RecipientsEntity } from './entities/main/recipients.entity';
import { CustomersRecipientsEntity } from './entities/main/customers-recipients.entity';
import { Temporal } from '@js-temporal/polyfill';

@Injectable()
export class RecipientsDataMapper {
  constructor() {}

  toEntity(domain: RecipientsRecord): RecipientsEntity {
    const entity = new RecipientsEntity();
    entity.groupName = domain.groupName;

    domain.recipients.forEach(async item => {
      const customerRecipient = new CustomersRecipientsEntity();
      customerRecipient.customerId = item.customerId;
      customerRecipient.name = item.name;
      customerRecipient.phoneNumber = item.phoneNumber;
      customerRecipient.callUrgencyCategory = item.callUrgencyCategory;

      entity.customerRecipients.add(customerRecipient);
    });

    return entity;
  }

  toDomain(id: string, data: RecipientsEntity): RecipientsPrincipal {
    const recipientComponents: CustomerRecipients[] = data.customerRecipients
      .getItems()
      .map(component => {
        return {
          customerId: component.customerId,
          name: component.name,
          callUrgencyCategory: component.callUrgencyCategory,
          phoneNumber: component.phoneNumber,
        };
      });

    const record = new RecipientsRecord(
      data.groupName,
      Temporal.Instant.fromEpochMilliseconds(data.createdAt.valueOf()),
      recipientComponents,
    );
    return new RecipientsPrincipal(id, record);
  }
}
