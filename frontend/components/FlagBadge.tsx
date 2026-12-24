import type { Flag } from '@/lib/types';

const COLOURS = {
  Critical: 'bg-red-700 text-white',
  Caution: 'bg-amber-200 text-amber-950',
  Info: 'bg-sky-100 text-sky-900',
};

export function FlagBadge({ flag }: { flag: Flag }) {
  return (
    <li className={`rounded-full px-3 py-1 text-xs font-medium ${COLOURS[flag.level]}`}>
      {flag.level}: {flag.name}
    </li>
  );
}
