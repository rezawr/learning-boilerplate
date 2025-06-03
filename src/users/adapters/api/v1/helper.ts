import { FILTER_OPERATOR, operateQuery } from 'src/common/utils.enum';
import {
  ComplexColumnTypeOptions,
  AdvanceQueryOptions,
  ComplexSearchOptions,
  OrderParams,
} from 'src/common/utils.repository';
import { AdvanceQueryWithPagination } from 'src/common/common.req';
import {
  GTI_CUSTOMER_COLUMN,
  KYC_COLUMN,
  MAIN_CUSTOMER_COLUMN,
  PaginatedCustomers,
} from 'src/customers/domain/models/customer.model';
import { EnumLike } from 'zod';
import { KYC_COLUMN_QUERY } from './dto/rm.req';
import { NOTE_FILTERED_COLUMN } from 'src/notes/domain/models/note.model';

function separateCustomerListOrderByFields(
  orderBy: string | string[],
): [string[], string[]] {
  // Ensure orderBy is an array
  const orderByArray = Array.isArray(orderBy) ? orderBy : [orderBy];

  // Note: For now, we only support single order value
  if (orderByArray.length > 1) {
    throw new Error('Only single orderBy value is supported');
  }

  // Separate the array into two based on the specified fields
  const gtiCustomerFields: string[] = [];
  const nonGtiCustomerFields: string[] = [];
  const gtiCustomerColumn = Object.values(GTI_CUSTOMER_COLUMN) as string[];
  const mainCustomerColumn = Object.values(MAIN_CUSTOMER_COLUMN) as string[];
  const kycColumn = Object.values(KYC_COLUMN_QUERY) as string[];
  orderByArray.forEach(val => {
    const fields = val.split('-');
    let field = fields[0];
    if (val.startsWith('-')) field = fields[1];
    if (gtiCustomerColumn.includes(field)) {
      gtiCustomerFields.push(val);
    } else if (kycColumn.includes(field)) {
      gtiCustomerFields.push(val);
    } else if (mainCustomerColumn.includes(field)) {
      nonGtiCustomerFields.push(val);
    } else {
      throw new Error(`Unknown orderBy field: ${field}`);
    }
  });

  return [gtiCustomerFields, nonGtiCustomerFields];
}

function separateCustomerFilters(
  filters: string | string[],
): [
  string[],
  string[],
  string[],
  string | undefined,
  string | undefined,
  string | undefined,
] {
  // Ensure orderBy is an array
  const filtersArr = Array.isArray(filters) ? filters : [filters];

  // Separate the array into two based on the specified fields
  const gtiCustomerFilters: string[] = [];
  const mainCustomerFilters: string[] = [];
  const kycFilters: string[] = [];
  let customerIdFilter: string | undefined = undefined;
  let labelFilter: string | undefined = undefined;
  let rmNameFilter: string | undefined = undefined;
  const gtiColumn = Object.values(GTI_CUSTOMER_COLUMN) as string[];
  const mainColumn = Object.values(MAIN_CUSTOMER_COLUMN) as string[];
  filtersArr.forEach(val => {
    const field = val.split(';')[0];
    // separate id filters
    if (field === 'id') customerIdFilter = val;
    if (field === 'labels') {
      const splittedFilter = val.split(';');
      splittedFilter[0] = 'code'; // from LabelEntity
      labelFilter = splittedFilter.join(';');
    }
    if (field === 'rmName') {
      const splittedFilter = val.split(';');
      splittedFilter[0] = 'name'; // from UserEntity
      rmNameFilter = splittedFilter.join(';');
    }
    if (field === 'kycFirstName') {
      const splittedFilter = val.split(';');
      splittedFilter[0] = 'firstName'; // from KycEntity
      const mergedFilter = splittedFilter.join(';');
      kycFilters.push(mergedFilter);
    }
    if (field === 'kycLastName') {
      const splittedFilter = val.split(';');
      splittedFilter[0] = 'lastName'; // from KycEntity
      const mergedFilter = splittedFilter.join(';');
      kycFilters.push(mergedFilter);
    }
    if (gtiColumn.includes(field) && field !== 'id' && field !== 'labels') {
      gtiCustomerFilters.push(val);
    }
    if (mainColumn.includes(field) && field !== 'id') {
      mainCustomerFilters.push(val);
    }
  });

  return [
    gtiCustomerFilters,
    mainCustomerFilters,
    kycFilters,
    customerIdFilter,
    labelFilter,
    rmNameFilter,
  ];
}

