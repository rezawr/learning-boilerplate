import {
  Collection,
  Entity,
  ManyToMany,
  OneToOne,
  PrimaryKey,
  Property,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { KycEntity } from './kyc.entity';
import { LabelEntity } from './label.entity';

@Entity({ tableName: 'users' })
export class CustomerEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  @ManyToMany(() => LabelEntity, 'customers', {
    pivotTable: 'label_user',
    joinColumn: 'user_id',
    inverseJoinColumn: 'label_id',
    owner: true,
  })
  labels = new Collection<LabelEntity>(this);

  @OneToOne(() => KycEntity, kyc => kyc.user, { nullable: true })
  kyc?: KycEntity;

  // @OneToMany(() => UserStockPositionEntity, (stockPosition) => stockPosition.user, { lazy: true })
  // stockPositions = new Collection<UserStockPositionEntity>(this);

  @Property()
  name!: string;

  @Property()
  firstName!: string | null;

  @Property()
  lastName!: string | null;

  @Property()
  email!: string | null;

  // @Property()
  // emailVerifiedAt!: Date | null;

  @Property()
  phoneNumber!: string | null;

  // @Property()
  // phoneNumberVerifiedAt!: Date | null;

  // @Property()
  // password!: string | null;

  // @Property()
  // cashBalance!: number | null;

  // @Property()
  // portfolioBalance!: number | null;

  @Property()
  accountStatus!: string | null;

  @Property()
  gotradeAccountNumber!: string | null;

  @Property()
  active!: boolean;

  // @Property()
  // notes!: string | null;

  // @Property()
  // drivewealthUsername!: string | null;

  // @Property()
  // drivewealthPassword!: string | null;

  // @Property()
  // drivewealthUserId!: string | null;

  // @Property()
  // drivewealthAccountNumber!: string | null;

  // @Property()
  // drivewealthAccountId!: string | null;

  // @Property()
  // wallexUserId!: string | null;

  // @Property()
  // rapydWalletUuid!: string | null;

  // @Property()
  // rapydSenderUuid!: string | null;

  // @Property()
  // drivewealthUserCreatedAt!: Date | null;

  // @Property()
  // drivewealthAccountCreatedAt!: Date | null;

  // @Property()
  // drivewealthAccountApprovedAt!: Date | null;

  // @Property()
  // bcaVirtualAccountNumber!: string | null;

  // @Property()
  // pendingKycApproval!: boolean | null;

  // @Property()
  // pendingDocUpload!: boolean | null;

  // @Property({ default: true })
  // allowedToTrade!: boolean;

  // @Property()
  // kycCompletedAt!: Date | null;

  // @Property()
  // kycCompletedIpAddress!: string | null;

  // @Property()
  // kycApprovedAt!: Date | null;

  // @Property()
  // firstDepositCompletedAt!: Date | null;

  // @Property()
  // firstDepositSkippedAt!: Date | null;

  // @Property()
  // firstTradeCompletedAt!: Date | null;

  // @Property()
  // firstTradeSkippedAt!: Date | null;

  // @Property()
  // profilePicPath!: string | null;

  // @Property()
  // notificationsViaEmail!: boolean | null;

  // @Property()
  // notificationsViaPhone!: boolean | null;

  // @Property()
  // notificationsViaPush!: boolean | null;

  // @Property()
  // referralCode!: string | null;

  // @Property()
  // uuid!: string | null;

  // @Property()
  // firebaseDeviceToken!: string | null;

  // @Property()
  // commitAmountUsd!: number | null;

  // @Property()
  // kycSubmittedAt!: Date | null;

  // @Property()
  // kycDocsSubmittedAt!: Date | null;

  // @Property()
  // lastOpenedAppAt!: Date | null;

  // @Property()
  // appBuildNumber!: number | null;

  // @Property()
  // appPlatform!: string | null;

  // @Property()
  // lastIpAddress!: string | null;

  // @Property()
  // referralGroup!: string | null;

  // @Property()
  // guestUuid!: string | null;

  // @Property()
  // rememberToken!: string | null;

  // @Property()
  // resetPasswordToken!: string | null;

  // @Property()
  // resetPasswordTokenSentAt!: Date | null;

  // @Property()
  // appleAuthId!: string | null;

  // @Property()
  // appleAuthMaskedEmail!: string | null;

  // @Property()
  // stripeId!: string | null;

  // @Property()
  // trialEndsAt!: Date | null;

  // @Property()
  // cardBrand!: string | null;

  // @Property()
  // cardLastFour!: string | null;

  // @Property()
  // onfidoApplicantUuid!: string | null;

  // @Property()
  // inviteTokenApprovedAt!: Date | null;

  // @Property()
  // inviteTokenRequestedAt!: Date | null;

  // @Property()
  // inviteTokenId!: number | null;

  // @Property()
  // tradeCount!: number | null;

  // @Property()
  // lastTradedAt!: Date | null;

  // @Property()
  // depositCount!: number | null;

  // @Property()
  // lastDepositedAt!: Date | null;

  // @Property()
  // tags!: Record<string, any> | null;

  @Property({ nullable: true })
  alpacaUserId!: string | null;

  // @Property()
  // alpacaAccountNumber!: string | null;

  // @Property()
  // gotradeRestrictTrade!: boolean | null;

  // @Property()
  // createdAt = new Date();

  // @Property({ onUpdate: () => new Date() })
  // updatedAt = new Date();

  // @Property()
  // userFirstPutMoneyAt!: Date | null;

  // @Property()
  // allowedToTradeAt!: Date | null;

  // @Property()
  // alpacaUserEmail!: string | null;

  // @Property()
  // intercomContactId!: string | null;

  // @Property()
  // rapydCountryThreeCode!: string | null;

  // @Property()
  // agreedToIncentivizedReferralTermsAt!: Date | null;

  // @Property({ default: false })
  // isOnboardingQuestionsRequired!: boolean;

  // @Property()
  // onboardingQuestionsRequiredAt!: Date | null;

  // @Property()
  // onboardingQuestionsSubmittedAt!: Date | null;

  // @Property()
  // deviceId!: string | null;

  // @Property({ default: "en" })
  // preferredLocale!: string;

  // @Property()
  // onboardingQuestionsApprovedAt!: Date | null;

  // @Property()
  // onboardingQuestionsRejectedAt!: Date | null;

  // @Property({ default: "USD" })
  // preferredCurrency!: string;
}
