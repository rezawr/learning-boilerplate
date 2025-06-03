import { Injectable } from '@nestjs/common';
import {
  MAIN_CUSTOMER_REMARK,
  MainCustomerPrincipal,
  MainCustomerRecord,
} from '../../../domain/models/customer.model';
import { CustomerEntity as MainCustomerEntity } from '../entities/main/customer.entity';
import { Temporal } from '@js-temporal/polyfill';
import { CALL_STATUS } from 'src/call-logs/domain/models/call-logs.model';

@Injectable()
export class MainCustomerDataMapper {
  constructor() {}

  fromRecord(domain: MainCustomerRecord): MainCustomerEntity {
    const entity = new MainCustomerEntity();
    entity.status = domain.status;
    entity.lastCallEndDate = null;

    if (domain.statusUpdatedAt)
      entity.statusUpdatedAt = new Date(
        domain.statusUpdatedAt.epochMilliseconds,
      );
    if (domain.lastCallStartDate)
      entity.lastCallStartDate = new Date(
        domain.lastCallStartDate.epochMilliseconds,
      );
    if (domain.lastCallEndDate)
      entity.lastCallEndDate = new Date(
        domain.lastCallEndDate.epochMilliseconds,
      );
    if (domain.lastCallStatus) entity.lastCallStatus = domain.lastCallStatus;
    if (domain.remarks) entity.remarks = [...domain.remarks];

    return entity;
  }

  fromPrincipal(domain: MainCustomerPrincipal): MainCustomerEntity {
    const entity = this.fromRecord(domain.record);
    entity.id = domain.id;
    return entity;
  }

  toRecord(data: MainCustomerEntity): MainCustomerRecord {
    return new MainCustomerRecord(
      data.status || '',
      data.statusUpdatedAt
        ? Temporal.Instant.fromEpochMilliseconds(data.statusUpdatedAt.valueOf())
        : undefined,
      data.lastCallStartDate
        ? Temporal.Instant.fromEpochMilliseconds(
            data.lastCallStartDate.valueOf(),
          )
        : undefined,
      data.lastCallEndDate
        ? Temporal.Instant.fromEpochMilliseconds(data.lastCallEndDate.valueOf())
        : undefined,
      data.lastCallStatus as CALL_STATUS,
      data.remarks as MAIN_CUSTOMER_REMARK[],
    );
  }

  toPrincipal(data: MainCustomerEntity): MainCustomerPrincipal {
    return new MainCustomerPrincipal(data.id, this.toRecord(data));
  }
}
