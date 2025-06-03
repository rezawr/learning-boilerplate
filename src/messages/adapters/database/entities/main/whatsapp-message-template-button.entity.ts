import { Entity, Enum, ManyToOne, PrimaryKey, Property } from '@mikro-orm/core';
import { BaseEntity } from 'src/common/base.entity';
import { WhatsappMessageTemplateComponentEntity } from './whatsapp-message-template-component.entity';

export enum ButtonType {
  PHONE_NUMBER = 'PHONE_NUMBER',
  URL = 'URL',
  QUICK_REPLY = 'QUICK_REPLY',
}

@Entity({ tableName: 'whatsapp_message_template_button' })
export class WhatsappMessageTemplateButtonEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => WhatsappMessageTemplateComponentEntity)
  whatsappMessageComponent!: WhatsappMessageTemplateComponentEntity;

  @Enum(() => ButtonType)
  type!: ButtonType;

  @Property()
  text!: string;

  @Property({ nullable: true })
  value?: string;
}
