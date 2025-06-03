import { Injectable } from '@nestjs/common';
import {
  KycPrincipal,
  Kyc,
  KycRecord,
} from 'src/customers/domain/models/kyc.model';
import { KycEntity } from '../entities/gti/kyc.entity';

@Injectable()
export class KycDataMapper {
  toRecord(data: KycEntity): KycRecord {
    return new KycRecord(
      // Personal Info
      data.firstName || null,
      data.lastName || null,
      data.phoneNumber || null,
      data.dateOfBirth || null,
      data.placeOfBirth || null,
      data.gender || null,
      data.maritalStatus || null,

      // Address
      data.dwCity || null,
      data.dwProvince || null,
      data.dwCountry || null,
      data.homeOwnershipStatus || null,

      // Financial Info
      data.sourceOfWealth || null,
      data.investmentObjective || null,
      data.investmentExperience || null,

      // Risk
      data.riskScore || null,
      data.riskLevel || null,
    );
  }

  toPrincipal(data: KycEntity): KycPrincipal {
    const props = this.toRecord(data);
    return new KycPrincipal(data.id, props);
  }

  toDomain(data: KycEntity): Kyc {
    const principal = this.toPrincipal(data);
    return new Kyc(principal);
  }
}
