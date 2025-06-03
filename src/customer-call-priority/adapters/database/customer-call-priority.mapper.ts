import { Injectable } from '@nestjs/common';
import { Temporal } from '@js-temporal/polyfill';
import { CustomerCallPriorityEntity } from './entities/main/customer-call-priority.entity';
import {
  CustomerCallPriorityPrincipal,
  CustomerCallPriorityRecord,
} from 'src/customer-call-priority/domain/models/customer-call-priority.model';

@Injectable()
export class CustomerCallPriorityMapper {
  constructor() {}

  fromRecord(domain: CustomerCallPriorityRecord): CustomerCallPriorityEntity {
    const entity = new CustomerCallPriorityEntity();
    entity.userId = domain.customerId;
    entity.userName = domain.userName;
    entity.phoneNumber = domain.phoneNumber;
    entity.rmId = domain.rmId;
    entity.dateId = domain.dateId;
    entity.s3Path = domain.s3Path;
    entity.score = domain.score;
    entity.callCategory = domain.callCategory;
    entity.callUrgency = domain.callUrgency;
    entity.callUrgencyCategory = domain.callUrgencyCategory;
    entity.remarks = domain.remarks;

    return entity;
  }

  toRecord(data: CustomerCallPriorityEntity): CustomerCallPriorityRecord {
    return new CustomerCallPriorityRecord(
      data.userId,
      Temporal.Instant.fromEpochMilliseconds(data.createdAt.valueOf()),
      data.updatedAt
        ? Temporal.Instant.fromEpochMilliseconds(data.updatedAt.valueOf())
        : undefined,
      data.deletedAt
        ? Temporal.Instant.fromEpochMilliseconds(data.deletedAt.valueOf())
        : undefined,
      data.userName,
      data.phoneNumber,
      data.rmId,
      data.dateId,
      data.s3Path,
      data.score,
      data.callCategory,
      data.callUrgency,
      data.callUrgencyCategory,
      data.remarks,
    );
  }

  toPrincipal(data: CustomerCallPriorityEntity): CustomerCallPriorityPrincipal {
    return new CustomerCallPriorityPrincipal(data.id, this.toRecord(data));
  }
}
