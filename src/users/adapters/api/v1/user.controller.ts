import {
  Body,
  Controller,
  Get,
  HttpException,
  Inject,
  Param,
  Post,
  Query,
  UseGuards,
  Req,
  Delete,
  Put,
  UseInterceptors,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Patch,
  UploadedFile,
} from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { IUserService, UserService } from '../../../domain/user.service';
import { UserApiV1Mapper } from './user.mapper';
import {
  AssignRoleReq,
  PatchUserReq,
  RmUploadImageReq,
  SearchNoteReq,
} from './dto/user.req';
import { UserRes, UserRoleRes } from './dto/user.res';
import {
  assignRoleReqSchema,
  noteAdvanceQueryReqSchema,
  patchUserReqSchema,
  searchNoteReqSchema,
} from './dto/user.zod';
import {
  CreateCommentReactionReq,
  CreateNoteCommentReq,
  CreateNoteReq,
  NoteAdvanceQuery,
  UpdateNoteCommentReq,
  createNoteQueryFilter,
} from 'src/notes/adapters/api/v1/dto/note.req';
import {
  CommentReactionRes,
  NoteCommentRes,
  NoteRes,
  PaginatedNoteRes,
} from 'src/notes/adapters/api/v1/dto/note.res';
import {
  createCommentReactionReqSchema,
  createNoteCommentReqSchema,
  createNoteReqSchema,
  updateNoteCommentReqSchema,
  updateNoteReqSchema,
} from 'src/notes/adapters/api/v1/dto/note.zod';
import { NoteService, INoteService } from 'src/notes/domain/note.service';
import { NoteApiV1Mapper } from 'src/notes/adapters/api/v1/note.mapper';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Permissions } from 'src/authorization/permissions.decorator';
import { AuthenticatedRequest } from 'src/authorization/authorization.types';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { File, FileInterceptor } from '@nest-lab/fastify-multer';
import { NoteCommentApiV1Mapper } from 'src/notes/adapters/api/v1/note-comment.mapper';
import {
  INoteCommentService,
  NoteCommentService,
} from 'src/notes/domain/note-comment.service';
import { CommentReactionApiV1Mapper } from 'src/notes/adapters/api/v1/comment-reaction.mapper';
import {
  CommentReactionService,
  ICommentReactionService,
} from 'src/notes/domain/comment-reaction.service';
import { NoteEntity } from 'src/notes/adapters/database/entities/main/note.entity';
import {
  createDescriptionDecoratorForNotes,
  createEntityOrmOptions,
} from './helper';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@Controller({ version: '1', path: 'users' })
export class UserV1Controller {
  constructor(
    @Inject(UserService)
    private readonly service: IUserService,
    @Inject(UserApiV1Mapper)
    private readonly mapper: UserApiV1Mapper,
    @Inject(NoteService)
    private readonly noteService: INoteService,
    @Inject(NoteCommentService)
    private readonly noteCommentService: INoteCommentService,
    @Inject(CommentReactionService)
    private readonly commentReactionService: ICommentReactionService,
    @Inject(NoteApiV1Mapper)
    private readonly noteApiMapper: NoteApiV1Mapper,
    @Inject(NoteCommentApiV1Mapper)
    private readonly noteCommentApiMapper: NoteCommentApiV1Mapper,
    @Inject(CommentReactionApiV1Mapper)
    private readonly commentReactionApiMapper: CommentReactionApiV1Mapper,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
  ) {}

  @Permissions('read:users')
  @ApiTags('Users')
  @Get()
  async list(): Promise<UserRes[]> {
    const users = await this.service.list();
    return users.map(user => this.mapper.toRes(user));
  }

  @Permissions('read:users')
  @ApiTags('Users')
  @Get('me')
  async profile(@Req() request: AuthenticatedRequest): Promise<UserRes> {
    this.logger.info(`Retrieving user profile`);

    const id = request.subjectId;
    const user = await this.service.profile(id);
    if (user != null) return this.mapper.toRes(user);
    throw new HttpException('User not found', 404);
  }

