import { Injectable } from '@nestjs/common';
import { CustomerUserHistoryEntity } from './entities/main/customer-user-history.entity';
import { CustomerRmAssignmentHistoryRecord } from 'src/users/domain/models/customer-user-history.model';
import { UserEntity } from './entities/main/user.entity';
import { Temporal } from '@js-temporal/polyfill';
@Injectable()
export class CustomerUserHistoryDataMapper {
  toRecord(
    entity: CustomerUserHistoryEntity,
  ): CustomerRmAssignmentHistoryRecord {
    return new CustomerRmAssignmentHistoryRecord(
      entity.user.id,
      entity.customer_id,
      Temporal.Instant.fromEpochMilliseconds(
        entity.assignment_modified_at.valueOf(),
      ),
      entity.is_assigned,
      entity.user.name,
    );
  }
  fromRecord(
    record: CustomerRmAssignmentHistoryRecord,
    user: UserEntity,
  ): CustomerUserHistoryEntity {
    const entity = new CustomerUserHistoryEntity();
    entity.customer_id = record.customerId;
    entity.user = user;
    entity.assignment_modified_at = new Date(
      record.assignmentModifiedAt.epochMilliseconds,
    );
    entity.is_assigned = record.isAssignedAt;
    return entity;
  }
}
