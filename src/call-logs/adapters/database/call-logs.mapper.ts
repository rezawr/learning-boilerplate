import { Injectable } from '@nestjs/common';
import {
  CALL_STATUS,
  CallLogs,
  CallLogsPrincipal,
  CallLogsRecord,
} from '../../domain/models/call-logs.model';
import { CallLogsEntity } from './entities/main/call-logs.entity';
import { Temporal } from '@js-temporal/polyfill';
import { CustomerEntity as MainCustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';

@Injectable()
export class CallLogsDataMapper {
  fromRecord(
    customerReference: MainCustomerEntity,
    domain: CallLogsRecord,
  ): CallLogsEntity {
    const entity = new CallLogsEntity();
    entity.userId = domain.userId;
    entity.customer = customerReference;
    entity.callStartDate = new Date(domain.callStartDate.epochMilliseconds);
    entity.callEndDate = domain.callEndDate
      ? new Date(domain.callEndDate.epochMilliseconds)
      : undefined;
    entity.callStatus = domain.callStatus;
    return entity;
  }

  toRecord(data: CallLogsEntity): CallLogsRecord {
    return new CallLogsRecord(
      data.userId,
      data.customer.id,
      Temporal.Instant.fromEpochMilliseconds(data.callStartDate.valueOf()),
      data.callStatus as CALL_STATUS,
      data.callEndDate
        ? Temporal.Instant.fromEpochMilliseconds(data.callEndDate.valueOf())
        : undefined,
    );
  }

  toPrincipal(data: CallLogsEntity): CallLogsPrincipal {
    return new CallLogsPrincipal(data.id, this.toRecord(data));
  }

  toDomain(data: CallLogsEntity): CallLogs {
    return new CallLogs(this.toPrincipal(data));
  }
}
