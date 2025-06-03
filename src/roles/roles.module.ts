import { Module } from '@nestjs/common';
import { RoleApiV1Mapper } from './adapters/api/v1/role.mapper';
import {
  PermissionAuth0Mapper,
  Auth0RoleMapper,
} from './adapters/external/thirdparty/auth0-role.mapper';
import { RoleService } from './domain/role.service';
import { Auth0RoleRepository } from './adapters/external/thirdparty/auth0-role.repository';
import { RoleV1Controller } from './adapters/api/v1/role.controller';
import { PermissionV1Controller } from './adapters/api/v1/permission.controller';
import { Auth0Module } from 'src/auth0/auth0.module';

@Module({
  imports: [Auth0Module],
  providers: [
    // Third Party
    Auth0RoleRepository,
    Auth0RoleMapper,
    PermissionAuth0Mapper,

    // Domain
    RoleApiV1Mapper,
    RoleService,
  ],
  controllers: [RoleV1Controller, PermissionV1Controller],
  exports: [
    // Third Party
    Auth0RoleRepository,
    Auth0RoleMapper,
    PermissionAuth0Mapper,

    // Domain
    RoleApiV1Mapper,
    RoleService,
  ],
})
export class RolesModule {}
