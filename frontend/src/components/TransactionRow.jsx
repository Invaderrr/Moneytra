import { ArrowDownLeft, ArrowUpRight, MoreHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency, formatDate } from '../lib/api.js';

const colors = {
  Makanan: 'bg-orange-50 text-orange-600',
  Transport: 'bg-blue-50 text-blue-600',
  Belanja: 'bg-pink-50 text-pink-600',
  Gaji: 'bg-emerald-50 text-emerald-700',
  Hiburan: 'bg-violet-50 text-violet-600',
  default: 'bg-brand-soft text-brand'
};

export default function TransactionRow({ transaction, compact = false }) {
  const income = transaction.type === 'income';
  const Icon = income ? ArrowDownLeft : ArrowUpRight;
  const color = colors[transaction.category] || colors.default;
  return (
    <Link to={`/transactions/${transaction.id}`} className="transaction-row group flex items-center gap-3.5 rounded-2xl py-3 transition-colors hover:bg-paper/80">
      <span className={`transaction-icon grid h-11 w-11 shrink-0 place-items-center rounded-[15px] ${color}`}><Icon size={19} /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-bold text-ink">{transaction.title}</span>
        <span className="mt-1 block truncate text-[11px] text-muted">{transaction.category} <span className="px-1">·</span> {compact ? transaction.wallets?.name || 'Dompet' : formatDate(transaction.transaction_date, { day: 'numeric', month: 'short' })}</span>
      </span>
      <span className="text-right">
        <span className={`block whitespace-nowrap text-[13px] font-bold ${income ? 'text-brand' : 'text-ink'}`}>{income ? '+' : '−'}{formatCurrency(transaction.amount)}</span>
        {!compact && <span className="mt-1 block text-[10px] text-muted">{transaction.wallets?.name || 'Dompet'}</span>}
      </span>
      {compact && <MoreHorizontal size={16} className="ml-1 text-muted/50 group-hover:text-muted" />}
    </Link>
  );
}
