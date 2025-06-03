import { z } from 'zod';

const dateQueryReqSchema = z
  .object({
    fromDate: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str))
      .optional(),
    toDate: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str))
      .optional(),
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

const complexFilterOperatorSchema = z.union([
  z.literal('$lt'),
  z.literal('$lte'),
  z.literal('$gt'),
  z.literal('$gte'),
  z.literal('$eq'),
  z.literal('$ne'),
  z.literal('$in'),
  z.literal('$nin'),
  z.literal('$like'),
  z.literal('$contains'),
]);

const complexFilterOperatorValueArraySchema = z.union([
  z.literal('$in'),
  z.literal('$nin'),
  z.literal('$contains'),
]);

function advanceQueryReqSchema<T extends z.EnumLike>(
  orderSchema: z.ZodUnion<[z.ZodLiteral<string>, ...z.ZodLiteral<string>[]]>,
  columnSchema: z.ZodNativeEnum<T>,
  dateColumnSchema: string[] = [],
  singleOrder: boolean = false,
) {
  return z.object({
    orderBy: singleOrder
      ? orderSchema.optional()
      : orderSchema.or(z.array(orderSchema)).optional(),
    filters: z
      .string()
      .or(z.array(z.string()))
      .optional()
      .refine(val => {
        if (val) {
          return checkFilterOrSearchInstanceSchema(
            val,
            columnSchema,
            complexFilterOperatorSchema,
            dateColumnSchema,
          );
        }
        return true;
      }),
    limit: z.number().int().min(1).max(100).default(50),
    page: z.number().int().min(1).default(1),
  });
}

// Todo: Need to capture the error message
function checkFilterOrSearchInstanceSchema<T extends z.EnumLike>(
  filterInstance: string | string[],
  columnSchema: z.ZodNativeEnum<T>,
  operatorSchema: z.ZodUnion<[z.ZodLiteral<string>, ...z.ZodLiteral<string>[]]>,
  dateColumnSchema: string[] = [],
): boolean {
  const valueSchema = z
    .string()
    .or(z.number())
    .or(z.array(z.string()))
    .or(z.array(z.number()));
  const tempFilters = Array.isArray(filterInstance)
    ? filterInstance
    : [filterInstance];
  return tempFilters.every(el => {
    const splitted = el.split(';');
    const columnName = splitted[0];
    const operator = splitted[1];
    const columnValues = splitted[2];
    // column check
    const columnCheck = columnSchema.safeParse(columnName);
    if (!columnCheck.success) return false;

    // operator check
    const operatorCheck = operatorSchema.safeParse(operator);
    if (!operatorCheck.success) return false;

    // value check
    const valueCheck = valueSchema.safeParse(columnValues);
    if (!valueCheck.success) return false;

    // value type check
    const arrayValueCast = columnValues.split(',');

    // column type is date
    if (dateColumnSchema.includes(columnName)) {
      const dateCheck = z
        .string()
        .datetime({ offset: false })
        .transform(str => new Date(str));
      const isValidDate = arrayValueCast.every(
        dateVal => dateCheck.safeParse(dateVal).success,
      );
      if (!isValidDate) return false;
    }

    // value is string or number
    if (arrayValueCast.length === 1) return true;

    // value is array
    if (arrayValueCast.length > 1)
      return complexFilterOperatorValueArraySchema.safeParse(operator).success;

    return false;
  });
}

export {
  dateQueryReqSchema,
  checkFilterOrSearchInstanceSchema,
  complexFilterOperatorSchema,
  complexFilterOperatorValueArraySchema,
  advanceQueryReqSchema,
};
