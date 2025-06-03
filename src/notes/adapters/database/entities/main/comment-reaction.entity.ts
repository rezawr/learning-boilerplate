import { Entity, ManyToOne, PrimaryKey, Property } from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { NoteCommentEntity } from './note-comment.entity';
import { v4 } from 'uuid';

@Entity({ tableName: 'comment_reaction' })
export class CommentReactionEntity extends BaseEntity {
  @PrimaryKey()
  id: string = v4();

  @ManyToOne(() => UserEntity)
  user!: UserEntity;

  @ManyToOne(() => NoteCommentEntity)
  comment!: NoteCommentEntity;

  @Property({ type: 'text' })
  emoji!: string;

  @Property({ nullable: true })
  deletedAt?: Date;
}
