import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { IRoleService, RoleService } from '../../../domain/role.service';
import { RoleApiV1Mapper } from './role.mapper';
import { RolePrincipalRes } from './dto/role.res';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('Roles')
@Controller({ version: '1', path: 'roles' })
export class RoleV1Controller {
  constructor(
    @Inject(RoleService) private readonly service: IRoleService,
    @Inject(RoleApiV1Mapper) private readonly mapper: RoleApiV1Mapper,
    @Inject(PinoLogger) private readonly logger: PinoLogger,
  ) {}

  @Get()
  async list(): Promise<RolePrincipalRes[]> {
    this.logger.info('Retrieving all roles');
    const roles = await this.service.list();
    const response = roles.map(role => this.mapper.toPrincipalRes(role));
    const filteredResponse = response.filter(item => item.name !== 'Admin');

    return filteredResponse;
  }
}
