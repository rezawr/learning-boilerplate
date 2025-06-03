import { Inject, Injectable } from '@nestjs/common';
import {
  WeeklyOutputMetricPerformanceService,
  IWeeklyOutputMetricPerformanceService,
} from 'src/performances/domain/weekly-output-metric-performance.service';
import {
  BuyTradeInformationDTO,
  ChurnInformationDTO,
  CustomerSessionInformationDTO,
  DepositInformationDTO,
  NetDepositInformationDTO,
  PortfolioInformationDTO,
  RevenueInformationDTO,
  SellTradeInformationDTO,
  WithdrawalInformationDTO,
} from 'src/performances/adapters/database/entities/redshift/weekly-output-metric.dto';
import { WeeklyOutputMetricEntity } from 'src/performances/adapters/database/entities/redshift/weekly-output-metric.entity';
import {
  AGGREGATED_METRIC_TYPES,
  DailyOutputMetricRecordWithAggregatedProperties,
  PaginatedGenericAggregatedMetricDetailsPrincipals,
  PaginatedGenericOutputMetricDetailsPrincipals,
  PaginatedMonthlyAggregatedMetricRecord,
} from 'src/performances/domain/models/output-metric-performance.model';
import { PinoLogger } from 'nestjs-pino';
import { Auth0UserRepository } from '../adapters/external/thirdparty/auth0-user.repository';
import {
  UserRecord,
  USER_STATUS,
  UserPrincipal,
  User,
} from './models/user.model';
import { UserService, IUserService } from './user.service';
import { RoleService, IRoleService } from 'src/roles/domain/role.service';
import { ManagerRmRepository } from '../adapters/database/manager-rm.repository';
import { replace } from 'lodash';
import { Temporal } from '@js-temporal/polyfill';
import { MonthlyAggregatedMetricRepository } from 'src/performances/adapters/database/monthly-output-metric.repository';
import { PaginatedCustomerRmAssignmentHistoryRecord } from './models/customer-user-history.model';
import { CustomerUserHistoryService } from './customer-user-history.service';
import { PaginatedNote } from 'src/notes/domain/models/note.model';
import { INoteService, NoteService } from 'src/notes/domain/note.service';
import {
  ComplexSearchOptions,
  SearchOptions,
} from 'src/common/utils.repository';
import { NoteEntity } from 'src/notes/adapters/database/entities/main/note.entity';
import {
  GtiCustomerPrincipal,
  PaginatedCustomers,
} from 'src/customers/domain/models/customer.model';
import {
  CustomerUserService,
  ICustomerUserService,
} from './customer-user.service';
import {
  CustomerService,
  ICustomerService,
} from 'src/customers/domain/customer.service';
import { DailyOutputMetricEntity } from 'src/performances/adapters/database/entities/redshift/daily-output-metric.entity';
import { DailyOutputMetricRepository } from 'src/performances/adapters/database/daily-output-metric.repository';
import { IDailyOutputMetricRepository } from 'src/performances/domain/daily-output-metric-performance.repository';
import { USER_ROLES } from 'src/roles/domain/models/role.model';
import {
  CallLogsService,
  ICallLogsService,
} from 'src/call-logs/domain/call-logs.service';
import { CallLogsStatistics } from 'src/call-logs/domain/models/call-logs.model';

