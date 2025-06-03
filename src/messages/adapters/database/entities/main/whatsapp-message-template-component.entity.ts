import {
  Cascade,
  Collection,
  Entity,
  Enum,
  ManyToOne,
  OneToMany,
  PrimaryKey,
  Property,
  TextType,
} from '@mikro-orm/core';
import { BaseEntity } from 'src/common/base.entity';
import { WhatsappMessageTemplateEntity } from './whatsapp-message-template.entity';
import { WhatsappMessageTemplateButtonEntity } from './whatsapp-message-template-button.entity';
import { FilesEntity } from 'src/file/adapters/database/entities/main/files.entity';

export enum Type {
  HEADER = 'HEADER',
  BODY = 'BODY',
  FOOTER = 'FOOTER',
  BUTTONS = 'BUTTONS',
}

export enum Format {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  DOCUMENT = 'DOCUMENT',
}

@Entity({ tableName: 'whatsapp_message_template_component' })
export class WhatsappMessageTemplateComponentEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => WhatsappMessageTemplateEntity)
  whatsappMessageTemplate!: WhatsappMessageTemplateEntity;

  @OneToMany(
    () => WhatsappMessageTemplateButtonEntity,
    component => component.whatsappMessageComponent,
    {
      cascade: [Cascade.PERSIST, Cascade.REMOVE],
    },
  )
  messageButtons = new Collection<WhatsappMessageTemplateButtonEntity>(this);

  @Enum(() => Type)
  type!: Type;

  @Property({ type: TextType, length: 1024 })
  text!: string;

  @Property({ nullable: true })
  example?: string[];

  @Enum({ items: () => Format, nullable: true })
  format?: Format;

  @ManyToOne(() => FilesEntity, { nullable: true })
  file?: FilesEntity;
}
