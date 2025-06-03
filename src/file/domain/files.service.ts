import { Inject, Injectable } from '@nestjs/common';
import { MetaRepository } from '../adapters/external/meta.repository';
import { File } from '@nest-lab/fastify-multer';
import { FileRecord, File as Domain } from './models/files.model';
import { FileRepository } from '../adapters/database/files.repository';
import { IFileRepository } from './files.repository';
import { stores } from 'src/constants';
import { StorageService } from 'src/infra/services/storage.service';
import { FileMapper } from '../adapters/database/files.mapper';
import { Type } from '../adapters/database/entities/main/files.entity';

interface IFileService {
  create(file: File, type: string): Promise<Domain>;
  get(id: string): Promise<Domain>;
}
@Injectable()
class FileService implements IFileService {
  expiry: number;
  method: string;
  constructor(
    @Inject(stores.STORAGE)
    private readonly storageService: StorageService,
    @Inject(MetaRepository)
    readonly metaRepo: MetaRepository,
    @Inject(FileRepository)
    readonly dbRepo: IFileRepository,
    @Inject(FileMapper)
    readonly mapper: FileMapper,
  ) {
    this.expiry = 500;
    this.method = 'GET';
  }

  async create(file: File, type: string): Promise<Domain> {
    const timestamp = Date.now();
    const path: string = `${type}/${timestamp}_${file.originalname}`;
    // const path: string = `testing_${file.originalname}`;

    if (!file.buffer) throw new Error('no buffer file');
    const info = await this.storageService.putObject(path, file.buffer);
    if (!info) throw new Error('upload file to s3 is fail');

    const internalUrl: string = path;
    const props = new FileRecord(type, file.mimetype, internalUrl);
    if (type == Type.WHATSAPP_TEMPLATE) {
      // upload to meta
      const res = await this.metaRepo.uploadFile(file);
      const externalUrl = res.h;

      props.externalUrl = externalUrl;
    }

    const principal = await this.dbRepo.create(props);
    const url = await this.getFileUrl(path);
    const domain = this.mapper.toDomain(principal, url);

    return domain;
  }

  async get(id: string): Promise<Domain> {
    const res = await this.dbRepo.get(id);
    if (!res)
      throw new Error(`File with id ${id} is not found in the database`);

    const url = await this.getFileUrl(res.record.internalUrl);
    const domain = this.mapper.toDomain(res, url);

    return domain;
  }

  async getFileUrl(path: string): Promise<string> {
    const timestamp = Date.now();
    const url = await this.storageService.presignedUrl(
      this.method,
      path,
      this.expiry,
      {},
      new Date(timestamp),
    );

    return url;
  }
}

export { FileService, IFileService };
