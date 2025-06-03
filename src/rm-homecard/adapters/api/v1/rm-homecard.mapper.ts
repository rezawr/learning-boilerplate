import { Injectable } from '@nestjs/common';
import { User } from 'src/users/domain/models/user.model';
import { RmHomecardRes } from './dto/rm-homecard.res';

@Injectable()
export class RmHomecardApiV1Mapper {
  fromuserDomainToRmHomeCardRes(
    userDomain: User,
    withUser: boolean,
  ): RmHomecardRes {
    return {
      rm_id: userDomain.principal.id,
      rm_name: userDomain.principal.record.fullName,
      cta_url: userDomain.principal.record.whatsappUrlLink
        ? userDomain.principal.record.whatsappUrlLink
        : null,
      background_image_file: userDomain.principal.record.backgroundImageS3Path
        ? userDomain.principal.record.backgroundImageS3Path
        : null,
      homecard_image_file: userDomain.principal.record.homecardImageS3Path
        ? userDomain.principal.record.homecardImageS3Path
        : null,
      user_ids: withUser
        ? userDomain.customerIds
          ? userDomain.customerIds
          : []
        : undefined,
    };
  }
}
