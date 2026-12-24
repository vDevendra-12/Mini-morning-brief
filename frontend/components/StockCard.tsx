import { formatChange, formatPrice } from '@/lib/format';
import type { BriefCard, Facts } from '@/lib/types';
import { FlagBadge } from './FlagBadge';

export function StockCard({ card }: { card: BriefCard }) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <header>
        <h2 className="text-lg font-semibold">{card.symbol}</h2>
        <p className="text-sm text-slate-600">
          {card.name} · {card.sector}
        </p>
      </header>

      {card.flags.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {card.flags.map((flag) => (
            <FlagBadge key={flag.name} flag={flag} />
          ))}
        </ul>
      )}

      {card.facts && <FactList facts={card.facts} />}

      <p className="text-slate-700">{card.sentence}</p>
    </article>
  );
}

function FactList({ facts }: { facts: Facts }) {
  return (
    <div className="tabular-nums">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="text-3xl font-semibold">{formatPrice(facts.close)}</span>
        <span className="text-lg">{formatChange(facts.dayChangePercent)}</span>
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <Fact label="Volume ratio" value={`${facts.volumeRatio.toFixed(2)}×`} />
        <Fact label="20-day high" value={formatPrice(facts.high20)} />
        <Fact label="20-day low" value={formatPrice(facts.low20)} />
      </dl>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-600">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
