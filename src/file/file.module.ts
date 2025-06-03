import { Module } from '@nestjs/common';
import { FilesV1Controller } from './adapters/api/v1/files.controller';
import { FileService } from './domain/files.service';
import { MetaRepository } from './adapters/external/meta.repository';
import { FileMapper } from './adapters/database/files.mapper';
import { FileRepository } from './adapters/database/files.repository';
import { FileApiV1Mapper } from './adapters/api/v1/files.mapper';

@Module({
  imports: [],
  controllers: [FilesV1Controller],
  exports: [
    FileService,

    MetaRepository,
    FileRepository,

    FileMapper,
    FileApiV1Mapper,
  ],
  providers: [
    FileService,

    MetaRepository,
    FileRepository,

    FileMapper,
    FileApiV1Mapper,
  ],
})
export class FilesModule {}
