import { Injectable } from '@nestjs/common';
import { CreateRecipientsReq } from './dto/recipients.req';
import {
  RecipientsRecord,
  CustomerRecipients,
  RecipientsPrincipal,
  PaginatedRecipientsPrincipal,
} from '../../../domain/models/recipients.model';
import {
  RecipientsRes,
  PaginatedRecipientRes,
  PaginatedCustomerRes,
  CustomerRes,
} from './dto/recipients.res';
import {
  CustomerCallPriorityPrincipal,
  PaginatedCustomerCallPriorityPrincipals,
} from 'src/customer-call-priority/domain/models/customer-call-priority.model';
import { Temporal } from '@js-temporal/polyfill';

@Injectable()
export class RecipientApiV1Mapper {
  fromCreateReq(req: CreateRecipientsReq): RecipientsRecord {
    const recipients: CustomerRecipients[] = [];
    req.customer_ids?.forEach(item => {
      const customer = new CustomerRecipients(item);
      recipients.push(customer);
    });
    return {
      groupName: req.group_name,
      createdAt: Temporal.Now.instant(),
      recipients: recipients,
    };
  }

  toRes(recipientPrincipal: RecipientsPrincipal): RecipientsRes {
    return {
      id: recipientPrincipal.id,
      group_name: recipientPrincipal.record.groupName,
      total_recipients: recipientPrincipal.record.recipients.length,
      created_at: recipientPrincipal.record.createdAt.toString(),
      recipients: recipientPrincipal.record.recipients.map(x => {
        return {
          customer_id: x.customerId,
          name: x.name,
          phone_number: x.phoneNumber,
          call_urgency: x.callUrgencyCategory,
        };
      }),
    };
  }

  toPaginatedRes(
    recipients: PaginatedRecipientsPrincipal,
  ): PaginatedRecipientRes {
    return {
      page_number: recipients.pageNumber,
      page_size: recipients.pageSize,
      total_pages: recipients.totalPages,
      total_records: recipients.totalRecords,
      data: recipients.data.map((recipient: RecipientsPrincipal) =>
        this.toRes(recipient),
      ),
    };
  }

  toCustomerCallRes(
    customerCallPrincipal: CustomerCallPriorityPrincipal,
  ): CustomerRes {
    return {
      customer_id: customerCallPrincipal.record.customerId,
      name: customerCallPrincipal.record.userName,
      phone_number: customerCallPrincipal.record.phoneNumber,
      urgency_level: customerCallPrincipal.record.callUrgencyCategory,
    };
  }

  toUploadedCustomerCallRes(
    customerRecipient: CustomerRecipients,
  ): CustomerRes {
    return {
      customer_id: customerRecipient.customerId,
      name: customerRecipient.name,
      phone_number: customerRecipient.phoneNumber,
      urgency_level: customerRecipient.callUrgencyCategory,
      status: customerRecipient.status,
    };
  }

  toPaginatedCustomerCallRes(
    paginatedCustomerCallPrincipal: PaginatedCustomerCallPriorityPrincipals,
  ): PaginatedCustomerRes {
    return {
      page_number: paginatedCustomerCallPrincipal.pageNumber,
      page_size: paginatedCustomerCallPrincipal.pageSize,
      total_pages: paginatedCustomerCallPrincipal.totalPages,
      total_records: paginatedCustomerCallPrincipal.totalRecords,
      data: paginatedCustomerCallPrincipal.data.map(x =>
        this.toCustomerCallRes(x),
      ),
    };
  }
}
