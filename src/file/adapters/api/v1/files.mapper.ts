import { Injectable } from '@nestjs/common';
import { File as Domain } from 'src/file/domain/models/files.model';
import { FileRes } from './dto/files.response';

@Injectable()
export class FileApiV1Mapper {
  toRes(domain: Domain): FileRes {
    return {
      id: domain.principal.id,
      type: domain.principal.record.type,
      fileType: domain.principal.record.fileType,
      internal_url: domain.fileUrl,
      external_url: !domain.principal.record.externalUrl
        ? null
        : domain.principal.record.externalUrl,
    };
  }
}
