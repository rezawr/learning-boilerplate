import { Body, Controller, Inject, Post } from '@nestjs/common';
import { Auth0Repository } from '../../external/thirdparty/auth0.repository';
import { Auth0Req, AuthReq } from './dto/user.req';
import { Auth0Schema } from './dto/user.zod';

@Controller({ version: '1', path: 'auth' })
export class AuthV1Controller {
  constructor(
    @Inject(Auth0Repository)
    private readonly auth0Repository: Auth0Repository,
  ) {}

  @Post('access_token')
  async getUserAccessToken(@Body() requestBody: AuthReq) {
    console.log(process.env.NODE_ENV);

    const username = requestBody.username;
    const password = requestBody.password;

    const accessToken = await this.auth0Repository.getUserAccessToken(
      username,
      password,
    );
    return accessToken;
  }

  @Post('token')
  async getToken(@Body() requestBody: Auth0Req) {
    const result = Auth0Schema.safeParse(requestBody);
    if (!result.success) throw result.error;

    const data = await this.auth0Repository.getInternalAccessToken(
      requestBody.client_id,
      requestBody.client_secret,
      requestBody.audience,
      requestBody.grant_type,
    );

    return data;
  }
}