function customersSortByEquityFields(
  data: PaginatedCustomers,
  fields: string[],
): PaginatedCustomers {
  data.customers.sort((a: any, b: any) => {
    for (let field of fields) {
      let ascending = true;
      if (field.startsWith('-')) {
        ascending = false;
        field = field.substring(1);
      }

      let aValue = a[field],
        bValue = b[field];

      // Handling special cases where you need to access nested fields
      if (field === 'equityUsd' || field === 'equityIdr') {
        aValue = aValue?.totalValue || 0;
        bValue = bValue?.totalValue || 0;
      }

      if (ascending) {
        if (aValue !== bValue) return aValue - bValue;
      } else {
        if (aValue !== bValue) return bValue - aValue;
      }
    }
    return 0; // Return 0 if all fields are equal
  });

  return data;
}

function customersSortAndFilterByEquityFields(
  data: PaginatedCustomers,
  fields: string[],
  equityFilter?: { [x: string]: any },
): PaginatedCustomers {
  if (equityFilter) {
    data.customers = data.customers.filter(val => {
      if (val.equityUsd) {
        return operateQuery(
          Object.keys(equityFilter)[0] as FILTER_OPERATOR,
          val.equityUsd?.totalValue,
          Object.values(equityFilter)[0],
        );
      }
      return false;
    });
  }
  data.customers.sort((a: any, b: any) => {
    for (let field of fields) {
      let ascending = true;
      if (field.startsWith('-')) {
        ascending = false;
        field = field.substring(1);
      }

      let aValue = a[field],
        bValue = b[field];

      // Handling special cases where you need to access nested fields
      if (field === 'equityUsd' || field === 'equityIdr') {
        aValue = aValue?.totalValue || 0;
        bValue = bValue?.totalValue || 0;
      }

      if (ascending) {
        if (aValue !== bValue) return aValue - bValue;
      } else {
        if (aValue !== bValue) return bValue - aValue;
      }
    }
    return 0; // Return 0 if all fields are equal
  });

  return data;
}

function createEntityOrmOptions<T>(
  orderBy?: string | string[],
  page?: number,
  limit?: number,
): any {
  const options: any = {};
  if (limit) {
    options.offset = ((page ?? 1) - 1) * limit;
    options.limit = limit;
  }
  if (page && !limit) options.offset = 0;

  if (orderBy) {
    const orderByArray = Array.isArray(orderBy) ? orderBy : [orderBy];

    const orderCriteria: OrderParams<T> = {};
    for (const field of orderByArray) {
      let orderField: keyof T;
      let orderDirection: 'ASC' | 'DESC' = 'ASC';

      if (field.startsWith('-')) {
        orderDirection = 'DESC';
        orderField = field.substring(1) as keyof T;
      } else {
        orderField = field as keyof T;
      }

      orderCriteria[orderField] = orderDirection;
    }
    options.orderBy = orderCriteria;
  }

  return options;
}

function createGtiCustomerEntityOrmOptions(
  orderBy?: string | string[],
  page?: number,
  limit?: number,
): any {
  const options: any = {};
  if (limit) {
    options.offset = ((page ?? 1) - 1) * limit;
    options.limit = limit;
  }
  if (page && !limit) options.offset = 0;

  if (orderBy) {
    const orderByArray = Array.isArray(orderBy) ? orderBy : [orderBy];

    const orderCriteria: any = {};
    for (const field of orderByArray) {
      let orderField;
      let orderDirection: 'ASC' | 'DESC' = 'ASC';

      if (field.startsWith('-')) {
        orderDirection = 'DESC';
        orderField = field.substring(1);
      } else {
        orderField = field;
      }

      const kycColumn = Object.values(KYC_COLUMN_QUERY) as string[];
      if (kycColumn.includes(orderField as string)) {
        orderCriteria['kyc'] = {};
        switch (orderField) {
          case KYC_COLUMN_QUERY.KYC_FIRST_NAME:
            orderCriteria['kyc'][KYC_COLUMN.FIRST_NAME] = orderDirection;
            break;
          case KYC_COLUMN_QUERY.KYC_LAST_NAME:
            orderCriteria['kyc'][KYC_COLUMN.LAST_NAME] = orderDirection;
            break;
        }
      } else {
        orderCriteria[orderField] = orderDirection;
      }
    }
    options.orderBy = orderCriteria;
  }

  return options;
}

