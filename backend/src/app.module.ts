import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BriefModule } from './brief/brief.module';
import { databaseOptions } from './database/database.options';
import { HealthController } from './health.controller';
import { InstrumentsModule } from './instruments/instruments.module';
import { WatchlistModule } from './watchlist/watchlist.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseOptions),
    InstrumentsModule,
    WatchlistModule,
    BriefModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
