import { Module, forwardRef } from '@nestjs/common';
import { RecipientsDataMapper } from './adapters/database/recipients.mapper';
import { RecipientsRepository } from './adapters/database/recipients.repository';
import { RecipientService } from './domain/recipients.service';
import { UsersModule } from '../users/users.module';
import { RolesModule } from '../roles/roles.module';
import { CustomersModule } from 'src/customers/customers.module';
import { RecipientsV1Controller } from './adapters/api/v1/recipients.controller';
import { RecipientApiV1Mapper } from './adapters/api/v1/recipients.mapper';
import { CustomerCallPriorityModule } from 'src/customer-call-priority/customer-call-priority.module';
import { MessagesModule } from 'src/messages/messages.module';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    forwardRef(() => CustomersModule),
    RolesModule,
    CustomerCallPriorityModule,
    MessagesModule,
  ],
  providers: [
    RecipientApiV1Mapper,
    RecipientsDataMapper,
    RecipientsRepository,
    RecipientService,
  ],
  controllers: [RecipientsV1Controller],
  exports: [
    RecipientApiV1Mapper,
    RecipientsDataMapper,
    RecipientsRepository,
    RecipientService,
  ],
})
export class RecipientsModule {}
