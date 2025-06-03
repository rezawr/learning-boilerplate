import { Injectable } from '@nestjs/common';
import { CreateUserReq, PatchUserReq } from './dto/user.req';
import {
  USER_STATUS,
  User,
  UserPrincipal,
  UserRecord,
} from '../../../domain/models/user.model';
import { UserRes, UserRoleRes } from './dto/user.res';
import { RolePrincipal } from 'src/roles/domain/models/role.model';
import { Temporal } from '@js-temporal/polyfill';

@Injectable()
export class UserApiV1Mapper {
  // User
  fromCreateReq(req: CreateUserReq): UserPrincipal {
    return new UserPrincipal(
      req.auth0_id,
      new UserRecord(
        req.name,
        req.first_name,
        req.last_name,
        req.email,
        req.status as USER_STATUS,
        false,
      ),
    );
  }

  fromPatchReq(principal: UserPrincipal, req: PatchUserReq): UserPrincipal {
    const updatedRecord = new UserRecord(
      req.name ?? principal.record.name,
      req.first_name ?? principal.record.firstName,
      req.last_name ?? principal.record.lastName,
      req.email ?? principal.record.email,
      req.status ? (req.status as USER_STATUS) : principal.record.status,
      req.is_dark_mode ?? principal.record.isDarkMode,
      req.invited_at
        ? Temporal.Instant.from(req.invited_at)
        : principal.record.invitedAt,
      req.joined_at
        ? Temporal.Instant.from(req.joined_at)
        : principal.record.joinedAt,
      req.whatsapp_number ?? principal.record.whatsappNumber,
      req.whatsapp_url_link ?? principal.record.whatsappUrlLink,
    );
    return new UserPrincipal(principal.id, updatedRecord);
  }

  principalToRes(data: UserPrincipal): UserRes {
    const id = String(data.id);
    const invitedAt = data.record.invitedAt
      ? data.record.invitedAt.toString()
      : '';
    const joinedAt = data.record.joinedAt
      ? data.record.joinedAt.toString()
      : '';

    return {
      id: id,
      invitedDate: invitedAt,
      joinedDate: joinedAt,
      ...data.record,
    };
  }

  toRes(domain: User): UserRes {
    const userRes = this.principalToRes(domain.principal);

    const roles = domain.roles?.map(role => this.toRoleRes(role)) ?? [];
    const permissions =
      domain.permissions?.map(permission => ({
        permission: permission.permissionName,
        description: permission.description,
      })) ?? [];

    userRes.roles = roles;
    userRes.permissions = permissions;

    return userRes;
  }

  // Role
  toRoleRes(data: RolePrincipal): UserRoleRes {
    return {
      id: data.id,
      ...data.record,
    };
  }
}
