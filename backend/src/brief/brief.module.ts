import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailyPrice } from '../prices/daily-price.entity';
import { WatchlistModule } from '../watchlist/watchlist.module';
import { BriefController } from './brief.controller';
import { BriefService } from './brief.service';

@Module({
  imports: [TypeOrmModule.forFeature([DailyPrice]), WatchlistModule],
  controllers: [BriefController],
  providers: [BriefService],
})
export class BriefModule {}
