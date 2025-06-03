import { Inject, Injectable, forwardRef } from '@nestjs/common';
import {
  Customer,
  GTI_ACCOUNT_STATUS,
  GtiCustomerPrincipal,
  MAIN_CUSTOMER_REMARK,
  MAIN_CUSTOMER_STATUS,
  MainCustomerPrincipal,
  MainCustomerRecord,
  PaginatedCustomers,
} from './models/customer.model';
import { IGtiCustomerRepository } from './gti-customer.repository';
import { GtiCustomerRepository } from '../adapters/database/gti/customer.repository';
// import {
//   FundingService,
//   IFundingsService,
// } from 'src/fundings/domain/funding.service';
// import { CURRENCY } from 'src/common/currency';
// import { Deposit } from 'src/fundings/domain/models/deposit.model';
// import { Withdrawal } from 'src/fundings/domain/models/withdrawal.model';
import {
  IPortfolioService,
  PortfolioService,
} from 'src/portfolios/domain/portfolio.service';
import { PinoLogger } from 'nestjs-pino';
import { IMainCustomerRepository } from './main-customer.repository';
import { MainCustomerRepository } from '../adapters/database/main/customer.repository';
import { Temporal } from '@js-temporal/polyfill';
import {
  PaginatedStatusLogPrincipals,
  StatusLogRecord,
} from 'src/customer-status-logs/domain/models/status-log.model';
import {
  IStatusLogService,
  StatusLogService,
} from 'src/customer-status-logs/domain/models/status-log.service';
import {
  CallLogsService,
  ICallLogsService,
} from 'src/call-logs/domain/call-logs.service';
import {
  CALL_STATUS,
  CallLogsRecord,
  PaginatedCallLogPrincipals,
} from 'src/call-logs/domain/models/call-logs.model';
import { LabelRepository } from '../adapters/database/gti/label.repository';
import { ILabelRepository } from './label.repository';
import {
  CustomerUserService,
  ICustomerUserService,
} from 'src/users/domain/customer-user.service';
import * as _ from 'lodash';
import { Portfolio } from 'src/portfolios/domain/models/portfolio.model';
import { Equity } from 'src/portfolios/domain/models/equity.model';

interface ICustomerService {
  getGtiCustomer(id: number): Promise<Customer | null>;

  search(
    filters?: any,
    limit?: number,
    skip?: number,
  ): Promise<GtiCustomerPrincipal[]>;

  // Should be deprecated
  // getCustomer(id: number): Promise<Customer | null>;

  getMainCustomerPrincipal(id: number): Promise<MainCustomerPrincipal>;

  getListCustomersFilteredFrom(
    options: any,
    db: 'main' | 'gti',
  ): Promise<PaginatedCustomers>;

  listGtiCustomers(options: any): Promise<PaginatedCustomers>;

  listMainCustomers(options: any): Promise<PaginatedCustomers>;

  // Should be deprecated
  listMainCustomersOld(options?: any): Promise<PaginatedCustomers>;

  getMainCustomerClientStatuses(): string[];
  getGtiCustomerAccountStatuses(): string[];

  updateCustomerStatus(
    userId: string,
    customerId: number,
    status: MAIN_CUSTOMER_STATUS,
  ): Promise<MainCustomerPrincipal>;

  updateCustomerRemarks(
    customerId: number,
    remarks: MAIN_CUSTOMER_REMARK[],
  ): Promise<MainCustomerPrincipal>;

  getCustomerStatusHistory(
    customerId: number,
    options?: any,
  ): Promise<PaginatedStatusLogPrincipals>;

  updateCustomerCallDate(
    userId: string,
    customerId: number,
    callStartDate: Date,
    callStatus: CALL_STATUS,
    callEndDate?: Date,
  ): Promise<MainCustomerPrincipal>;

  getCustomerCallHistory(
    customerId: number,
    options?: any,
  ): Promise<PaginatedCallLogPrincipals>;

