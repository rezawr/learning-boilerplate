import { z } from 'zod';

const getExchangeRateReqSchema = z.object({
  source_currency: z.string(),
  target_currency: z.string(),
});

const exchangeRateHistoryOrderReqSchema = z.union([
  z.literal('sourceCurrency'),
  z.literal('targetCurrency'),
  z.literal('gotradeExchangeRate'),
  z.literal('dateId'),
  z.literal('-sourceCurrency'),
  z.literal('-targetCurrency'),
  z.literal('-gotradeExchangeRate'),
  z.literal('-dateId'),
]);

const getExchangeRateHistoryReqSchema = z
  .object({
    source_currency: z.string(),
    target_currency: z.string(),
    from_date: z
      .string()
      .datetime({ offset: false })
      .transform(val => new Date(val))
      .optional(),
    to_date: z
      .string()
      .datetime({ offset: false })
      .transform(val => new Date(val))
      .optional(),
    limit: z.number().int().optional(),
    page: z.number().int().optional(),
    order_by: exchangeRateHistoryOrderReqSchema
      .or(z.array(exchangeRateHistoryOrderReqSchema))
      .optional(),
  })
  .refine(
    data => {
      if (data.to_date && data.from_date) {
        return data.to_date >= data.from_date;
      }
      return true;
    },
    {
      message: 'to_date must be greater than or equal to from_date',
      path: ['to_date'],
    },
  );

export { getExchangeRateReqSchema, getExchangeRateHistoryReqSchema };
