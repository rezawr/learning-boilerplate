import { Injectable, Inject } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { DailyClientMetricRepository } from 'src/performances/adapters/database/daily-client-metric.repository';
import { DailyOutputMetricRepository } from 'src/performances/adapters/database/daily-output-metric.repository';
import {
  BuyTradeInformationDTO,
  DepositInformationDTO,
  NetDepositInformationDTO,
  SellTradeInformationDTO,
  WithdrawalInformationDTO,
} from 'src/performances/adapters/database/entities/redshift/weekly-output-metric.dto';
import { WeeklyOutputMetricEntity } from 'src/performances/adapters/database/entities/redshift/weekly-output-metric.entity';
import { IDailyClientMetricRepository } from 'src/performances/domain/daily-client-metric-performance.repository';
import {
  IDailyOutputMetricRepository,
  SearchOptions,
} from 'src/performances/domain/daily-output-metric-performance.repository';
import { PaginatedDailyClientMetricRecord } from 'src/performances/domain/models/client-metric-performance.model';
import {
  GenericOutputMetricPrincipal,
  PaginatedGenericOutputMetricDetailsPrincipals,
  PaginatedDailyOutputMetricRecord,
  PaginatedMonthlyAggregatedMetricRecord,
  PaginatedGenericAggregatedMetricDetailsPrincipals,
  AGGREGATED_METRIC_TYPES,
  DailyOutputMetricRecordWithAggregatedProperties,
} from 'src/performances/domain/models/output-metric-performance.model';
import {
  WeeklyOutputMetricPerformanceService,
  IWeeklyOutputMetricPerformanceService,
} from 'src/performances/domain/weekly-output-metric-performance.service';
import { ManagerRmRepository } from '../adapters/database/manager-rm.repository';
import { UserRepository } from '../adapters/database/user.repository';
import { GtiRmRepository } from '../adapters/external/thirdparty/gti-rm.repository';
import { ManagerService, IManagerService } from './manager.service';
import { User } from './models/user.model';
import { IUserRepository } from './user.repository';
import { UserService, IUserService } from './user.service';
import { MonthlyAggregatedMetricEntity } from 'src/performances/adapters/database/entities/redshift/monthly-output-metrics.entity';
import { MonthlyAggregatedMetricRepository } from 'src/performances/adapters/database/monthly-output-metric.repository';
import {
  GtiCustomerPrincipal,
  PaginatedCustomers,
} from 'src/customers/domain/models/customer.model';
import {
  CustomerService,
  ICustomerService,
} from 'src/customers/domain/customer.service';
import {
  CustomerUserService,
  ICustomerUserService,
} from './customer-user.service';
import { ComplexSearchOptions } from 'src/common/utils.repository';
import { DailyOutputMetricEntity } from 'src/performances/adapters/database/entities/redshift/daily-output-metric.entity';
import { CallLogsStatistics } from 'src/call-logs/domain/models/call-logs.model';
import { CallLogsService } from 'src/call-logs/domain/call-logs.service';

interface IRmService {
  getAllRMsCustomers(
    rmId: string,
    db: 'main' | 'gti',
    options?: any,
  ): Promise<PaginatedCustomers>;

  getCustomerProfiles(rmId: string): Promise<GtiCustomerPrincipal[]>;
  validateCustomerUnderUser(
    userId: string,
    customerId: number,
  ): Promise<boolean>;

  cacheRmInGti(rmId: string): Promise<boolean>;

