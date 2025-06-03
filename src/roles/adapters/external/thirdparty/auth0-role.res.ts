interface Auth0RoleRes {
  id: string;
  name: string;
  description: string;
}

interface Auth0PermissionRes {
  permission_name: string;
  description: string;
  resource_server_name: string;
  resource_server_identifier: string;
  sources: {
    source_id: string;
    source_name: string;
    source_type: string;
  }[];
}

interface ResourceServerRes {
  id: string;
  name: string;
  identifier: string;
  allow_offline_access: boolean;
  skip_consent_for_verifiable_first_party_clients: boolean;
  token_lifetime: number;
  token_lifetime_for_web: number;
  signing_alg: string;
  scopes: {
    value: string;
    description: string;
  }[];
  enforce_policies: boolean;
  token_dialect: string;
}

export type { Auth0RoleRes, Auth0PermissionRes, ResourceServerRes };