  list(options?: any): Promise<PaginatedCustomers>;

  firstOrCreateMainCustomer(customerId: number): Promise<MainCustomerPrincipal>;

  createManyMainCustomers(
    customerIds: number[],
  ): Promise<MainCustomerPrincipal[]>;
}

@Injectable()
class CustomerService implements ICustomerService {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(GtiCustomerRepository)
    private readonly gtiCustomerRepo: IGtiCustomerRepository,
    @Inject(MainCustomerRepository)
    private readonly mainCustomerRepo: IMainCustomerRepository,
    @Inject(PortfolioService)
    private readonly portfolioService: IPortfolioService,
    // @Inject(FundingService)
    // private readonly fundingService: IFundingsService,
    @Inject(StatusLogService)
    private readonly statusLogService: IStatusLogService,
    @Inject(CallLogsService)
    private readonly callLogsService: ICallLogsService,
    @Inject(LabelRepository)
    private readonly labelRepository: ILabelRepository,
    @Inject(forwardRef(() => CustomerUserService))
    private readonly customerUserService: ICustomerUserService,
  ) {}

  async getGtiCustomer(id: number): Promise<Customer | null> {
    return await this.gtiCustomerRepo.get(id);
  }

  async search(
    filters?: any,
    limit?: number,
    skip?: number,
  ): Promise<GtiCustomerPrincipal[]> {
    return await this.gtiCustomerRepo.search(filters, limit, skip);
  }

  // Should be deprecated
  // async getCustomer(
  //   id: number,
  //   numberOfLatestDepositsHistory: number = 3, // 0 means all
  //   numberOfLatestWithdrawalsHistory: number = 3, // 0 means all
  // ): Promise<Customer | null> {
  //   this.logger.info(`Retrieving customer with id ${id}`);
  //   const customerDomain = await this.gtiCustomerRepo.get(id);

  //   if (!customerDomain) return null;

  //   const kycPrincipal = customerDomain.kycPrincipal || null;
  //   const labelsPrincipal = customerDomain.labelsPrincipal || null;
  //   const gtiCustomerPrincipal = customerDomain.gtiCustomerPrincipal;
  //   // const alpacaUserId = gtiCustomerPrincipal.record.alpacaUserId;

  //   // // Alpaca Account Summary
  //   // let alpacaAccountSummaryPrincipal = null;
  //   // if (alpacaUserId) {
  //   //   this.logger.info(
  //   //     `Retrieving Alpaca Account Summary for alpaca_user_id ${alpacaUserId}`,
  //   //   );
  //   //   const accountSummary = await this.brokerAccountService.getAccountSummary(
  //   //     alpacaUserId,
  //   //   );
  //   //   alpacaAccountSummaryPrincipal = accountSummary.principal;
  //   // }

  //   // GTI Account Summary
  //   this.logger.info(`Retrieving GTI Account Summary for user_id ${id}`);
  //   const accountSummary = await this.portfolioService.getAccountSummary(id);

  //   // Deposits
  //   const depositsUsd = new Deposit(
  //     CURRENCY.USD,
  //     accountSummary.portfolioPrincipal.record.totalDepositUsd,
  //   );
  //   const depositsIdr = new Deposit(
  //     CURRENCY.IDR,
  //     accountSummary.portfolioPrincipal.record.totalDepositIdr,
  //   );

  //   // Withdrawals
  //   const withdrawalsUsd = new Withdrawal(
  //     CURRENCY.USD,
  //     accountSummary.portfolioPrincipal.record.totalWithdrawalUsd,
  //   );
  //   const withdrawalsIdr = new Withdrawal(
  //     CURRENCY.IDR,
  //     accountSummary.portfolioPrincipal.record.totalWithdrawalIdr,
  //   );

  //   // Account Performance
  //   this.logger.info(`Retrieving Account Performance for user_id ${id}`);
  //   const accountPerformance =
  //     await this.portfolioService.getAccountPerformance(id);

  //   // Funding History
  //   // Deposits
  //   this.logger.info(`Retrieving Funding History for user_id ${id}`);
  //   const fundingHistoryPrincipal =
  //     await this.fundingService.getFundingsHistory(id);

  //   this.logger.info(`Getting deposits for user_id ${id}`);
  //   const allDepositHistory = fundingHistoryPrincipal.record.deposits;
  //   const totalNumberOfDeposits = allDepositHistory.length;
  //   depositsUsd.totalNumberOfDeposits = totalNumberOfDeposits;

  //   allDepositHistory.sort((a, b) => {
  //     return (
  //       new Date(a.record.confirmedAtDate).getTime() -
  //       new Date(b.record.confirmedAtDate).getTime()
  //     );
  //   });
  //   const depositHistory = allDepositHistory.slice(
  //     -numberOfLatestDepositsHistory,
  //   );
  //   depositsUsd.depositHistory = depositHistory;

  //   // Withdrawals
  //   this.logger.info(`Getting withdrawals for user_id ${id}`);
  //   const allWithdrawalHistory = fundingHistoryPrincipal.record.withdrawals;
  //   const totalNumberOfWithdrawals = allWithdrawalHistory.length;
  //   withdrawalsUsd.totalNumberOfWithdrawals = totalNumberOfWithdrawals;

  //   allWithdrawalHistory.sort((a, b) => {
  //     return (
  //       new Date(a.record.createdAtDate).getTime() -
  //       new Date(b.record.createdAtDate).getTime()
  //     );
  //   });
  //   const withdrawalHistory = allWithdrawalHistory.slice(
  //     -numberOfLatestWithdrawalsHistory,
  //   );
  //   withdrawalsUsd.withdrawalHistory = withdrawalHistory;

  //   this.logger.info(`Getting Main Customer for user_id ${id}`);
  //   const mainCustomerPrincipal = await this.mainCustomerRepo.get(id);

  //   this.logger.info(`Creating Customer Domain instance for user_id ${id}`);
  //   const customer = new Customer({
  //     gtiCustomerPrincipal,
  //     mainCustomerPrincipal,
  //     kycPrincipal,
  //     // alpacaAccountSummaryPrincipal,
  //     cashUsd: accountSummary.portfolioPrincipal.record.cashUsd,
  //     cashIdr: accountSummary.portfolioPrincipal.record.cashIdr,
  //     equityUsd: accountSummary.portfolioPrincipal.record.equityUsd,
  //     equityIdr: accountSummary.portfolioPrincipal.record.equityIdr,
  //     returnUsd: accountSummary.portfolioPrincipal.record.returnUsd,
  //     returnIdr: accountSummary.portfolioPrincipal.record.returnIdr,
  //     depositsUsd,
  //     depositsIdr,
  //     withdrawalsUsd,
  //     withdrawalsIdr,
  //     accountPerformance,
  //     labelsPrincipal,
  //   });

  //   return customer;
  // }

  async getMainCustomerPrincipal(id: number): Promise<MainCustomerPrincipal> {
    const mainCustomerPrincipal = await this.mainCustomerRepo.get(id);
    if (!mainCustomerPrincipal)
      throw new Error(`Main Customer with id ${id} not found`);

    return mainCustomerPrincipal;
  }

  private async filterCustomersFromDb(
    options: any,
    db: 'main' | 'gti',
  ): Promise<[boolean, any]> {
    this.logger.setContext(
      `${CustomerService.name} - ${this.filterCustomersFromDb.name}`,
    );

    /*
      retrieve customer ID's by applying the filter from first executed db sequence.
      this needs to be done bcs this filter can't be applied into the other db.
      add the retrieved customer IDs to new filter, then apply it to another db filter (last executed db sequence)
    */
    this.logger.info(`Filtering customers from ${db} DB`);
    let customerIds: number[] = [];
    let customerFiltersReturnEmpty = false;

    const labelFilter = options.filters.label;
    if (Object.keys(labelFilter).length > 0) {
      this.logger.info(
        `Retrieving labels with label filter ${JSON.stringify(labelFilter)}`,
      );
      const labels = await this.labelRepository.search(
        undefined,
        undefined,
        labelFilter,
      );
      if (!options.filters.gtiCustomer.$and)
        options.filters.gtiCustomer.$and = [];
      options.filters.gtiCustomer.$and.push({
        labels: { $in: labels.map(val => val.id) },
      });
    }

    const tempFilterApplied =
      db === 'main'
        ? options.filters.mainCustomer
        : options.filters.gtiCustomer;

    // filter rm_name by filtering the customer ids
    const rmNameFilter = options.filters.rmName;
    if (Object.entries(rmNameFilter).length > 0) {
      this.logger.info(
        `Retrieving Customer User Ids with RM Name filter ${JSON.stringify(
          rmNameFilter,
        )}`,
      );
      const userIds = await this.customerUserService.getUserIds(rmNameFilter);
      customerIds = await this.customerUserService.getMultipleUserCustomerIds(
        userIds,
      );

      if (customerIds.length === 0) {
        this.logger.info(`RM Name filter return empty customer ids`);
        return [true, {}];
      }
    }

    if (tempFilterApplied.$and && db === 'main') {
      this.logger.info(
        `Retrieving Main Customers with filter ${JSON.stringify(
          tempFilterApplied,
        )}`,
      );
      const tempMainCustomers = await this.mainCustomerRepo.search(
        undefined,
        undefined,
        tempFilterApplied ?? {},
        options?.orderBy.mainCustomer,
      );
      const tempCustomerIds = tempMainCustomers.data.map(val => val.id);
      if (customerIds.length > 0) {
        customerIds = _.intersection(customerIds, tempCustomerIds);
      } else {
        customerIds = tempCustomerIds;
      }
      if (customerIds.length === 0) customerFiltersReturnEmpty = true;
    }
    if (tempFilterApplied.$and && db === 'gti') {
      this.logger.info(
        `Retrieving GTI Customers with filter ${JSON.stringify(
          tempFilterApplied,
        )}`,
      );
      const tempGtiCustomers = await this.gtiCustomerRepo.list({
        filters: tempFilterApplied,
        orderBy: options?.orderBy.gtiCustomer,
        limit: undefined,
        offset: undefined,
      });
      const tempCustomerIds = tempGtiCustomers.customers.map(
        val => val.gtiCustomerPrincipal.id,
      );
      if (customerIds.length > 0) {
        customerIds = _.intersection(customerIds, tempCustomerIds);
      } else {
        customerIds = tempCustomerIds;
      }
      if (customerIds.length === 0) customerFiltersReturnEmpty = true;
    }

    this.logger.info(
      `CustomerIds from ${db} DB query: ${JSON.stringify(customerIds)}`,
    );
    this.logger.info(
      `CustomerIds from options.filters.id: ${JSON.stringify(
        options.filters.id,
      )}`,
    );

    // add id from db filter ID to the other db customer filter (e.g if db=main then apply to gti)
    const filters = this.addIdCustomersToFilter(
      db === 'main'
        ? options.filters.gtiCustomer
        : options.filters.mainCustomer,
      options.filters.id,
      customerIds,
    );
    return [customerFiltersReturnEmpty, filters];
  }

  async getListCustomersFilteredFrom(
    options: any,
    db: 'main' | 'gti',
  ): Promise<PaginatedCustomers> {
    this.logger.setContext(
      `${CustomerService.name} - ${this.getListCustomersFilteredFrom.name}`,
    );

    /*
       execute the sequences of filter that needs to be applied. the first sequence is
       to retrieve the ID of customers. the second one is to apply the order and the other filter.
       The db means the filter should be applied first on that db before applying it on the other db.
       this needs to be done bcs of the order should be applied last.
    */

    this.logger.info(`Retrieving list of customers from ${db} database`);
    const [customerFiltersReturnEmpty, filters] =
      await this.filterCustomersFromDb(options, db);

    this.logger.info(
      `customerFiltersReturnEmpty: ${customerFiltersReturnEmpty}`,
    );
    if (customerFiltersReturnEmpty)
      return {
        pageNumber: 1,
        pageSize: 0,
        totalPages: 0,
        totalRecords: 0,
        customers: [],
      };

    if (db === 'main') {
      // apply new filters (with some new customer IDs) to the corresponding db filter
      this.logger.info(`Retrieving GTI Customers`);
      options.filters.gtiCustomer = filters;
      return await this.listGtiCustomers(options);
    } else {
      this.logger.info(`Retrieving Main Customers`);
      options.filters.mainCustomer = filters;
      return await this.listMainCustomers(options);
    }
  }

  async listGtiCustomers(options: any): Promise<PaginatedCustomers> {
    this.logger.setContext(
      `${CustomerService.name} - ${this.listGtiCustomers.name}`,
    );

    const labelFilter = options.filters.label;
    if (Object.keys(labelFilter).length > 0) {
      this.logger.info(
        `Retrieving labels with label filter ${JSON.stringify(labelFilter)}`,
      );
      const labels = await this.labelRepository.search(
        undefined,
        undefined,
        labelFilter,
      );
      if (!options.filters.gtiCustomer.$and)
        options.filters.gtiCustomer.$and = [];
      options.filters.gtiCustomer.$and.push({
        labels: { $in: labels.map(val => val.id) },
      });
    }

    this.logger.info(
      `Retrieving GTI Customers with options ${JSON.stringify(options)}`,
    );
    const data = await this.gtiCustomerRepo.list({
      filters: options.filters.gtiCustomer,
      orderBy: options.orderBy.gtiCustomer,
      limit: options.limit,
      offset: options.offset,
    });

    const customersPromise = data.customers.map(async customerDomain => {
      try {
        const gtiCustomerPrincipal = customerDomain.gtiCustomerPrincipal;
        const customerId = gtiCustomerPrincipal.id;

        this.logger.info(`Getting GTI Customer for user_id ${customerId}`);

        const alpacaUserId = gtiCustomerPrincipal.record.alpacaUserId;

        let accountSummary: Portfolio | null = null;
        let equityUsd: Equity | null = null;
        let equityIdr: Equity | null = null;

        if (alpacaUserId) {
          this.logger.info(
            `Retrieving GTI Account Summary for user_id ${customerId}`,
          );
          accountSummary = await this.portfolioService.getAccountSummary(
            customerId,
          );
          equityUsd = accountSummary.portfolioPrincipal.record.equityUsd;
          equityIdr = accountSummary.portfolioPrincipal.record.equityIdr;
        }

        this.logger.info(`Retrieving Rms Assignment for user_id ${customerId}`);
        const rmAssignments =
          await this.customerUserService.getRmsAssignedToCustomer(customerId);

        this.logger.info(`Getting Main Customer for user_id ${customerId}`);
        const mainCustomerPrincipal = await this.mainCustomerRepo.get(
          customerId,
        );

        const customer = new Customer({
          gtiCustomerPrincipal,
          mainCustomerPrincipal,
          kycPrincipal: customerDomain.kycPrincipal,
          labelsPrincipal: customerDomain.labelsPrincipal,
          equityUsd: equityUsd,
          equityIdr: equityIdr,
          rms: rmAssignments,
        });

        return customer;
      } catch (error) {
        throw error;
      }
    });

    const customers = await Promise.all(customersPromise);
    const response = {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      customers,
    };
    return response;
  }

  async listMainCustomers(options: any): Promise<PaginatedCustomers> {
    this.logger.setContext(
      `${CustomerService.name} - ${this.listMainCustomers.name}`,
    );

    this.logger.info(`Retrieving Main Customers`);
    const mainCustomers = await this.mainCustomerRepo.search(
      options?.limit,
      options?.offset,
      options?.filters.mainCustomer ?? {},
      options?.orderBy.mainCustomer,
    );
    const customersPromise = mainCustomers.data.map(
      async mainCustomerPrincipal => {
        try {
          const customerId = mainCustomerPrincipal.id;

          this.logger.info(`Getting GTI Customer for user_id ${customerId}`);
          const gtiCustomer = await this.gtiCustomerRepo.get(customerId);
          if (gtiCustomer == null)
            throw `GTI customer for user_id ${customerId} not found`;

          const alpacaUserId =
            gtiCustomer.gtiCustomerPrincipal.record.alpacaUserId;

          let accountSummary: Portfolio | null = null;
          let equityUsd: Equity | null = null;
          let equityIdr: Equity | null = null;

          if (alpacaUserId) {
            this.logger.info(
              `Retrieving GTI Account Summary for user_id ${customerId}`,
            );
            accountSummary = await this.portfolioService.getAccountSummary(
              customerId,
            );
            equityUsd = accountSummary.portfolioPrincipal.record.equityUsd;
            equityIdr = accountSummary.portfolioPrincipal.record.equityIdr;
          }

          this.logger.info(
            `Retrieving Rms Assignment for user_id ${customerId}`,
          );
          const rmAssignments =
            await this.customerUserService.getRmsAssignedToCustomer(customerId);

          const customer = new Customer({
            gtiCustomerPrincipal: gtiCustomer.gtiCustomerPrincipal,
            mainCustomerPrincipal,
            kycPrincipal: gtiCustomer.kycPrincipal,
            labelsPrincipal: gtiCustomer.labelsPrincipal,
            equityUsd: equityUsd,
            equityIdr: equityIdr,
            rms: rmAssignments,
          });

          return customer;
        } catch (error) {
          throw error;
        }
      },
    );
    const customers = await Promise.all(customersPromise);

    return {
      pageNumber: mainCustomers.pageNumber,
      pageSize: mainCustomers.pageSize,
      totalPages: mainCustomers.totalPages,
      totalRecords: mainCustomers.totalRecords,
      customers: customers,
    };
  }

  async list(options?: any): Promise<PaginatedCustomers> {
    const data = await this.gtiCustomerRepo.list({
      filters: options?.filters,
      orderBy: options?.orderBy,
      limit: options?.limit,
      offset: options?.offset,
    });

    const customersPromise = data.customers.map(async customerDomain => {
      try {
        const gtiCustomerPrincipal = customerDomain.gtiCustomerPrincipal;
        const customerId = gtiCustomerPrincipal.id;
        const alpacaUserId = gtiCustomerPrincipal.record.alpacaUserId;

        let accountSummary: Portfolio | null = null;
        let equityUsd: Equity | null = null;
        let equityIdr: Equity | null = null;

        if (alpacaUserId) {
          this.logger.info(
            `Retrieving GTI Account Summary for user_id ${customerId}`,
          );

          accountSummary = await this.portfolioService.getAccountSummary(
            customerId,
          );
          equityUsd = accountSummary.portfolioPrincipal.record.equityUsd;
          equityIdr = accountSummary.portfolioPrincipal.record.equityIdr;
        }

        this.logger.info(`Getting Main Customer for user_id ${customerId}`);
        const mainCustomerPrincipal = await this.mainCustomerRepo.get(
          customerId,
        );

        const customer = new Customer({
          gtiCustomerPrincipal,
          mainCustomerPrincipal,
          kycPrincipal: customerDomain.kycPrincipal,
          labelsPrincipal: customerDomain.labelsPrincipal,
          equityUsd: equityUsd,
          equityIdr: equityIdr,
        });

        return customer;
      } catch (error) {
        throw error;
      }
    });

    const customers = await Promise.all(customersPromise);
    const response = {
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
      totalRecords: data.totalRecords,
      customers,
    };
    return response;
  }

  // Should be deprecated
  async listMainCustomersOld(options?: any): Promise<PaginatedCustomers> {
    if (!options.filters.id) {
      const mainCustomerPrincipal = await this.mainCustomerRepo.search(
        options?.limit,
        options?.skip,
      );
      options.filters.id = {
        $in: mainCustomerPrincipal.data.map(val => val.id),
      };
    }
    return await this.listGtiCustomers(options);
  }

  private addIdCustomersToFilter(
    filters: any,
    idFilters: any,
    customerIds: number[],
  ): any {
    if (!filters.$and) filters.$and = [];
    if (idFilters) {
      filters.$and.push(idFilters);
    }
    if (customerIds.length > 0) filters.$and.push({ id: { $in: customerIds } });
    return filters;
  }

  getMainCustomerClientStatuses(): string[] {
    return Object.values(MAIN_CUSTOMER_STATUS);
  }

  getGtiCustomerAccountStatuses(): string[] {
    return Object.values(GTI_ACCOUNT_STATUS);
  }

  async updateCustomerStatus(
    userId: string,
    customerId: number,
    status: MAIN_CUSTOMER_STATUS,
  ): Promise<MainCustomerPrincipal> {
    const mainCustomerPrincipal = await this.mainCustomerRepo.get(customerId);
    if (!mainCustomerPrincipal)
      throw new Error(`Main Customer with id ${customerId} not found`);

    mainCustomerPrincipal.record.status = status;
    mainCustomerPrincipal.record.statusUpdatedAt = Temporal.Now.instant();

    this.logger.info(
      `Updating customer status of Main Customer id ${customerId} to status ${status}`,
    );
    const updatedMainCustomerPrincipal = await this.mainCustomerRepo.update(
      customerId,
      mainCustomerPrincipal.record,
    );

    this.logger.info(`Creating Status Log for customer id ${customerId}`);
    const statusLogRecord = new StatusLogRecord(
      userId,
      customerId,
      status,
      mainCustomerPrincipal.record.statusUpdatedAt,
    );

    await this.statusLogService.create(statusLogRecord);

    // this.logger.info(`Retrieving customer with id ${customerId}`);
    // const customer = await this.get(customerId);
    // if (!customer) throw new Error(`Customer with id ${customerId} not found`);

    return updatedMainCustomerPrincipal;
  }

  async updateCustomerRemarks(
    customerId: number,
    remarks: MAIN_CUSTOMER_REMARK[],
  ): Promise<MainCustomerPrincipal> {
    const mainCustomerPrincipal = await this.mainCustomerRepo.get(customerId);
    if (!mainCustomerPrincipal)
      throw new Error(`Main Customer with id ${customerId} not found`);

    mainCustomerPrincipal.record.remarks = [...remarks];

    this.logger.info(
      `Updating customer remarks of Main Customer id ${customerId} to remarks ${remarks.join(
        ', ',
      )}`,
    );
    const updatedMainCustomerPrincipal = await this.mainCustomerRepo.update(
      customerId,
      mainCustomerPrincipal.record,
    );

    return updatedMainCustomerPrincipal;
  }

  async getCustomerStatusHistory(
    customerId: number,
    options?: any,
  ): Promise<PaginatedStatusLogPrincipals> {
    options.filters = { ...options.filters, customer: customerId };
    const statusHistory = await this.statusLogService.search(options);

    // const customer = await this.gtiCustomerRepo.get(customerId);
    // if (!customer) throw new Error(`Customer with id ${customerId} not found`);
    // customer.customerStatusHistory = statusLog.data;

    return statusHistory;
  }

  async updateCustomerCallDate(
    userId: string,
    customerId: number,
    callStartDate: Date,
    callStatus: CALL_STATUS,
    callEndDate?: Date,
  ): Promise<MainCustomerPrincipal> {
    const mainCustomerPrincipal = await this.mainCustomerRepo.get(customerId);
    if (!mainCustomerPrincipal)
      throw new Error(`Main Customer with id ${customerId} not found`);

    mainCustomerPrincipal.record.lastCallStartDate =
      Temporal.Instant.fromEpochMilliseconds(callStartDate.valueOf());
    mainCustomerPrincipal.record.lastCallEndDate = callEndDate
      ? Temporal.Instant.fromEpochMilliseconds(callEndDate.valueOf())
      : undefined;
    mainCustomerPrincipal.record.lastCallStatus = callStatus;

    this.logger.info(
      `Updating last call date of Main Customer id ${customerId}`,
    );
    const updatedMainCustomerPrincipal = await this.mainCustomerRepo.update(
      customerId,
      mainCustomerPrincipal.record,
    );

    this.logger.info(`Creating Call Log for customer id ${customerId}`);
    const callLogsRecord = new CallLogsRecord(
      userId,
      customerId,
      mainCustomerPrincipal.record.lastCallStartDate,
      mainCustomerPrincipal.record.lastCallStatus,
      mainCustomerPrincipal.record.lastCallEndDate,
    );

    await this.callLogsService.create(callLogsRecord);

    return updatedMainCustomerPrincipal;
  }

  async firstOrCreateMainCustomer(
    customerId: number,
  ): Promise<MainCustomerPrincipal> {
    const mainCustomerPrincipal = await this.mainCustomerRepo.get(customerId);
    if (mainCustomerPrincipal) {
      this.logger.info(
        `Main Customer with id ${customerId} already exists. Retrieve it.`,
      );
      return mainCustomerPrincipal;
    }

    this.logger.info(
      `Main Customer with id ${customerId} does not exist. Create it.`,
    );
    const newMainCustomerPrincipal = new MainCustomerPrincipal(
      customerId,
      new MainCustomerRecord(),
    );
    return this.mainCustomerRepo.create(newMainCustomerPrincipal);
  }

  async createManyMainCustomers(
    customerIds: number[],
  ): Promise<MainCustomerPrincipal[]> {
    this.logger.setContext(
      `${CustomerService.name} - ${this.createManyMainCustomers.name}`,
    );

    this.logger.info(`Retrieving existing Main Customers`);
    const filter = { id: { $in: customerIds } };
    const mainCustomerPrincipal = await this.mainCustomerRepo.search(
      undefined,
      undefined,
      filter,
    );
    const existingCustomerIds = mainCustomerPrincipal.data.map(val => val.id);
    const previousCount = existingCustomerIds.length;

    this.logger.info(`There are ${previousCount} existing Main Customers`);
    const newCustomerIds = customerIds.filter(
      id => !existingCustomerIds.includes(id),
    );

    const count = newCustomerIds.length;
    this.logger.info(
      `Creating ${count} new Main Customers. These are the new customer ids: ${newCustomerIds.join(
        ', ',
      )}`,
    );

    this.logger.info(`Mapping to Main Customer Principal`);
    const newMainCustomerPrincipals = newCustomerIds.map(
      id => new MainCustomerPrincipal(id, new MainCustomerRecord()),
    );

    this.logger.info(`Creating many new Main Customers`);
    return await this.mainCustomerRepo.createMany(newMainCustomerPrincipals);
  }

  async getCustomerCallHistory(
    customerId: number,
    options?: any,
  ): Promise<PaginatedCallLogPrincipals> {
    options.filters = { ...options.filters, customer: customerId };
    const callHistory = await this.callLogsService.search(options);
    return callHistory;
  }
}

export { CustomerService, ICustomerService };
