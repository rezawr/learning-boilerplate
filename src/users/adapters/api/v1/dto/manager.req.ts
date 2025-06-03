import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, Max, Min } from 'class-validator';
import { DateQuery } from 'src/common/common.req';

class SearchOutputMetricQuery {
  @IsOptional()
  @ApiProperty({ type: [String] })
  orderBy?: string[];

  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number = 50;

  @IsOptional()
  @Min(0)
  page?: number = 1;
}

class SearchMonthlyAggregatedMetricQuery {
  @IsOptional()
  @ApiProperty({ type: [String] })
  orderBy?: string[] | string;

  @IsOptional()
  fromDate?: string;

  @IsOptional()
  toDate?: string;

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

class InviteUserReq {
  email!: string;
}

class CreateAndInviteUserReq {
  email!: string;
  role_id!: string;
}

class RmAssignmentReq {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;
}

class CustomerRmAssignmentDataReq {
  rm_id!: string;
  client_id!: string;
  rm_name?: string;
}

class CallLogsStatisticsQuery extends DateQuery {
  @IsOptional()
  @ApiProperty({ type: String })
  orderBy?: string;
}

export {
  SearchOutputMetricQuery,
  InviteUserReq,
  CreateAndInviteUserReq,
  RmAssignmentReq,
  CustomerRmAssignmentDataReq,
  SearchMonthlyAggregatedMetricQuery,
  CallLogsStatisticsQuery,
};
