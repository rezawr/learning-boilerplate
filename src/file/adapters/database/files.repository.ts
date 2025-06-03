import { Inject, Injectable } from '@nestjs/common';
import { IFileRepository } from 'src/file/domain/files.repository';
import { FilePrincipal, FileRecord } from 'src/file/domain/models/files.model';
import { FileMapper } from './files.mapper';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from 'src/constants';
import { EntityManager } from '@mikro-orm/postgresql';
import { FilesEntity } from './entities/main/files.entity';

@Injectable()
export class FileRepository implements IFileRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(FileMapper)
    readonly mapper: FileMapper,
  ) {}

  async create(domain: FileRecord): Promise<FilePrincipal> {
    const data = this.mapper.toEntity(domain);

    this.db.create(FilesEntity, data);
    this.db.persist(data);
    await this.db.flush();

    return this.mapper.toPrincipal(data);
  }

  async get(id: string): Promise<FilePrincipal | null> {
    const file = await this.db.findOne(FilesEntity, id);

    if (!file) return null;

    return this.mapper.toPrincipal(file);
  }
}
