import { Injectable } from '@nestjs/common';
import { RolePrincipal } from '../../../domain/models/role.model';
import { Auth0PermissionRes, Auth0RoleRes } from './auth0-role.res';
import {
  PermissionRecord,
  PermissionSourceRecord,
} from 'src/roles/domain/models/permission.model';

@Injectable()
export class Auth0RoleMapper {
  auth0RoleResponseToPrincipal(id: string, data: Auth0RoleRes): RolePrincipal {
    return new RolePrincipal(id, data);
  }
}

export class PermissionAuth0Mapper {
  auth0PermissionResponseToRecord(res: Auth0PermissionRes): PermissionRecord {
    const sources: PermissionSourceRecord[] = res.sources.map(source => {
      return new PermissionSourceRecord(
        source.source_id,
        source.source_name,
        source.source_type,
      );
    });

    return new PermissionRecord(
      res.permission_name,
      res.description,
      res.resource_server_name,
      res.resource_server_identifier,
      sources,
    );
  }
}
