interface Auth0UserRes {
  created_at: string;
  email: string;
  email_verified: boolean;
  family_name: string;
  given_name: string;
  identities: {
    connection: string;
    user_id: string;
    provider: string;
    isSocial: boolean;
    access_token?: string;
    expires_in?: number;
  }[];
  name: string;
  nickname: string;
  picture: string;
  updated_at: string;
  user_id: string;
  last_login: string;
  last_ip: string;
  logins_count: number;
  blocked: boolean;
}

interface Auth0ChangePasswordEmailRes {
  message: string;
  status: number;
}

export type { Auth0UserRes, Auth0ChangePasswordEmailRes };
