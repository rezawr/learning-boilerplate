import { Module } from '@nestjs/common';
import { Auth0Repository } from './adapters/external/thirdparty/auth0.repository';
import { AuthV1Controller } from './adapters/api/v1/auth.controller';

@Module({
  providers: [
    // Third Party
    Auth0Repository,
  ],
  exports: [
    // Third Party
    Auth0Repository,
  ],
  controllers: ['admin', 'prod-indo', 'production'].find(
    env => env === process.env.NODE_ENV,
  )
    ? []
    : [AuthV1Controller],
})
export class Auth0Module {}
