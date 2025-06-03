import {
  Body,
  Controller,
  Get,
  HttpException,
  Inject,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PinoLogger } from 'nestjs-pino';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import {
  IMessageService,
  MessageService,
} from 'src/messages/domain/messages.service';
import {
  BroadcastMessageReq,
  CreateMultipleContactReq,
  CreateWhatsappTemplate,
  MessageQuery,
  MessageTemplateAdvanceQuery,
  createWhatsappTemplateQueryOptions,
} from './dto/messages.req';
import { ChatwootContact } from 'src/messages/domain/models/contacts.model';
import {
  ContactService,
  IContactService,
} from 'src/messages/domain/contacts.service';
import {
  MessageRes,
  MessageTemplateRes,
  PaginatedMessageRes,
  PaginatedMessageTemplateRes,
} from './dto/messages.res';
import {
  createWhatsappTemplateSchema,
  searchMessageReqSchema,
  searchMessageTemplateAdvanceReqSchema,
} from './dto/messages.zod';
import { MessagesApiV1Mapper } from './messages.mapper';
import { WhatsappMessageTemplateEntity } from '../../database/entities/main/whatsapp-message-template.entity';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('Message integration for messaging')
@Controller({ version: '1', path: 'messages' })
export class MessagesV1Controller {
  constructor(
    @Inject(PinoLogger) private readonly logger: PinoLogger,
    @Inject(MessageService)
    private readonly messageService: IMessageService,
    @Inject(ContactService)
    private readonly contactService: IContactService,
    @Inject(MessagesApiV1Mapper)
    private readonly mapper: MessagesApiV1Mapper,
  ) {}

  @Post('create_multiple_contacts')
  async createContacts(
    @Body() request: CreateMultipleContactReq,
  ): Promise<ChatwootContact[]> {
    this.logger.info(
      `receive payload to create contacts, with ids : ${request.userIds}`,
    );
    const response = await this.contactService.createContacts(request.userIds);
    return response;
  }

  @Post('broadcast_message')
  async broadcastMessage(
    @Body() request: BroadcastMessageReq,
  ): Promise<MessageRes> {
    this.logger.info(
      `receive payload to broadcast messages, recipient ids : ${request.recipient_ids} with template id ${request.template_id}`,
    );
    const response = await this.messageService.broadcastMessage(
      request.name,
      request.template_id,
      request.recipient_ids,
    );

    if (!response.principal.id)
      throw new Error('message id is undefined in message principal');
    if (!response.principal.record.messageRecipientsPrincipal)
      throw new Error('principal not set up correctly');
    if (!response.principal.record.senderName)
      throw new Error('Sender name not found in message response');

    return {
      id: response.principal.id,
      broadcast_name: response.principal.record.name,
      sender: response.principal.record.senderName,
      sending_time: response.principal.record.sendingTime,
      message_template: this.mapper.toWhatsappTemplateResp(
        response.whatsappTemplatePrincipal,
      ),
      recipients: response.principal.record.messageRecipientsPrincipal.map(x =>
        this.mapper.toWhatsappRecipients(x),
      ),
    };
  }

  @Get('broadcast_message')
  async getBroadcastMessage(
    @Query() query: MessageQuery,
  ): Promise<PaginatedMessageRes> {
    const result = searchMessageReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    query.page = query.page - 1;
    const response = await this.messageService.listMessages(
      query.limit,
      query.page,
    );

    return {
      page_number: response.pageNumber,
      page_size: response.pageSize,
      total_pages: response.totalPages,
      total_records: response.totalRecords,
      data: response.data.map(x => this.mapper.toWhatsappMessage(x)),
    };
  }

  @Get('template_language')
  async getWhatsappTemplateLanguage(): Promise<string[]> {
    const result = await this.messageService.getWhatsappTemplateLanguage();

    return result;
  }

  @Get('template_category')
  async getWhatsappTemplateCategory(): Promise<string[]> {
    const result = await this.messageService.getWhatsappTemplateCategory();

    return result;
  }

  @Get('template_type')
  async getWhatsappTemplateType(): Promise<string[]> {
    const result = await this.messageService.getWhatsappTemplateType();

    return result;
  }

  @Get('template_format')
  async getWhatsappTemplateFormat(): Promise<string[]> {
    const result = await this.messageService.getWhatsappTemplateFormat();

    return result;
  }

  @Get('variable_mapping')
  async getWhatsappVariableMapping(): Promise<string[]> {
    const result = await this.messageService.getWhatsappVariableMapping();

    return result;
  }

  @Post('whatsapp_template')
  async createWhatsappTemplate(
    @Body() request: CreateWhatsappTemplate,
  ): Promise<MessageTemplateRes> {
    const result = createWhatsappTemplateSchema.safeParse(request);
    if (!result.success)
      throw new HttpException(`Model Validation Failed ${result.error}`, 400);
    this.logger.info(`receive request creating a new templates`);
    const domain = this.mapper.fromWhatsappTemplateCreateReq(request);
    const res = await this.messageService.createWhatsappTemplate(domain);
    const response = this.mapper.toWhatsappTemplateResp(res);

    return response;
  }

  @Get('whatsapp_template')
  async getWhatsappTemplate(
    @Query() query: MessageTemplateAdvanceQuery,
  ): Promise<PaginatedMessageTemplateRes> {
    const result = searchMessageTemplateAdvanceReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options =
      createWhatsappTemplateQueryOptions<WhatsappMessageTemplateEntity>(query);

    const response = await this.messageService.listWhatsappTemplate(options);

    return {
      page_number: response.pageNumber,
      page_size: response.pageSize,
      total_pages: response.totalPages,
      total_records: response.totalRecords,
      data: response.data.map(x => this.mapper.toWhatsappTemplateResp(x)),
    };
  }
}
