class FileRecord {
  constructor(
    readonly type: string,
    readonly fileType: string,
    readonly internalUrl: string,
    public externalUrl?: string,
  ) {}
}

class FilePrincipal {
  constructor(
    readonly id: string,
    readonly record: FileRecord,
  ) {}
}

class File {
  constructor(
    readonly principal: FilePrincipal,
    readonly fileUrl: string,
  ) {}
}

export { FileRecord, FilePrincipal, File };
