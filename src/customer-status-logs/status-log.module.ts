import { Module } from '@nestjs/common';
import { StatusLogDataMapper } from './adapters/database/status-log.mapper';
import { StatusLogRepository } from './adapters/database/status-log.repository';
import { StatusLogService } from './domain/models/status-log.service';

@Module({
  providers: [StatusLogDataMapper, StatusLogRepository, StatusLogService],
  exports: [StatusLogDataMapper, StatusLogRepository, StatusLogService],
})
export class StatusLogModule {}
