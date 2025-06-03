import {
  Cascade,
  Collection,
  Entity,
  Enum,
  OneToMany,
  PrimaryKey,
  Property,
} from '@mikro-orm/core';
import { BaseEntity } from 'src/common/base.entity';
import { WhatsappMessageTemplateComponentEntity } from 'src/messages/adapters/database/entities/main/whatsapp-message-template-component.entity';
import { v4 } from 'uuid';

export enum Type {
  WHATSAPP_TEMPLATE = 'whatsapp_template',
}

@Entity({ tableName: 'files' })
export class FilesEntity extends BaseEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @OneToMany(
    () => WhatsappMessageTemplateComponentEntity,
    component => component.file,
    {
      cascade: [Cascade.PERSIST, Cascade.REMOVE],
    },
  )
  messageComponents = new Collection<WhatsappMessageTemplateComponentEntity>(
    this,
  );

  // The type of which service/module used the entity
  @Enum(() => Type)
  type!: Type;

  // The type of the file. currently used document, image, video but not limited to those scope.
  @Property()
  fileType!: string;

  // URL for accessing the file within the internal application.
  @Property()
  internalUrl!: string;

  // Optional URL for accessing the file if it is stored in an external (third-party) service.
  @Property({ nullable: true })
  externalUrl?: string;
}
