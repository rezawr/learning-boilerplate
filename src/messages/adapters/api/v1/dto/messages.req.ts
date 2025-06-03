import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { AdvanceQueryWithPagination } from 'src/common/common.req';
import { createQueryOptions } from 'src/users/adapters/api/v1/helper';

class CreateMultipleContactReq {
  readonly userIds!: number[];
}

class BroadcastMessageReq {
  readonly name!: string;
  readonly recipient_ids!: number[];
  readonly template_id!: number;
}

class CreateWhatsappTemplate {
  @IsString()
  readonly name!: string;

  @IsString()
  readonly category!: string;

  @IsString()
  readonly language!: string;

  @ValidateNested({ each: true })
  @Type(() => TemplateComponent)
  readonly template_components!: TemplateComponent[];

  @IsOptional()
  readonly allow_category_change?: boolean;
}

class ExampleText {
  @IsOptional()
  @IsArray()
  readonly header_text?: string[];

  @IsOptional()
  @IsArray()
  readonly header_handle?: string;

  @IsOptional()
  @IsArray()
  readonly body_text?: string[];
}

class Button {
  @IsString()
  readonly type!: string;

  @IsString()
  readonly text!: string;

  @IsOptional()
  readonly phone_number?: string;

  @IsOptional()
  readonly url?: string;

  @IsOptional()
  @IsArray()
  readonly example?: string[];
}

class TemplateComponent {
  @IsString()
  readonly type!: string;

  @IsOptional()
  @IsString()
  readonly text!: string;

  @IsOptional()
  @IsString()
  readonly format?: string;

  @IsOptional()
  readonly example_text?: ExampleText; // example text is need if any variable {{x}} in text

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => Button)
  readonly buttons?: Button[];
}

class MessageQuery {
  @IsNumber()
  limit!: number;

  @IsNumber()
  page!: number;
}

class MessageTemplateAdvanceQuery extends AdvanceQueryWithPagination {}

function createWhatsappTemplateQueryOptions<T>(
  query: AdvanceQueryWithPagination,
): any {
  const queryOptions = createQueryOptions<T>(query);

  return queryOptions;
}

export {
  CreateMultipleContactReq,
  BroadcastMessageReq,
  CreateWhatsappTemplate,
  MessageTemplateAdvanceQuery,
  MessageQuery,
  createWhatsappTemplateQueryOptions,
};
