import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  HttpException,
  Inject,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import {
  IRecipientService,
  RecipientService,
} from 'src/recipients/domain/recipients.service';
import {
  createRecipientReqSchema,
  queryCustomerCallPriorityReqSchema,
  queryRecipientReqSchema,
  validateCustomerRecipient,
} from './dto/recipients.zod';
import { RecipientApiV1Mapper } from './recipients.mapper';
import { CreateRecipientsReq, UploadRecipientReq } from './dto/recipients.req';
import {
  CustomerRes,
  PaginatedCustomerRes,
  PaginatedRecipientRes,
  RecipientsRes,
} from './dto/recipients.res';
import {
  CustomerCallPriority,
  ICustomerCallPriority,
} from 'src/customer-call-priority/domain/models/customer-call-priority.service';
import { AdvanceQueryWithPagination } from 'src/common/common.req';
import { createQueryOptions } from 'src/users/adapters/api/v1/helper';
import { CustomerCallPriorityEntity } from 'src/customer-call-priority/adapters/database/entities/main/customer-call-priority.entity';
import { RecipientsEntity } from '../../database/entities/main/recipients.entity';
import { parse } from 'csv-parse/sync';
import { File, FileInterceptor } from '@nest-lab/fastify-multer';
import { CustomerRecipients } from 'src/recipients/domain/models/recipients.model';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('Recipients')
@Controller({ version: '1', path: 'recipients' })
export class RecipientsV1Controller {
  constructor(
    @Inject(RecipientApiV1Mapper)
    private readonly recipientApiV1Mapper: RecipientApiV1Mapper,
    @Inject(RecipientService)
    private readonly recipientsService: IRecipientService,
    @Inject(CustomerCallPriority)
    private customerCallService: ICustomerCallPriority,
  ) {}

  @Post()
  async CreateRecipientsReq(
    @Body() body: CreateRecipientsReq,
  ): Promise<RecipientsRes | null> {
    const result = createRecipientReqSchema.safeParse(body);

    if (!result.success) {
      throw new HttpException(`Model Validation Failed ${result.error}`, 400);
    }
    const domain = this.recipientApiV1Mapper.fromCreateReq(body);
    const recipient = await this.recipientsService.create(domain);
    if (!recipient)
      throw new HttpException(`Model Validation Failed recipients null`, 400);

    return this.recipientApiV1Mapper.toRes(recipient);
  }

  @Get()
  async GetRecipientsReq(
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRecipientRes> {
    const result = queryRecipientReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<RecipientsEntity>(query);

    const res = await this.recipientsService.search(options);

    return this.recipientApiV1Mapper.toPaginatedRes(res);
  }
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: UploadRecipientReq,
  })
  async UploadRecipientList(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 500000000 }),
          new FileTypeValidator({ fileType: 'text/csv' }),
        ],
      }),
    )
    file: File,
  ): Promise<CustomerRes[]> {
    if (!file.buffer) throw new Error('File is empty');

    const data = parse(file.buffer, {
      columns: true,
      skip_empty_lines: true,
    });

    const validatedData: CustomerRecipients[] = validateCustomerRecipient(data);
    const result = await this.recipientsService.checkAvailabilityUploadedUserId(
      validatedData,
    );

    return result.map(x =>
      this.recipientApiV1Mapper.toUploadedCustomerCallRes(x),
    );
  }

  @Get('customers')
  async GetCustomerList(
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedCustomerRes> {
    const result = queryCustomerCallPriorityReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<CustomerCallPriorityEntity>(query);
    const customerCallPriority = await this.customerCallService.search(options);

    return this.recipientApiV1Mapper.toPaginatedCustomerCallRes(
      customerCallPriority,
    );
  }
}
