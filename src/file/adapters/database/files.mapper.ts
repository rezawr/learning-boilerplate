import { Injectable } from '@nestjs/common';
import { Type, FilesEntity } from './entities/main/files.entity';
import {
  File,
  FilePrincipal,
  FileRecord,
} from 'src/file/domain/models/files.model';

@Injectable()
export class FileMapper {
  toEntity(domain: FileRecord): FilesEntity {
    const entity = new FilesEntity();
    entity.type = domain.type as Type;
    entity.fileType = domain.fileType;
    entity.internalUrl = domain.internalUrl;
    entity.externalUrl = domain.externalUrl;

    return entity;
  }

  toPrincipal(entity: FilesEntity): FilePrincipal {
    const record = new FileRecord(
      entity.type,
      entity.fileType,
      entity.internalUrl,
      entity.externalUrl,
    );

    return new FilePrincipal(entity.id, record);
  }

  toDomain(principal: FilePrincipal, fileUrl: string): File {
    return new File(principal, fileUrl);
  }
}
