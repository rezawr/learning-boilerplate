import { Injectable } from '@nestjs/common';
import { CreateNoteReq } from './dto/note.req';
import {
  Note,
  NoteRecord,
  PaginatedNote,
} from '../../../domain/models/note.model';
import { NoteRes, NoteResWithComments, PaginatedNoteRes } from './dto/note.res';
import { Temporal } from '@js-temporal/polyfill';

@Injectable()
export class NoteApiV1Mapper {
  fromCreateReq(req: CreateNoteReq): NoteRecord {
    return {
      topic: req.topic,
      content: req.content,
      categories: req.categories,
      createdAt: req.created_at
        ? Temporal.Instant.from(req.created_at)
        : Temporal.Now.instant(),
      createdBy: req.created_by ? req.created_by : '',
      updatedAt: req.updated_at
        ? Temporal.Instant.from(req.updated_at)
        : Temporal.Now.instant(),
      updatedBy: req.updated_by ? req.updated_by : '',
      customerId: req.customer_id,
    };
  }

  fromUpdateReq(req: CreateNoteReq): NoteRecord {
    return {
      topic: req.topic,
      content: req.content,
      categories: req.categories,
      createdAt: req.created_at
        ? Temporal.Instant.from(req.created_at)
        : Temporal.Now.instant(),
      createdBy: req.created_by ? req.created_by : '',
      updatedAt: req.updated_at
        ? Temporal.Instant.from(req.updated_at)
        : Temporal.Now.instant(),
      updatedBy: req.updated_by ? req.updated_by : '',
      customerId: req.customer_id,
    };
  }

  toRes(domain: Note): NoteRes {
    const notePrincipal = domain.principal;
    return {
      id: notePrincipal.id,
      topic: notePrincipal.record.topic,
      content: notePrincipal.record.content,
      categories: notePrincipal.record.categories,
      created_at: notePrincipal.record.createdAt.toString(),
      created_by: notePrincipal.record.createdBy,
      updated_at: notePrincipal.record.updatedAt.toString(),
      updated_by: notePrincipal.record.updatedBy,
      customer_id: notePrincipal.record.customerId,
      customer_name: notePrincipal.record.customerName,
    };
  }

  toPaginatedRes(notes: PaginatedNote): PaginatedNoteRes {
    return {
      page_number: notes.pageNumber,
      page_size: notes.pageSize,
      total_pages: notes.totalPages,
      total_records: notes.totalRecords,
      data: notes.data.map((note: Note) => this.toRes(note)),
    };
  }

  toResWithComments(domain: Note): NoteResWithComments {
    const notePrincipal = domain.principal;
    return {
      id: notePrincipal.id,
      topic: notePrincipal.record.topic,
      content: notePrincipal.record.content,
      categories: notePrincipal.record.categories,
      created_at: notePrincipal.record.createdAt.toString(),
      created_by: notePrincipal.record.createdBy,
      updated_at: notePrincipal.record.updatedAt.toString(),
      updated_by: notePrincipal.record.updatedBy,
      customer_id: notePrincipal.record.customerId,
      customer_name: notePrincipal.record.customerName,
      comments: notePrincipal.record.comments,
    };
  }
}
