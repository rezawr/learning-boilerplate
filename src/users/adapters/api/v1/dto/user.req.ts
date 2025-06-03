import { IsOptional, Max, Min, IsEmail, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

enum RM_IMAGE_NAME {
  BACKGROUND_IMAGE = 'background_image',
  HOMECARD_IMAGE = 'homecard_image',
}

class CreateUserReq {
  @Min(1)
  @Max(256)
  auth0_id!: string;

  @Min(1)
  @Max(256)
  name!: string;

  @Min(1)
  @Max(256)
  first_name!: string;

  @Min(1)
  @Max(256)
  last_name!: string;

  @IsEmail()
  email!: string;

  @Min(1)
  @Max(256)
  status!: string;

  @IsOptional()
  @Min(1)
  @Max(256)
  whatsapp_number?: string;

  @IsOptional()
  @Min(1)
  @Max(256)
  whatsapp_url_link?: string;
}

class PatchUserReq {
  @IsOptional()
  @Length(1, 256)
  name?: string;

  @IsOptional()
  @Length(1, 256)
  first_name?: string;

  @IsOptional()
  @Length(1, 256)
  last_name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @Length(1, 256)
  status?: string;

  @IsOptional()
  is_dark_mode?: boolean;

  @IsOptional()
  @Length(1, 256)
  invited_at?: string;

  @IsOptional()
  @Length(1, 256)
  joined_at?: string;

  @IsOptional()
  @Length(1, 256)
  whatsapp_number?: string;

  @IsOptional()
  @Length(1, 256)
  whatsapp_url_link?: string;
}

class UserFilterRequest {
  @IsOptional()
  @Length(1, 256)
  auth0_id?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}

class FirstOrCreateUserReq {
  filters!: UserFilterRequest;
  properties!: CreateUserReq;
}

class RmUploadImageReq {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;

  @ApiProperty({ type: 'string', enum: ['background_image', 'homecard_image'] })
  name!: RM_IMAGE_NAME;
}

class AssignRoleReq {
  @Length(1, 256)
  role_id!: string;
}

// Deprecate this (Remove it)
class SearchNoteReq {
  @IsOptional()
  customerId?: number;

  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number = 50;

  @IsOptional()
  @Min(0)
  skip?: number = 0;
}

export {
  CreateUserReq,
  PatchUserReq,
  UserFilterRequest,
  FirstOrCreateUserReq,
  RmUploadImageReq,
  AssignRoleReq,
  SearchNoteReq,
};
