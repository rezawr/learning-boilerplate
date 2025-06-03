import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { IRoleService, RoleService } from '../../../domain/role.service';
import { RoleApiV1Mapper } from './role.mapper';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('Permissions')
@Controller({ version: '1', path: 'permissions' })
export class PermissionV1Controller {
  constructor(
    @Inject(RoleService) private readonly service: IRoleService,
    @Inject(RoleApiV1Mapper) private readonly mapper: RoleApiV1Mapper,
    @Inject(PinoLogger) private readonly logger: PinoLogger,
  ) {}

  @Get()
  async list(): Promise<string[]> {
    this.logger.info('Retrieving all permissions');
    const permissions = await this.service.getAllPermissions();
    return permissions;
  }
}
