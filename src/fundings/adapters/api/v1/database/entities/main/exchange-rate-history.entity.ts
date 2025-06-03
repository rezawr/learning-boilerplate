import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { BaseEntity } from 'src/common/base.entity';
import { v4 } from 'uuid';

@Entity({ tableName: 'exchange_rate_history' })
export class ExchangeRateHistoryEntity extends BaseEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @Property({ type: 'date', unique: true })
  dateId!: Date;

  @Property({ type: 'text' })
  sourceCurrency!: string;

  @Property({ type: 'text' })
  targetCurrency!: string;

  @Property({ columnType: 'decimal', precision: 38, scale: 10 })
  gotradeExchangeRate!: number;
}
