class Role {
  constructor(readonly principal: RolePrincipal) {}
}

enum USER_ROLES {
  RM = 'RM',
  MANAGER = 'Manager',
}

class RolePrincipal {
  constructor(
    readonly id: string,
    readonly record: RoleRecord,
  ) {}
}

class RoleRecord {
  constructor(
    public name: string,
    public description: string,
  ) {}
}

export { Role, RolePrincipal, RoleRecord, USER_ROLES };
