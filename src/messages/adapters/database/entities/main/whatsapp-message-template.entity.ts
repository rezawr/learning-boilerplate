import {
  Cascade,
  Collection,
  Entity,
  Enum,
  OneToMany,
  PrimaryKey,
  Property,
  TextType,
  Unique,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { WhatsappMessageTemplateComponentEntity } from './whatsapp-message-template-component.entity';
import { WhatsappMessageEntity } from './whatsapp-message.entity';

export enum Status {
  APPROVED = 'APPROVED',
  PENDING = 'PENDING',
  REJECTED = 'REJECTED',
  ON_REQUEST = 'ON_REQUEST',
}

export enum Category {
  AUTHENTICATION = 'AUTHENTICATION',
  MARKETING = 'MARKETING',
  UTILITY = 'UTILITY',
}

export enum Language {
  id = 'id',
  en_US = 'en_US',
}

@Entity({ tableName: 'whatsapp_message_template' })
@Unique({ properties: ['category', 'name', 'language'] })
export class WhatsappMessageTemplateEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  @OneToMany(
    () => WhatsappMessageTemplateComponentEntity,
    component => component.whatsappMessageTemplate,
    {
      cascade: [Cascade.PERSIST, Cascade.REMOVE],
    },
  )
  messageComponents = new Collection<WhatsappMessageTemplateComponentEntity>(
    this,
  );

  @OneToMany(() => WhatsappMessageEntity, message => message.messageTemplate, {
    cascade: [Cascade.PERSIST, Cascade.REMOVE],
  })
  message = new Collection<WhatsappMessageEntity>(this);

  @Property()
  whatsappMessageTemplateId!: string;

  @Enum(() => Status)
  status!: Status;

  @Enum(() => Category)
  category!: Category;

  @Property({ type: TextType, length: 512 })
  name!: string;

  @Enum(() => Language)
  language!: Language;

  @Property()
  allowCategoryChange!: boolean;
}
