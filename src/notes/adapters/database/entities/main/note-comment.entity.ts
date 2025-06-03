import {
  Cascade,
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryKey,
  Property,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { CommentReactionEntity } from './comment-reaction.entity';
import { NoteEntity } from './note.entity';
import { v4 } from 'uuid';

@Entity({ tableName: 'note_comment' })
export class NoteCommentEntity extends BaseEntity {
  @PrimaryKey()
  id: string = v4();

  @ManyToOne(() => UserEntity)
  user!: UserEntity;

  @ManyToOne(() => NoteEntity, { cascade: [Cascade.PERSIST, Cascade.REMOVE] })
  note!: NoteEntity;

  @Property()
  commentIdentifier!: string;

  @Property()
  startPosition!: number;

  @Property()
  endPosition!: number;

  @OneToMany(() => NoteCommentEntity, 'parentCommentId')
  replies = new Collection<NoteCommentEntity, NoteCommentEntity>(this);

  @OneToMany(() => CommentReactionEntity, emoji => emoji.comment, {
    orphanRemoval: false,
  })
  emojis = new Collection<CommentReactionEntity, NoteCommentEntity>(this);

  @Property({ type: 'text', nullable: true })
  content!: string;

  @Property()
  isResolved: boolean = false;

  // Parent relationship for replies
  @ManyToOne(() => NoteCommentEntity, { nullable: true })
  parentCommentId?: NoteCommentEntity;

  @Property({ nullable: true })
  deletedAt?: Date;
}
