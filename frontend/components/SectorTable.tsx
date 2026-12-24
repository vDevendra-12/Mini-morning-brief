import type { SectorSummary } from '@/lib/types';

export function SectorTable({ sectors }: { sectors: SectorSummary[] }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold">Sectors</h2>
      <ul className="mt-3 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {sectors.map((item) => (
          <li key={item.sector} className="flex justify-between gap-4">
            <span>{item.sector}</span>
            <span className="tabular-nums text-slate-600">
              {item.up} up, {item.down} down
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
