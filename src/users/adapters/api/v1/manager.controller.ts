import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  Inject,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Permissions } from 'src/authorization/permissions.decorator';
import { AuthenticatedRequest } from 'src/authorization/authorization.types';
import {
  ManagerService,
  IManagerService,
} from 'src/users/domain/manager.service';
import { ManagerApiV1Mapper } from './manager.mapper';
import {
  IPaginatedUserGenericAmountAndCountOutputMetricRes,
  IPaginatedUserGenericAmountOutputMetricRes,
  IPaginatedUserGenericCountOutputMetricRes,
  RmsNoteRes,
  InviteUserRes,
  PaginatedMonthlyAggregatedMetricRes,
  PaginatedRmsCustomerHistoryRes,
  UsersOutputMetricByManagerRes,
  IUserGenericAmountOutputMetricRes,
  IUserGenericAmountAndCountOutputMetricRes,
} from './dto/manager.res';
import {
  CallLogsStatisticsQuery,
  CreateAndInviteUserReq,
  CustomerRmAssignmentDataReq,
  InviteUserReq,
  RmAssignmentReq,
  SearchOutputMetricQuery,
} from './dto/manager.req';
import {
  callLogsStatisticsQueryReqSchema,
  createAndInviteUserReqSchema,
  inviteUserReqSchema,
  queryMonthlyAggregatedBuyTradeReqSchema,
  queryMonthlyAggregatedDepositReqSchema,
  queryMonthlyAggregatedNetDepositReqSchema,
  queryMonthlyAggregatedSellTradeReqSchema,
  queryMonthlyAggregatedWithdrawalReqSchema,
  searchBuyTradeMetricReqSchema,
  searchChurnMetricReqSchema,
  searchCustomerSessionMetricReqSchema,
  searchCustomerUserHistoryReqSchema,
  searchDepositMetricReqSchema,
  searchNetDepositMetricReqSchema,
  searchPortfolioMetricReqSchema,
  searchRevenueMetricReqSchema,
  searchSellTradeMetricReqSchema,
  searchWithdrawalMetricReqSchema,
  validateCustomerRmAssignmentData,
} from './dto/manager.zod';
import {
  createDescriptionDecoratorForAdvanceQuery,
  createDescriptionDecoratorForCustomers,
  createDescriptionDecoratorForNotes,
  createEntityOrmOptions,
  createQueryOptions,
  customersSortByEquityFields,
  separateCustomerListOrderByFields,
} from './helper';
import { RoleService, IRoleService } from 'src/roles/domain/role.service';
import { ClientInformationRes, UserRes } from './dto/user.res';
import { UserApiV1Mapper } from './user.mapper';
import { WeeklyOutputMetricEntity } from 'src/performances/adapters/database/entities/redshift/weekly-output-metric.entity';
import { File, FileInterceptor } from '@nest-lab/fastify-multer';
import { FastifyReply } from 'fastify';
import { parse } from 'csv-parse/sync';
import { parse as csvParser } from 'json2csv';
import { CustomerApiV1Mapper } from 'src/customers/adapters/api/v1/customer.mapper';
import {
  CustomerUserService,
  ICustomerUserService,
} from 'src/users/domain/customer-user.service';
import { MonthlyAggregatedMetricEntity } from 'src/performances/adapters/database/entities/redshift/monthly-output-metrics.entity';
import {
  CallLogsStatisticsRes,
  DailyAggregatedPropertiesMetricRes,
  PaginatedCustomersRes,
} from './dto/rm.res';
import {
  queryAggregatedDepositForDailyAggregatedMetricReqSchema,
  queryWeeklyAggregatedBuyTradeReqSchema,
  queryWeeklyAggregatedDepositReqSchema,
  queryWeeklyAggregatedNetDepositReqSchema,
  queryWeeklyAggregatedSellTradeReqSchema,
  queryWeeklyAggregatedWithdrawalReqSchema,
  searchCustomerQuerySchema,
} from './dto/rm.zod';
import { Customer } from 'src/customers/domain/models/customer.model';
import {
  CustomerService,
  ICustomerService,
} from 'src/customers/domain/customer.service';
import { CustomerUserHistoryEntity } from '../../database/entities/main/customer-user-history.entity';
import { noteAdvanceQueryReqSchema } from './dto/user.zod';
import { NoteEntity } from 'src/notes/adapters/database/entities/main/note.entity';
import { PaginatedRes } from 'src/common/common.res';
import {
  AdvanceQuery,
  AdvanceQueryWithPagination,
  DateQuery,
  orderByKey,
} from 'src/common/common.req';
import { SearchCustomerQuery } from 'src/customers/adapters/api/v1/dto/customer.req';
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
import { buildCustomerQueryStructure } from './rm.controller';
import { createNoteQueryOptions } from 'src/notes/adapters/api/v1/dto/note.req';
import { CALL_LOGS_STATISTICS_KEY_MAPPING } from 'src/call-logs/domain/models/call-logs.model';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@Controller({ version: '1', path: 'managers' })
export class ManagerV1Controller {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ManagerApiV1Mapper)
    private readonly managerApiMapper: ManagerApiV1Mapper,
    @Inject(UserApiV1Mapper)
    private readonly userMapper: UserApiV1Mapper,
    @Inject(CustomerApiV1Mapper)
    private readonly customerMapper: CustomerApiV1Mapper,
    @Inject(ManagerService)
    private readonly managerService: IManagerService,
    @Inject(CustomerUserService)
    private readonly customerUserService: ICustomerUserService,
    @Inject(RoleService)
    private readonly roleService: IRoleService,
    @Inject(CustomerService)
    private readonly customerService: ICustomerService,
  ) {}

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_output_metrics')
  public async latestWeekOutputMetric(
    @Req() request: AuthenticatedRequest,
  ): Promise<UsersOutputMetricByManagerRes> {
    this.logger.info(`Getting RMs latest week output metric for manager`);
    const id = request.subjectId;

    const data =
      await this.managerService.getRmsLatestWeeklyOutputMetricByManager(id);
    return this.managerApiMapper.toUserOutputMetricRes(data.principals);
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_deposits')
  public async latestWeeklyDepositMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericAmountAndCountOutputMetricRes> {
    this.logger.info(`Getting RMs latest week deposits metric for manager`);
    const id = request.subjectId;

    const result = searchDepositMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklyDepositMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toUserGenericAmountAndCountOutputMetricRes(
        principal.userName,
        principal.record.deposit,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_withdrawals')
  public async latestWeeklyWithdrawalMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericAmountAndCountOutputMetricRes> {
    this.logger.info(`Getting RMs latest week withdrawals metric for manager`);
    const id = request.subjectId;

    const result = searchWithdrawalMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklyWithdrawalMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toUserGenericAmountAndCountOutputMetricRes(
        principal.userName,
        principal.record.withdrawal,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_net_deposits')
  public async latestWeeklyNetDepositMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericAmountOutputMetricRes> {
    this.logger.info(`Getting RMs latest week net deposits metric for manager`);
    const id = request.subjectId;

    const result = searchNetDepositMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklyNetDepositMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toGenericAmountOutputMetricRes(
        principal.userName,
        principal.record.netDeposit,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_buy_trades')
  public async latestWeeklyBuyTradeMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericAmountAndCountOutputMetricRes> {
    this.logger.info(`Getting RMs latest week buy trades metric for manager`);
    const id = request.subjectId;

    const result = searchBuyTradeMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklyBuyTradeMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toUserGenericAmountAndCountOutputMetricRes(
        principal.userName,
        principal.record.buyTrade,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_sell_trades')
  public async latestWeeklySellTradeMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericAmountAndCountOutputMetricRes> {
    this.logger.info(`Getting RMs latest week sell trades metric for manager`);
    const id = request.subjectId;

    const result = searchSellTradeMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklySellTradeMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toUserGenericAmountAndCountOutputMetricRes(
        principal.userName,
        principal.record.sellTrade,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_portfolio')
  public async latestWeeklyPortfolioMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericAmountOutputMetricRes> {
    this.logger.info(`Getting RMs latest week revenue metric for manager`);
    const id = request.subjectId;

    const result = searchPortfolioMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklyPortfolioMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toGenericAmountOutputMetricRes(
        principal.userName,
        principal.record.portfolio,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_revenue')
  public async latestWeeklyRevenueMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericAmountOutputMetricRes> {
    this.logger.info(`Getting RMs latest week revenue metric for manager`);
    const id = request.subjectId;

    const result = searchRevenueMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklyRevenueMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toGenericAmountOutputMetricRes(
        principal.userName,
        principal.record.revenue,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_churn')
  public async latestWeeklyChurnMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericCountOutputMetricRes> {
    this.logger.info(`Getting RMs latest week churn metric for manager`);
    const id = request.subjectId;

    const result = searchChurnMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklyChurnMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toGenericCountOutputMetricRes(
        principal.userName,
        principal.record.churn,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/latest_weekly_customer_session')
  public async latestWeeklyCustomerSessionMetric(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<IPaginatedUserGenericCountOutputMetricRes> {
    this.logger.info(
      `Getting RMs latest week customer session metric for manager`,
    );
    const id = request.subjectId;

    const result = searchCustomerSessionMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { orderBy, page, limit } = query;
    const options: any = createEntityOrmOptions<WeeklyOutputMetricEntity>(
      orderBy,
      page,
      limit,
    );

    const data =
      await this.managerService.getRmsLatestWeeklyCustomerSessionMetricByManager(
        id,
        options,
      );

    const res = data.principals.map(principal =>
      this.managerApiMapper.toGenericCountOutputMetricRes(
        principal.userName,
        principal.record.customerSession,
      ),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/deposits/summary')
  public async aggregatedPropertiesOnDailyAggregatedDeposits(
    @Req() request: AuthenticatedRequest,
    @Query() query: DateQuery,
  ): Promise<DailyAggregatedPropertiesMetricRes[]> {
    this.logger.info(`Getting RM's daily aggregated deposits`);
    const id = request.subjectId;

    const result =
      queryAggregatedDepositForDailyAggregatedMetricReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const { fromDate, toDate } = query;
    const options: any = {};

    if (fromDate && toDate) {
      options.filters = {
        date_id: {
          $gte: new Date(fromDate),
          $lte: new Date(toDate),
        },
      };
    } else if (fromDate) {
      options.filters = {
        date_id: {
          $gte: new Date(fromDate),
        },
      };
    } else if (toDate) {
      options.filters = {
        date_id: {
          $lte: new Date(toDate),
        },
      };
    }

    const data =
      await this.managerService.getManagerAggregatedPropertiesOnDailyAggregatedMetrics(
        id,
        options,
      );
    const res = data.map(val =>
      this.managerApiMapper.toAggregatedDailyDepositRes(
        val.rmName,
        val,
        result.data.fromDate,
        result.data.toDate,
      ),
    );
    return res;
  }

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/rms_metrics/weekly/aggregated/deposits')
  public async weeklyAggregatedDepositMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<IUserGenericAmountAndCountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly deposits aggregated metrics`);
    const id = request.subjectId;

    const result = queryWeeklyAggregatedDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.managerService.getRmsWeeklyAggregatedMetric(
      id,
      AGGREGATED_METRIC_TYPES.DEPOSIT,
      options,
      DepositInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.managerApiMapper.toUserGenericAmountAndCountOutputMetricRes(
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

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_WITHDRAWAL_COLUMN,
    ),
  })
  @Get('me/rms_metrics/weekly/aggregated/withdrawals')
  public async weeklyAggregatedWithdrawalMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<IUserGenericAmountAndCountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly deposits for manager`);
    const id = request.subjectId;
    const result = queryWeeklyAggregatedWithdrawalReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.managerService.getRmsWeeklyAggregatedMetric(
      id,
      AGGREGATED_METRIC_TYPES.WITHDRAWAL,
      options,
      WithdrawalInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.managerApiMapper.toUserGenericAmountAndCountOutputMetricRes(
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

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_BUY_TRADE_COLUMN,
    ),
  })
  @Get('me/rms_metrics/weekly/aggregated/buy_trades')
  public async weeklyAggregatedBuyTradeMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<IUserGenericAmountAndCountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly buy trades for manager`);
    const id = request.subjectId;
    const result = queryWeeklyAggregatedBuyTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.managerService.getRmsWeeklyAggregatedMetric(
      id,
      AGGREGATED_METRIC_TYPES.BUY_TRADE,
      options,
      BuyTradeInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.managerApiMapper.toUserGenericAmountAndCountOutputMetricRes(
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

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_SELL_TRADE_COLUMN,
    ),
  })
  @Get('me/rms_metrics/weekly/aggregated/sell_trades')
  public async weeklyAggregatedSellTradeMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<IUserGenericAmountAndCountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly sell trades for manager`);
    const id = request.subjectId;
    const result = queryWeeklyAggregatedSellTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.managerService.getRmsWeeklyAggregatedMetric(
      id,
      AGGREGATED_METRIC_TYPES.SELL_TRADE,
      options,
      SellTradeInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.managerApiMapper.toUserGenericAmountAndCountOutputMetricRes(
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

  @Permissions('read:manager_rms_metrics')
  @ApiTags('Manager RM Metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      WEEKLY_AGGREGATED_NET_DEPOSIT_COLUMN,
    ),
  })
  @Get('me/rms_metrics/weekly/aggregated/net_deposits')
  public async weeklyAggregatedNetDepositMetrics(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<IUserGenericAmountOutputMetricRes>> {
    this.logger.info(`Getting RM's weekly net deposits for manager`);
    const id = request.subjectId;
    const result = queryWeeklyAggregatedNetDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<WeeklyOutputMetricEntity>(query);
    const data = await this.managerService.getRmsWeeklyAggregatedMetric(
      id,
      AGGREGATED_METRIC_TYPES.NET_DEPOSIT,
      options,
      NetDepositInformationDTO.fields(),
    );
    const res = data.principals.map(val =>
      this.managerApiMapper.toGenericAmountOutputMetricRes(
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

  @Permissions('read:manager_rms_metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_DEPOSIT_COLUMN,
    ),
  })
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/monthly/aggregated/deposits')
  public async rmsMonthlyAggregatedDeposits(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly deposits for manager`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.managerService.getRmsMonthlyAggregatedMetric(
      id,
      options,
    );
    const res = data.data.map(val =>
      this.managerApiMapper.toMonthlyAggregatedDepositRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_WITHDRAWAL_COLUMN,
    ),
  })
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/monthly/aggregated/withdrawals')
  public async rmsMonthlyAggregatedWithdrawals(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly withdrawals for manager`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedWithdrawalReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.managerService.getRmsMonthlyAggregatedMetric(
      id,
      options,
    );
    const res = data.data.map(val =>
      this.managerApiMapper.toMonthlyAggregatedWithdrawalRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }
  @Permissions('read:manager_rms_metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_SELL_TRADE_COLUMN,
    ),
  })
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/monthly/aggregated/sell_trades')
  public async rmsMonthlyAggregatedSellTrades(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly sell trades for manager`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedSellTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.managerService.getRmsMonthlyAggregatedMetric(
      id,
      options,
    );
    const res = data.data.map(val =>
      this.managerApiMapper.toMonthlyAggregatedSellTradeRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_BUY_TRADE_COLUMN,
    ),
  })
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/monthly/aggregated/buy_trades')
  public async rmsMonthlyAggregatedBuyTrades(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly buy trades for manager`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedBuyTradeReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.managerService.getRmsMonthlyAggregatedMetric(
      id,
      options,
    );
    const res = data.data.map(val =>
      this.managerApiMapper.toMonthlyAggregatedBuyTradeRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @ApiOperation({
    description: createDescriptionDecoratorForAdvanceQuery(
      MONTHLY_AGGREGATED_NET_DEPOSIT_COLUMN,
    ),
  })
  @ApiTags('Manager RM Metrics')
  @Get('me/rms_metrics/monthly/aggregated/net_deposits')
  public async rmsMonthlyAggregatedNetDeposits(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedMonthlyAggregatedMetricRes> {
    this.logger.info(`Getting RM's monthly net deposits for manager`);
    const id = request.subjectId;
    const result = queryMonthlyAggregatedNetDepositReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createQueryOptions<MonthlyAggregatedMetricEntity>(query);

    const data = await this.managerService.getRmsMonthlyAggregatedMetric(
      id,
      options,
    );
    const res = data.data.map(val =>
      this.managerApiMapper.toMonthlyAggregatedNetDepositRes(val),
    );
    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms')
  @ApiTags('Manager RMs')
  @Get('me/rms')
  public async getRms(
    @Req() request: AuthenticatedRequest,
  ): Promise<UserRes[]> {
    this.logger.info(`Getting RMs for manager`);
    const id = request.subjectId;

    const rms = await this.managerService.getRmsWithProfile(id);
    const response = rms.map(rm => this.userMapper.toRes(rm));
    response.forEach(item => {
      delete item.permissions;
    });
    return response;
  }

  @Permissions('read:manager_rms')
  @ApiTags('Manager RMs')
  @ApiOperation({
    description: createDescriptionDecoratorForNotes(),
  })
  @Get('me/rms/notes')
  public async getRmsNotes(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedRes<RmsNoteRes>> {
    const id = request.subjectId;
    this.logger.info(`Getting All RMs Notes for manager ${id}`);
    const result = noteAdvanceQueryReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createNoteQueryOptions<NoteEntity>(query);
    const rmsNotes = await this.managerService.getRmsNotesByManagerId(
      id,
      options,
    );
    const response = rmsNotes.data.map(val =>
      this.managerApiMapper.toRmsNotesRes(val),
    );

    return {
      page_number: rmsNotes.pageNumber,
      page_size: rmsNotes.pageNumber,
      total_pages: rmsNotes.totalPages,
      total_records: rmsNotes.totalRecords,
      data: response,
    };
  }

  @Permissions('read:manager_rms')
  @ApiTags('Manager RMs')
  @ApiOperation({
    description: createDescriptionDecoratorForNotes(),
  })
  @Get('me/rms/notes/download')
  public async downloadRmsNotes(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQuery,
    @Res() res: FastifyReply,
  ) {
    const id = request.subjectId;
    this.logger.info(`Download notes`);
    const result = noteAdvanceQueryReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options = createNoteQueryOptions<NoteEntity>(query);
    const rmsNotes = await this.managerService.getRmsNotesByManagerId(
      id,
      options,
    );
    const response = rmsNotes.data.map(val =>
      this.managerApiMapper.toRmsNotesRes(val),
    );

    const csvData = csvParser(response);

    res.header('Content-Type', 'application/csv');
    res.header('Content-Disposition', 'attachment; filename=notes.csv');
    return res.send(csvData);
  }

  @Permissions('create:invite_users')
  @ApiTags('Manager RMs')
  @Post('create_and_invite_user')
  async createAndInviteUser(
    @Req() request: AuthenticatedRequest,
    @Body() requestBody: CreateAndInviteUserReq,
  ): Promise<InviteUserRes> {
    this.logger.info(`Creating and inviting new user`, requestBody);

    const validationResult =
      createAndInviteUserReqSchema.safeParse(requestBody);
    if (!validationResult.success) throw validationResult.error;

    try {
      this.logger.info(`Check if role ${requestBody.role_id} exists in Auth0`);
      await this.roleService.getRole(requestBody.role_id);
    } catch (error) {
      throw new Error(
        `Failed to get role with id ${requestBody.role_id}. ${JSON.stringify(
          error,
        )}`,
      );
    }

    const managerId = request.subjectId;
    try {
      const response = await this.managerService.createAndInviteUser(
        requestBody.email,
        requestBody.role_id,
        managerId,
      );
      return response;
    } catch (error) {
      this.logger.error(
        `Failed to create and invite user with email ${
          requestBody.email
        }. ${JSON.stringify(error)}`,
      );
      throw new Error(
        `Failed to create and invite user with email ${
          requestBody.email
        }. ${JSON.stringify(error)}`,
      );
    }
  }

  @Permissions('create:invite_users')
  @ApiTags('Manager RMs')
  @Post('invite_user')
  async inviteUser(@Body() requestBody: InviteUserReq): Promise<InviteUserRes> {
    this.logger.info(`Invite user`, requestBody);

    const validationResult = inviteUserReqSchema.safeParse(requestBody);
    if (!validationResult.success) throw validationResult.error;

    try {
      const response = await this.managerService.createChangePasswordEmail(
        requestBody.email,
      );
      return response;
    } catch (error) {
      this.logger.error(
        `Failed to invite user with email ${requestBody.email}. ${error}`,
      );
      throw new Error(
        `Failed to invite user with email ${requestBody.email}. ${error}`,
      );
    }
  }

  @Permissions('create:assign_rms_to_customers')
  @ApiTags('Manager RMs')
  @Post('assign_rms_to_customers')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: RmAssignmentReq,
  })
  async assignRmsToCustomers(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 500000000 }),
          new FileTypeValidator({ fileType: 'text/csv' }),
        ],
      }),
    )
    file: File,
  ): Promise<boolean> {
    this.logger.setContext(
      `${ManagerV1Controller.name} - ${this.assignRmsToCustomers.name}`,
    );
    this.logger.info(`Uploading Customer RM Assignment csv file`);

    if (!file.buffer) throw new Error('File is empty');

    const data = parse(file.buffer, {
      columns: true,
      skip_empty_lines: true,
    });

    const validatedData: CustomerRmAssignmentDataReq[] =
      validateCustomerRmAssignmentData(data);
    const records = validatedData.map(datum =>
      this.managerApiMapper.toCustomerRmAssignmentRecord(datum),
    );
    const count = records.length;
    this.logger.info(`Assigning ${count} customers-rm pairs`);

    try {
      await this.customerUserService.assignRmsToCustomers(records);
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = `${error.message}. Stop assignment customers to RMs`;
        this.logger.error(errorMessage);
        throw new Error(errorMessage);
      }
      this.logger.error(error);
      throw error;
    }

    return true;
  }

  // Should be deprecated
  @Permissions('read:manager_customers')
  @ApiTags('Manager RMs')
  @Get('me/customers')
  public async getAllCustomersOld(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchCustomerQuery,
  ): Promise<PaginatedCustomersRes> {
    this.logger.info(`Getting All customers for manager`);

    const result = searchCustomerQuerySchema.safeParse(query);
    if (!result.success) throw result.error;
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

    const response = await this.customerService.listMainCustomersOld(options);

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

  @Permissions('read:manager_customers')
  @ApiTags('Manager RMs')
  @ApiOperation({
    description: createDescriptionDecoratorForCustomers(),
  })
  @Get('me/customers/v2')
  public async getAllCustomers(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdvanceQueryWithPagination,
  ): Promise<PaginatedCustomersRes> {
    this.logger.info(`Getting All customers for manager`);

    const { subjectId, options, isOrderInGtiCustomer } =
      buildCustomerQueryStructure(request, query);

    const response = await this.managerService.getRMsCustomers(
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

  @Permissions('read:manager_customers')
  @ApiTags('Manager RMs')
  @Get('me/customers/names')
  public async getCustomerNames(
    @Req() request: AuthenticatedRequest,
  ): Promise<ClientInformationRes[]> {
    const id = request.subjectId;
    this.logger.info(`Getting customer names of Manager id ${id}`);

    const res = await this.managerService.getCustomerProfiles(id);

    return res.map(val =>
      this.managerApiMapper.toClientInformationRes(id, val),
    );
  }

  @Permissions('read:assign_rms_to_customers')
  @ApiTags('Manager RMs')
  @Get('me/rms/assigned_customers_history')
  public async getRmsCustomerHistory(
    @Req() request: AuthenticatedRequest,
    @Query() query: SearchOutputMetricQuery,
  ): Promise<PaginatedRmsCustomerHistoryRes> {
    this.logger.info(`Getting RMs Customer History for manager`);
    const id = request.subjectId;
    const result = searchCustomerUserHistoryReqSchema.safeParse(query);
    if (!result.success) throw result.error;

    const options: any = createEntityOrmOptions<CustomerUserHistoryEntity>(
      query.orderBy,
      query.page,
      query.limit,
    );
    const data = await this.managerService.getRMsCustomerHistory(id, options);
    const res = data.data.map(val =>
      this.managerApiMapper.toRmsCustomerHistoryRes(val),
    );

    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      data: res,
    };
  }

  @Permissions('read:manager_rms_metrics')
  @Get('me/rms/call_logs/statistics')
  @ApiTags('RMs Call Logs')
  public async getRmsCallLogsStatistics(
    @Req() request: AuthenticatedRequest,
    @Query() query: CallLogsStatisticsQuery,
  ): Promise<CallLogsStatisticsRes[]> {
    const id = request.subjectId;

    const safeQuery = callLogsStatisticsQueryReqSchema.safeParse(query);
    if (!safeQuery.success) throw safeQuery.error;

    const fromDate: Date | null = safeQuery.data.fromDate ?? null;
    const toDate: Date | null = safeQuery.data.toDate ?? null;
    const orderBy: string | null = safeQuery.data.orderBy ?? null;

    let rmsStatistics =
      await this.managerService.getRmsCallLogsStatisticsByManagerId(
        id,
        fromDate,
        toDate,
      );

    if (orderBy)
      rmsStatistics = orderByKey(
        rmsStatistics as [],
        CALL_LOGS_STATISTICS_KEY_MAPPING,
        orderBy,
      );

    const result: CallLogsStatisticsRes[] = rmsStatistics.map(statistic => {
      return {
        rm_id: statistic.userId,
        rm_name: statistic.userName,
        from_date: statistic.fromDate?.toString(),
        to_date: statistic.toDate?.toString(),
        total_calls: statistic.totalCalls,
        call_results: statistic.callResults,
        call_status_counts: statistic.callStatusCounts,
      };
    });

    return result;
  }
}
