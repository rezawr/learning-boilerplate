class RolePrincipalRes {
  readonly id!: string;
  readonly name!: string;
  readonly description!: string;
}

class RoleRes {
  readonly principal!: RolePrincipalRes;
}

export { RoleRes, RolePrincipalRes };