  getLatestWeeklyOutputMetric(
    rmId: string,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<GenericOutputMetricPrincipal>;

  getWeeklyAggregatedMetricForRm(
    rmId: string,
    metricType: AGGREGATED_METRIC_TYPES,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals>;
  getRmsLatestNetDepositMetricUnderManager(
    rmId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getDailyAggregatedMetric(
    rmId: string,
    options?: any,
  ): Promise<PaginatedDailyOutputMetricRecord>;
  getDailyClientMetric(
    rmId: string,
    options?: any,
  ): Promise<PaginatedDailyClientMetricRecord>;
  getMonthlyAggregatedMetric(
    rmId: string,
    options?: SearchOptions<MonthlyAggregatedMetricEntity>,
  ): Promise<PaginatedMonthlyAggregatedMetricRecord>;
  getWeeklyAggregatedMetricUnderSameManager(
    rmId: string,
    metricType: AGGREGATED_METRIC_TYPES,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals>;
  getRmAggregatedPropertiesOnDailyAggregatedMetrics(
    rmId: string,
    options?: ComplexSearchOptions<DailyOutputMetricEntity> | undefined,
  ): Promise<DailyOutputMetricRecordWithAggregatedProperties[]>;

  getRmStatistic(
    userId: string,
    fromDate: Date | null,
    toDate: Date | null,
  ): Promise<CallLogsStatistics>;
}

@Injectable()
class RmService implements IRmService {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(UserRepository)
    private readonly userRepo: IUserRepository,
    @Inject(WeeklyOutputMetricPerformanceService)
    private readonly weeklyOutputMetricService: IWeeklyOutputMetricPerformanceService,
    @Inject(DailyOutputMetricRepository)
    private readonly dailyOutputMetricRepository: IDailyOutputMetricRepository,
    @Inject(ManagerService)
    private readonly managerService: IManagerService,
    @Inject(ManagerRmRepository)
    private readonly managerRmRepo: ManagerRmRepository,
    @Inject(UserService)
    private readonly userService: IUserService,
    @Inject(CustomerService)
    private readonly customerService: ICustomerService,
    @Inject(CustomerUserService)
    private readonly customerUserService: ICustomerUserService,
    @Inject(GtiRmRepository)
    private readonly gtiRmRepo: GtiRmRepository,
    @Inject(DailyClientMetricRepository)
    private readonly dailyClientMetricRepository: IDailyClientMetricRepository,
    @Inject(MonthlyAggregatedMetricRepository)
    private readonly monthlyAggregatedMetricRepo: MonthlyAggregatedMetricRepository,
    @Inject(CallLogsService)
    private readonly callLogsService: CallLogsService,
  ) {}

  async getCustomerProfiles(rmId: string): Promise<GtiCustomerPrincipal[]> {
    const customerUsers = await this.customerUserService.getUserCustomers(rmId);
    if (customerUsers == null || !customerUsers.customerIds) return [];

    const filters = { id: { $in: customerUsers.customerIds } };
    const customerProfiles = await this.customerService.search(filters);
    return customerProfiles;
  }

  // NB: Currently Manager is using this function too. That is the reason why there is a manager logic here
  async validateCustomerUnderUser(
    userId: string,
    customerId: number,
  ): Promise<boolean> {
    const isRmValidCustomer =
      await this.customerUserService.validateCustomerUnderRMs(
        [userId],
        [customerId],
      );

    if (!isRmValidCustomer) {
      // Check for the scenario when user is manager
      return await this.managerService.validateCustomerUnderManager(
        userId,
        customerId,
      );
    }

    return true;
  }

  // GTI
  async cacheRmInGti(rmId: string): Promise<boolean> {
    this.logger.info(`Cache RM data of id ${rmId} in GTI`);
    const user = await this.userRepo.get(rmId);
    if (!user) throw new Error('User not found');

    const name = user.principal.record.name;
    const whatsappUrlLink = user.principal.record.whatsappUrlLink;
    if (!whatsappUrlLink)
      throw new Error(`Missing whatsapp url link for user ${rmId}`);

    return await this.gtiRmRepo.cacheRmInGti(rmId, name, whatsappUrlLink);
  }

  // Performance
  async getLatestWeeklyOutputMetric(
    rmId: string,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<GenericOutputMetricPrincipal> {
    return await this.weeklyOutputMetricService.getLatestWeeklyOutputMetric(
      rmId,
      options,
      fields,
    );
  }

  async getWeeklyAggregatedMetricForRm(
    rmId: string,
    metricType: AGGREGATED_METRIC_TYPES,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[] | undefined,
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    const user = await this.userService.get(rmId);
    if (user == null) throw new Error('User not found');

    options.filters = { ...options.filters, rm_id: user.principal.id };
    this.logger.info(
      `Getting RM's weekly ${metricType.toLowerCase()}s aggregated metrics for user ${
        user.principal.id
      }`,
    );
    return this.getWeeklyAggregatedMetric(metricType, options, fields);
  }
  async getWeeklyAggregatedMetric(
    metricType: AGGREGATED_METRIC_TYPES,
    options: any,
    fields?: any,
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    switch (metricType) {
      case AGGREGATED_METRIC_TYPES.DEPOSIT:
        return this.weeklyOutputMetricService.getWeeklyAggregatedDepositMetric(
          options.filters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof DepositInformationDTO)[],
        );
      case AGGREGATED_METRIC_TYPES.WITHDRAWAL:
        return this.weeklyOutputMetricService.getWeeklyAggregatedWithdrawalMetric(
          options.filters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof WithdrawalInformationDTO)[],
        );
      case AGGREGATED_METRIC_TYPES.BUY_TRADE:
        return this.weeklyOutputMetricService.getWeeklyAggregatedBuyTradeMetric(
          options.filters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof BuyTradeInformationDTO)[],
        );
      case AGGREGATED_METRIC_TYPES.SELL_TRADE:
        return this.weeklyOutputMetricService.getWeeklyAggregatedSellTradeMetric(
          options.filters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof SellTradeInformationDTO)[],
        );
      case AGGREGATED_METRIC_TYPES.NET_DEPOSIT:
        return this.weeklyOutputMetricService.getWeeklyAggregatedNetDepositMetric(
          options.filters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof NetDepositInformationDTO)[],
        );
      default:
        throw new Error('metric type is incorrect');
    }
  }

  async getWeeklyAggregatedMetricUnderSameManager(
    rmId: string,
    metricType: AGGREGATED_METRIC_TYPES,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[] | undefined,
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    const user = await this.userService.get(rmId);
    if (user == null) throw new Error('User not found');

    const manager = await this.getManager(rmId);

    const rmIds = await this.managerService.getRmIdsByManagerId(
      manager.principal.id,
    );

    options.filters = { ...options.filters, rm_id: { $in: rmIds } };
    this.logger.info(
      `Getting RM's weekly ${metricType.toLowerCase()}s aggregated metrics under the same manager for user ${
        user.principal.id
      }`,
    );
    return this.getWeeklyAggregatedMetric(metricType, options, fields);
  }

  async getManager(rmId: string): Promise<User> {
    this.logger.info(`Getting manager for rm ${rmId}`);
    const manager = await this.managerRmRepo.getManagerByRmId(rmId);
    if (!manager) throw new Error(`No manager is found for rm ${rmId}`);

    return manager;
  }

  async getRmsLatestNetDepositMetricUnderManager(
    rmId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    this.logger.info(
      `Getting rms latest net deposit metric under manager of rm ${rmId}`,
    );

    this.logger.info(`Getting manager for rm ${rmId}`);
    const manager = await this.getManager(rmId);

    this.logger.info(`Getting rms under manager ${manager.principal.id}`);
    const rmIds = await this.managerService.getRmIdsByManagerId(
      manager.principal.id,
    );

    const latestWeekId = await this.weeklyOutputMetricService.getLatestWeekId();
    if (!latestWeekId) throw new Error('No latest week id found');

    const filters = { week_id: latestWeekId, rm_id: { $in: rmIds } };
    const orderBy = {
      week_id: 'DESC',
      ...options?.orderBy,
    };

    return await this.weeklyOutputMetricService.getWeeklyOutputMetric(
      filters,
      orderBy,
      options?.limit,
      options?.offset,
      NetDepositInformationDTO.fields(),
    );
  }

  async getDailyAggregatedMetric(
    rmId: string,
    options?: any,
  ): Promise<PaginatedDailyOutputMetricRecord> {
    const user = await this.userService.get(rmId);

    if (user == null) throw new Error('User not found');
    const { orderBy, limit, offset, filters } = options;

    if (!filters.$and) filters.$and = [];
    filters.$and.push({ rm_id: rmId });

    const data = await this.dailyOutputMetricRepository.search({
      filters,
      orderBy,
      limit,
      offset,
    });

    return data;
  }

  async getDailyClientMetric(rmId: string, options?: any) {
    const user = await this.userService.get(rmId);

    if (user == null) throw new Error('User not found');
    const { orderBy, limit, offset, filters } = options;

    const newFilters: any = { ...filters, rm_id: rmId };

    const data = await this.dailyClientMetricRepository.search({
      filters: newFilters,
      orderBy,
      limit,
      offset,
    });

    return data;
  }

  async getMonthlyAggregatedMetric(
    rmId: string,
    options?: SearchOptions<MonthlyAggregatedMetricEntity>,
  ): Promise<PaginatedMonthlyAggregatedMetricRecord> {
    const user = await this.userService.get(rmId);
    if (user == null) throw new Error('User not found');

    const { orderBy, limit, offset, filters } = options!;
    const newFilters: any = { ...filters, rm_id: rmId };

    const data = await this.monthlyAggregatedMetricRepo.search({
      filters: newFilters,
      orderBy,
      limit,
      offset,
    });

    return data;
  }
  async getRmAggregatedPropertiesOnDailyAggregatedMetrics(
    rmId: string,
    options?: ComplexSearchOptions<DailyOutputMetricEntity> | undefined,
  ): Promise<DailyOutputMetricRecordWithAggregatedProperties[]> {
    const user = await this.userService.get(rmId);
    if (user == null) throw new Error('User not found');
    return await this.managerService.getAggregatedPropertiesOnDailyAggregatedMetrics(
      rmId,
      options,
    );
  }

  async getRmStatistic(
    userId: string,
    fromDate: Date | null,
    toDate: Date | null,
  ): Promise<CallLogsStatistics> {
    const user = await this.userService.get(userId);
    if (!user) {
      throw new Error(`Unable to find user ${userId}`);
    }

    const statistics = await this.callLogsService.getStatistics(
      [userId],
      fromDate,
      toDate,
    );

    // Just to make sure that we have the statistic value for the user in case the logic of getStatistics changes
    const userCallLogsStatistic = statistics.find(
      statistic => statistic.userId === userId,
    );
    if (!userCallLogsStatistic) {
      throw new Error(
        `Unable to find userCallLogsStatistic for user ${userId}`,
      );
    }

    return userCallLogsStatistic;
  }

  async getAllRMsCustomers(
    rmId: string,
    db: 'main' | 'gti',
    options?: any,
  ): Promise<PaginatedCustomers> {
    const manager = await this.getManager(rmId);

    const customers = await this.managerService.getRMsCustomers(
      manager.principal.id,
      db,
      options,
    );

    return customers;
  }
}

export { RmService, IRmService };
