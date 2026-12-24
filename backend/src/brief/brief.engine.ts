import { BriefCard, Facts, Flag, FlagLevel, PriceRow, SectorSummary, Stock } from './brief.types';

const LOOKBACK_DAYS = 20;
export const DAYS_NEEDED = LOOKBACK_DAYS + 1;

const LARGE_MOVE_PERCENT = 5;
const NOTABLE_MOVE_PERCENT = 2;
const VOLUME_SPIKE_RATIO = 2;

const LEVEL_RANK: Record<FlagLevel, number> = { Critical: 3, Caution: 2, Info: 1 };

// "prices" must be sorted newest first and must not go past the brief date.
export function buildCard(stock: Stock, prices: PriceRow[], briefDate: string): BriefCard {
  if (prices.length < DAYS_NEEDED) {
    return {
      ...stock,
      status: 'not_enough_history',
      facts: null,
      flags: [],
      sentence: 'Not enough history',
    };
  }

  if (prices[0].date !== briefDate) {
    return {
      ...stock,
      status: 'no_trade',
      facts: null,
      flags: [],
      sentence: `${stock.symbol} did not trade on this date.`,
    };
  }

  const facts = calculateFacts(prices);
  return {
    ...stock,
    status: 'ok',
    facts,
    flags: findFlags(facts),
    sentence: buildSentence(stock.symbol, facts),
  };
}

export function calculateFacts(prices: PriceRow[]): Facts {
  const today = prices[0];
  const previousDays = prices.slice(1, DAYS_NEEDED);
  const previousClose = previousDays[0].close;

  const closes = previousDays.map((day) => day.close);
  const totalVolume = previousDays.reduce((sum, day) => sum + day.volume, 0);
  const averageVolume = totalVolume / LOOKBACK_DAYS;

  return {
    close: today.close,
    dayChangePercent: cleanDecimal(((today.close - previousClose) / previousClose) * 100),
    volumeRatio: averageVolume === 0 ? 0 : cleanDecimal(today.volume / averageVolume),
    high20: Math.max(...closes),
    low20: Math.min(...closes),
  };
}

export function findFlags(facts: Facts): Flag[] {
  const flags: Flag[] = [];
  const moveSize = Math.abs(facts.dayChangePercent);

  if (moveSize >= LARGE_MOVE_PERCENT) {
    flags.push({ name: 'Large move', level: 'Critical' });
  } else if (moveSize >= NOTABLE_MOVE_PERCENT) {
    flags.push({ name: 'Notable move', level: 'Caution' });
  }

  if (facts.volumeRatio >= VOLUME_SPIKE_RATIO) {
    flags.push({ name: 'Volume spike', level: 'Caution' });
  }

  if (facts.close > facts.high20) {
    flags.push({ name: 'New 20-day high', level: 'Info' });
  }

  if (facts.close < facts.low20) {
    flags.push({ name: 'New 20-day low', level: 'Info' });
  }

  return flags;
}

export function buildSentence(symbol: string, facts: Facts): string {
  const close = facts.close.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const volume = facts.volumeRatio.toFixed(1);

  return `${symbol} closed at ₹${close}, ${describeChange(facts.dayChangePercent)}, on ${volume} times its 20-day average volume.`;
}

export function sortCards(cards: BriefCard[]): BriefCard[] {
  return [...cards].sort((a, b) => highestLevel(b) - highestLevel(a) || moveSize(b) - moveSize(a));
}

export function summariseSectors(cards: BriefCard[]): SectorSummary[] {
  const summaries = new Map<string, SectorSummary>();

  for (const card of cards) {
    if (!card.facts) continue;

    const summary = summaries.get(card.sector) ?? { sector: card.sector, up: 0, down: 0 };
    if (card.facts.dayChangePercent > 0) summary.up += 1;
    if (card.facts.dayChangePercent < 0) summary.down += 1;
    summaries.set(card.sector, summary);
  }

  return [...summaries.values()].sort((a, b) => a.sector.localeCompare(b.sector));
}

function describeChange(percent: number): string {
  if (percent === 0) return 'unchanged';
  const direction = percent > 0 ? 'up' : 'down';
  return `${direction} ${Math.abs(percent).toFixed(2)}%`;
}

function highestLevel(card: BriefCard): number {
  return Math.max(0, ...card.flags.map((flag) => LEVEL_RANK[flag.level]));
}

// Cards without facts get -1 so they come after every card that has facts.
function moveSize(card: BriefCard): number {
  return card.facts ? Math.abs(card.facts.dayChangePercent) : -1;
}

// JavaScript can give 4.999999999999 for an exact 5, which would miss the 5% rule.
function cleanDecimal(value: number): number {
  return Number(value.toFixed(6));
}