function isNumber(value?: string | number): boolean {
  return value != null && value !== '' && !isNaN(Number(value.toString()));
}

function createQueryFilter<T>(
  filters: string[] | string,
  arrayColumns: string[] = [],
): AdvanceQueryOptions<T>[] {
  // filters example: ['column_name;$eq;value', 'column_name;$in;value1,value2']
  const tempFilters = Array.isArray(filters) ? filters : [filters];

  const newFilters = tempFilters.map(val => {
    const valSeparated = val.split(';');
    const columnName = valSeparated[0];
    const operator = valSeparated[1];
    const columnValues = valSeparated[2];
    const values = columnValues.split(',');

    if (!arrayColumns.includes(columnName) && operator === '$contains') {
      throw new Error(
        `Operator ${operator} is not supported for property ${columnName}`,
      );
    } else if (arrayColumns.includes(columnName) && operator !== '$contains') {
      throw new Error(
        `Operator ${operator} is not supported for array property ${columnName}`,
      );
    }

    let newValues: ComplexColumnTypeOptions[] | ComplexColumnTypeOptions =
      values.map(el => {
        return isNumber(el) ? Number(el) : el;
      });

    if (values.length === 1) {
      newValues = newValues[0];
      if (operator === '$like') newValues = `%${values[0]}%`;
      else if (operator === '$in' || operator === '$contains')
        newValues = [values[0]];
    }

    return {
      [columnName]: {
        [operator]: newValues,
      },
    } as AdvanceQueryOptions<T>;
  });

  return newFilters;
}

function createQueryOptions<T>(
  query: AdvanceQueryWithPagination,
  filterArrayColumns: string[] = [],
): any {
  const options = createEntityOrmOptions<T>(
    query.orderBy,
    query.page,
    query.limit,
  ) as ComplexSearchOptions<T>;

  options.filters = { $and: [] };
  if (query.filters)
    options.filters.$and = [
      ...options.filters.$and,
      ...createQueryFilter(query.filters, filterArrayColumns),
    ];
  return options;
}

function createDescriptionDecoratorForAdvanceQuery(enums: EnumLike) {
  return `
    Accepted enums for filters and orders: [${Object.values(enums).join(', ')}]
  `;
}

function createDescriptionDecoratorForCustomers() {
  const mainCustomerColumnsExcludingId = Object.values(
    MAIN_CUSTOMER_COLUMN,
  ).filter(value => value !== MAIN_CUSTOMER_COLUMN.ID);

  return `
    This API only accept single order value.
    Accepted enums for filters and orders: [${[
      ...Object.values(GTI_CUSTOMER_COLUMN),
      ...Object.values(KYC_COLUMN_QUERY),
      ...mainCustomerColumnsExcludingId,
    ].join(', ')}]
  `;
}

function createDescriptionDecoratorForNotes() {
  return `
    Accepted enums for filters and orders: [${[
      ...Object.values(NOTE_FILTERED_COLUMN),
    ].join(', ')}]
  `;
}

export {
  separateCustomerListOrderByFields,
  customersSortAndFilterByEquityFields,
  createEntityOrmOptions,
  createGtiCustomerEntityOrmOptions,
  createQueryFilter,
  createQueryOptions,
  separateCustomerFilters,
  customersSortByEquityFields,
  createDescriptionDecoratorForAdvanceQuery,
  createDescriptionDecoratorForCustomers,
  createDescriptionDecoratorForNotes,
};
