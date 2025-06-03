import { IsString, Length } from 'class-validator';

class AuthReq {
  @Length(1, 256)
  username!: string;

  @Length(1, 256)
  password!: string;
}

class Auth0Req {
  @IsString()
  client_id!: string;

  @IsString()
  client_secret!: string;

  @IsString()
  audience!: string;

  @IsString()
  grant_type!: string;
}

export { AuthReq, Auth0Req };
