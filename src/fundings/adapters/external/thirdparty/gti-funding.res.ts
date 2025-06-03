interface GtiFundingsHistoryRes {
  deposits: GtiDepositHistoryRes[];
  withdrawals: GtiWithdrawalHistoryRes[];
  totalDeposit: number;
  totalWithdrawal: number;
  netDeposit: number;
}

interface GtiDepositHistoryRes {
  depositId: number;
  date: string;
  date_time_mysql: string;
  amount: string;
  transactionType: string;
  isFailed: boolean;
  friendlyStatus: string;
  status: string;
  summary: string;
  failureReason: string;
  progressTitle: string;
  progressDescription: string;
  iconURL: string;
  flowType: string;
  deposit: GtiDepositDetail;
}

interface GtiWithdrawalHistoryRes {
  withdrawalRequestId: number;
  date: string;
  date_time_mysql: string;
  amount: number;
  transactionType: string;
  friendlyStatus: string;
  isFailed: boolean;
  status: string;
  summary: string;
  progressTitle: string;
  progressDescription: string;
  iconURL: string;
  userWithdrawalRequest: GtiWithdrawalDetail;
}

interface GtiDepositDetail {
  id: number;
  user_id: number;
  date: string;
  confirmed_at: string;
  deposit_method: string;
  status: string;
  fixed_side: string;
  source_currency: string;
  source_amount: string;
  target_currency: string;
  target_amount: string;
  exchange_rate: string;
  supplier_code: string;
  supplier_transaction_reference_number: string;
  payment_instruction_json: PaymentInstruction;
  payment_instruction_view_model_json: InstructionViewModel[];
  expires_at: string | null;
  payment_supplier_created_at: string;
  payment_supplier_completed_at: string;
  payment_supplier_status: string;
  payout_supplier_transaction_reference_number: string;
  payout_supplier_status: string;
  payout_supplier_created_at: string;
  payout_supplier_completed_at: string;
  recipient: string;
  recipient_receipt_id: string;
  recipient_receipt_at: string;
  created_at: string;
  updated_at: string;
  payment_supplier_fee: string;
  original_booked_amount: string | null;
  gotrade_revenue_usd: string;
  is_instant_deposit: number;
  downstream_instant_deposit_reference_id: string;
  deleted_at: string | null;
  downstream_instant_deposit_requested_at: string;
  downstream_instant_deposit_receipt_id: string;
  downstream_instant_deposit_status: string;
  notes: string | null;
  is_opt_in_for_instant_deposit: string | null;
  supplier_fee_payable: string | null;
  exchange_rate_from_rapyd: string;
  exchange_rate_rapyd_spread_from_mid_market: string;
  exchange_rate_target_spread_from_mid_market: string;
  kbi_payment_va_number: string | null;
  kbi_payment_merchant_ref_code: string | null;
  kbi_withdraw_sequence_number: string | null;
  kbi_withdraw_business_date: string | null;
  kbi_withdraw_status: string | null;
  kbi_payment_received_at: string | null;
  kbi_withdraw_transferred_at: string | null;
  kbi_withdraw_completed_at: string | null;
  xendit_payment_reference_id: string;
  xendit_disburse_refund_id: string | null;
  xendit_ewallet_refund_id: string | null;
  payment_supplier_pay_code: string;
  kbi_payment_transaction_id: string | null;
  rapyd_payment_transaction_id: string | null;
  imf_alpaca_instant_transfer_id: string | null;
  kbi_fee_idr: string | null;
  kbi_fee_usd_estimated: string | null;
  bank_processing_fee_idr: string | null;
  bank_processing_fee_usd_estimated: string | null;
  net_source_amount_idr: string | null;
  exchange_rate_gotrade_spread_from_mid_market: string | null;
  imf_kbi_payout_transaction_id: string | null;
  friendly_status: string;
  friendly_name: string;
  instruction_pills: InstructionPill[];
  icon_url: string;
  is_failed: boolean;
  estimated_payout_supplier_completed_at: string;
}

interface PaymentInstruction {
  bankName: string;
  payeeName: string;
  headerText: string;
  virtualAccountNumber: string | null;
  rapydVirtualAccountNumber: string;
}

interface InstructionViewModel {
  body: string | null;
  title: string;
}

interface InstructionPill {
  title: string;
  body: string;
  iconURL?: string;
}

