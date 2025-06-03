import {
  Body,
  Controller,
  Get,
  HttpException,
  Inject,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import {
  ICallDateDetailsRes,
  IPaginatedCallHistoryRes,
  IPaginatedStatusHistoryRes,
  IPaginatedUserGenericAmountOutputMetricRes,
  PaginatedCustomersRes,
  PaginatedDailyClientMetricRes,
  PaginatedDailyAggregatedMetricRes,
  UserOutputMetricsRes,
  IRemarksRes,
  GenericAmountAndCountOutputMetricRes,
  GenericAmountOutputMetricRes,
  IStatusDetailsRes,
  CallLogsStatisticsRes,
} from './dto/rm.res';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Permissions } from 'src/authorization/permissions.decorator';
import { RmApiV1Mapper } from './rm.mapper';
import { AuthenticatedRequest } from 'src/authorization/authorization.types';
import {
  SearchCustomerQuery,
  UpdateCustomerCallReq,
  UpdateCustomerRemarksReq,
  UpdateCustomerStatusReq,
} from 'src/customers/adapters/api/v1/dto/customer.req';
import {
  Customer,
  GTI_CUSTOMER_COLUMN,
} from 'src/customers/domain/models/customer.model';
import { CustomerApiV1Mapper } from 'src/customers/adapters/api/v1/customer.mapper';
import { IRmService, RmService } from 'src/users/domain/rm.service';
import {
  CustomerAccountPerformanceRes,
  CustomerEquityRes,
  CustomerFundingRes,
  CustomerProfileAndKycRes,
} from 'src/customers/adapters/api/v1/dto/customer.res';
import {
  CustomerService,
  ICustomerService,
} from 'src/customers/domain/customer.service';
import {
  searchCallReqSchema,
  queryDailyClientBuyTradeReqSchema,
  queryDailyClientDepositReqSchema,
  queryDailyClientNetDepositReqSchema,
  queryDailyClientSellTradeReqSchema,
  queryDailyClientWithdrawalReqSchema,
  searchNetDepositMetricReqSchema,
  searchStatusReqSchema,
  updateCallReqSchema,
  updateRemarksReqSchema,
  updateStatusReqSchema,
  queryWeeklyAggregatedDepositReqSchema,
  queryWeeklyAggregatedWithdrawalReqSchema,
  queryWeeklyAggregatedBuyTradeReqSchema,
  queryWeeklyAggregatedSellTradeReqSchema,
  queryWeeklyAggregatedNetDepositReqSchema,
  searchComplexCustomerQuerySchema,
  searchCustomerQuerySchema,
  queryDailyAggregatedDepositReqSchema,
  queryDailyAggregatedNetDepositReqSchema,
  queryDailyAggregatedSellTradeReqSchema,
  queryDailyAggregatedBuyTradeReqSchema,
  queryDailyAggregatedWithdrawalReqSchema,
} from './dto/rm.zod';
import {
  createDescriptionDecoratorForAdvanceQuery,
  createDescriptionDecoratorForCustomers,
  createEntityOrmOptions,
  createGtiCustomerEntityOrmOptions,
  createQueryFilter,
  createQueryOptions,
  customersSortByEquityFields,
  separateCustomerFilters,
  separateCustomerListOrderByFields,
} from './helper';
import { Post } from '@nestjs/common';
import { WeeklyOutputMetricEntity } from 'src/performances/adapters/database/entities/redshift/weekly-output-metric.entity';
import { CustomerStatusLogEntity } from 'src/customer-status-logs/adapters/database/entities/main/status-log.entity';
import { DailyOutputMetricEntity } from 'src/performances/adapters/database/entities/redshift/daily-output-metric.entity';
import { CallLogsEntity } from 'src/call-logs/adapters/database/entities/main/call-logs.entity';
import {
  AdvanceQueryWithPagination,
  SearchWithDateRangeQuery,
} from 'src/common/common.req';
import { DailyClientMetricEntity } from 'src/performances/adapters/database/entities/redshift/daily-client-metric.entity';
import {
  CustomerFundingService,
  ICustomerFunding,
} from 'src/customers/domain/customer-funding.service';
import {
  CustomerProfileAndKycService,
  ICustomerProfileAndKyc,
} from 'src/customers/domain/customer-profile-kyc.service';
import {
  CustomerAccountPerformanceService,
  ICustomerAccountPerformance,
} from 'src/customers/domain/customer-account-performance.service';
import {
  CustomerEquityService,
  ICustomerEquity,
} from 'src/customers/domain/customer-equity.service';
import {
  queryMonthlyAggregatedBuyTradeReqSchema,
  queryMonthlyAggregatedDepositReqSchema,
  queryMonthlyAggregatedNetDepositReqSchema,
  queryMonthlyAggregatedSellTradeReqSchema,
  queryMonthlyAggregatedWithdrawalReqSchema,
} from './dto/manager.zod';
import {
  CustomerUserService,
  ICustomerUserService,
} from 'src/users/domain/customer-user.service';
import { PaginatedMonthlyAggregatedMetricRes } from './dto/manager.res';
import { MonthlyAggregatedMetricEntity } from 'src/performances/adapters/database/entities/redshift/monthly-output-metrics.entity';
import {
  AGGREGATED_METRIC_TYPES,
  GenericAmountAndCountOutputMetricRecord,
  GenericAmountOutputMetricRecord,
  MONTHLY_AGGREGATED_BUY_TRADE_COLUMN,
  MONTHLY_AGGREGATED_DEPOSIT_COLUMN,
  MONTHLY_AGGREGATED_NET_DEPOSIT_COLUMN,
  MONTHLY_AGGREGATED_SELL_TRADE_COLUMN,
  MONTHLY_AGGREGATED_WITHDRAWAL_COLUMN,
  WEEKLY_AGGREGATED_BUY_TRADE_COLUMN,
  WEEKLY_AGGREGATED_DEPOSIT_COLUMN,
  WEEKLY_AGGREGATED_NET_DEPOSIT_COLUMN,
  WEEKLY_AGGREGATED_SELL_TRADE_COLUMN,
  WEEKLY_AGGREGATED_WITHDRAWAL_COLUMN,
} from 'src/performances/domain/models/output-metric-performance.model';
import {
  BuyTradeInformationDTO,
  DepositInformationDTO,
  NetDepositInformationDTO,
  SellTradeInformationDTO,
  WithdrawalInformationDTO,
} from 'src/performances/adapters/database/entities/redshift/weekly-output-metric.dto';
import { PaginatedRes } from 'src/common/common.res';
import { CustomerEntity as MainCustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';
import { ClientInformationRes } from './dto/user.res';
import {
  DAILY_CLIENT_BUY_TRADE_COLUMN,
  DAILY_CLIENT_DEPOSIT_COLUMN,
  DAILY_CLIENT_NET_DEPOSIT_COLUMN,
  DAILY_CLIENT_SELL_TRADE_COLUMN,
  DAILY_CLIENT_WITHDRAWAL_COLUMN,
} from 'src/performances/domain/models/client-metric-performance.model';
import {
  CallLogsService,
  ICallLogsService,
} from 'src/call-logs/domain/call-logs.service';
import { KYC_COLUMN_QUERY } from './dto/rm.req';
import { dateQueryReqSchema } from 'src/common/common.zod';
import { DateQuery } from 'src/common/common.req';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@Controller({ version: '1', path: 'rms' })
export class RmV1Controller {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(RmApiV1Mapper)
    private readonly rmApiMapper: RmApiV1Mapper,
    @Inject(CustomerApiV1Mapper)
    private readonly customerMapper: CustomerApiV1Mapper,
    @Inject(RmService)
    private readonly rmService: IRmService,
    @Inject(CustomerService)
    private readonly customerService: ICustomerService,
    @Inject(CustomerUserService)
    private readonly customerUserService: ICustomerUserService,
    @Inject(CustomerFundingService)
    private readonly customerFundingService: ICustomerFunding,
    @Inject(CustomerProfileAndKycService)
    private readonly customerProfileAndKycService: ICustomerProfileAndKyc,
    @Inject(CustomerAccountPerformanceService)
    private readonly customerAccountPerformanceService: ICustomerAccountPerformance,
    @Inject(CustomerEquityService)
    private readonly customerEquityService: ICustomerEquity,
    @Inject(CallLogsService)
    private readonly callLogsService: ICallLogsService,
  ) {}

  @Permissions('create:cache_rm_in_gti')
  @ApiTags('RMs')
  @Post('me/cache_rm_in_gti')
  public async cacheRmInGti(
    @Req() request: AuthenticatedRequest,
  ): Promise<{ message: string }> {
    this.logger.info(`Cache RM data in GTI`);
    const userId = request.subjectId;

    const addedToCache = await this.rmService.cacheRmInGti(userId);
    const message = addedToCache
      ? 'RM data is cached successfully'
      : 'RM data is not cached';

    return {
      message,
    };
  }

  // Should be deprecated
  // @Permissions('read:rm_customers')
  // @ApiTags('RM Customers')
  // @Get('me/customers/:customer_id')
  // public async getCustomer(
  //   @Req() request: AuthenticatedRequest,
  //   @Param('customer_id') customer_id: number,
  // ): Promise<CustomerRes | null> {
  //   this.logger.setContext(`${RmV1Controller.name} - ${this.getCustomer.name}`);
  //   const id = request.subjectId;

  //   const isValidCustomer = await this.rmService.validateCustomerUnderUser(
  //     id,
  //     customer_id,
  //   );
  //   if (!isValidCustomer)
  //     throw new Error(
  //       `User ${id} doesn't have permission to access customer ${customer_id}`,
  //     );

  //   this.logger.info(`Retrieving customer of ${customer_id}`);
  //   const customer = await this.customerService.getCustomer(customer_id);
  //   if (customer != null) return this.customerMapper.toRes(customer);
  //   throw new HttpException('Customer not found', 404);
  // }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/funding')
  public async getCustomerFunding(
    @Req() request: AuthenticatedRequest,
    @Param('customer_id') customer_id: number,
  ): Promise<CustomerFundingRes | null> {
    this.logger.setContext(
      `${RmV1Controller.name} - ${this.getCustomerFunding.name}`,
    );
    // Note: Validation is commented due to RMs getting all other RMs clients
    // const id = request.subjectId;

    // const isValidCustomer = await this.rmService.validateCustomerUnderUser(
    //   id,
    //   customer_id,
    // );
    // if (!isValidCustomer)
    //   throw new Error(
    //     `User ${id} doesn't have permission to access customer ${customer_id}`,
    //   );

    this.logger.info(`Retrieving customer funding of ${customer_id}`);
    const funding = await this.customerFundingService.getCustomerFunding(
      customer_id,
    );
    if (funding != null)
      return this.customerMapper.toCustomerFundingRes(funding, customer_id);

    throw new HttpException('Funding not found', 404);
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/profile_kyc')
  public async getCustomerProfileAndKyc(
    @Req() request: AuthenticatedRequest,
    @Param('customer_id') customer_id: number,
  ): Promise<CustomerProfileAndKycRes | null> {
    // Note: Validation is commented due to RMs getting all other RMs clients
    // const id = request.subjectId;

    // const isValidCustomer = await this.rmService.validateCustomerUnderUser(
    //   id,
    //   customer_id,
    // );
    // if (!isValidCustomer)
    //   throw new Error(
    //     `User ${id} doesn't have permission to access customer ${customer_id}`,
    //   );

    this.logger.info(`Retrieving customer profile and kyc of ${customer_id}`);
    const customer =
      await this.customerProfileAndKycService.getCustomerProfileAndKyc(
        customer_id,
      );
    if (customer != null)
      return this.customerMapper.toCustomerProfileAndKycRes(customer);
    throw new HttpException('Customer not found', 404);
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/account_performance')
  public async getCustomerAccountPerformance(
    @Req() request: AuthenticatedRequest,
    @Param('customer_id') customer_id: number,
  ): Promise<CustomerAccountPerformanceRes | null> {
    // Note: Validation is commented due to RMs getting all other RMs clients
    // const id = request.subjectId;

    // const isValidCustomer = await this.rmService.validateCustomerUnderUser(
    //   id,
    //   customer_id,
    // );
    // if (!isValidCustomer)
    //   throw new Error(
    //     `User ${id} doesn't have permission to access customer ${customer_id}`,
    //   );

    this.logger.info(
      `Retrieving customer account performance of ${customer_id}`,
    );
    const accountPerformance =
      await this.customerAccountPerformanceService.getCustomerAccountPerformance(
        customer_id,
      );
    if (accountPerformance != null)
      return this.customerMapper.toCustomerAccountPerformanceRes(
        accountPerformance,
        customer_id,
      );

    return {
      id: customer_id,
      accountPerformance: null,
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/equity')
  public async getCustomerEquity(
    @Req() request: AuthenticatedRequest,
    @Param('customer_id') customer_id: number,
  ): Promise<CustomerEquityRes | null> {
    // Note: Validation is commented due to RMs getting all other RMs clients
    // const id = request.subjectId;

    // const isValidCustomer = await this.rmService.validateCustomerUnderUser(
    //   id,
    //   customer_id,
    // );
    // if (!isValidCustomer)
    //   throw new Error(
    //     `User ${id} doesn't have permission to access customer ${customer_id}`,
    //   );

    this.logger.info(`Retrieving customer equity of ${customer_id}`);
    const equity = await this.customerEquityService.getCustomerEquity(
      customer_id,
    );
    if (equity != null)
      return this.customerMapper.toCustomerEquityRes(equity, customer_id);

    return {
      id: customer_id,
      accountPerformance: null,
      cashUsd: null,
      cashIdr: null,
      returnUsd: null,
      returnIdr: null,
      equityUsd: null,
      equityIdr: null,
    };
  }

  // Should be deprecated
  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers')
  public async customers(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchCustomerQuery,
  ): Promise<PaginatedCustomersRes> {
    // Note (Suryanto): Sort by equityUsd and equityIdr will overwrite the CustomerEntity field sort

    this.logger.info(`Retrieving RM's customers`);

    const result = searchCustomerQuerySchema.safeParse(query);
    if (!result.success) throw result.error;

    const subjectId = request.subjectId;
    const {
      page,
      limit,

      // Order
      orderBy,

      // Filters
      label,
      id,
      name,
      gotradeAccountNumber,
    } = query;

    let customerListOrderByFields;
    let otherFields;
    if (orderBy)
      [customerListOrderByFields, otherFields] =
        separateCustomerListOrderByFields(orderBy);
    const options: any = createEntityOrmOptions(
      customerListOrderByFields,
      page,
      limit,
    );

    const filters: any = {};
    if (label) filters.labels = { code: label };
    if (id) filters.id = { $eq: id };
    if (name) filters.name = { $like: `%${name}%` };
    if (gotradeAccountNumber)
      filters.gotradeAccountNumber = { $like: `%${gotradeAccountNumber}%` };
    options.filters = filters;

    const response = await this.customerUserService.getCustomersByUserOld(
      subjectId,
      options,
    );

    let sortedResponse = response;
    if (otherFields)
      sortedResponse = customersSortByEquityFields(response, otherFields);

    const customers = await Promise.all(
      sortedResponse.customers.map(async (u: Customer) => {
        const tempCustomer = { ...u };
        tempCustomer.rms =
          await this.customerUserService.getRmsAssignedToCustomer(
            u.gtiCustomerPrincipal.id,
          );
        return this.customerMapper.toMainCustomerRes(tempCustomer);
      }),
    );

    return {
      pageNumber: response.pageNumber,
      pageSize: response.pageSize,
      totalPages: response.totalPages,
      totalRecords: response.totalRecords,
      data: customers,
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @ApiOperation({
    description: createDescriptionDecoratorForCustomers(),
  })
  @Get('me/customers/v2')
  public async getMyCustomers(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedCustomersRes> {
    this.logger.info(`Retrieving RM's customers`);

    const { subjectId, options, isOrderInGtiCustomer } =
      buildCustomerQueryStructure(request, query);

    const response = await this.customerUserService.getCustomersByUser(
      subjectId,
      isOrderInGtiCustomer ? 'main' : 'gti',
      options,
    );
    const customers = response.customers.map(val =>
      this.customerMapper.toMainCustomerRes(val),
    );

    return {
      pageNumber: response.pageNumber,
      pageSize: response.pageSize,
      totalPages: response.totalPages,
      totalRecords: response.totalRecords,
      data: customers,
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @ApiOperation({
    description: createDescriptionDecoratorForCustomers(),
  })
  @Get('customers')
  public async getAllCustomers(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedCustomersRes> {
    this.logger.info(`Retrieving RM's customers`);

    const { subjectId, options, isOrderInGtiCustomer } =
      buildCustomerQueryStructure(request, query);

    const response = await this.rmService.getAllRMsCustomers(
      subjectId,
      isOrderInGtiCustomer ? 'main' : 'gti',
      options,
    );
    const customers = response.customers.map(val =>
      this.customerMapper.toMainCustomerRes(val),
    );

    return {
      pageNumber: response.pageNumber,
      pageSize: response.pageSize,
      totalPages: response.totalPages,
      totalRecords: response.totalRecords,
      data: customers,
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/names')
  public async getCustomerNames(
    @Req() request: AuthenticatedRequest,
  ): Promise<ClientInformationRes[]> {
    const id = request.subjectId;
    this.logger.info(`Getting customer names of RM id ${id}`);

    const res = await this.rmService.getCustomerProfiles(id);

    return res.map(val => this.rmApiMapper.toClientInformationRes(id, val));
  }

  @Permissions('update:rm_customers')
  @ApiTags('RM Customers')
  @Post('me/customers/:customer_id/status')
  async updateCustomerStatus(
    @Req() request: AuthenticatedRequest,
    @Param('customer_id') customer_id: number,
    @Body() body: UpdateCustomerStatusReq,
  ): Promise<IStatusDetailsRes> {
    this.logger.info(
      `Updating customer status of ${customer_id} with status ${body.status}`,
    );

    const id = request.subjectId;
    const result = updateStatusReqSchema.safeParse(body);
    if (!result.success) throw result.error;

    const status = result.data.status;
    const customerPrincipal = await this.customerService.updateCustomerStatus(
      id,
      customer_id,
      status,
    );

    if (!customerPrincipal.record.statusUpdatedAt)
      throw new Error(
        `Unable to retrieve statusUpdatedAt from customerPrincipal id ${customer_id}`,
      );

    return {
      status: customerPrincipal.record.status,
      status_created_at: customerPrincipal.record.statusUpdatedAt.toString(),
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/status_history')
  async getCustomerStatusHistory(
    @Param('customer_id') customer_id: number,
    @Query() query: SearchWithDateRangeQuery,
  ): Promise<IPaginatedStatusHistoryRes> {
    this.logger.info(`Retrieving status history of customer ${customer_id}`);

    const result = searchStatusReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit, fromDate, toDate } = query;
    const options: any = createEntityOrmOptions<CustomerStatusLogEntity>(
      orderBy,
      page,
      limit,
    );

    if (fromDate && toDate) {
      options.filters = {
        created_at: {
          $gte: new Date(fromDate),
          $lte: new Date(toDate),
        },
      };
    } else if (fromDate) {
      options.filters = {
        created_at: {
          $gte: new Date(fromDate),
        },
      };
    } else if (toDate) {
      options.filters = {
        created_at: {
          $lte: new Date(toDate),
        },
      };
    }

    const statusHistory = await this.customerService.getCustomerStatusHistory(
      customer_id,
      options,
    );

    const statusHistoryRes = statusHistory.data.map(val =>
      this.rmApiMapper.toStatusHistoryRes(val),
    );

    return {
      page_number: statusHistory.pageNumber,
      page_size: statusHistory.pageSize,
      total_pages: statusHistory.totalPages,
      total_records: statusHistory.totalRecords,
      data: statusHistoryRes,
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/status')
  async getCustomerStatus(
    @Param('customer_id') customer_id: number,
  ): Promise<IStatusDetailsRes> {
    this.logger.info(`Retrieving status for customer ${customer_id}`);

    const principal = await this.customerService.getMainCustomerPrincipal(
      customer_id,
    );

    return {
      status: principal.record.status,
      status_created_at: principal.record.statusUpdatedAt
        ? principal.record.statusUpdatedAt.toString()
        : '',
    };
  }

  @Permissions('update:rm_customers')
  @ApiTags('RM Customers')
  @Post('me/customers/:customer_id/remarks')
  async updateCustomerRemarks(
    @Param('customer_id') customer_id: number,
    @Body() body: UpdateCustomerRemarksReq,
  ): Promise<IRemarksRes> {
    this.logger.info(
      `Updating customer remarks of ${customer_id} with remarks ${body.remarks}`,
    );

    const result = updateRemarksReqSchema.safeParse(body);
    if (!result.success) throw result.error;

    const remarks = result.data.remarks;
    const customerPrincipal = await this.customerService.updateCustomerRemarks(
      customer_id,
      remarks,
    );

    return {
      remarks: customerPrincipal.record.remarks ?? [],
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/remarks')
  async getCustomerRemarks(
    @Param('customer_id') customer_id: number,
  ): Promise<IRemarksRes> {
    this.logger.info(`Retrieving remarks for customer ${customer_id}`);

    const principal = await this.customerService.getMainCustomerPrincipal(
      customer_id,
    );

    return {
      remarks: principal.record.remarks ?? [],
    };
  }

  @Permissions('update:rm_customers')
  @ApiTags('RM Customers')
  @Post('me/customers/:customer_id/call')
  async updateCustomerCallDate(
    @Req() request: AuthenticatedRequest,
    @Param('customer_id') customer_id: number,
    @Body() body: UpdateCustomerCallReq,
  ): Promise<ICallDateDetailsRes> {
    this.logger.info(
      `Updating call date of customer ${customer_id} with call date ${body}`,
    );

    const id = request.subjectId;
    const result = updateCallReqSchema.safeParse(body);
    if (!result.success) throw result.error;

    const callStartDate = result.data.call_start_date;
    const callEndDate = result.data.call_end_date;
    const callStatus = result.data.call_status;

    const customerPrincipal = await this.customerService.updateCustomerCallDate(
      id,
      customer_id,
      callStartDate,
      callStatus,
      callEndDate,
    );
    if (!customerPrincipal.record.lastCallStartDate)
      throw new Error(
        `Unable to retrieve lastCallDate from customerPrincipal id ${customer_id}`,
      );

    return {
      call_start_date: customerPrincipal.record.lastCallStartDate.toString(),
      call_end_date: customerPrincipal.record.lastCallEndDate
        ? customerPrincipal.record.lastCallEndDate.toString()
        : '',
      call_status: customerPrincipal.record.lastCallStatus
        ? customerPrincipal.record.lastCallStatus
        : '',
      duration_in_minutes: customerPrincipal.record.lastCallDuration.minutes,
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/call_history')
  async getCustomerCallHistory(
    @Param('customer_id') customer_id: number,
    @Query() query: SearchWithDateRangeQuery,
  ): Promise<IPaginatedCallHistoryRes> {
    this.logger.info(`Retrieving call history for customer ${customer_id}`);

    const result = searchCallReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit, fromDate, toDate } = query;
    const options: any = createEntityOrmOptions<CallLogsEntity>(
      orderBy,
      page,
      limit,
    );

    if (fromDate && toDate) {
      options.filters = {
        call_start_date: {
          $gte: new Date(fromDate),
          $lte: new Date(toDate),
        },
      };
    } else if (fromDate) {
      options.filters = {
        call_start_date: {
          $gte: new Date(fromDate),
        },
      };
    } else if (toDate) {
      options.filters = {
        call_start_date: {
          $lte: new Date(toDate),
        },
      };
    }

    const callHistory = await this.customerService.getCustomerCallHistory(
      customer_id,
      options,
    );
    const callHistoryRes = callHistory.data.map(val =>
      this.rmApiMapper.toCallHistoryRes(val),
    );

    return {
      page_number: callHistory.pageNumber,
      page_size: callHistory.pageSize,
      total_pages: callHistory.totalPages,
      total_records: callHistory.totalRecords,
      data: callHistoryRes,
    };
  }

  @Permissions('read:rm_customers')
  @ApiTags('RM Customers')
  @Get('me/customers/:customer_id/last_call')
  async getCustomerLatstCall(
    @Param('customer_id') customer_id: number,
  ): Promise<ICallDateDetailsRes> {
    this.logger.info(`Retrieving customer status of ${customer_id}`);

    const principal = await this.customerService.getMainCustomerPrincipal(
      customer_id,
    );

    return {
      call_start_date: principal.record.lastCallStartDate
        ? principal.record.lastCallStartDate.toString()
        : '',
      call_end_date: principal.record.lastCallEndDate
        ? principal.record.lastCallEndDate.toString()
        : '',
      call_status: principal.record.lastCallStatus
        ? principal.record.lastCallStatus
        : '',
      duration_in_minutes: principal.record.lastCallDuration.minutes,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @Get('me/metrics/weekly_output_metrics')
  public async weeklyOutputMetrics(
    @Req() request: AuthenticatedRequest,
  ): Promise<UserOutputMetricsRes> {
    this.logger.info(`Getting RM's weekly output metrics`);
    const id = request.subjectId;
    const data = await this.rmService.getLatestWeeklyOutputMetric(id);
    return this.rmApiMapper.toUserOutputMetricsToResponse(data);
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/metrics/scoreboard/weekly/aggregated/deposits')
  public async weeklyAggregatedDepositMetricsUnderSameManager(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<GenericAmountAndCountOutputMetricRes>> {
    this.logger.info(
      `Getting RM under the same manager's scoreboard weekly deposits aggregated metrics`,
    );
    const id = request.subjectId;

    const result = queryWeeklyAggregatedDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.rmService.getWeeklyAggregatedMetricUnderSameManager(
      id,
      AGGREGATED_METRIC_TYPES.DEPOSIT,
      options,
      DepositInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.rmApiMapper.toGenericAmountAndCountOutputMetricRes(
        val.userName,
        val.record as GenericAmountAndCountOutputMetricRecord,
      ),
    );
    return {
      page_number: data.pageNumber,
      page_size: data.pageSize,
      total_pages: data.totalPages,
      total_records: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/metrics/weekly/aggregated/deposits')
  public async weeklyAggregatedDepositMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<GenericAmountAndCountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly deposits aggregated metrics`);
    const id = request.subjectId;

    const result = queryWeeklyAggregatedDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.rmService.getWeeklyAggregatedMetricForRm(
      id,
      AGGREGATED_METRIC_TYPES.DEPOSIT,
      options,
      DepositInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.rmApiMapper.toGenericAmountAndCountOutputMetricRes(
        val.userName,
        val.record as GenericAmountAndCountOutputMetricRecord,
      ),
    );
    return {
      page_number: data.pageNumber,
      page_size: data.pageSize,
      total_pages: data.totalPages,
      total_records: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_WITHDRAWAL_COLUMN,
    ),
  })
  @Get('me/metrics/weekly/aggregated/withdrawals')
  public async weeklyAggregatedWithdrawalMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<GenericAmountAndCountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly withdrawals aggregated metrics`);
    const id = request.subjectId;
    const result = queryWeeklyAggregatedWithdrawalReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.rmService.getWeeklyAggregatedMetricForRm(
      id,
      AGGREGATED_METRIC_TYPES.WITHDRAWAL,
      options,
      WithdrawalInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.rmApiMapper.toGenericAmountAndCountOutputMetricRes(
        val.userName,
        val.record as GenericAmountAndCountOutputMetricRecord,
      ),
    );
    return {
      page_number: data.pageNumber,
      page_size: data.pageSize,
      total_pages: data.totalPages,
      total_records: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_BUY_TRADE_COLUMN,
    ),
  })
  @Get('me/metrics/weekly/aggregated/buy_trades')
  public async weeklyAggregatedBuyTradeMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<GenericAmountAndCountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly buy trades aggregated metrics`);
    const id = request.subjectId;
    const result = queryWeeklyAggregatedBuyTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.rmService.getWeeklyAggregatedMetricForRm(
      id,
      AGGREGATED_METRIC_TYPES.BUY_TRADE,
      options,
      BuyTradeInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.rmApiMapper.toGenericAmountAndCountOutputMetricRes(
        val.userName,
        val.record as GenericAmountAndCountOutputMetricRecord,
      ),
    );
    return {
      page_number: data.pageNumber,
      page_size: data.pageSize,
      total_pages: data.totalPages,
      total_records: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_SELL_TRADE_COLUMN,
    ),
  })
  @Get('me/metrics/weekly/aggregated/sell_trades')
  public async weeklyAggregatedSellTradeMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<GenericAmountAndCountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly sell trades aggregated metrics`);
    const id = request.subjectId;
    const result = queryWeeklyAggregatedSellTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.rmService.getWeeklyAggregatedMetricForRm(
      id,
      AGGREGATED_METRIC_TYPES.SELL_TRADE,
      options,
      SellTradeInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.rmApiMapper.toGenericAmountAndCountOutputMetricRes(
        val.userName,
        val.record as GenericAmountAndCountOutputMetricRecord,
      ),
    );
    return {
      page_number: data.pageNumber,
      page_size: data.pageSize,
      total_pages: data.totalPages,
      total_records: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_NET_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/metrics/weekly/aggregated/net_deposits')
  public async weeklyAggregatedNetDepositMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<GenericAmountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly net deposits aggregated metrics`);
    const id = request.subjectId;
    const result = queryWeeklyAggregatedNetDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.rmService.getWeeklyAggregatedMetricForRm(
      id,
      AGGREGATED_METRIC_TYPES.NET_DEPOSIT,
      options,
      NetDepositInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.rmApiMapper.toGenericAmountOutputMetricRes(
        val.userName,
        val.record as GenericAmountOutputMetricRecord,
      ),
    );
    return {
      page_number: data.pageNumber,
      page_size: data.pageSize,
      total_pages: data.totalPages,
      total_records: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @Get('me/metrics/daily/aggregated/net_deposits')
  public async dailyAggregatedNetDeposits(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyAggregatedMetricRes> {
    this.logger.info(`Getting RM's daily aggregated net deposits`);
    const id = request.subjectId;
    const result = queryDailyAggregatedNetDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyOutputMetricEntity>(query);

    const data = await this.rmService.getDailyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyNetDepositRes(val.rmName, val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @Get('me/metrics/daily/aggregated/deposits')
  public async dailyAggregatedDeposits(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyAggregatedMetricRes> {
    this.logger.info(`Getting RM's daily aggregated deposits`);
    const id = request.subjectId;
    const result = queryDailyAggregatedDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyOutputMetricEntity>(query);

    const data = await this.rmService.getDailyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyDepositRes(val.rmName, val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @Get('me/metrics/daily/aggregated/sell_trades')
  public async dailyAggregatedSellTrades(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyAggregatedMetricRes> {
    this.logger.info(`Getting RM's daily aggregated sell trades`);
    const id = request.subjectId;
    const result = queryDailyAggregatedSellTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyOutputMetricEntity>(query);

    const data = await this.rmService.getDailyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyDepositRes(val.rmName, val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @Get('me/metrics/daily/aggregated/buy_trades')
  public async dailyAggregatedBuyTrades(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyAggregatedMetricRes> {
    this.logger.info(`Getting RM's daily aggregated buy trades`);
    const id = request.subjectId;
    const result = queryDailyAggregatedBuyTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyOutputMetricEntity>(query);

    const data = await this.rmService.getDailyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyBuyTradeRes(val.rmName, val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @Get('me/metrics/daily/aggregated/withdrawals')
  public async dailyAggregatedWithdrawals(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyAggregatedMetricRes> {
    this.logger.info(`Getting RM's daily aggregated withdrawals`);
    const id = request.subjectId;
    const result = queryDailyAggregatedWithdrawalReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyOutputMetricEntity>(query);

    const data = await this.rmService.getDailyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyWithdrawalRes(val.rmName, val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      DAILY_CLIENT_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/metrics/daily/client/deposits')
  public async dailyClientDeposit(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyClientMetricRes> {
    this.logger.info(`Getting RM's client daily deposits`);
    const id = request.subjectId;

    const result = queryDailyClientDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyClientMetricEntity>(query);

    const data = await this.rmService.getDailyClientMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyClientDepositRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      DAILY_CLIENT_WITHDRAWAL_COLUMN,
    ),
  })
  @Get('me/metrics/daily/client/withdrawals')
  public async dailyClientWithdrawal(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyClientMetricRes> {
    this.logger.info(`Getting RM's client daily deposits`);
    const id = request.subjectId;

    const result = queryDailyClientWithdrawalReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyClientMetricEntity>(query);

    const data = await this.rmService.getDailyClientMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyClientWithdrawalRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      DAILY_CLIENT_BUY_TRADE_COLUMN,
    ),
  })
  @Get('me/metrics/daily/client/buy_trades')
  public async dailyClientBuyTrade(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyClientMetricRes> {
    this.logger.info(`Getting RM's client daily deposits`);
    const id = request.subjectId;

    const result = queryDailyClientBuyTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyClientMetricEntity>(query);

    const data = await this.rmService.getDailyClientMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyClientBuyTradeRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      DAILY_CLIENT_SELL_TRADE_COLUMN,
    ),
  })
  @Get('me/metrics/daily/client/sell_trades')
  public async dailyClientSellTrade(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyClientMetricRes> {
    this.logger.info(`Getting RM's client daily deposits`);
    const id = request.subjectId;

    const result = queryDailyClientSellTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyClientMetricEntity>(query);

    const data = await this.rmService.getDailyClientMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyClientSellTradeRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      DAILY_CLIENT_NET_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/metrics/daily/client/net_deposits')
  public async dailyClientNetDeposit(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedDailyClientMetricRes> {
    this.logger.info(`Getting RM's client daily deposits`);
    const id = request.subjectId;

    const result = queryDailyClientNetDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<DailyClientMetricEntity>(query);

    const data = await this.rmService.getDailyClientMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toDailyClientNetDepositRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @Get('me/metrics/latest_rms_weekly_net_deposits')
  public async rmsNetDepositMetricsUnderManager(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchWithDateRangeQuery,
  ): Promise<IPaginatedUserGenericAmountOutputMetricRes> {
    this.logger.info(`Getting RMs weekly net deposits metric for manager`);
    const id = request.subjectId;

    const result = searchNetDepositMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data = await this.rmService.getRmsLatestNetDepositMetricUnderManager(
      id,
      options,
    );

    const res = data.principals.map(principal =>
      this.rmApiMapper.toGenericAmountOutputMetricRes(
        principal.userName,
        principal.record.netDeposit,
      ),
    );
    return {
      page_number: data.pageNumber,
      page_size: data.pageSize,
      total_pages: data.totalPages,
      total_records: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/metrics/monthly/aggregated/deposits')
  public async monthlyAggregatedDeposits(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly deposits`);
    const id = request.subjectId;

    const result = queryMonthlyAggregatedDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.rmService.getMonthlyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toMonthlyAggregatedDepositRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_WITHDRAWAL_COLUMN,
    ),
  })
  @Get('me/metrics/monthly/aggregated/withdrawals')
  public async monthlyAggregatedWithdrawals(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly withdrawals`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedWithdrawalReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.rmService.getMonthlyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toMonthlyAggregatedWithdrawalRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_SELL_TRADE_COLUMN,
    ),
  })
  @Get('me/metrics/monthly/aggregated/sell_trades')
  public async monthlyAggregatedSellTrades(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly sell trades`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedSellTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.rmService.getMonthlyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toMonthlyAggregatedSellTradeRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_BUY_TRADE_COLUMN,
    ),
  })
  @Get('me/metrics/monthly/aggregated/buy_trades')
  public async monthlyAggregatedBuyTrades(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly buy trades`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedBuyTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.rmService.getMonthlyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toMonthlyAggregatedBuyTradeRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:rm_metrics')
  @ApiTags('RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_NET_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/metrics/monthly/aggregated/net_deposits')
  public async monthlyAggregatedNetDeposits(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly net deposits`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedNetDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.rmService.getMonthlyAggregatedMetric(id, options);
    const res = data.data.map(val =>
      this.rmApiMapper.toMonthlyAggregatedNetDepositRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:call_logs')
  @Get('me/call_logs/statistics')
  @ApiTags('RMs Call Logs')
  public async getCallLogsStatistics(
    @Req() request: AuthenticatedRequest,
    @Query() query: DateQuery,
  ): Promise<CallLogsStatisticsRes> {
    const id = request.subjectId;

    const result = dateQueryReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const fromDate: Date | null = result.data.fromDate ?? null;
    const toDate: Date | null = result.data.toDate ?? null;

    const statistic = await this.rmService.getRmStatistic(id, fromDate, toDate);

    return {
      rm_id: statistic.userId,
      rm_name: statistic.userName,
      from_date: statistic.fromDate?.toString(),
      to_date: statistic.toDate?.toString(),
      total_calls: statistic.totalCalls,
      call_results: statistic.callResults,
      call_status_counts: statistic.callStatusCounts,
    };
  }
}

export function buildCustomerQueryStructure(
  request: AuthenticatedRequest,
  query: AdvanceQueryWithPagination,
) {
  const result = searchComplexCustomerQuerySchema.safeParse(query);
  if (!result.success) throw result.error;

  const subjectId = request.subjectId;
  const {
    page,
    limit,

    // Order
    orderBy,

    // Filters
    filters,
  } = query;

  let gtiCustomerFields;
  let nonGtiCustomerFields;
  if (orderBy)
    [gtiCustomerFields, nonGtiCustomerFields] =
      separateCustomerListOrderByFields(orderBy);

  const gtiCustomerOptions: any = createGtiCustomerEntityOrmOptions(
    gtiCustomerFields,
    page,
    limit,
  );
  const mainCustomerOptions: any = createEntityOrmOptions<MainCustomerEntity>(
    nonGtiCustomerFields,
    page,
    limit,
  );

  let gtiCustomerFilters: string[] = [];
  let mainCustomerFilters: string[] = [];
  let kycFilters: string[] = [];
  let customerIdFilter: string | undefined;
  let labelFilter: string | undefined;
  let rmNameFilter: string | undefined;
  if (filters)
    [
      gtiCustomerFilters,
      mainCustomerFilters,
      kycFilters,
      customerIdFilter,
      labelFilter,
      rmNameFilter,
    ] = separateCustomerFilters(filters);

  const options: any = {
    offset: gtiCustomerOptions.offset,
    limit: gtiCustomerOptions.limit,
    orderBy: {
      gtiCustomer: gtiCustomerOptions.orderBy,
      mainCustomer: mainCustomerOptions.orderBy,
    },
    filters: {
      gtiCustomer:
        gtiCustomerFilters.length > 0
          ? { $and: createQueryFilter(gtiCustomerFilters) }
          : {},
      mainCustomer:
        mainCustomerFilters.length > 0
          ? { $and: createQueryFilter(mainCustomerFilters) }
          : {},
      label: labelFilter ? createQueryFilter(labelFilter)[0] : {},
      rmName: rmNameFilter ? createQueryFilter(rmNameFilter)[0] : {},
      id: customerIdFilter ? createQueryFilter(customerIdFilter)[0] : {},
    },
  };

  if (kycFilters.length > 0) {
    if (!options.filters.gtiCustomer.$and)
      options.filters.gtiCustomer.$and = [];
    options.filters.gtiCustomer.$and.push({
      kyc: {
        $and: createQueryFilter(kycFilters),
      },
    });
  }

  // check if order's property is one of column in GTI customer / DB (or else it is in Main customer)
  const gtiColumns = [
    ...Object.values(GTI_CUSTOMER_COLUMN),
    ...Object.values(KYC_COLUMN_QUERY),
  ];
  const isOrderInGtiCustomer =
    orderBy != undefined &&
    !Array.isArray(orderBy) &&
    gtiColumns.some(val => val == orderBy.replace(/^(-)/, ''));

  return {
    subjectId: subjectId,
    options: options,
    isOrderInGtiCustomer: isOrderInGtiCustomer,
  };
}
