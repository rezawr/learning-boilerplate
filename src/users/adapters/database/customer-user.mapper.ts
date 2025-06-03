import { Injectable } from '@nestjs/common';
import { CustomerRmAssignmentRecord } from 'src/users/domain/models/customer.user.model';
import { CustomerUserEntity } from './entities/main/customer-user.entity';
import { UserEntity } from './entities/main/user.entity';

@Injectable()
export class CustomerUserDataMapper {
  fromRecord(
    record: CustomerRmAssignmentRecord,
    user: UserEntity,
  ): CustomerUserEntity {
    const entity = new CustomerUserEntity();
    entity.customerId = record.customerId;
    entity.user = user;
    return entity;
  }
  toRecord(data: CustomerUserEntity): CustomerRmAssignmentRecord {
    return {
      customerId: data.customerId,
      rmId: data.user.id,
      createdAt: data.createdAt,
      rmName: data.user.name,
    };
  }
}
