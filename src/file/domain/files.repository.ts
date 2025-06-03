import { FilePrincipal, FileRecord } from './models/files.model';

interface IFileRepository {
  create(domain: FileRecord): Promise<FilePrincipal>;
  get(id: string): Promise<FilePrincipal | null>;
}

export { IFileRepository };
