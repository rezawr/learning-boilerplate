import { Inject, Injectable } from '@nestjs/common';
import { IUserService, UserService } from 'src/users/domain/user.service';
import {
  GenericOutputMetricPrincipal,
  PaginatedGenericAggregatedMetricDetailsPrincipals,
  PaginatedGenericOutputMetricDetailsPrincipals,
} from './models/output-metric-performance.model';
import { ManagerRmRepository } from 'src/users/adapters/database/manager-rm.repository';
import { WeeklyOutputMetricPerformanceDataMapper } from '../adapters/database/weekly-output-metric-performance.mapper';
import { WeeklyOutputMetricRepository } from '../adapters/database/weekly-output-metric.repository';
import { IWeeklyOutputMetricRepository } from './weekly-output-metric-performance.repository';
import { WeeklyOutputMetricEntity } from '../adapters/database/entities/redshift/weekly-output-metric.entity';
import {
  BuyTradeInformationDTO,
  DepositInformationDTO,
  NetDepositInformationDTO,
  SellTradeInformationDTO,
  WithdrawalInformationDTO,
} from '../adapters/database/entities/redshift/weekly-output-metric.dto';

interface IWeeklyOutputMetricPerformanceService {
  getLatestWeekId(): Promise<Date>;

  getWeeklyOutputMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;

  getWeeklyAggregatedDepositMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof DepositInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals>;
  getWeeklyAggregatedWithdrawalMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof WithdrawalInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals>;
  getWeeklyAggregatedBuyTradeMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof BuyTradeInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals>;
  getWeeklyAggregatedSellTradeMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof SellTradeInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals>;
  getWeeklyAggregatedNetDepositMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof NetDepositInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals>;

  getLatestWeeklyOutputMetric(
    id: string,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<GenericOutputMetricPrincipal>;

  getRmsLatestWeeklyOutputMetricByManager(
    managerId: string,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals>;
}

@Injectable()
class WeeklyOutputMetricPerformanceService
  implements IWeeklyOutputMetricPerformanceService
{
  constructor(
    @Inject(WeeklyOutputMetricRepository)
    private readonly weeklyOutputMetricRepository: IWeeklyOutputMetricRepository,
    @Inject(WeeklyOutputMetricPerformanceDataMapper)
    private readonly mapper: WeeklyOutputMetricPerformanceDataMapper,

    @Inject(UserService)
    private readonly userService: IUserService,
    @Inject(ManagerRmRepository)
    private readonly managerRmRepo: ManagerRmRepository,
  ) {}

  async getLatestWeekId(): Promise<Date> {
    const latestWeekId =
      await this.weeklyOutputMetricRepository.getLatestWeekId();
    if (!latestWeekId) throw new Error('No latest week id found');

    return latestWeekId;
  }

  async getWeeklyOutputMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    const data = await this.weeklyOutputMetricRepository.search({
      filters,
      orderBy,
      limit,
      offset,
      fields: fields,
    });

    const principals = data.records.map(d => {
      return this.mapper.toWeeklyOutputMetricPrincipal(d.rmId, d.rmName, d);
    });

    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      principals: principals,
    };
  }

  async getWeeklyAggregatedDepositMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof DepositInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    const data = await this.weeklyOutputMetricRepository.search({
      filters,
      orderBy,
      limit,
      offset,
      fields: fields,
    });

    const principals = data.records.map(d => {
      return this.mapper.toWeeklyAggregatedMetricPrincipal(
        d.rmId,
        d.rmName,
        this.mapper.toDepositOutputMetricRecord(d, 'week'),
      );
    });

    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      principals,
    };
  }

  async getWeeklyAggregatedWithdrawalMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof WithdrawalInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    const data = await this.weeklyOutputMetricRepository.search({
      filters,
      orderBy,
      limit,
      offset,
      fields: fields,
    });

    const principals = data.records.map(d => {
      return this.mapper.toWeeklyAggregatedMetricPrincipal(
        d.rmId,
        d.rmName,
        this.mapper.toWithdrawalOutputMetricRecord(d, 'week'),
      );
    });

    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      principals: principals,
    };
  }

  async getWeeklyAggregatedBuyTradeMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof BuyTradeInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    const data = await this.weeklyOutputMetricRepository.search({
      filters,
      orderBy,
      limit,
      offset,
      fields: fields,
    });

    const principals = data.records.map(d => {
      return this.mapper.toWeeklyAggregatedMetricPrincipal(
        d.rmId,
        d.rmName,
        this.mapper.toBuyTradeOutputMetricRecord(d, 'week'),
      );
    });

    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      principals: principals,
    };
  }

  async getWeeklyAggregatedSellTradeMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof SellTradeInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    const data = await this.weeklyOutputMetricRepository.search({
      filters,
      orderBy,
      limit,
      offset,
      fields: fields,
    });

    const principals = data.records.map(d => {
      return this.mapper.toWeeklyAggregatedMetricPrincipal(
        d.rmId,
        d.rmName,
        this.mapper.toSellTradeOutputMetricRecord(d, 'week'),
      );
    });

    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      principals: principals,
    };
  }

  async getWeeklyAggregatedNetDepositMetric(
    filters: any,
    orderBy: any,
    limit: number,
    offset: number,
    fields?: (keyof NetDepositInformationDTO)[],
  ): Promise<PaginatedGenericAggregatedMetricDetailsPrincipals> {
    const data = await this.weeklyOutputMetricRepository.search({
      filters,
      orderBy,
      limit,
      offset,
      fields: fields,
    });

    const principals = data.records.map(d => {
      return this.mapper.toWeeklyAggregatedMetricPrincipal(
        d.rmId,
        d.rmName,
        this.mapper.toNetDepositOutputMetricRecord(d, 'week'),
      );
    });

    return {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      principals: principals,
    };
  }

  async getLatestWeeklyOutputMetric(
    userId: string,
    options?: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<GenericOutputMetricPrincipal> {
    const user = await this.userService.get(userId);

    const orderBy = {
      week_id: 'DESC',
      ...options?.orderBy,
    };

    if (user == null) throw new Error('User not found');
    const filters = { rm_id: user.principal.id };
    const limit = 1;

    const weeklyOutputMetrics = await this.getWeeklyOutputMetric(
      filters,
      orderBy,
      limit,
      options?.offset,
      fields,
    );

    return weeklyOutputMetrics.principals[0];
  }

  async getRmsLatestWeeklyOutputMetricByManager(
    managerId: string,
    options: any,
    fields?: (keyof WeeklyOutputMetricEntity)[],
  ): Promise<PaginatedGenericOutputMetricDetailsPrincipals> {
    const latestWeekId = await this.getLatestWeekId();
    if (!latestWeekId) throw new Error('No latest week id found');

    const relationshipManagers = await this.managerRmRepo.getRmsByManagerId(
      managerId,
    );
    if (!relationshipManagers)
      throw new Error('No relationship managers found');

    const rmIds = relationshipManagers.map(rm => rm.principal.id);
    const filters = { week_id: latestWeekId, rm_id: { $in: rmIds } };
    const orderBy = {
      week_id: 'DESC',
      ...options?.orderBy,
    };

    return this.getWeeklyOutputMetric(
      filters,
      orderBy,
      options?.limit,
      options?.offset,
      fields,
    );
  }
}

export {
  WeeklyOutputMetricPerformanceService,
  IWeeklyOutputMetricPerformanceService,
};
