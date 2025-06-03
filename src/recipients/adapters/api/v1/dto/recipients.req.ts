import { ApiProperty } from '@nestjs/swagger';

class CreateRecipientsReq {
  readonly group_name!: string;
  readonly customer_ids?: number[];
}

class UploadRecipientReq {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;
}

export { CreateRecipientsReq, UploadRecipientReq };
