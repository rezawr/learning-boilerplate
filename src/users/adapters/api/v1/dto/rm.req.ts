import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, Max, Min } from 'class-validator';
import { CUSTOMER_COLUMN } from 'src/customers/domain/models/customer.model';

enum KYC_COLUMN_QUERY {
  KYC_FIRST_NAME = CUSTOMER_COLUMN.KYC_FIRST_NAME,
  KYC_LAST_NAME = CUSTOMER_COLUMN.KYC_LAST_NAME,
}

class SearchClientDailyMetricQuery {
  @IsOptional()
  @ApiProperty({ type: [String] })
  orderBy?: string[] | string;

  @IsOptional()
  fromDate?: string;

  @IsOptional()
  toDate?: string;

  @IsOptional()
  date?: string;

  @IsOptional()
  userId?: number;

  @IsOptional()
  minCount?: number;

  @IsOptional()
  maxCount?: number;

  @IsOptional()
  minAmount?: number;

  @IsOptional()
  maxAmount?: number;

  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number = 50;

  @IsOptional()
  @Min(0)
  page?: number = 1;
}

class SearchClientDailyNetDepositQuery {
  @IsOptional()
  @ApiProperty({ type: [String] })
  orderBy?: string[] | string;

  @IsOptional()
  fromDate?: string;

  @IsOptional()
  toDate?: string;

  @IsOptional()
  date?: string;

  @IsOptional()
  userId?: number;

  @IsOptional()
  minAmount?: number;

  @IsOptional()
  maxAmount?: number;

  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number = 50;

  @IsOptional()
  @Min(0)
  page?: number = 1;
}

export {
  KYC_COLUMN_QUERY,
  SearchClientDailyMetricQuery,
  SearchClientDailyNetDepositQuery,
};
