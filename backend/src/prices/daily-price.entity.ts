import { Column, Entity, PrimaryColumn } from 'typeorm';

// PostgreSQL returns NUMERIC and BIGINT as strings, so we turn them into numbers.
const toNumber = {
  to: (value: number) => value,
  from: (value: string) => Number(value),
};

@Entity('daily_prices')
export class DailyPrice {
  @PrimaryColumn()
  symbol: string;

  @PrimaryColumn({ type: 'date' })
  date: string;

  @Column({ type: 'numeric', transformer: toNumber })
  open: number;

  @Column({ type: 'numeric', transformer: toNumber })
  high: number;

  @Column({ type: 'numeric', transformer: toNumber })
  low: number;

  @Column({ type: 'numeric', transformer: toNumber })
  close: number;

  @Column({ type: 'bigint', transformer: toNumber })
  volume: number;
}
