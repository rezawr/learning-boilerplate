class PermissionRecord {
  constructor(
    public permissionName: string,
    public description: string,
    public resourceServerName: string,
    public resourceServerIdentifier: string,
    public sources: PermissionSourceRecord[],
  ) {}
}

class PermissionSourceRecord {
  constructor(
    public sourceId: string,
    public sourceName: string,
    public sourceType: string,
  ) {}
}

export { PermissionRecord, PermissionSourceRecord };
