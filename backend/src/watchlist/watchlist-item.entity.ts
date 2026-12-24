import { CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { Instrument } from '../instruments/instrument.entity';

@Entity('watchlist_items')
export class WatchlistItem {
  @PrimaryColumn()
  symbol: string;

  @CreateDateColumn({ name: 'added_at', type: 'timestamptz' })
  addedAt: Date;

  @OneToOne(() => Instrument)
  @JoinColumn({ name: 'symbol' })
  instrument: Instrument;
}
