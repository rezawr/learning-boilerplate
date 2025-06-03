import { Injectable } from '@nestjs/common';
import { RolePrincipal } from '../../../domain/models/role.model';
import { RolePrincipalRes } from './dto/role.res';

@Injectable()
export class RoleApiV1Mapper {
  toPrincipalRes(domain: RolePrincipal): RolePrincipalRes {
    return {
      id: domain.id,
      ...domain.record,
    };
  }
}
