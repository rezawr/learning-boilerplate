import { Body, Controller, Inject, Post } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { IUserService, UserService } from '../../../domain/user.service';
import { UserApiV1Mapper } from './user.mapper';
import { FirstOrCreateUserReq } from './dto/user.req';
import { UserRes } from './dto/user.res';
import { createUserReqSchema, userFilterRequest } from './dto/user.zod';
import { ApiTags } from '@nestjs/swagger';

@Controller({ version: '1', path: 'users' })
@ApiTags('Auth0 Users')
export class Auth0UserV1Controller {
  constructor(
    @Inject(PinoLogger) private readonly logger: PinoLogger,
    @Inject(UserService) private readonly service: IUserService,
    @Inject(UserApiV1Mapper) private readonly mapper: UserApiV1Mapper,
  ) {}

  @Post('first_or_create')
  public async firstOrCreate(
    @Body() requestBody: FirstOrCreateUserReq,
  ): Promise<UserRes> {
    this.logger.setContext(
      `${Auth0UserV1Controller.name} - ${this.firstOrCreate.name}`,
    );
    this.logger.info(`First or create new user ${JSON.stringify(requestBody)}`);
    const requestFilterResult = userFilterRequest.safeParse(
      requestBody.filters,
    );
    if (!requestFilterResult.success) throw requestFilterResult.error;
    const requestBodyResult = createUserReqSchema.safeParse(
      requestBody.properties,
    );
    if (!requestBodyResult.success) throw requestBodyResult.error;

    const principal = this.mapper.fromCreateReq(requestBodyResult.data);

    const filters: any = {};
    if (requestBody.filters.email) filters.email = requestBody.filters.email;
    if (requestBody.filters.auth0_id) filters.id = requestBody.filters.auth0_id;

    try {
      const created = await this.service.firstOrCreate(filters, principal);
      return this.mapper.principalToRes(created);
    } catch (error) {
      this.logger.error(error);
      throw new Error(
        'Failed to first or create user. Error details: ' + error,
      );
    }
  }
}
