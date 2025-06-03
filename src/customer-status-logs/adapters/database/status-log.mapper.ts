import { Injectable } from '@nestjs/common';
import {
  StatusLogPrincipal,
  StatusLogRecord,
} from 'src/customer-status-logs/domain/models/status-log.model';
import { CustomerStatusLogEntity } from './entities/main/status-log.entity';
import { Temporal } from '@js-temporal/polyfill';
import { CustomerEntity as MainCustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';

@Injectable()
export class StatusLogDataMapper {
  constructor() {}

  fromRecord(
    customerReference: MainCustomerEntity,
    domain: StatusLogRecord,
  ): CustomerStatusLogEntity {
    const entity = new CustomerStatusLogEntity();
    entity.userId = domain.userId;
    entity.customer = customerReference;
    entity.status = domain.status;
    entity.createdAt = new Date(domain.createdAt.epochMilliseconds);
    return entity;
  }

  toRecord(data: CustomerStatusLogEntity): StatusLogRecord {
    return new StatusLogRecord(
      data.userId,
      data.customer.id,
      data.status || '',
      Temporal.Instant.fromEpochMilliseconds(data.createdAt.valueOf()),
    );
  }

  toPrincipal(data: CustomerStatusLogEntity): StatusLogPrincipal {
    return new StatusLogPrincipal(data.id, this.toRecord(data));
  }

  toDomain(data: CustomerStatusLogEntity): StatusLogPrincipal {
    return new StatusLogPrincipal(data.id, this.toRecord(data));
  }
}
