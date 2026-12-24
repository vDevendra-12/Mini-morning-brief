import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Instrument } from './instrument.entity';

@Injectable()
export class InstrumentsService {
  constructor(
    @InjectRepository(Instrument)
    private readonly instruments: Repository<Instrument>,
  ) {}

  findAll() {
    return this.instruments.find({ order: { symbol: 'ASC' } });
  }

  findBySymbol(symbol: string) {
    return this.instruments.findOneBy({ symbol });
  }
}
