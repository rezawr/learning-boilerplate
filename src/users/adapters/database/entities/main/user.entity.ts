import {
  Entity,
  PrimaryKey,
  Property,
  Collection,
  OneToMany,
  StringType,
  OneToOne,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { v4 } from 'uuid';
import { NoteEntity } from 'src/notes/adapters/database/entities/main/note.entity';
import { ChatwootAgentEntity } from 'src/messages/adapters/database/entities/main/chatwoot-agent.entity';

@Entity({ tableName: 'user' })
export class UserEntity extends BaseEntity {
  @PrimaryKey({ type: StringType })
  id: string = v4();

  @OneToMany(() => NoteEntity, note => note.user)
  notes = new Collection<NoteEntity>(this);

  @OneToOne(() => ChatwootAgentEntity, chatwootAgent => chatwootAgent.user, {
    nullable: true,
  })
  chatwootAgent?: ChatwootAgentEntity;

  @Property()
  name!: string;

  @Property({ nullable: true })
  firstName!: string;

  @Property({ nullable: true })
  lastName!: string;

  @Property()
  email!: string;

  @Property({ nullable: true })
  status!: string;

  @Property({ nullable: true })
  whatsappNumber!: string;

  @Property({ nullable: true })
  whatsappUrlLink!: string;

  @Property({ nullable: true })
  backgroundImageS3Path!: string;

  @Property({ nullable: true })
  homecardImageS3Path!: string;

  @Property({ nullable: true })
  invitedAt!: Date;

  @Property({ nullable: true })
  joinedAt!: Date;

  @Property({ default: false })
  isDarkMode!: boolean;
}
