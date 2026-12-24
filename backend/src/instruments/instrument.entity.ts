import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('instruments')
export class Instrument {
  @PrimaryColumn()
  symbol: string;

  @Column()
  name: string;

  @Column()
  sector: string;
}
