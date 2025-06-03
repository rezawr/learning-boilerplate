interface BaseMessage {
  meta: Meta;
  id: number;
  messages: Message[];
  account_id: number;
  uuid: string;
  additional_attributes: ContentAttributes;
  agent_last_seen_at: number;
  assignee_last_seen_at: number;
  can_reply: boolean;
  contact_last_seen_at: number;
  custom_attributes: ContentAttributes;
  inbox_id: number;
  labels: any[];
  muted: boolean;
  snoozed_until?: any;
  status: string;
  created_at: number;
  timestamp: number;
  first_reply_created_at: number;
  unread_count: number;
  last_non_activity_message: Message;
  last_activity_at: number;
  priority?: any;
  waiting_since: number;
}
interface Message {
  id: number;
  content: string;
  account_id: number;
  inbox_id: number;
  conversation_id: number;
  message_type: number;
  created_at: number;
  updated_at: string;
  private: boolean;
  status: string;
  source_id?: any;
  content_type: string;
  content_attributes: ContentAttributes;
  sender_type: string;
  sender_id: number;
  external_source_ids: ContentAttributes;
  additional_attributes: AdditionalAttributes2;
  processed_message_content: string;
  sentiment: ContentAttributes;
  conversation: Conversation;
  sender: Sender2;
}
interface Sender2 {
  id: number;
  name: string;
  available_name: string;
  avatar_url: string;
  type: string;
  availability_status: string;
  thumbnail: string;
}
interface Conversation {
  assignee_id: number;
  unread_count: number;
  last_activity_at: number;
  contact_inbox: ContactInbox;
}
interface ContactInbox {
  source_id: string;
}
interface AdditionalAttributes2 {
  template_params: TemplateParams;
}
interface TemplateParams {
  name: string;
  category: string;
  language: string;
  processed_params: ContentAttributes;
}
interface ContentAttributes {}
interface Meta {
  sender: Sender;
  channel: string;
  assignee: Assignee;
  hmac_verified: boolean;
}
interface Assignee {
  id: number;
  account_id: number;
  availability_status: string;
  auto_offline: boolean;
  confirmed: boolean;
  email: string;
  available_name: string;
  name: string;
  role: string;
  thumbnail: string;
}
interface Sender {
  additional_attributes: AdditionalAttributes;
  availability_status: string;
  email: string;
  id: number;
  name: string;
  phone_number: string;
  identifier: string;
  thumbnail: string;
  custom_attributes: CustomAttributes;
  created_at: number;
}
interface CustomAttributes {
  gopulse_user_url: string;
  gotrade_account_number: string;
}
interface AdditionalAttributes {
  city: string;
  country: string;
  description: string;
  company_name: string;
  country_code: string;
  social_profiles: SocialProfiles;
}
interface SocialProfiles {
  github: string;
  twitter: string;
  facebook: string;
  linkedin: string;
  instagram: string;
}

export type { BaseMessage };
