import { IStorageSeeder } from '../../StorageSeeder';
import { StorageService } from '../../../src/infra/services/storage.service';

class StoreSeeder implements IStorageSeeder {
  async seed(client: StorageService): Promise<void> {
    client.listObjects();
  }
}

export { StoreSeeder };
