import { HttpException, Inject, Injectable } from '@nestjs/common';
import { Note, NoteRecord, PaginatedNote } from './models/note.model';
import { INoteRepository } from './note.repository';
import { NoteRepository } from '../adapters/database/note.repository';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import {
  CustomerProfileAndKycService,
  ICustomerProfileAndKyc,
} from 'src/customers/domain/customer-profile-kyc.service';
import { Temporal } from '@js-temporal/polyfill';

interface INoteService {
  search(
    limit?: number,
    offset?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<PaginatedNote>;

  get(id: string): Promise<Note | null>;

  create(userPrincipal: UserPrincipal, props: NoteRecord): Promise<Note>;

  update(id: string, props: NoteRecord): Promise<Note>;

  delete(id: string): Promise<void>;

  softDelete(id: string): Promise<Note | null>;
}

@Injectable()
class NoteService implements INoteService {
  constructor(
    @Inject(NoteRepository) private readonly repo: INoteRepository,
    @Inject(CustomerProfileAndKycService)
    private readonly customerProfileKycService: ICustomerProfileAndKyc,
  ) {}

  async create(userPrincipal: UserPrincipal, props: NoteRecord): Promise<Note> {
    const note = await this.repo.create(userPrincipal, props);

    const noteWithCustomerName = await this.getNotesCustomerName([note]);
    return noteWithCustomerName[0];
  }

  async delete(id: string): Promise<void> {
    return this.repo.delete(id);
  }

  async softDelete(id: string): Promise<Note | null> {
    const note = await this.repo.get(id);
    if (note == null) return null;
    const deletedNote = { ...note.principal.record };
    deletedNote.deletedAt = Temporal.Now.instant();
    return this.repo.update(id, deletedNote);
  }

  async get(id: string): Promise<Note | null> {
    const note = await this.repo.get(id);
    if (note == null) return null;

    const noteWithCustomerName = await this.getNotesCustomerName([note]);
    return noteWithCustomerName[0];
  }

  async search(
    limit?: number,
    offset?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<PaginatedNote> {
    const newFilters = { ...filters };
    if (!newFilters.deletedAt) newFilters.deletedAt = null;
    const notes = await this.repo.search(limit, offset, newFilters, orderBy);

    const notesWithCustomerName = await this.getNotesCustomerName(notes.data);

    return {
      pageNumber: notes.pageNumber,
      pageSize: notes.pageSize,
      totalPages: notes.totalPages,
      totalRecords: notes.totalRecords,
      data: notesWithCustomerName,
    };
  }

  async update(id: string, props: NoteRecord): Promise<Note> {
    return this.repo.update(id, props);
  }

  private async getNotesCustomerName(notes: Note[]): Promise<Note[]> {
    const res: Note[] = [];
    const customerNameMap: any = {};
    for (const note of notes) {
      const customerId = note.principal.record.customerId;
      if (customerId && !customerNameMap[customerId]) {
        const customerProfile =
          await this.customerProfileKycService.getCustomerProfileAndKyc(
            note.principal.record.customerId,
          );
        if (customerProfile == null)
          throw new HttpException('Customer not found', 404);
        customerNameMap[customerId] =
          customerProfile.gtiCustomerPrincipal.record.name;
      }
      if (customerId) {
        note.principal.record.customerName = customerNameMap[customerId];
      }
      res.push(note);
    }
    return res;
  }
}

export { NoteService, INoteService };