interface IManagerService {
  getRmsLatestWeeklyOutputMetricByManager(
    managerId: string,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklyDepositMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklyWithdrawalMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklyBuyTradeMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklySellTradeMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklyRevenueMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklyPortfolioMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklyNetDepositMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklyChurnMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
  getRmsLatestWeeklyCustomerSessionMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;

  getRmsWeeklyAggregatedMetric(
    managerId: string,
    metricType: AGGREGATED_METRIC_TYPES,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[] | undefined,
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals>;

  getRmsMonthlyAggregatedMetric(
    managerId: string,
    options?: any,
  ): Promise<PaginatedMonthlyAggregatedMetricRecord>;

  getRmsByManagerId(managerId: string): Promise<User[]>;
  getRmIdsByManagerId(managerId: string): Promise<string[]>;
  getRmsWithProfile(managerId: string): Promise<User[]>;

  getRmsNotesByManagerId(
    managerId: string,
    options?: SearchOptions<NoteEntity>,
  ): Promise<PaginatedNote>;

  createAndInviteUser(
    email: string,
    roleId: string,
    managerId: string,
  ): Promise<{
    message: string;
    status: number;
  }>;
  createChangePasswordEmail(email: string): Promise<{
    message: string;
    status: number;
  }>;
  getRMsCustomerHistory(
    managerId: string,
    options: any,
  ): Promise<PaginatedCustomerRmAssignmentHistoryRecord>;
  getRMsCustomers(
    managerId: string,
    db: any,
    options?: any,
  ): Promise<PaginatedCustomers>;
  getCustomerProfiles(id: string): Promise<GtiCustomerPrincipal[]>;

  getAggregatedPropertiesOnDailyAggregatedMetrics(
    rmId: string | string[],
    options?: any,
  ): Promise<DailyOutputMetricRecordWithAggregatedProperties[]>;
  getManagerAggregatedPropertiesOnDailyAggregatedMetrics(
    managerId: string,
    options?: ComplexSearchOptions<DailyOutputMetricEntity> | undefined,
  ): Promise<DailyOutputMetricRecordWithAggregatedProperties[]>;

  isManager(userId: string): Promise<boolean>;
  validateCustomerUnderManager(
    managerId: string,
    customerId: number,
  ): Promise<boolean>;

  getRmsCallLogsStatisticsByManagerId(
    managerId: string,
    fromDate: Date | null,
    toDate: Date | null,
  ): Promise<CallLogsStatistics[]>;
}

@Injectable()
class ManagerService implements IManagerService {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(WeeklyOutputMetricPerformanceService)
    private readonly weeklyOutputMetricService: IWeeklyOutputMetricPerformanceService,
    @Inject(MonthlyAggregatedMetricRepository)
    private readonly monthlyAggregatedMetricRepo: MonthlyAggregatedMetricRepository,
    @Inject(Auth0UserRepository)
    private readonly auth0Repo: Auth0UserRepository,
    @Inject(UserService)
    private readonly userService: IUserService,
    @Inject(RoleService)
    private readonly roleService: IRoleService,
    @Inject(ManagerRmRepository)
    private readonly managerRmRepository: ManagerRmRepository,
    @Inject(CustomerUserHistoryService)
    private readonly customerUserHistoryService: CustomerUserHistoryService,
    @Inject(CustomerUserService)
    private readonly customerUserService: ICustomerUserService,
    @Inject(CustomerService)
    private readonly customerService: ICustomerService,
    @Inject(NoteService)
    private readonly noteService: INoteService,
    @Inject(DailyOutputMetricRepository)
    private readonly dailyOutputMetricRepository: IDailyOutputMetricRepository,
    @Inject(CallLogsService)
    private readonly callLogsService: ICallLogsService,
  ) {}

  async getRmsLatestWeeklyOutputMetricByManager(
    managerId: string,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return await this.weeklyOutputMetricService.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      fields,
    );
  }

  async getRmsLatestWeeklyDepositMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      DepositInformationDTO.fields(),
    );
  }

  async getRmsLatestWeeklyWithdrawalMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      WithdrawalInformationDTO.fields(),
    );
  }

  async getRmsLatestWeeklyNetDepositMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      NetDepositInformationDTO.fields(),
    );
  }

  async getRmsLatestWeeklyBuyTradeMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      BuyTradeInformationDTO.fields(),
    );
  }

  async getRmsLatestWeeklySellTradeMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      SellTradeInformationDTO.fields(),
    );
  }

  async getRmsLatestWeeklyPortfolioMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      PortfolioInformationDTO.fields(),
    );
  }

  async getRmsLatestWeeklyRevenueMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      RevenueInformationDTO.fields(),
    );
  }

  async getRmsLatestWeeklyChurnMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      ChurnInformationDTO.fields(),
    );
  }

  async getRmsLatestWeeklyCustomerSessionMetricByManager(
    managerId: string,
    options?: any,
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    return this.getRmsLatestWeeklyOutputMetricByManager(
      managerId,
      options,
      CustomerSessionInformationDTO.fields(),
    );
  }

  async getRmsWeeklyAggregatedMetric(
    managerId: string,
    metricType: AGGREGATED_METRIC_TYPES,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[] | undefined,
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    const rmIds = await this.getRmIdsByManagerId(managerId);
    if (rmIds.length == 0) {
      throw new Error('RMs not found');
    }
    const { filters } = options;
    const newFilters: any = { ...filters, rm_id: { $in: rmIds } };

    this.logger.info(
      `Getting RM's weekly ${metricType.toLowerCase()}s aggregated metrics for manager ${managerId}`,
    );

    switch (metricType) {
      case AGGREGATED_METRIC_TYPES.DEPOSIT:
        return this.weeklyOutputMetricService.getWeeklyAggregatedDepositMetric(
          newFilters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof DepositInformationDTO)[],
        );
      case AGGREGATED_METRIC_TYPES.WITHDRAWAL:
        return this.weeklyOutputMetricService.getWeeklyAggregatedWithdrawalMetric(
          newFilters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof WithdrawalInformationDTO)[],
        );
      case AGGREGATED_METRIC_TYPES.BUY_TRADE:
        return this.weeklyOutputMetricService.getWeeklyAggregatedBuyTradeMetric(
          newFilters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof BuyTradeInformationDTO)[],
        );
      case AGGREGATED_METRIC_TYPES.SELL_TRADE:
        return this.weeklyOutputMetricService.getWeeklyAggregatedSellTradeMetric(
          newFilters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof SellTradeInformationDTO)[],
        );
      case AGGREGATED_METRIC_TYPES.NET_DEPOSIT:
        return this.weeklyOutputMetricService.getWeeklyAggregatedNetDepositMetric(
          newFilters,
          options.orderBy,
          options.limit,
          options.offset,
          fields as (keyof NetDepositInformationDTO)[],
        );
      default:
        throw new Error('metric type is incorrect');
    }
  }

  async getRmsMonthlyAggregatedMetric(
    managerId: string,
    options?: any,
  ): Promise<PaginatedMonthlyAggregatedMetricRecord> {
    const rmIds = await this.getRmIdsByManagerId(managerId);
    if (rmIds.length == 0) {
      throw new Error('RMs not found');
    }
    const { orderBy, limit, offset, filters } = options;
    const newFilters: any = { ...filters, rm_id: { $in: rmIds } };

    const data = await this.monthlyAggregatedMetricRepo.search({
      filters: newFilters,
      orderBy,
      limit,
      offset,
    });

    return data;
  }

  async getRmsByManagerId(managerId: string): Promise<User[]> {
    const rms = await this.managerRmRepository.getRmsByManagerId(managerId);
    if (!rms) return [];

    return rms;
  }

  async getRmIdsByManagerId(managerId: string): Promise<string[]> {
    const rms = await this.managerRmRepository.getRmsByManagerId(managerId);
    if (rms == null || rms.length == 0) return [];
    const rmIds = rms.map(rm => rm.principal.id);

    return rmIds;
  }

  async getRmsWithProfile(managerId: string): Promise<User[]> {
    const rms = await this.getRmsByManagerId(managerId);
    if (!rms) return [];

    const rmProfilePromise = rms.map(async rm => {
      try {
        const userProfile = await this.userService.profile(rm.principal.id);
        return userProfile;
      } catch (error) {
        this.logger.warn(
          `Unable to get user profile for ${rm.principal.id} with error ${error}.`,
        );

        return rm;
      }
    });

    const rmsProfile = await Promise.all(rmProfilePromise);

    return rmsProfile;
  }

  async getRmsNotesByManagerId(
    managerId: string,
    options?: SearchOptions<NoteEntity>,
  ): Promise<PaginatedNote> {
    const rmIds = await this.getRmIdsByManagerId(managerId);
    if (rmIds.length == 0) {
      return {
        pageNumber: 1,
        pageSize: 0,
        totalPages: 0,
        totalRecords: 0,
        data: [],
      };
    }

    const newFilters = { ...options?.filters };
    newFilters.user = { $in: rmIds };
    const rmsNotes = await this.noteService.search(
      options?.limit,
      options?.offset,
      newFilters,
      options?.orderBy,
    );
    return rmsNotes;
  }

  async createAndInviteUser(
    email: string,
    roleId: string,
    managerId: string,
  ): Promise<{
    message: string;
    status: number;
  }> {
    const exist = await this.checkUsersExist(email);
    if (exist)
      throw new Error(`User with ${email} already exist in Gopulse or Auth0`);

    this.logger.info(`Creating user in Auth0`);
    const auth0User = await this.auth0Repo.createUser(email);

    this.logger.info(`Creating user in Gopulse`);
    const isDarkMode = false;
    const userRecord = new UserRecord(
      '',
      '',
      '',
      email,
      USER_STATUS.INVITED,
      isDarkMode,
      Temporal.Now.instant(),
    );
    const authUserId = replace(auth0User.user_id, '|', '_');
    const userPrincipal = new UserPrincipal(authUserId, userRecord);
    await this.userService.create(userPrincipal);

    this.logger.info('Create Manager RM relationship');
    await this.managerRmRepository.create(managerId, authUserId);

    this.logger.info(`Assigning role ${roleId} to user ${email} in Auth0`);
    await this.roleService.assignRole(auth0User.user_id, roleId);

    this.logger.info(`Sending password reset email to user ${email}`);
    const response = await this.auth0Repo.createChangePasswordEmail(email);

    return response;
  }

  async createChangePasswordEmail(email: string): Promise<{
    message: string;
    status: number;
  }> {
    const exist = await this.checkUsersExist(email);
    if (!exist)
      throw new Error(`User with ${email} does not exist in Gopulse or Auth0`);

    this.logger.info(`Sending password reset email to user ${email}`);
    const response = await this.auth0Repo.createChangePasswordEmail(email);

    this.logger.info(`Updating user invitedAt in Gopulse`);
    const filters = { email };
    const limit = 1;
    const users = await this.userService.search(limit, 0, filters);
    const user = users[0];
    user.principal.record.invitedAt = Temporal.Now.instant();
    await this.userService.update(user.principal.id, user.principal.record);

    return response;
  }

  private async checkUsersExist(email: string): Promise<boolean> {
    const filters = { email };
    const limit = 1;
    const users = await this.userService.search(limit, 0, filters);

    const auth0Users = await this.auth0Repo.getUsersByEmail(email);
    if (users.length <= 0) {
      this.logger.warn(`User with ${email} does not exist in Gopulse`);
      return false;
    } else if (auth0Users.length <= 0) {
      this.logger.warn(`User with ${email} does not exist in Auth0`);
      return false;
    }

    return true;
  }

  async getRMsCustomerHistory(
    managerId: string,
    options: any,
  ): Promise<PaginatedCustomerRmAssignmentHistoryRecord> {
    const rmIds = await this.getRmIdsByManagerId(managerId);
    if (rmIds.length == 0) {
      return {
        pageNumber: 1,
        pageSize: 0,
        totalPages: 0,
        totalRecords: 0,
        data: [],
      };
    }

    const { filter = {} } = options;
    const newOptions = { ...options };
    newOptions.filter = { ...filter, user: { $in: rmIds } };
    return await this.customerUserHistoryService.getHistory(newOptions);
  }

  async getRMsCustomers(
    managerId: string,
    db: 'main' | 'gti',
    options?: any,
  ): Promise<PaginatedCustomers> {
    if (Object.keys(options.filters.id).length == 0) {
      const emptyRes = {
        pageNumber: 1,
        pageSize: 0,
        totalPages: 0,
        totalRecords: 0,
        customers: [],
      };

      const rmIds = await this.getRmIdsByManagerId(managerId);
      if (rmIds.length === 0) return emptyRes;

      const customerIds =
        await this.customerUserService.getMultipleUserCustomerIds(rmIds);
      if (customerIds.length === 0) return emptyRes;

      const uniqueCustomerIds = new Set(customerIds);
      options.filters.id = {
        id: { $in: Array.from(uniqueCustomerIds) },
      };
    }

    const response = await this.customerService.getListCustomersFilteredFrom(
      options,
      db,
    );
    return response;
  }

  async getCustomerProfiles(id: string): Promise<GtiCustomerPrincipal[]> {
    const rmIds = await this.getRmIdsByManagerId(id);
    if (rmIds.length == 0) return [];

    const customerIds =
      await this.customerUserService.getMultipleUserCustomerIds(rmIds);

    const filters = { id: { $in: customerIds } };
    const customerProfiles = await this.customerService.search(filters);
    return customerProfiles;
  }

  // Should be deprecated
  async getRMsCustomersOld(
    managerId: string,
    db: any,
    options?: any,
  ): Promise<PaginatedCustomers> {
    const emptyRes = {
      pageNumber: 1,
      pageSize: 0,
      totalPages: 0,
      totalRecords: 0,
      customers: [],
    };

    const rmIds = await this.getRmIdsByManagerId(managerId);
    if (rmIds.length === 0) return emptyRes;

    const customerIds =
      await this.customerUserService.getMultipleUserCustomerIds(rmIds);
    if (customerIds.length === 0) return emptyRes;

    const uniqueCustomerIds = new Set(customerIds);
    if (!options.filters.id) {
      options.filters.id = {
        $in: Array.from(uniqueCustomerIds),
        ...options.filters.id,
      };
    }

    const response = await this.customerService.list(options);
    return response;
  }

  async getAggregatedPropertiesOnDailyAggregatedMetrics(
    rmId: string | string[],
    options?: any,
  ): Promise<DailyOutputMetricRecordWithAggregatedProperties[]> {
    const rmIds = Array.isArray(rmId) ? rmId : [rmId];
    if (!options) options = {};
    if (!options.filters) options.filters = {};
    options.filters = { rm_id: { $in: rmIds }, ...options.filters };

    const data = await this.dailyOutputMetricRepository.aggregateSearch(
      options,
    );

    return data;
  }

  async getManagerAggregatedPropertiesOnDailyAggregatedMetrics(
    managerId: string,
    options?: ComplexSearchOptions<DailyOutputMetricEntity> | undefined,
  ): Promise<DailyOutputMetricRecordWithAggregatedProperties[]> {
    const rmIds = await this.getRmIdsByManagerId(managerId);
    return await this.getAggregatedPropertiesOnDailyAggregatedMetrics(
      rmIds,
      options,
    );
  }

  async isManager(userId: string): Promise<boolean> {
    const roles = await this.userService.getRoles(userId);
    const isManager = roles.some(
      role => role.record.name === USER_ROLES.MANAGER,
    );

    if (!isManager) return false;
    return true;
  }

  async validateCustomerUnderManager(
    managerId: string,
    customerId: number,
  ): Promise<boolean> {
    const isManager = await this.isManager(managerId);
    if (!isManager) {
      this.logger.error(`User ${managerId} is not a manager`);
      return false;
    }

    const rmIds = await this.getRmIdsByManagerId(managerId);
    const isManagerValidCustomer =
      this.customerUserService.validateCustomerUnderRMs(rmIds, [customerId]);
    if (!isManagerValidCustomer) return false;

    return true;
  }

  async getRmsCallLogsStatisticsByManagerId(
    managerId: string,
    fromDate: Date | null,
    toDate: Date | null,
  ): Promise<CallLogsStatistics[]> {
    const rmIds = await this.getRmIdsByManagerId(managerId);

    const statistics = await this.callLogsService.getStatistics(
      rmIds,
      fromDate,
      toDate,
    );

    const { earliestFromDate, latestToDate } = statistics.reduce(
      (result, log) => {
        if (
          log.fromDate &&
          (!result.earliestFromDate ||
            Temporal.PlainDateTime.compare(
              log.fromDate,
              result.earliestFromDate,
            ) === -1)
        ) {
          result.earliestFromDate = log.fromDate;
        }
        if (
          log.toDate &&
          (!result.latestToDate ||
            Temporal.PlainDateTime.compare(log.toDate, result.latestToDate) ===
              1)
        ) {
          result.latestToDate = log.toDate;
        }
        return result;
      },
      {
        earliestFromDate: null as Temporal.PlainDateTime | null,
        latestToDate: null as Temporal.PlainDateTime | null,
      },
    );

    statistics.forEach(statistic => {
      statistic.fromDate = earliestFromDate;
      statistic.toDate = latestToDate;
    });

    return statistics;
  }
}

export { ManagerService };
export { IManagerService };