interface GtiWithdrawalDetail {
  id: number;
  reference_number: string;
  user_bank_account_id: number;
  amount: string;
  currency_code: string;
  requested_at: string;
  exported_at: string | null;
  is_cancelled: number; // Might want to consider making this boolean if it represents true/false.
  notes: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  downstream_transaction_requested_at: string;
  downstream_transaction_executed_at: string;
  downstream_counterparty: string;
  downstream_counterparty_receipt_id: string;
  downstream_request_via: string;
  downstream_request_id: string;
  user_acknowledge_receipt_at: string | null;
  payout_supplier: string | null;
  payout_supplier_id: number | null;
  payout_supplier_status: string | null;
  payout_supplier_created_at: string | null;
  payout_supplier_completed_at: string | null;
  finops_approved_at: string;
  refund_receipt_id: string | null;
  refund_requested_at: string | null;
  fixed_fee_usd: string;
  target_currency_code: string;
  target_amount: string;
  fixed_fee_money_transaction_id: number;
  fx_fee_jnlc_requested_at: string | null;
  fx_fee_jnlc_request_receipt: string | null;
  fx_fee_jnlc_executed_at: string | null;
  fx_fee_jnlc_execution_receipt: string | null;
  fx_spread_usd_revenue: string | null;
  laravel_through_key: number;
  friendly_status: string;
  fx_rate: string;
  user_bank_account: UserBankAccount;
}

interface UserBankAccount {
  id: number;
  user_id: number;
  bank_name: string;
  bank_account_number: string;
  bank_swift_code: string;
  bank_address: string;
  bank_zip_code: string | null;
  bank_country: string;
  currency_code: string;
  additional_instructions: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  alpaca_id: string | null;
  bank_state_province: string | null;
  bank_city: string | null;
  hidden_at: string | null;
  customer_id: string;
  is_local_withdrawal_available: boolean;
  withdrawal_currency_code: string;
  bank_icon_url: string;
  user: User;
}

interface User {
  id: number;
  name: string;
  first_name: string;
  last_name: string;
  email: string;
  email_verified_at: string | null;
  phone_number: string;
  phone_number_verified_at: string | null;
  cash_balance: string;
  portfolio_balance: string;
  active: number; // Or boolean, based on actual use case.
  notes: string | null;
  account_status: string;
  gotrade_account_number: string;
  drivewealth_user_id: string | null;
  drivewealth_account_number: string | null;
  drivewealth_account_id: string | null;
  drivewealth_user_created_at: string | null;
  drivewealth_account_created_at: string | null;
  drivewealth_account_approved_at: string | null;
  wallex_password: string | null;
  wallex_user_id: string | null;
  wallex_account_id: string | null;
  rapyd_wallet_uuid: string | null;
  rapyd_sender_uuid: string | null;
  bca_virtual_account_number: string | null;
  pending_kyc_approval: number; // Or boolean
  pending_doc_upload: number; // Or boolean
  allowed_to_trade: number; // Or boolean
  kyc_completed_at: string;
  kyc_completed_ip_address: string;
  kyc_approved_at: string;
  first_deposit_completed_at: string | null;
  first_deposit_skipped_at: string;
  first_trade_completed_at: string | null;
  first_trade_skipped_at: string;
  profile_pic_path: string | null;
  notifications_via_email: number; // Or boolean
  notifications_via_phone: number; // Or boolean
  notifications_via_push: number; // Or boolean
  referral_code: string;
  firebase_device_token: string | null;
  uuid: string;
  commit_amount_usd: number;
  last_opened_app_at: string;
  app_build_number: number;
  app_platform: string;
  last_ip_address: string;
  referral_group: string | null;
  guest_uuid: string;
  kyc_submitted_at: string;
  kyc_docs_submitted_at: string | null;
  onfido_applicant_uuid: string;
  invite_token_requested_at: string;
  invite_token_approved_at: string;
  invite_token_used: string | null;
  trade_count: number;
  last_traded_at: string | null;
  deposit_count: number;
  last_deposited_at: string | null;
  alpaca_user_id: string;
  alpaca_account_number: string;
  gotrade_restrict_trade: string | null;
  created_at: string;
  updated_at: string;
  trial_ends_at: string | null;
  user_first_put_money_at: string | null;
  allowed_to_trade_at: string;
  alpaca_user_email: string | null;
  intercom_contact_id: string;
  rapyd_country_three_code: string | null;
  agreed_to_incentivized_referral_terms_at: string | null;
  is_onboarding_questions_required: number; // Or boolean
  onboarding_questions_required_at: string | null;
  onboarding_questions_submitted_at: string | null;
  device_id: string;
  preferred_locale: string;
  onboarding_questions_approved_at: string | null;
  onboarding_questions_rejected_at: string | null;
  preferred_currency: string;
  customer_id: string;
}

export type {
  GtiFundingsHistoryRes,
  GtiDepositHistoryRes,
  GtiWithdrawalHistoryRes,
};
