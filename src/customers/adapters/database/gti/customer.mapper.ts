import { Injectable, Inject } from '@nestjs/common';
import {
  Customer,
  GTI_ACCOUNT_STATUS,
  GtiCustomerPrincipal,
  GtiCustomerRecord,
} from '../../../domain/models/customer.model';
import { CustomerEntity as GtiCustomerEntity } from '../entities/gti/customer.entity';
import { KycDataMapper } from './kyc.mapper';
import { LabelDataMapper } from './label.mapper';

@Injectable()
export class GtiCustomerDataMapper {
  constructor(
    @Inject(KycDataMapper)
    private readonly kycMapper: KycDataMapper,
    @Inject(LabelDataMapper)
    private readonly labelMapper: LabelDataMapper,
  ) {}

  fromRecord(domain: GtiCustomerRecord): GtiCustomerEntity {
    const entity = new GtiCustomerEntity();
    entity.name = domain.name;
    entity.firstName = domain.firstName;
    entity.lastName = domain.lastName;
    entity.email = domain.email;
    entity.phoneNumber = domain.phoneNumber;
    entity.accountStatus = domain.accountStatus;
    entity.gotradeAccountNumber = domain.gotradeAccountNumber;
    entity.active = domain.active;
    entity.alpacaUserId = domain.alpacaUserId;
    return entity;
  }

  fromPrincipal(domain: GtiCustomerPrincipal): GtiCustomerEntity {
    const entity = this.fromRecord(domain.record);
    entity.id = domain.id;
    return entity;
  }

  fromDomain(domain: Customer): GtiCustomerEntity {
    const customer = this.fromPrincipal(domain.gtiCustomerPrincipal);
    return customer;
  }

  toRecord(data: GtiCustomerEntity): GtiCustomerRecord {
    return new GtiCustomerRecord(
      data.name,
      data.firstName || '',
      data.lastName || '',
      data.email || '',
      data.phoneNumber || '',
      data.accountStatus as GTI_ACCOUNT_STATUS,
      data.gotradeAccountNumber || '',
      data.active || false,
      data.alpacaUserId || null,
    );
  }

  toPrincipal(data: GtiCustomerEntity): GtiCustomerPrincipal {
    return new GtiCustomerPrincipal(data.id, this.toRecord(data));
  }

  toDomain(data: GtiCustomerEntity): Customer {
    const gtiCustomerPrincipal = this.toPrincipal(data);

    let kycPrincipal = null;
    if (data.kyc) {
      kycPrincipal = this.kycMapper.toPrincipal(data.kyc);
    }
    const labelsPrincipal = data.labels.map(val =>
      this.labelMapper.toPrincipal(val),
    );

    return new Customer({
      gtiCustomerPrincipal,
      kycPrincipal,
      labelsPrincipal,
    });
  }
}
