import { UseGuards, Controller, Inject, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PinoLogger } from 'nestjs-pino';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Permissions } from 'src/authorization/permissions.decorator';
import {
  CallLogsService,
  ICallLogsService,
} from 'src/call-logs/domain/call-logs.service';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('Call Logs')
@Controller({ version: '1', path: 'call_logs' })
export class CallLogsV1Controller {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(CallLogsService)
    private readonly callLogsService: ICallLogsService,
  ) {}

  @Permissions('read:call_logs')
  @Get('statuses')
  async getAllStatuses(): Promise<string[]> {
    this.logger.info('Get all call logs statuses');
    return this.callLogsService.getAllStatuses();
  }
}
