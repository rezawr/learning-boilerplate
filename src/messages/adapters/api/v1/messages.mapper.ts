import { Inject, Injectable } from '@nestjs/common';
import { CreateWhatsappTemplate } from './dto/messages.req';
import {
  TemplateComponentButtonRecord,
  TemplateComponentRecord,
  TemplatePrincipal,
  TemplateRecord,
} from 'src/messages/domain/models/whatsapp-template.model';
import {
  Category,
  Language,
  Status,
} from '../../database/entities/main/whatsapp-message-template.entity';
import {
  MessageRecipientsRes,
  MessageRes,
  MessageTemplateRes,
} from './dto/messages.res';
import {
  Format,
  Type,
} from '../../database/entities/main/whatsapp-message-template-component.entity';
import {
  Message,
  RecipientPrincipal,
} from 'src/messages/domain/models/message.model';
import { FileApiV1Mapper } from 'src/file/adapters/api/v1/files.mapper';

@Injectable()
export class MessagesApiV1Mapper {
  constructor(
    @Inject(FileApiV1Mapper)
    private fileMapper: FileApiV1Mapper,
  ) {}

  fromWhatsappTemplateCreateReq(req: CreateWhatsappTemplate): TemplateRecord {
    const messageComponents: TemplateComponentRecord[] = [];

    req.template_components.forEach(val => {
      let exampleText: string[] = [];
      if (val.type == 'HEADER') {
        exampleText = val.example_text?.header_text ?? [];
      } else if (val.type == 'BODY') {
        exampleText = val.example_text?.body_text ?? [];
      }

      const buttonComponents: TemplateComponentButtonRecord[] = [];
      if (val.buttons) {
        val.buttons.forEach(item => {
          const button = new TemplateComponentButtonRecord(
            item.type,
            item.text,
            item.phone_number,
            item.url,
          );

          buttonComponents.push(button);
        });
      }

      const component = new TemplateComponentRecord(
        val.type,
        val.text,
        val.format,
        exampleText,
      );

      if (buttonComponents.length > 0) {
        component.buttons = buttonComponents;
      }

      if (val.example_text?.header_handle) {
        component.fileId = val.example_text.header_handle;
      }

      messageComponents.push(component);
    });

    return {
      status: Status.ON_REQUEST,
      name: req.name,
      category: req.category as Category,
      language: req.language as Language,
      allowCategoryChange: req.allow_category_change ?? true,
      messageComponents: messageComponents,
    };
  }

  toWhatsappTemplateResp(domain: TemplatePrincipal): MessageTemplateRes {
    if (!domain.id) {
      throw new Error('domain does not have id');
    }

    return {
      id: domain.id,
      name: domain.record.name,
      whatsapp_message_template_id: domain.whatsappMessageTemplateId,
      status: domain.record.status,
      category: domain.record.category,
      language: domain.record.language,
      allow_category_change: domain.record.allowCategoryChange,
      message_components: domain.record.messageComponents.map(item => ({
        text: item.text,
        type: item.type as Type,
        example: item.example,
        format: item.format as Format,
        buttons: item.buttons?.map(btn => ({
          text: btn.text,
          type: btn.type,
          phone_number: btn.phone_number,
          url: btn.url,
        })),
        file: item.file ? this.fileMapper.toRes(item.file) : null,
      })),
    };
  }

  toWhatsappMessage(message: Message): MessageRes {
    if (!message.principal.id) throw new Error('id not found in principal');
    if (!message.principal.record.messageRecipientsPrincipal)
      throw new Error('principal not set up correctly');
    if (!message.principal.record.senderName)
      throw new Error('Sender name not found in message response');

    return {
      id: message.principal.id,
      broadcast_name: message.principal.record.name,
      message_template: this.toWhatsappTemplateResp(
        message.whatsappTemplatePrincipal,
      ),
      sender: message.principal.record.senderName,
      sending_time: message.principal.record.sendingTime,
      recipients: message.principal.record.messageRecipientsPrincipal.map(x =>
        this.toWhatsappRecipients(x),
      ),
    };
  }

  toWhatsappRecipients(principal: RecipientPrincipal): MessageRecipientsRes {
    if (!principal.id) throw new Error('id not found in principal');
    if (!principal.gtiCustomer)
      throw new Error('gtiCustomer is not found in recipient principal');
    return {
      id: principal.id,
      user_id: principal.gtiCustomer.id,
      name: principal.gtiCustomer.record.fullName,
      phone_number: principal.gtiCustomer.record.phoneNumber,
      status: principal.record.status,
    };
  }
}
