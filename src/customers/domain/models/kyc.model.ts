class Kyc {
  kycPrincipal: KycPrincipal;

  constructor(kycPrincipal: KycPrincipal) {
    this.kycPrincipal = kycPrincipal;
  }
}

class KycPrincipal {
  constructor(
    readonly id: number,
    readonly record: KycRecord,
  ) {}
}

class KycRecord {
  constructor(
    // Approved or Rejected
    // public isApproved: boolean,
    // public approvedBy: string | null,
    // public approvedAt: Date | null,
    // public approvalReason: string | null,
    // public rejectedBy: string | null,
    // public rejectedAt: Date | null,
    // public rejectionReason: string | null,

    // Personal Info
    public firstName: string | null,
    public lastName: string | null,
    public phoneNumber: string | null,
    public dateOfBirth: string | null,
    public placeOfBirth: string | null,
    // public citizenship: string | null,
    public gender: string | null,
    public maritalStatus: string | null,
    // public motherMaidenName: string | null,        // Unused

    // Address
    // public domicileAddress: string | null,
    // public domicileAddressDetail: string | null,   // Unused
    public dwCity: string | null,
    public dwProvince: string | null,
    // public dwPostalCode: string | null,            // Unused
    public dwCountry: string | null,
    public homeOwnershipStatus: string | null,
    // public homeValueNjop: string | null,           // Unused

    // Documents
    // public idType: string | null,
    // public ktpPath: string | null,
    // public ktpBackPath: string | null,
    // public selfiePath: string | null,
    // public proofOfAddressPath: string | null,

    // Employment
    // public employmentStatus: string | null,
    // public otherEmploymentDescription: string | null,
    // public position: string | null,
    // public employerName: string | null,
    // public employmentYears: string | null,
    // public employerIndustry: string | null,
    // public previousJobYears: string | null,
    // public employerCountry: string | null,
    // public employerAddress: string | null,
    // public employerCity: string | null,
    // public employerProvince: string | null,

    // Financial Info
    // public annualIncome: string | null,
    // public additionalAnnualIncome: string | null,
    public sourceOfWealth: string | null,
    public investmentObjective: string | null,
    public investmentExperience: string | null,
    // public riskTolerance: string | null,                // Unused
    // public liquidNetWorth: string | null,               // Unused
    // public totalNetWorth: string | null,                // Unused
    // public taxIdType: string | null,                    // Unused
    // public otherTaxIdentificationNumbers: string | null,    // Unused

    // Valbury
    // public employedByBroker: string | null,                   // Unused
    // public haveLargeSharesAtUsPublicCompany: string | null,   // Unused
    // public usPublicCompanyNames: string | null,               // Unused
    // public isPoliticallyExposed: string | null,               // Unused
    // public politicallyExposedPersonNames: string | null,      // Unused
    // public ktpNumber: string | null,
    // public npwpNumber: string | null,               // Unused
    // public npwpPath: string | null,                 // Unused
    // public signaturePath: string | null,            // Unused
    // public tr8DisclosuresAgreedAt: Date | null,     // Unused

    // Emergency
    // public emergencyContactName: string | null,
    // public emergencyContactLastName: string | null,
    // public emergencyContactNumber: string | null,
    // public emergencyContactEmail: string | null,
    // public emergencyContactRelationship: string | null,
    // public emergencyContactLivingTogether: string | null,

    // Kyc Check
    // public ktpPathRekognitionResultJson: Record<string, any>,
    // public ktpPathRekognitionRunAt: Date | null,
    // public ktpBackPathTextractResultJson: Record<string, any>,
    // public ktpBackPathTextractRunAt: Date | null,
    // public proofOfAddressPathTextractResultJson: Record<string, any>,
    // public proofOfAddressPathTextractRunAt: Date | null,
    // public addressMatchesDocument: boolean,
    // public addressMatchesDocumentRubricJson: Record<string, any>,
    // public nameMatchesDocument: boolean,
    // public nameMatchesDocumentRubricJson: Record<string, any>,

    // Others
    // public officePhoneNumber: string | null,
    // public dropoffNudgerEmailSentAt: Date | null,
    // public spouseName: string | null,
    // public emergencyContactAddress: string | null,

    // Investment
    // public assetsInvested: Record<string, any>,
    // public portfolioBreakdown: Record<string, any>,
    // public portfolioSize: string | null,
    // public investmentDecision: Record<string, any>,
    // public tradeFrequency: string | null,
    // public investmentHorizon: string | null,
    // public investorType: string | null,

    // Risk
    // public riskRubricJson: Record<string, any>,
    // public riskRubricRunAt: Date | null,
    public riskScore: number | null,
    public riskLevel: string | null,
  ) {}

  get fullName(): string | null {
    if (!this.firstName && !this.lastName) {
      return null;
    }
    return `${this.firstName} ${this.lastName}`.trim();
  }
}

export { Kyc, KycPrincipal, KycRecord };
