import { Module, forwardRef } from '@nestjs/common';
import { NoteDataMapper } from './adapters/database/note.mapper';
import { NoteApiV1Mapper } from './adapters/api/v1/note.mapper';
import { NoteRepository } from './adapters/database/note.repository';
import { NoteService } from './domain/note.service';
import { UsersModule } from '../users/users.module';
import { RolesModule } from '../roles/roles.module';
import { CustomersModule } from 'src/customers/customers.module';
import { NoteCommentService } from './domain/note-comment.service';
import { NoteCommentRepository } from './adapters/database/note-comment.repository';
import { NoteCommentDataMapper } from './adapters/database/note-comment.mapper';
import { CommentReactionService } from './domain/comment-reaction.service';
import { CommentReactionDataMapper } from './adapters/database/comment-reaction.mapper';
import { CommentReactionRepository } from './adapters/database/comment-reaction.repository';
import { NoteCommentApiV1Mapper } from './adapters/api/v1/note-comment.mapper';
import { CommentReactionApiV1Mapper } from './adapters/api/v1/comment-reaction.mapper';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    forwardRef(() => CustomersModule),
    RolesModule,
  ],
  providers: [
    NoteDataMapper,
    NoteApiV1Mapper,
    NoteRepository,
    NoteService,
    NoteCommentDataMapper,
    NoteCommentRepository,
    NoteCommentService,
    NoteCommentApiV1Mapper,
    CommentReactionDataMapper,
    CommentReactionRepository,
    CommentReactionService,
    CommentReactionApiV1Mapper,
  ],
  controllers: [],
  exports: [
    NoteDataMapper,
    NoteApiV1Mapper,
    NoteRepository,
    NoteService,
    NoteCommentDataMapper,
    NoteCommentRepository,
    NoteCommentService,
    NoteCommentApiV1Mapper,
    CommentReactionDataMapper,
    CommentReactionRepository,
    CommentReactionService,
    CommentReactionApiV1Mapper,
  ],
})
export class NotesModule {}
