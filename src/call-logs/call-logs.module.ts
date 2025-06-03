import { Module } from '@nestjs/common';
import { CallLogsRepository } from './adapters/database/call-logs.repository';
import { CallLogsService } from './domain/call-logs.service';
import { CallLogsDataMapper } from './adapters/database/call-logs.mapper';
import { CallLogsV1Controller } from './adapters/api/v1/call-logs.controller';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [UsersModule],
  providers: [CallLogsDataMapper, CallLogsRepository, CallLogsService],
  exports: [CallLogsDataMapper, CallLogsRepository, CallLogsService],
  controllers: [CallLogsV1Controller],
})
export class CallLogsModule {}
