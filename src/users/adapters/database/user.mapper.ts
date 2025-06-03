import { Injectable } from '@nestjs/common';
import { UserEntity } from './entities/main/user.entity';
import {
  UserRecord,
  UserPrincipal,
  User,
  USER_STATUS,
} from 'src/users/domain/models/user.model';
import { Temporal } from '@js-temporal/polyfill';

@Injectable()
export class UserDataMapper {
  fromRecord(domain: UserRecord): UserEntity {
    const entity = new UserEntity();
    entity.name = domain.name;
    entity.firstName = domain.firstName;
    entity.lastName = domain.lastName;
    entity.email = domain.email;
    entity.isDarkMode = domain.isDarkMode;

    if (domain.status) {
      entity.status = USER_STATUS[domain.status as keyof typeof USER_STATUS];
    }
    if (domain.invitedAt) {
      entity.invitedAt = new Date(domain.invitedAt.epochMilliseconds);
    }
    if (domain.joinedAt) {
      entity.joinedAt = new Date(domain.joinedAt.epochMilliseconds);
    }
    if (domain.whatsappNumber) {
      entity.whatsappNumber = domain.whatsappNumber;
    }
    if (domain.whatsappUrlLink) {
      entity.whatsappUrlLink = domain.whatsappUrlLink;
    }
    if (domain.backgroundImageS3Path) {
      entity.backgroundImageS3Path = domain.backgroundImageS3Path;
    }
    if (domain.homecardImageS3Path) {
      entity.homecardImageS3Path = domain.homecardImageS3Path;
    }
    return entity;
  }

  fromPrincipal(domain: UserPrincipal): UserEntity {
    const entity = this.fromRecord(domain.record);
    entity.id = domain.id;
    return entity;
  }

  toRecord(data: UserEntity): UserRecord {
    return new UserRecord(
      data.name,
      data.firstName,
      data.lastName,
      data.email,
      USER_STATUS[data.status as keyof typeof USER_STATUS],
      data.isDarkMode,
      data.invitedAt
        ? Temporal.Instant.fromEpochMilliseconds(data.invitedAt.valueOf())
        : undefined,
      data.joinedAt
        ? Temporal.Instant.fromEpochMilliseconds(data.joinedAt.valueOf())
        : undefined,
      data.whatsappNumber,
      data.whatsappUrlLink,
      data.backgroundImageS3Path,
      data.homecardImageS3Path,
    );
  }

  toPrincipal(data: UserEntity): UserPrincipal {
    return new UserPrincipal(data.id, this.toRecord(data));
  }

  toDomain(data: UserEntity, customerIds?: number[]): User {
    return new User(this.toPrincipal(data), undefined, undefined, customerIds);
  }
}
