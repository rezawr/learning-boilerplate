enum FILTER_OPERATOR {
  LESS_THAN = '$lt',
  LESS_THAN_EQUAL = '$lte',
  GREATER_THAN = '$gt',
  GREATER_THAN_EQUAL = '$gte',
  EQUAL = '$eq',
  NOT_EQUAL = '$ne',
  IN = '$in',
  NOT_IN = '$nin',
  LIKE = '$like',
  CONTAINS = '$contains',
}

const SQLOperatorMap = new Map([
  ['$eq', '='],
  ['$ne', '!='],
  ['$gt', '>'],
  ['$lt', '<'],
  ['$gte', '>='],
  ['$lte', '<='],
  ['$in', 'IN'],
  ['$nin', 'NOT IN'],
  ['$like', 'LIKE'],
]);

function mapOperatorToSQLOperator(operator: FILTER_OPERATOR) {
  const sqlOperator = SQLOperatorMap.get(operator);
  if (sqlOperator === undefined) {
    throw new Error(`Unsupported operator: ${operator}`);
  }
  return sqlOperator;
}

function operateQuery(
  operator: FILTER_OPERATOR,
  a: number,
  b: number | number[],
): boolean {
  const isArray = Array.isArray(b);
  switch (operator) {
    case FILTER_OPERATOR.LESS_THAN:
      return !isArray && a < b;
    case FILTER_OPERATOR.LESS_THAN_EQUAL:
      return !isArray && a <= b;
    case FILTER_OPERATOR.GREATER_THAN:
      return !isArray && a > b;
    case FILTER_OPERATOR.GREATER_THAN_EQUAL:
      return !isArray && a >= b;
    case FILTER_OPERATOR.EQUAL:
      return !isArray && a == b;
    case FILTER_OPERATOR.NOT_EQUAL:
      return !isArray && a != b;
    case FILTER_OPERATOR.IN:
      return isArray && b.some(val => val == a);
    case FILTER_OPERATOR.NOT_IN:
      return isArray && b.every(val => val != a);
    case FILTER_OPERATOR.LIKE:
      return !isArray && a.toString().includes(b.toString());
    default:
      throw new Error('Invalid operator or value');
  }
}

export { operateQuery };
export { FILTER_OPERATOR, mapOperatorToSQLOperator };
