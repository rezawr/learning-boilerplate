import { SearchOptions } from 'src/common/utils.repository';
import {
  RecipientsRecord,
  RecipientsPrincipal,
  PaginatedRecipientsPrincipal,
} from './models/recipients.model';
import { RecipientsEntity } from '../adapters/database/entities/main/recipients.entity';

interface IRecipientsRepository {
  get(id: string): Promise<RecipientsPrincipal | null>;

  create(recipients: RecipientsRecord): Promise<RecipientsPrincipal>;

  search(
    options: SearchOptions<RecipientsEntity>,
  ): Promise<PaginatedRecipientsPrincipal>;
}

export type { IRecipientsRepository };
