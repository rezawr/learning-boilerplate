import { Temporal } from '@js-temporal/polyfill';
import { GenericOutputMetricRecord } from 'src/performances/domain/models/output-metric-performance.model';
import { PermissionRecord } from 'src/roles/domain/models/permission.model';
import { RolePrincipal } from 'src/roles/domain/models/role.model';

enum USER_STATUS {
  INVITED = 'INVITED',
  ACTIVE = 'ACTIVE',
  NOT_ACTIVE = 'NOT_ACTIVE',
  BLOCKED = 'BLOCKED',
}

class User {
  constructor(
    readonly principal: UserPrincipal,
    public roles?: RolePrincipal[],
    public permissions?: PermissionRecord[],
    readonly customerIds?: number[],
    public rmWeeklyOutputMetric?: GenericOutputMetricRecord,
  ) {}
}

class UserPrincipal {
  constructor(
    readonly id: string,
    readonly record: UserRecord,
  ) {}
}

class UserRecord {
  constructor(
    public name: string,
    public firstName: string,
    public lastName: string,
    public email: string,
    public status: USER_STATUS,
    public isDarkMode: boolean,
    public invitedAt?: Temporal.Instant,
    public joinedAt?: Temporal.Instant,
    public whatsappNumber?: string,
    public whatsappUrlLink?: string,
    public backgroundImageS3Path?: string,
    public homecardImageS3Path?: string,
  ) {}

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}

class RmImageRecord {
  constructor(
    public backgroundImageS3Path?: string,
    public homecardImageS3Path?: string,
  ) {}
}

export { User, UserPrincipal, UserRecord, RmImageRecord, USER_STATUS };
