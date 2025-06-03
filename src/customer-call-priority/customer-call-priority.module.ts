import { Module } from '@nestjs/common';
import { CustomerCallPriorityRepository } from './adapters/database/customer-call-priority.repository';
import { CustomerCallPriorityMapper } from './adapters/database/customer-call-priority.mapper';
import { CustomerCallPriority } from './domain/models/customer-call-priority.service';

@Module({
  providers: [
    CustomerCallPriorityRepository,
    CustomerCallPriorityMapper,
    CustomerCallPriority,
  ],
  exports: [
    CustomerCallPriorityRepository,
    CustomerCallPriorityMapper,
    CustomerCallPriority,
  ],
})
export class CustomerCallPriorityModule {}
