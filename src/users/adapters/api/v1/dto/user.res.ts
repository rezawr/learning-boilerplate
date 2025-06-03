class UserPrincipalRes {
  readonly id!: string;
}

class UserRes {
  id!: string;
  name!: string;
  firstName!: string;
  lastName!: string;
  email!: string;
  status!: string;
  isDarkMode!: boolean;
  invitedDate!: string;
  joinedDate!: string;
  whatsappNumber?: string;
  whatsappUrlLink?: string;
  backgroundImageS3Path?: string;
  homecardImageS3Path?: string;
  roles?: UserRoleRes[];
  permissions?: UserPermissionRes[];
}

class UserRoleRes {
  id!: string;
  name!: string;
  description!: string;
}

class UserPermissionRes {
  permission!: string;
  description!: string;
}

class ClientInformationRes {
  rm_id!: string;
  customer_id!: number;
  customer_name!: string;
}

export { UserRes, UserPrincipalRes, UserRoleRes, ClientInformationRes };
