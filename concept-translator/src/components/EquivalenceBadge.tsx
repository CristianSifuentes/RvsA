import { Equivalence } from '../data/types';

const config: Record<Equivalence, { text: string; className: string }> = {
  direct: { text: 'DIRECT EQUIVALENT', className: 'eq-direct' },
  partial: { text: 'PARTIAL EQUIVALENT', className: 'eq-partial' },
  none: { text: 'NO DIRECT EQUIVALENT', className: 'eq-none' },
};

export function EquivalenceBadge({ level }: { level: Equivalence }) {
  const { text, className } = config[level];
  return <span className={`eq-badge ${className}`}>{text}</span>;
}