  @Permissions('update:users')
  @ApiTags('Users')
  @Patch('me')
  async update(
    @Req() request: AuthenticatedRequest,
    @Body() body: PatchUserReq,
  ): Promise<UserRes> {
    this.logger.info(`Updating user profile`);
    const result = patchUserReqSchema.safeParse(body);
    if (!result.success) throw result.error;

    const id = request.subjectId;
    const user = await this.service.get(id);

    if (!user) throw new HttpException('User not found', 404);

    const updatedPrincipal = this.mapper.fromPatchReq(user.principal, body);

    const newPrincipal = await this.service.update(id, updatedPrincipal.record);
    return this.mapper.principalToRes(newPrincipal);
  }

  @Permissions('update:users')
  @ApiTags('Users')
  @Post('me/upload_photo')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: RmUploadImageReq,
  })
  async upload(
    @Req() request: AuthenticatedRequest,
    @Body() rmUploadImageReq: RmUploadImageReq,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 50000000 }),
          new FileTypeValidator({ fileType: 'image/png' }),
        ],
      }),
    )
    file: File,
  ): Promise<UserRes> {
    this.logger.info(`Uploading photos`);
    const userId = request.subjectId;
    const filename = rmUploadImageReq.name;
    const response = await this.service.uploadImage(userId, filename, file);

    return this.mapper.principalToRes(response);
  }

  @Permissions('read:user_roles')
  @ApiTags('User Roles')
  @Get('me/roles')
  public async getRoles(
    @Req() request: AuthenticatedRequest,
  ): Promise<UserRoleRes[]> {
    this.logger.info(`Retrieving user roles`);

    const id = request.subjectId;
    const roles = await this.service.getRoles(id);
    return roles.map(role => this.mapper.toRoleRes(role));
  }

  @Permissions('create:user_roles')
  @ApiTags('User Roles')
  @Post('me/roles')
  public async assignRole(
    @Req() request: AuthenticatedRequest,
    @Body() requestBody: AssignRoleReq,
  ): Promise<void> {
    this.logger.info(`Assigning role to user`, requestBody);

    const id = request.subjectId;
    const result = assignRoleReqSchema.safeParse(requestBody);
    if (!result.success) throw result.error;

    await this.service.assignRole(id, result.data.role_id);
  }

  @Permissions('create:user_notes')
  @ApiTags('User Notes')
  @Post('me/notes')
  async createNote(
    @Req() request: AuthenticatedRequest,
    @Body() body: CreateNoteReq,
  ): Promise<NoteRes> {
    const id = request.subjectId;
    const result = createNoteReqSchema.safeParse(body);
    if (!result.success)
      throw new HttpException(`Model Validation Failed ${result.error}`, 400);
    const domain = this.noteApiMapper.fromCreateReq(body);

    const user = await this.service.get(id);
    if (user == null) throw new HttpException('User not found', 404);
    const note = await this.noteService.create(user.principal, domain);
    return this.noteApiMapper.toRes(note);
  }

  // Deprecate this
  @Permissions('read:user_notes')
  @ApiTags('User Notes')
  @Get('me/notes')
  async getNotes(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchNoteReq,
  ): Promise<NoteRes[]> {
    const id = request.subjectId;
    const result = searchNoteReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const user = await this.service.get(id);
    if (user == null) throw new HttpException('User not found', 404);

    const filters: any = {
      user: id,
    };
    if (query.customerId) filters.customerId = query.customerId;

    const notes = await this.noteService.search(
      query.limit,
      query.skip,
      filters,
    );

    return notes.data.map(note => this.noteApiMapper.toRes(note));
  }

  @Permissions('read:user_notes')
  @ApiTags('User Notes')
  @ApiOperation({
    description: createDescriptionDecoratorForNotes(),
  })
  @Get('me/notes/v2')
  async getNotesV2(
    @Req() request: AuthenticatedRequest,
    @Query() query: NoteAdvanceQuery,
  ): Promise<PaginatedNoteRes> {
    const id = request.subjectId;
    const result = noteAdvanceQueryReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;

    const options: any = createEntityOrmOptions<NoteEntity>(
      orderBy,
      page,
      limit,
    );

    const user = await this.service.get(id);
    if (user == null) throw new HttpException('User not found', 404);

    const filters: any = {
      $and: [{ user: id }],
    };
    if (query.customerId) {
      filters.$and.push({ customerId: query.customerId });
    }
    if (query.filters) {
      const queryFilters = createNoteQueryFilter(query.filters);
      filters.$and.push(...queryFilters);
    }

    const notes = await this.noteService.search(
      options.limit,
      options.offset,
      filters,
      options.orderBy,
    );

    return this.noteApiMapper.toPaginatedRes(notes);
  }

  @Permissions('read:user_notes')
  @ApiTags('User Notes')
  @Get('me/notes/:note_id')
  async getNoteDetail(
    @Req() request: AuthenticatedRequest,
    @Param('note_id') note_id: string,
  ): Promise<NoteRes> {
    const id = request.subjectId;

    const user = await this.service.get(id);
    if (user == null) throw new HttpException('User not found', 404);

    const note = await this.noteService.get(note_id);
    if (note == null) throw new HttpException('Note not found', 404);

    return this.noteApiMapper.toResWithComments(note);
  }

  @Permissions('update:user_notes')
  @ApiTags('User Notes')
  @Put('me/notes/:note_id')
  async updateNote(
    @Param('note_id') note_id: string,
    @Body() body: CreateNoteReq,
  ): Promise<NoteRes> {
    const result = updateNoteReqSchema.safeParse(body);
    if (!result.success)
      throw new HttpException(`Model Validation Failed ${result.error}`, 400);
    const domain = this.noteApiMapper.fromUpdateReq(body);
    const note = await this.noteService.update(note_id, domain);
    return this.noteApiMapper.toRes(note);
  }

  @Permissions('delete:user_notes')
  @ApiTags('User Notes')
  @Delete('me/notes/:note_id')
  async softDeleteNote(@Param('note_id') note_id: string): Promise<void> {
    await this.noteService.softDelete(note_id);
  }

  @Permissions('create:user_note_comments')
  @ApiTags('User Note Comments')
  @Post('me/notes/:note_id/comments')
  async createNoteComment(
    @Req() request: AuthenticatedRequest,
    @Body() body: CreateNoteCommentReq,
    @Param('note_id') note_id: string,
  ): Promise<NoteCommentRes> {
    const id = request.subjectId;
    const result = createNoteCommentReqSchema.safeParse(body);
    if (!result.success)
      throw new HttpException(`Model Validation Failed ${result.error}`, 400);
    const domain = this.noteCommentApiMapper.fromCreateReq(body);

    const user = await this.service.get(id);
    if (user == null) throw new HttpException('User not found', 404);

    const note = await this.noteService.get(note_id);
    if (note == null) throw new HttpException('Note not found', 404);

    const noteComment = await this.noteCommentService.create(
      user.principal,
      note.principal,
      domain,
    );
    return this.noteCommentApiMapper.toRes(noteComment);
  }

  @Permissions('read:user_note_comments')
  @ApiTags('User Note Comments')
  @Get('me/notes/:note_id/comments')
  async getNoteComments(
    @Req() request: AuthenticatedRequest,
    @Param('note_id') note_id: string,
  ): Promise<NoteCommentRes[]> {
    const id = request.subjectId;
    const user = await this.service.get(id);
    if (user == null) throw new HttpException('User not found', 404);

    const noteComments = await this.noteCommentService.getCommentsByNoteId(
      note_id,
    );

    return noteComments.map(noteComment =>
      this.noteCommentApiMapper.toRes(noteComment),
    );
  }

  @Permissions('update:user_note_comments')
  @ApiTags('User Note Comments')
  @Patch('me/notes/:note_id/comments/:comment_id')
  async updateNoteComment(
    @Param('note_id') note_id: string,
    @Param('comment_id') comment_id: string,
    @Body() body: UpdateNoteCommentReq,
  ): Promise<NoteCommentRes> {
    const result = updateNoteCommentReqSchema.safeParse(body);
    if (!result.success)
      throw new HttpException(`Model Validation Failed ${result.error}`, 400);

    const note = await this.noteService.get(note_id);
    if (note == null) throw new HttpException('Note not found', 404);

    const oldNoteComment = await this.noteCommentService.get(comment_id);
    if (oldNoteComment == null)
      throw new HttpException('Note Comment not found', 404);

    const domain = this.noteCommentApiMapper.fromUpdatePatchReq(
      body,
      oldNoteComment,
    );

    const noteComment = await this.noteCommentService.update(
      comment_id,
      domain,
    );
    return this.noteCommentApiMapper.toRes(noteComment);
  }

  @Permissions('delete:user_note_comments')
  @ApiTags('User Note Comments')
  @Delete('me/notes/:note_id/comments/:comment_id')
  async deleteNoteComment(
    @Param('note_id') note_id: string,
    @Param('comment_id') comment_id: string,
  ): Promise<void> {
    const note = await this.noteService.get(note_id);
    if (note == null) throw new HttpException('Note not found', 404);

    const noteComment = await this.noteCommentService.get(note_id);
    if (noteComment == null)
      throw new HttpException('Note Comment not found', 404);

    await this.noteCommentService.softDelete(comment_id);
  }

  @Permissions('create:user_comment_reactions')
  @ApiTags('User Note Comment Reactions')
  @Post('me/notes/:note_id/comments/:comment_id/reactions')
  async createCommentReaction(
    @Req() request: AuthenticatedRequest,
    @Body() body: CreateCommentReactionReq,
    @Param('note_id') note_id: string,
    @Param('comment_id') comment_id: string,
  ): Promise<CommentReactionRes> {
    const id = request.subjectId;
    const result = createCommentReactionReqSchema.safeParse(body);
    if (!result.success)
      throw new HttpException(`Model Validation Failed ${result.error}`, 400);
    const domain = this.commentReactionApiMapper.fromCreateReq(body);

    const user = await this.service.get(id);
    if (user == null) throw new HttpException('User not found', 404);

    const note = await this.noteService.get(note_id);
    if (note == null) throw new HttpException('Note not found', 404);

    const noteComment = await this.noteCommentService.get(comment_id);
    if (noteComment == null)
      throw new HttpException('Note Comment not found', 404);

    const commentReaction = await this.commentReactionService.create(
      user.principal,
      noteComment.principal,
      domain,
    );
    return this.commentReactionApiMapper.toRes(commentReaction);
  }

  @Permissions('update:user_comment_reactions')
  @ApiTags('User Note Comment Reactions')
  @Patch('me/notes/:note_id/comments/:comment_id/reactions/:reaction_id')
  async updateCommentReaction(
    @Param('note_id') note_id: string,
    @Param('comment_id') comment_id: string,
    @Param('reaction_id') reaction_id: string,
    @Body() body: CreateCommentReactionReq,
  ): Promise<CommentReactionRes> {
    const result = createCommentReactionReqSchema.safeParse(body);
    if (!result.success)
      throw new HttpException(`Model Validation Failed ${result.error}`, 400);

    const domain = this.commentReactionApiMapper.fromCreateReq(body);

    const note = await this.noteService.get(note_id);
    if (note == null) throw new HttpException('Note not found', 404);

    const noteComment = await this.noteCommentService.get(comment_id);
    if (noteComment == null)
      throw new HttpException('Note Comment not found', 404);

    const oldCommentReaction = await this.commentReactionService.get(
      reaction_id,
    );
    if (oldCommentReaction == null)
      throw new HttpException('Comment Reaction not found', 404);

    const commentReaction = await this.commentReactionService.update(
      reaction_id,
      domain,
    );

    return this.commentReactionApiMapper.toRes(commentReaction);
  }

  @Permissions('delete:user_comment_reactions')
  @ApiTags('User Note Comment Reactions')
  @Delete('me/notes/:note_id/comments/:comment_id/reactions/:reaction_id')
  async deleteCommentReaction(
    @Param('note_id') note_id: string,
    @Param('comment_id') comment_id: string,
    @Param('reaction_id') reaction_id: string,
  ): Promise<void> {
    const note = await this.noteService.get(note_id);
    if (note == null) throw new HttpException('Note not found', 404);

    const noteComment = await this.noteCommentService.get(comment_id);
    if (noteComment == null)
      throw new HttpException('Note Comment not found', 404);

    const commentReaction = await this.commentReactionService.get(reaction_id);
    if (commentReaction == null)
      throw new HttpException('Comment Reaction not found', 404);

    await this.commentReactionService.softDelete(reaction_id);
  }
}
