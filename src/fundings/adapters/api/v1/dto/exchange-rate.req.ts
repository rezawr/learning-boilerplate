import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, Max, Min } from 'class-validator';

class ExchangeRateReq {
  readonly source_currency!: string;
  readonly target_currency!: string;
}

class ExchangeRateHistoryQuery {
  @IsOptional()
  @ApiProperty({ type: [String] })
  order_by?: string[] | string;

  readonly source_currency!: string;
  readonly target_currency!: string;

  @IsOptional()
  from_date?: string;

  @IsOptional()
  to_date?: string;

  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number;

  @IsOptional()
  @Min(0)
  page?: number;
}

export { ExchangeRateReq, ExchangeRateHistoryQuery };
