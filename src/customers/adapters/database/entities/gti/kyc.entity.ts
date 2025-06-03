import { Entity, OneToOne, PrimaryKey, Property } from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { CustomerEntity as GtiCustomerEntity } from './customer.entity';

@Entity({ tableName: 'kycs' })
export class KycEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  @OneToOne(() => GtiCustomerEntity, customer => customer.kyc, {
    lazy: true,
    owner: true,
    fieldName: 'user_id',
  })
  user!: GtiCustomerEntity;

  // @Property({ nullable: true })
  // isApproved?: boolean;

  // @Property({ nullable: true })
  // approvedBy?: string;

  // @Property({ columnType: 'datetime', nullable: true })
  // approvedAt?: Date;

  // @Property({ columnType: 'character varying(1000)', lazy: true, nullable: true })
  // approvalReason?: string;

  // @Property({ nullable: true })
  // rejectedBy?: string;

  // @Property({ columnType: 'datetime', nullable: true })
  // rejectedAt?: Date;

  // @Property({ columnType: 'character varying(1000)', lazy: true, nullable: true })
  // rejectionReason?: string;

  @Property({ nullable: true })
  idType?: string;

  @Property({ nullable: true })
  phoneNumber?: string;

  // @Property({ nullable: true })
  // ktpPath?: string;

  // @Property({ nullable: true })
  // ktpBackPath?: string;

  @Property({ nullable: true })
  firstName?: string;

  @Property({ nullable: true })
  lastName?: string;

  @Property({ nullable: true })
  dateOfBirth?: string;

  @Property({ nullable: true })
  placeOfBirth?: string;

  // @Property({ nullable: true })
  // citizenship?: string;

  @Property({ nullable: true })
  gender?: string;

  @Property({ nullable: true })
  maritalStatus?: string;

  // @Property({ nullable: true })
  // motherMaidenName?: string;

  // @Property({ nullable: true })
  // domicileAddress?: string;

  // @Property({ nullable: true })
  // domicileAddressDetail?: string;

  @Property({ nullable: true })
  dwCity?: string;

  @Property({ nullable: true })
  dwProvince?: string;

  // @Property({ nullable: true })
  // dwPostalCode?: string;

  @Property({ nullable: true })
  dwCountry?: string;

  @Property({ nullable: true })
  homeOwnershipStatus?: string;

  // @Property({ nullable: true })
  // homeValueNjop?: string;

  // @Property({ nullable: true })
  // employmentStatus?: string;

  // @Property({ nullable: true })
  // otherEmploymentDescription?: string;

  // @Property({ nullable: true })
  // position?: string;

  // @Property({ nullable: true })
  // employerName?: string;

  // @Property({ nullable: true })
  // employmentYears?: string;

  // @Property({ nullable: true })
  // employerIndustry?: string;

  // @Property({ nullable: true })
  // employerCountry?: string;

  // @Property({ nullable: true })
  // previousJobYears?: string;

  // @Property({ nullable: true })
  // employerAddress?: string;

  // @Property({ nullable: true })
  // employerCity?: string;

  // @Property({ nullable: true })
  // employerProvince?: string;

  // @Property({ nullable: true })
  // annualIncome?: string;

  // @Property({ nullable: true })
  // additionalAnnualIncome?: string;

  @Property({ nullable: true })
  sourceOfWealth?: string;

  @Property({ nullable: true })
  investmentObjective?: string;

  @Property({ nullable: true })
  investmentExperience?: string;

  // @Property({ nullable: true })
  // riskTolerance?: string;

  // @Property({ nullable: true })
  // liquidNetWorth?: string;

  // @Property({ nullable: true })
  // totalNetWorth?: string;

  // @Property({ nullable: true })
  // taxIdType?: string;

  // @Property({ nullable: true })
  // otherTaxIdentificationNumbers?: string;

  // @Property({ nullable: true })
  // employedByBroker?: string;

  // @Property({ nullable: true })
  // haveLargeSharesAtUsPublicCompany?: string;

  // @Property({ nullable: true })
  // usPublicCompanyNames?: string;

  // @Property({ nullable: true })
  // isPoliticallyExposed?: string;

  // @Property({ nullable: true })
  // politicallyExposedPersonNames?: string;

  // @Property({ nullable: true })
  // ktpNumber?: string;

  // @Property({ nullable: true })
  // npwpNumber?: string;

  // @Property({ nullable: true })
  // npwpPath?: string;

  // @Property({ nullable: true })
  // signaturePath?: string;

  // @Property({ nullable: true })
  // emergencyContactName?: string;

  // @Property({ nullable: true })
  // emergencyContactLastName?: string;

  // @Property({ nullable: true })
  // emergencyContactNumber?: string;

  // @Property({ nullable: true })
  // emergencyContactEmail?: string;

  // @Property({ nullable: true })
  // emergencyContactRelationship?: string;

  // @Property({ nullable: true })
  // emergencyContactLivingTogether?: string;

  // @Property({ columnType: 'datetime', nullable: true })
  // tr8DisclosuresAgreedAt?: Date;

  // @Property({ nullable: true })
  // selfiePath?: string;

  // @Property({ nullable: true })
  // proofOfAddressPath?: string;

  // @Property({ nullable: true })
  // officePhoneNumber?: string;

  @Property({ nullable: true })
  riskScore?: number;

  @Property({ nullable: true })
  riskLevel?: string;

  // @Property({ columnType: 'json', nullable: true })
  // riskRubricJson?: Record<string, any>;

  // @Property({ columnType: 'datetime', nullable: true })
  // riskRubricRunAt?: Date;

  // @Property({ columnType: 'json', nullable: true })
  // ktpPathRekognitionResultJson?: Record<string, any>;

  // @Property({ columnType: 'datetime', nullable: true })
  // ktpPathRekognitionRunAt?: Date;

  // @Property({ columnType: 'json', nullable: true })
  // ktpBackPathTextractResultJson?: Record<string, any>;

  // @Property({ columnType: 'datetime', nullable: true })
  // ktpBackPathTextractRunAt?: Date;

  // @Property({ columnType: 'json', nullable: true })
  // proofOfAddressPathTextractResultJson?: Record<string, any>;

  // @Property({ columnType: 'datetime', nullable: true })
  // proofOfAddressPathTextractRunAt?: Date;

  // @Property({ nullable: true })
  // addressMatchesDocument?: boolean;

  // @Property({ columnType: 'json', nullable: true })
  // addressMatchesDocumentRubricJson?: Record<string, any>;

  // @Property({ nullable: true })
  // nameMatchesDocument?: boolean;

  // @Property({ columnType: 'json', nullable: true })
  // nameMatchesDocumentRubricJson?: Record<string, any>;

  // @Property({ columnType: 'datetime', nullable: true })
  // createdAt?: Date;

  // @Property({ columnType: 'datetime', nullable: true })
  // updatedAt?: Date;

  // @Property({ columnType: 'datetime', nullable: true })
  // dropoffNudgerEmailSentAt?: Date;

  // @Property({ nullable: true })
  // spouseName?: string;

  // @Property({ nullable: true })
  // emergencyContactAddress?: string;

  // @Property({ columnType: 'json', nullable: true })
  // assetsInvested?: Record<string, any>;

  // @Property({ columnType: 'json', nullable: true })
  // portfolioBreakdown?: Record<string, any>;

  // @Property({ nullable: true })
  // portfolioSize?: string;

  // @Property({ columnType: 'json', nullable: true })
  // investmentDecision?: Record<string, any>;

  // @Property({ nullable: true })
  // tradeFrequency?: string;

  // @Property({ nullable: true })
  // investmentHorizon?: string;

  // @Property({ nullable: true })
  // investorType?: string;

  // @Property({ nullable: true })
  // customerId?: string;}
}
