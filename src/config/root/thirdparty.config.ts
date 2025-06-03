import { IsBoolean, IsNumber, IsString } from 'class-validator';

// Doppler doesnt support camelCase
export class GtiConfig {
  @IsString()
  base_url!: string;

  @IsString()
  client_id!: string;

  @IsString()
  secret!: string;
}

export class AlpacaConfig {
  @IsString()
  base_url!: string;

  @IsString()
  client_id!: string;

  @IsString()
  secret!: string;
}

export class Auth0Config {
  @IsString()
  domain!: string;

  @IsString()
  app_authentication_public_key!: string;

  @IsString()
  api_client_id!: string;

  @IsString()
  api_client_secret!: string;

  @IsString()
  auth0_system_api_audience!: string;

  @IsString()
  gopulse_application_client_id!: string;

  @IsString()
  gopulse_application_secret!: string;

  @IsString()
  gopulse_api_id!: string;

  @IsString()
  gopulse_api_audience!: string;

  @IsString()
  db_connection_name!: string;
}

export class ChatwootConfig {
  @IsString()
  base_url!: string;

  @IsString()
  token!: string;

  @IsBoolean()
  with_credentials!: boolean;

  @IsString()
  credentials!: 'include' | 'omit' | 'same-origin';

  @IsNumber()
  inbox_id!: number;

  @IsNumber()
  account_id!: number;
}

export class GopulseConfig {
  @IsString()
  base_url!: string;
}

export class WhatsappConfig {
  @IsNumber()
  business_account_id!: number;

  @IsString()
  bearer_token!: string;

  @IsString()
  base_url!: string;

  @IsString()
  api_version!: string;

  @IsString()
  application_id!: string;

  @IsString()
  application_secret!: string;
}
