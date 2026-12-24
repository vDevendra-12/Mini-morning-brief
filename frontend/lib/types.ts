export interface Stock {
  symbol: string;
  name: string;
  sector: string;
}

export interface Flag {
  name: string;
  level: 'Critical' | 'Caution' | 'Info';
}

export interface Facts {
  close: number;
  dayChangePercent: number;
  volumeRatio: number;
  high20: number;
  low20: number;
}

export interface BriefCard extends Stock {
  status: 'ok' | 'not_enough_history' | 'no_trade';
  facts: Facts | null;
  flags: Flag[];
  sentence: string;
}

export interface SectorSummary {
  sector: string;
  up: number;
  down: number;
}

export interface Brief {
  date: string;
  sectors: SectorSummary[];
  cards: BriefCard[];
}
