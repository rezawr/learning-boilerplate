import { z } from 'zod';

const createCustomerReqSchema = z.object({});

const updateCustomerReqSchema = z.object({});

const customerOrderByEnum = z.union([
  z.literal('id'),
  z.literal('-id'),
  z.literal('name'),
  z.literal('-name'),
  z.literal('gotradeAccountNumber'),
  z.literal('-gotradeAccountNumber'),
]);

const searchCustomerQuerySchema = z.object({
  orderBy: customerOrderByEnum.or(z.array(customerOrderByEnum)).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
  label: z.string().optional(),
  name: z.string().optional(),
  gotradeAccountNumber: z.string().optional(),
});

const netDepositMetricReqSchema = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('weekly_net_deposit_value_usd'),
  z.literal('-weekly_net_deposit_value_usd'),
  z.literal('prev_weekly_net_deposit_value_usd'),
  z.literal('-prev_weekly_net_deposit_value_usd'),
  z.literal('perc_weekly_net_deposit_value_usd_change'),
  z.literal('-perc_weekly_net_deposit_value_usd_change'),
]);

const searchNetDepositMetricReqSchema = z
  .object({
    orderBy: netDepositMetricReqSchema
      .or(z.array(netDepositMetricReqSchema))
      .optional(),
    fromDate: z.string().optional(),
    toDate: z.string().optional(),
    limit: z.number().int().min(1).max(100).default(50),
    skip: z.number().int().min(0).default(1),
  })
  .refine(
    data => {
      if (data.toDate && data.fromDate) {
        return new Date(data.toDate) >= new Date(data.fromDate);
      }
      return true;
    },
    {
      message: 'toDate must be greater than or equal to fromDate',
      path: ['toDate'],
    },
  );

export {
  createCustomerReqSchema,
  updateCustomerReqSchema,
  searchCustomerQuerySchema,
  searchNetDepositMetricReqSchema,
};
