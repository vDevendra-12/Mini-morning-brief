import {
  buildCard,
  buildSentence,
  calculateFacts,
  findFlags,
  sortCards,
  summariseSectors,
} from './brief.engine';
import { BriefCard, Facts, FlagLevel, PriceRow } from './brief.types';

const stock = { symbol: 'TEST', name: 'Test Ltd', sector: 'IT' };
const BRIEF_DATE = '2026-12-17';

// 20 previous days, newest first. Closes go from 100 down to 81, volume is always 1000.
const previousDays: PriceRow[] = Array.from({ length: 20 }, (_, i) => ({
  date: `day-${i + 1}-before`,
  close: 100 - i,
  volume: 1000,
}));

const pricesWithToday = (close: number, volume = 1000): PriceRow[] => [
  { date: BRIEF_DATE, close, volume },
  ...previousDays,
];

const facts = (changes: Partial<Facts> = {}): Facts => ({
  close: 100,
  dayChangePercent: 0,
  volumeRatio: 1,
  high20: 110,
  low20: 90,
  ...changes,
});

const flagNames = (changes: Partial<Facts>) => findFlags(facts(changes)).map((flag) => flag.name);

describe('calculateFacts', () => {
  it('calculates every fact', () => {
    expect(calculateFacts(pricesWithToday(103, 2500))).toEqual({
      close: 103,
      dayChangePercent: 3,
      volumeRatio: 2.5,
      high20: 100,
      low20: 81,
    });
  });

  it('gives a negative change when the price falls', () => {
    expect(calculateFacts(pricesWithToday(94)).dayChangePercent).toBe(-6);
  });

  it('ignores days older than the previous 20', () => {
    const tooOld = { date: 'day-21-before', close: 999, volume: 999999 };
    const result = calculateFacts([...pricesWithToday(100), tooOld]);

    expect(result.high20).toBe(100);
    expect(result.volumeRatio).toBe(1);
  });

  it('treats an exact 5% move as 5 even with decimal prices', () => {
    const prices = pricesWithToday(1.05);
    prices[1] = { ...prices[1], close: 1 };

    expect(calculateFacts(prices).dayChangePercent).toBe(5);
  });
});

describe('findFlags', () => {
  it.each([
    [5, ['Large move']],
    [-5, ['Large move']],
    [4.999, ['Notable move']],
    [2, ['Notable move']],
    [-2, ['Notable move']],
    [1.999, []],
    [0, []],
  ])('day change of %s%% gives %j', (dayChangePercent, expected) => {
    expect(flagNames({ dayChangePercent })).toEqual(expected);
  });

  it('flags a volume spike from a ratio of 2.0', () => {
    expect(flagNames({ volumeRatio: 2 })).toEqual(['Volume spike']);
    expect(flagNames({ volumeRatio: 1.999 })).toEqual([]);
  });

  it('flags a new high only when the close is above the 20-day high', () => {
    expect(flagNames({ close: 110.01 })).toEqual(['New 20-day high']);
    expect(flagNames({ close: 110 })).toEqual([]);
  });

  it('flags a new low only when the close is below the 20-day low', () => {
    expect(flagNames({ close: 89.99 })).toEqual(['New 20-day low']);
    expect(flagNames({ close: 90 })).toEqual([]);
  });

  it('can give more than one flag, each with its level', () => {
    expect(findFlags(facts({ close: 120, dayChangePercent: 6, volumeRatio: 3 }))).toEqual([
      { name: 'Large move', level: 'Critical' },
      { name: 'Volume spike', level: 'Caution' },
      { name: 'New 20-day high', level: 'Info' },
    ]);
  });
});

describe('buildCard', () => {
  it('builds a full card with exactly 21 days of data', () => {
    const card = buildCard(stock, pricesWithToday(103), BRIEF_DATE);

    expect(card.status).toBe('ok');
    expect(card.flags.map((flag) => flag.name)).toEqual(['Notable move', 'New 20-day high']);
  });

  it('shows "Not enough history" and no flags with only 20 days of data', () => {
    const card = buildCard(stock, pricesWithToday(200, 9000).slice(0, 20), BRIEF_DATE);

    expect(card).toMatchObject({
      status: 'not_enough_history',
      sentence: 'Not enough history',
      facts: null,
      flags: [],
    });
  });

  it('says so when the stock did not trade on the brief date', () => {
    const card = buildCard(stock, pricesWithToday(103), '2026-12-18');

    expect(card).toMatchObject({ status: 'no_trade', facts: null, flags: [] });
  });
});

describe('buildSentence', () => {
  it('matches the format in the assignment', () => {
    const result = buildSentence(
      'ALPHAENG',
      facts({ close: 1412.71, dayChangePercent: 3.2, volumeRatio: 2.6 }),
    );

    expect(result).toBe(
      'ALPHAENG closed at ₹1,412.71, up 3.20%, on 2.6 times its 20-day average volume.',
    );
  });

  it('handles falling and unchanged prices', () => {
    expect(buildSentence('TEST', facts({ dayChangePercent: -1.5 }))).toContain('down 1.50%');
    expect(buildSentence('TEST', facts({ dayChangePercent: 0 }))).toContain('unchanged');
  });
});

describe('sortCards', () => {
  const card = (symbol: string, level: FlagLevel | null, change: number | null): BriefCard => ({
    ...stock,
    symbol,
    status: change === null ? 'not_enough_history' : 'ok',
    facts: change === null ? null : facts({ dayChangePercent: change }),
    flags: level ? [{ name: 'Any flag', level }] : [],
    sentence: '',
  });

  it('orders by highest flag level, then by size of the day change', () => {
    const cards = [
      card('NO_HISTORY', null, null),
      card('NONE', null, 1.9),
      card('INFO', 'Info', 1),
      card('CAUTION_SMALL', 'Caution', 2.5),
      card('CAUTION_BIG_FALL', 'Caution', -4),
      card('CRITICAL', 'Critical', 5),
    ];

    expect(sortCards(cards).map((item) => item.symbol)).toEqual([
      'CRITICAL',
      'CAUTION_BIG_FALL',
      'CAUTION_SMALL',
      'INFO',
      'NONE',
      'NO_HISTORY',
    ]);
  });

  it('uses the highest flag when a card has several', () => {
    const mixed = card('MIXED', 'Info', 5);
    mixed.flags.push({ name: 'Large move', level: 'Critical' });

    const sorted = sortCards([card('CAUTION', 'Caution', 4), mixed]);
    expect(sorted[0].symbol).toBe('MIXED');
  });
});

describe('summariseSectors', () => {
  it('counts stocks up and down per sector and skips cards without facts', () => {
    const upCard = buildCard(stock, pricesWithToday(101), BRIEF_DATE);
    const downCard = buildCard(stock, pricesWithToday(99), BRIEF_DATE);
    const noHistory = buildCard({ ...stock, sector: 'Auto' }, [], BRIEF_DATE);

    expect(summariseSectors([upCard, upCard, downCard, noHistory])).toEqual([
      { sector: 'IT', up: 2, down: 1 },
    ]);
  });
});
