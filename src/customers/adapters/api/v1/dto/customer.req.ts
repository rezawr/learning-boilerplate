import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, Max, Min } from 'class-validator';
import {
  MAIN_CUSTOMER_REMARK,
  MAIN_CUSTOMER_STATUS,
} from 'src/customers/domain/models/customer.model';

class UpdateCustomerStatusReq {
  @ApiProperty({ type: 'string' })
  status!: MAIN_CUSTOMER_STATUS;
}
class UpdateCustomerRemarksReq {
  remarks!: MAIN_CUSTOMER_REMARK[];
}

class UpdateCustomerCallReq {
  call_start_date!: string;
  call_end_date!: string;
  call_status?: string;
}

class SearchCustomerQuery {
  @IsOptional()
  @ApiProperty({ type: [String] })
  orderBy?: string | string[];

  @IsOptional()
  @IsIn(['TPRES'])
  label?: string;

  @IsOptional()
  id?: number;

  @IsOptional()
  name?: string;

  @IsOptional()
  gotradeAccountNumber?: string;

  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number = 50;

  @IsOptional()
  @Min(0)
  page?: number = 1;
}

export {
  UpdateCustomerStatusReq,
  UpdateCustomerCallReq,
  SearchCustomerQuery,
  UpdateCustomerRemarksReq,
};
