import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, Max, Min } from 'class-validator';
import { FILTER_OPERATOR } from './utils.enum';

class DateQuery {
  @IsOptional()
  fromDate?: string;

  @IsOptional()
  toDate?: string;
}

class SearchWithDateRangeQuery extends DateQuery {
  @IsOptional()
  @ApiProperty({ type: [String] })
  orderBy?: string[];

  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number = 50;

  @IsOptional()
  @Min(0)
  page?: number = 1;
}

class AdvanceQuery {
  @IsOptional()
  @ApiProperty({
    type: [String],
    example: ['column_name;$eq;value', 'column_name;$in;value1,value2'],
    description: `
      format : <column_name>;<operator>;<value>
        - column_name: the name of column (see the accepted enums)
        - operator: the mikroorm query operator : [${Object.values(
          FILTER_OPERATOR,
        ).join(', ')}]
        - value: adjust to the type of column
      The operator should be matched with the column type. The column with type:
        - string: $eq, $like, $ne, $nin, $in
        - number, date: $eq, $ne, $nin, $in, $gt, $gte, $lt, $lte
        - boolean: $eq, $ne
        - string[]: $contains
    `,
  })
  filters?: string[] | string;

  @IsOptional()
  @ApiProperty({
    type: [String],
    example: ['column_a', '-column_b'],
    description: `
      ascending format : <column_name>
      descending format : -<column_name>
        - column_name -> the name of column (see the accepted enums)
    `,
  })
  orderBy?: string[] | string;
}

class AdvanceQueryWithPagination extends AdvanceQuery {
  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number;

  @IsOptional()
  @Min(0)
  page?: number;
}

function orderByKey(
  data: [],
  keyMapping: { [key: string]: string },
  orderBy: string,
): any {
  const { key, direction } = splitOrderBy(orderBy);
  const mappedKey = keyMapping[key] || key;

  return data.sort((a, b) => {
    const aValue = getNestedValue(a, mappedKey);
    const bValue = getNestedValue(b, mappedKey);

    if (aValue instanceof Date && bValue instanceof Date) {
      return direction === 'ASC'
        ? aValue.getTime() - bValue.getTime()
        : bValue.getTime() - aValue.getTime();
    }

    if (typeof aValue === 'string') {
      return direction === 'ASC'
        ? aValue.localeCompare(bValue as string)
        : (bValue as string).localeCompare(aValue);
    } else {
      return direction === 'ASC'
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    }
  });
}

function splitOrderBy(orderBy: string) {
  let orderDirection: 'ASC' | 'DESC' = 'ASC';
  let orderField: string;

  if (orderBy.startsWith('-')) {
    orderDirection = 'DESC';
    orderField = orderBy.substring(1);
  } else {
    orderField = orderBy;
  }

  return {
    key: orderField,
    direction: orderDirection,
  };
}

function getNestedValue(obj: any, key: string): any {
  if (key.split('.').length === 1) {
    return obj[key];
  }
  return key.split('.').reduce((o, k) => (o || {})[k], obj);
}

export {
  DateQuery,
  SearchWithDateRangeQuery,
  AdvanceQuery,
  AdvanceQueryWithPagination,
  orderByKey,
};
