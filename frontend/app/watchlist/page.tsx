'use client';

import { useEffect, useState } from 'react';
import { ErrorMessage } from '@/components/ErrorMessage';
import {
  addToWatchlist,
  getErrorMessage,
  getInstruments,
  getWatchlist,
  removeFromWatchlist,
} from '@/lib/api';
import type { Stock } from '@/lib/types';

export default function WatchlistPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [savedSymbols, setSavedSymbols] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busySymbol, setBusySymbol] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getInstruments(), getWatchlist()])
      .then(([allStocks, watchlist]) => {
        setStocks(allStocks);
        setSavedSymbols(watchlist.map((stock) => stock.symbol));
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, []);

  async function toggleStock(symbol: string) {
    setBusySymbol(symbol);
    setError('');

    try {
      if (savedSymbols.includes(symbol)) {
        await removeFromWatchlist(symbol);
        setSavedSymbols((current) => current.filter((item) => item !== symbol));
      } else {
        await addToWatchlist(symbol);
        setSavedSymbols((current) => [...current, symbol]);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusySymbol('');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Watchlist</h1>
        <p className="text-slate-600">
          {isLoading
            ? 'Loading stocks…'
            : `${savedSymbols.length} of ${stocks.length} stocks added`}
        </p>
      </div>

      {error && <ErrorMessage message={error} />}

      {stocks.length > 0 && (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {stocks.map((stock) => (
            <StockRow
              key={stock.symbol}
              stock={stock}
              isSaved={savedSymbols.includes(stock.symbol)}
              isBusy={busySymbol !== ''}
              onToggle={() => toggleStock(stock.symbol)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

interface StockRowProps {
  stock: Stock;
  isSaved: boolean;
  isBusy: boolean;
  onToggle: () => void;
}

function StockRow({ stock, isSaved, isBusy, onToggle }: StockRowProps) {
  const label = isSaved ? 'Remove' : 'Add';
  const colours = isSaved
    ? 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
    : 'border-[#0f2f3d] bg-[#0f2f3d] text-white hover:bg-[#1b4659]';

  return (
    <li className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="min-w-0">
        <p className="font-semibold">{stock.symbol}</p>
        <p className="text-sm text-slate-600">
          {stock.name} · {stock.sector}
        </p>
      </div>
      <button
        onClick={onToggle}
        disabled={isBusy}
        aria-label={`${label} ${stock.symbol}`}
        className={`w-24 shrink-0 rounded-md border px-3 py-2 text-sm font-medium disabled:opacity-60 ${colours}`}
      >
        {label}
      </button>
    </li>
  );
}
