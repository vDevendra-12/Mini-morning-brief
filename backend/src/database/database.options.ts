import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Instrument } from '../instruments/instrument.entity';
import { DailyPrice } from '../prices/daily-price.entity';
import { WatchlistItem } from '../watchlist/watchlist-item.entity';
import { CreateTables1766500000000 } from './migrations/1766500000000-create-tables';

export const databaseOptions: TypeOrmModuleOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5433/morning_brief',
  entities: [Instrument, DailyPrice, WatchlistItem],
  migrations: [CreateTables1766500000000],
  migrationsRun: true,
  synchronize: false,
};
