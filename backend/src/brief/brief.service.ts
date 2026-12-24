import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { DailyPrice } from '../prices/daily-price.entity';
import { WatchlistService } from '../watchlist/watchlist.service';
import { buildCard, DAYS_NEEDED, sortCards, summariseSectors } from './brief.engine';
import { Brief, BriefCard, Stock } from './brief.types';

@Injectable()
export class BriefService {
  constructor(
    @InjectRepository(DailyPrice)
    private readonly prices: Repository<DailyPrice>,
    private readonly watchlistService: WatchlistService,
  ) {}

  async getBrief(requestedDate?: string): Promise<Brief> {
    const date = requestedDate ?? (await this.findLatestDate());
    await this.checkDateHasData(date);

    const stocks = await this.watchlistService.findAll();
    const cards = await Promise.all(stocks.map((stock) => this.getCard(stock, date)));

    return { date, sectors: summariseSectors(cards), cards: sortCards(cards) };
  }

  private async getCard(stock: Stock, date: string): Promise<BriefCard> {
    const prices = await this.prices.find({
      where: { symbol: stock.symbol, date: LessThanOrEqual(date) },
      order: { date: 'DESC' },
      take: DAYS_NEEDED,
    });
    return buildCard(stock, prices, date);
  }

  private async findLatestDate(): Promise<string> {
    const [latest] = await this.prices.find({ order: { date: 'DESC' }, take: 1 });
    if (!latest) {
      throw new NotFoundException('No market data yet. Run the import job first.');
    }
    return latest.date;
  }

  private async checkDateHasData(date: string): Promise<void> {
    const hasData = await this.prices.existsBy({ date });
    if (!hasData) {
      throw new NotFoundException(`No market data for ${date}`);
    }
  }
}
