import { Inject, Injectable } from '@nestjs/common';
import {
  CALL_STATUS,
  CallLogsPrincipal,
  CallLogsRecord,
  PaginatedCallLogPrincipals,
  mapCallStatusToCallResult,
  CALL_RESULT,
  CallLogsStatistics,
} from './models/call-logs.model';
import { ICallLogsRepository } from './call-logs.repository';
import {
  CallLogCount,
  CallLogsRepository,
} from '../adapters/database/call-logs.repository';
import { SearchOptions } from 'src/common/utils.repository';
import { CallLogsEntity } from '../adapters/database/entities/main/call-logs.entity';
import { IUserService, UserService } from 'src/users/domain/user.service';
import { Temporal } from '@js-temporal/polyfill';

interface ICallLogsService {
  getAllStatuses(): string[];

  get(id: number): Promise<CallLogsPrincipal | null>;

  search(
    options: SearchOptions<CallLogsEntity>,
  ): Promise<PaginatedCallLogPrincipals>;

  create(callLogs: CallLogsRecord): Promise<CallLogsPrincipal>;

  getStatistics(
    userIds: string[],
    fromDate: Date | null,
    toDate: Date | null,
  ): Promise<CallLogsStatistics[]>;
}

@Injectable()
class CallLogsService implements ICallLogsService {
  constructor(
    @Inject(CallLogsRepository)
    private readonly repo: ICallLogsRepository,
    @Inject(UserService)
    private readonly userService: IUserService,
  ) {}

  getAllStatuses(): string[] {
    return Object.values(CALL_STATUS);
  }

  async create(callLogs: CallLogsRecord): Promise<CallLogsPrincipal> {
    return await this.repo.create(callLogs);
  }

  async get(id: number): Promise<CallLogsPrincipal | null> {
    return await this.repo.get(id);
  }

  async search(
    options: SearchOptions<CallLogsEntity>,
  ): Promise<PaginatedCallLogPrincipals> {
    return await this.repo.search(options);
  }

  async getStatistics(
    userIds: string[],
    fromDate: Date | null,
    toDate: Date | null,
  ): Promise<CallLogsStatistics[]> {
    let temporalFromDate: Temporal.PlainDateTime;
    let temporalToDate: Temporal.PlainDateTime;

    const counts = await this.repo.getUniqueCount(userIds, fromDate, toDate);

    const callLogsStatistics = this.mapCallLogsStatistics(counts);
    if (fromDate !== null) {
      temporalFromDate = Temporal.PlainDateTime.from(
        fromDate.toISOString().replace(/Z$/, ''),
      );
      callLogsStatistics.forEach(statistic => {
        statistic.fromDate = temporalFromDate;
      });
    }
    if (toDate !== null) {
      temporalToDate = Temporal.PlainDateTime.from(
        toDate.toISOString().replace(/Z$/, ''),
      );

      callLogsStatistics.forEach(statistic => {
        statistic.toDate = temporalToDate;
      });
    }

    const existedUserIds: string[] = [
      ...new Set(callLogsStatistics.map(log => log.userId)),
    ];
    const nonExistedUserIds = userIds.filter(
      userId => !existedUserIds.includes(userId),
    );

    const userIdsAndNames = await Promise.all(
      nonExistedUserIds.map(async userId => {
        const user = await this.userService.get(userId);
        if (user === null) throw new Error(`User id ${userId} is not found`);
        return {
          id: userId,
          name: user.principal.record.fullName,
        };
      }),
    );

    const nonExistedUserCallLogsStatistics = userIdsAndNames.map(user => {
      return {
        userId: user.id,
        userName: user.name,
        totalCalls: 0,
        fromDate: temporalFromDate,
        toDate: temporalToDate,
        callResults: {
          [CALL_RESULT.SUCCESSFUL]: 0,
          [CALL_RESULT.NOT_SUCCESSFUL]: 0,
        },
        callStatusCounts: {
          [CALL_STATUS.CONTACTED]: 0,
          [CALL_STATUS.NO_RESPONSE]: 0,
          [CALL_STATUS.DECLINED]: 0,
          [CALL_STATUS.BUSY]: 0,
        },
      } as CallLogsStatistics;
    });

    return [...callLogsStatistics, ...nonExistedUserCallLogsStatistics];
  }

  private mapCallLogsStatistics(counts: CallLogCount[]): CallLogsStatistics[] {
    const uniqueUserIds: string[] = [
      ...new Set(counts.map(log => log.user_id)),
    ];

    const result: CallLogsStatistics[] = uniqueUserIds.map(userId => {
      const userCount = counts.filter(log => log.user_id === userId);
      const userName = userCount[0].user_name;

      const callResults = userCount.reduce(
        (accumulator, current) => {
          const mappedStatus = mapCallStatusToCallResult(
            current.call_status as CALL_STATUS,
          );
          accumulator[mappedStatus] =
            (accumulator[mappedStatus] || 0) + current.call_logs_count;
          return accumulator;
        },
        {
          [CALL_RESULT.SUCCESSFUL]: 0,
          [CALL_RESULT.NOT_SUCCESSFUL]: 0,
        } as Record<CALL_RESULT, number>,
      );

      const callStatusCounts = userCount.reduce(
        (accumulator, current) => {
          accumulator[current.call_status as CALL_STATUS] =
            current.call_logs_count;
          return accumulator;
        },
        {
          [CALL_STATUS.CONTACTED]: 0,
          [CALL_STATUS.NO_RESPONSE]: 0,
          [CALL_STATUS.DECLINED]: 0,
          [CALL_STATUS.BUSY]: 0,
        } as Record<CALL_STATUS, number>,
      );

      const { earliestFromDate, latestToDate } = userCount.reduce(
        (result, log) => {
          const fromDateTimeString = new Date(log.from_date)
            .toISOString()
            .replace(/Z$/, '');
          const fromDate = Temporal.PlainDateTime.from(fromDateTimeString);

          const toDateTimeString = new Date(log.to_date)
            .toISOString()
            .replace(/Z$/, '');
          const toDate = Temporal.PlainDateTime.from(toDateTimeString);

          if (
            !result.earliestFromDate ||
            Temporal.PlainDateTime.compare(
              fromDate,
              result.earliestFromDate,
            ) === -1
          ) {
            result.earliestFromDate = fromDate;
          }
          if (
            !result.latestToDate ||
            Temporal.PlainDateTime.compare(toDate, result.latestToDate) === 1
          ) {
            result.latestToDate = toDate;
          }
          return result;
        },
        {
          earliestFromDate: null as Temporal.PlainDateTime | null,
          latestToDate: null as Temporal.PlainDateTime | null,
        },
      );

      const totalCounts = userCount.reduce((accumulator, current) => {
        accumulator += current.call_logs_count;
        return accumulator;
      }, 0);

      return {
        userId: userId,
        userName: userName,
        fromDate: earliestFromDate,
        toDate: latestToDate,
        totalCalls: totalCounts,
        callResults: callResults,
        callStatusCounts: callStatusCounts,
      } as CallLogsStatistics;
    });

    return result;
  }
}

export { CallLogsService, ICallLogsService };
