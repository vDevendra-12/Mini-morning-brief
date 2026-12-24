'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ErrorMessage } from '@/components/ErrorMessage';
import { SectorTable } from '@/components/SectorTable';
import { StockCard } from '@/components/StockCard';
import { getBrief, getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Brief } from '@/lib/types';

export default function BriefPage() {
  // An empty date means "the latest date in the data".
  const [selectedDate, setSelectedDate] = useState('');
  const [brief, setBrief] = useState<Brief | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Ignore a slow old response if the user has already picked another date.
    let isOutdated = false;

    getBrief(selectedDate)
      .then((data) => {
        if (isOutdated) return;
        setBrief(data);
        setError('');
      })
      .catch((err) => {
        if (isOutdated) return;
        setBrief(null);
        setError(getErrorMessage(err));
      });

    return () => {
      isOutdated = true;
    };
  }, [selectedDate]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Brief</h1>
          {brief && <p className="text-slate-600">Data as of {formatDate(brief.date)}</p>}
        </div>
        <div className="flex items-end gap-2">
          <label className="text-sm text-slate-600">
            Date
            <input
              type="date"
              value={selectedDate || brief?.date || ''}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="mt-1 block rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900"
            />
          </label>
          {selectedDate && (
            <button
              onClick={() => setSelectedDate('')}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 hover:bg-slate-50"
            >
              Latest
            </button>
          )}
        </div>
      </div>

      {error && <ErrorMessage message={error} />}
      {!brief && !error && <p className="text-slate-600">Loading the brief…</p>}
      {brief && <BriefContent brief={brief} />}
    </div>
  );
}

function BriefContent({ brief }: { brief: Brief }) {
  if (brief.cards.length === 0) {
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-5">
        Your watchlist is empty.{' '}
        <Link href="/watchlist" className="font-medium text-sky-800 underline">
          Add stocks to see their brief
        </Link>
      </p>
    );
  }

  return (
    <>
      {brief.sectors.length > 0 && <SectorTable sectors={brief.sectors} />}
      <div className="grid gap-4 md:grid-cols-2">
        {brief.cards.map((card) => (
          <StockCard key={card.symbol} card={card} />
        ))}
      </div>
    </>
  );
}
