import { Injectable } from '@nestjs/common';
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
  WhatsappMessageTemplateEntity,
} from './entities/main/whatsapp-message-template.entity';
import {
  Format,
  Type,
  WhatsappMessageTemplateComponentEntity,
} from './entities/main/whatsapp-message-template-component.entity';
import {
  ButtonType,
  WhatsappMessageTemplateButtonEntity,
} from './entities/main/whatsapp-message-template-button.entity';
import { FilesEntity } from 'src/file/adapters/database/entities/main/files.entity';

@Injectable()
export class WhatsappMessageTemplateMapper {
  fromDomain(
    principal: TemplatePrincipal,
    file?: FilesEntity,
  ): WhatsappMessageTemplateEntity {
    const entity = this.fromDomainWithoutChangeComponent(principal);

    // Map message components
    principal.record.messageComponents.forEach(componentRecord => {
      const component = new WhatsappMessageTemplateComponentEntity();
      component.format = componentRecord.format as Format;
      component.type = componentRecord.type as Type;
      component.example = componentRecord.example;

      if (component.type == 'BUTTONS' && componentRecord.buttons) {
        component.text = '';
        componentRecord.buttons.forEach(btn => {
          const button = new WhatsappMessageTemplateButtonEntity();
          button.text = btn.text;
          button.type = btn.type as ButtonType;

          if (btn.type == ButtonType.URL) {
            if (!btn.url)
              throw new Error('url cannot be empty if button type is URL');
            button.value = btn.url;
          } else if (btn.type == ButtonType.PHONE_NUMBER) {
            if (!btn.phone_number)
              throw new Error(
                'phone number cannot be empty if button type is PHONE_NUMBER',
              );
            button.value = btn.phone_number;
          }

          component.messageButtons.add(button);
        });
      } else if (
        component.type == 'HEADER' &&
        (component.format == 'IMAGE' ||
          component.format == 'VIDEO' ||
          component.format == 'DOCUMENT')
      ) {
        component.text = '';
        if (file) {
          component.file = file;
        }
      } else {
        component.text = componentRecord.text;
      }

      entity.messageComponents.add(component);
    });

    return entity;
  }

  fromDomainWithoutChangeComponent(
    principal: TemplatePrincipal,
  ): WhatsappMessageTemplateEntity {
    const entity = new WhatsappMessageTemplateEntity();

    entity.whatsappMessageTemplateId = principal.whatsappMessageTemplateId;
    entity.name = principal.record.name;
    entity.category = principal.record.category as Category;
    entity.language = principal.record.language as Language;
    entity.status = principal.record.status as Status;
    entity.allowCategoryChange = principal.record.allowCategoryChange;

    return entity;
  }

  toDomain(
    id: number,
    entity: WhatsappMessageTemplateEntity,
  ): TemplatePrincipal {
    const messageComponents: TemplateComponentRecord[] =
      entity.messageComponents.getItems().map(component => {
        const buttons: TemplateComponentButtonRecord[] =
          component.messageButtons.getItems().map(element => {
            if (element.type == ButtonType.PHONE_NUMBER) {
              return {
                text: element.text,
                type: element.type,
                phone_number: element.value,
                url: undefined,
              };
            } else if (element.type == ButtonType.URL) {
              return {
                text: element.text,
                type: element.type,
                phone_number: undefined,
                url: element.value,
              };
            } else if (element.type == ButtonType.QUICK_REPLY) {
              return {
                text: element.text,
                type: element.type,
                phone_number: undefined,
                url: undefined,
              };
            } else {
              // If button type is not known, throwing the error
              throw new Error(
                `${element.type} is not in ${ButtonType.PHONE_NUMBER} or ${ButtonType.URL}`,
              );
            }
          });
        return {
          text: component.text,
          format: component.format,
          type: component.type,
          example: component.example,
          buttons: buttons,
          fileId: component.file?.id,
        };
      });

    const record = new TemplateRecord(
      entity.status,
      entity.name,
      entity.category,
      entity.language,
      entity.allowCategoryChange,
      messageComponents,
    );

    return new TemplatePrincipal(entity.whatsappMessageTemplateId, record, id);
  }
}
