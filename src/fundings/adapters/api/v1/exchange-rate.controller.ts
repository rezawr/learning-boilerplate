import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import {
  ExchangeRateService,
  IExchangeRateService,
} from 'src/fundings/domain/exchange-rate.service';
import { ExchangeRateApiV1Mapper } from './exchange-rate.mapper';
import {
  ExchangeRateRes,
  PaginatedExchangeRateHistoryRes,
} from './dto/exchange-rate.res';
import { Permissions } from 'src/authorization/permissions.decorator';
import {
  ExchangeRateHistoryQuery,
  ExchangeRateReq,
} from './dto/exchange-rate.req';
import {
  getExchangeRateHistoryReqSchema,
  getExchangeRateReqSchema,
} from './dto/exchange-rate.zod';
import {
  ExchangeRateHistoryService,
  IExchangeRateHistoryService,
} from 'src/fundings/domain/exchange-rate-history.service';
import { createEntityOrmOptions } from 'src/users/adapters/api/v1/helper';
import { ExchangeRateHistoryApiV1Mapper } from './exchange-rate-history.mapper';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('Exchange Rate')
@Controller({ version: '1', path: 'exchange_rates' })
export class ExchangeRateV1Controller {
  constructor(
    @Inject(PinoLogger) private readonly logger: PinoLogger,
    @Inject(ExchangeRateService) private readonly service: IExchangeRateService,
    @Inject(ExchangeRateHistoryService)
    private readonly exchangeRateHistoryService: IExchangeRateHistoryService,
    @Inject(ExchangeRateApiV1Mapper)
    private readonly mapper: ExchangeRateApiV1Mapper,
    @Inject(ExchangeRateHistoryApiV1Mapper)
    private readonly exchangeRateHistoryApiMapper: ExchangeRateHistoryApiV1Mapper,
  ) {}

  @Permissions('read:exchange_rate')
  @Get()
  async exchangeRate(
    @Query() query: ExchangeRateReq,
  ): Promise<ExchangeRateRes> {
    this.logger.info('Get exchange rate');

    const result = getExchangeRateReqSchema.safeParse({
      source_currency: query.source_currency,
      target_currency: query.target_currency,
    });
    if (!result.success) throw result.error;

    const source_currency = result.data.source_currency;
    const target_currency = result.data.target_currency;
    const exchangeRate = await this.service.getRapydExchangeRate(
      source_currency,
      target_currency,
    );

    return await this.mapper.toRes(exchangeRate);
  }

  @Permissions('read:exchange_rate')
  @Get('history')
  async exchangeRateHistory(
    @Query() query: ExchangeRateHistoryQuery,
  ): Promise<PaginatedExchangeRateHistoryRes> {
    this.logger.info('Get exchange rate');

    const result = getExchangeRateHistoryReqSchema.safeParse(query);
    if (!result.success) throw result.error;
    const validatedData = result.data;

    const options = createEntityOrmOptions(
      validatedData.order_by,
      validatedData.page,
      validatedData.limit,
    );

    options.filters = {};
    if (validatedData.source_currency)
      options.filters.sourceCurrency = validatedData.source_currency;
    if (validatedData.target_currency)
      options.filters.targetCurrency = validatedData.target_currency;
    if (validatedData.from_date || validatedData.to_date) {
      const filterDateId: any = {};
      if (validatedData.from_date) filterDateId.$gte = validatedData.from_date;
      if (validatedData.to_date) filterDateId.$lte = validatedData.to_date;
      options.filters.dateId = filterDateId;
    }

    const history = await this.exchangeRateHistoryService.list(options);
    const res = history.data.map(val =>
      this.exchangeRateHistoryApiMapper.toRes(val),
    );

    return {
      page_number: history.pageNumber,
      page_size: history.pageSize,
      total_pages: history.totalPages,
      total_records: history.totalRecords,
      data: res,
    };
  }
}
