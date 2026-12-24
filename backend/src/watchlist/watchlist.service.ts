import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Instrument } from '../instruments/instrument.entity';
import { InstrumentsService } from '../instruments/instruments.service';
import { WatchlistItem } from './watchlist-item.entity';

@Injectable()
export class WatchlistService {
  constructor(
    @InjectRepository(WatchlistItem)
    private readonly watchlist: Repository<WatchlistItem>,
    private readonly instrumentsService: InstrumentsService,
  ) {}

  async findAll(): Promise<Instrument[]> {
    const items = await this.watchlist.find({
      relations: { instrument: true },
      order: { addedAt: 'ASC' },
    });
    return items.map((item) => item.instrument);
  }

  async add(symbol: string): Promise<Instrument> {
    const instrument = await this.instrumentsService.findBySymbol(symbol);
    if (!instrument) {
      throw new NotFoundException(`Unknown symbol: ${symbol}`);
    }

    const alreadyAdded = await this.watchlist.existsBy({ symbol });
    if (alreadyAdded) {
      throw new ConflictException(`${symbol} is already in the watchlist`);
    }

    await this.watchlist.save({ symbol });
    return instrument;
  }

  async remove(symbol: string): Promise<void> {
    const result = await this.watchlist.delete({ symbol });
    if (!result.affected) {
      throw new NotFoundException(`${symbol} is not in the watchlist`);
    }
  }
}
