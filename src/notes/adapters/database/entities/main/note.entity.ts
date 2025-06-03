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
import { v4 } from 'uuid';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { NoteCommentEntity } from './note-comment.entity';

@Entity({ tableName: 'note' })
export class NoteEntity extends BaseEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => UserEntity)
  user!: UserEntity;

  @OneToMany(() => NoteCommentEntity, 'note', {
    cascade: [Cascade.PERSIST, Cascade.REMOVE],
  })
  comments = new Collection<NoteCommentEntity>(this);

  @Property({ type: 'text', nullable: true })
  topic!: string;

  @Property({ type: 'text', nullable: true })
  content!: string;

  @Property({ nullable: true })
  categories!: string[];

  @Property({ nullable: true })
  customerId?: number;

  @Property()
  createdBy!: string;

  @Property()
  updatedBy!: string;

  @Property({ nullable: true })
  deletedAt?: Date;
}
