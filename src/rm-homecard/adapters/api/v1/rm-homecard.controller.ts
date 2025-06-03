import { Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { RmHomecardApiV1Mapper } from './rm-homecard.mapper';
import { RmHomecardRes, RmHomecardUserRes } from './dto/rm-homecard.res';
import {
  IRmHomecardService,
  RmHomecardService,
} from 'src/rm-homecard/domain/rm-homecard.service';
import { Permissions } from 'src/authorization/permissions.decorator';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('RM endpoint for internal usages')
@Controller({ version: '1', path: 'gti' })
export class RmHomecardV1Cotroller {
  constructor(
    @Inject(RmHomecardService)
    private rmHomecardService: IRmHomecardService,
    @Inject(RmHomecardApiV1Mapper)
    private mapper: RmHomecardApiV1Mapper,
  ) {}

  @Permissions('read_gti:rms')
  @Get('rms')
  async getRms(): Promise<RmHomecardRes[]> {
    const users = await this.rmHomecardService.list();

    return users.map(x => this.mapper.fromuserDomainToRmHomeCardRes(x, false));
  }

  @Permissions('read_gti:rms')
  @Get('rms/:id')
  async getRm(@Param('id') id: string): Promise<RmHomecardRes> {
    const user = await this.rmHomecardService.get(id);
    if (!user) throw new Error(`${id} is not found in DB`);

    return this.mapper.fromuserDomainToRmHomeCardRes(user, false);
  }

  @Permissions('read_gti:rms')
  @Get('rms/users')
  async getRmUsers(): Promise<RmHomecardRes[]> {
    const users = await this.rmHomecardService.list();

    return users.map(x => this.mapper.fromuserDomainToRmHomeCardRes(x, true));
  }

  @Permissions('read_gti:rms')
  @Get('rms/:id/users')
  async getRmUser(@Param('id') id: string): Promise<RmHomecardRes> {
    const user = await this.rmHomecardService.get(id);

    return this.mapper.fromuserDomainToRmHomeCardRes(user, true);
  }

  @Permissions('read_gti:rms')
  @Get('users/:id/rms')
  async getUserRm(@Param('id') id: number): Promise<RmHomecardUserRes> {
    const users = await this.rmHomecardService.getCustomerUser(id);
    const rms = users.map(x =>
      this.mapper.fromuserDomainToRmHomeCardRes(x, false),
    );

    return {
      user_id: id,
      rms: rms ? rms : [],
    };
  }
}
