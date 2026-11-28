import { useMemo, useState } from 'react';
import { ArrowRight, ChartNoAxesColumnIncreasing } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../lib/api.js';

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export default function CategorySpending({ transactions, loading = false }) {
  const [period, setPeriod] = useState('month');
  const currentMonth = getMonthKey(new Date());
  const expenses = useMemo(() => transactions.filter((transaction) => transaction.type === 'expense'), [transactions]);
  const categoryTotals = useMemo(() => {
    const totals = new Map();
    for (const transaction of expenses) {
      if (period === 'month' && transaction.transaction_date?.slice(0, 7) !== currentMonth) continue;
      const category = transaction.category?.trim() || 'Lainnya';
      totals.set(category, (totals.get(category) || 0) + Number(transaction.amount));
    }
    return [...totals.entries()]
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses, period, currentMonth]);
  const total = categoryTotals.reduce((sum, item) => sum + item.amount, 0);
  const largest = categoryTotals[0];
  const visibleCategories = categoryTotals.slice(0, 5);

  if (loading) return <section className="enter-up mt-8" aria-label="Memuat pola pengeluaran">
    <div className="mb-3">
      <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-rose-600">Pola pengeluaran</p>
      <h2 className="mt-1 font-display text-xl font-extrabold tracking-[-.5px] text-ink">Kategori terbesar</h2>
    </div>
    <div className="glass-surface rounded-[24px] border border-line/70 p-4 shadow-card sm:p-5" role="status" aria-label="Memuat kategori pengeluaran">
      <span className="sr-only">Memuat kategori pengeluaran</span>
      <span className="skeleton skeleton-category-feature" />
      <div className="mt-5 space-y-4">{Array.from({ length: 3 }, (_, index) => <span key={index} className="skeleton skeleton-category-row" />)}</div>
    </div>
  </section>;

  return <section className="enter-up mt-8" style={{ animationDelay: '100ms' }}>
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-rose-600">Pola pengeluaran</p>
        <h2 className="mt-1 font-display text-xl font-extrabold tracking-[-.5px] text-ink">Kategori terbesar</h2>
      </div>
      <div className="flex rounded-xl bg-white p-1 ring-1 ring-line">
        {[['month', 'Bulan ini'], ['all', 'Semua']].map(([value, label]) => <button
          key={value}
          type="button"
          aria-pressed={period === value}
          onClick={() => setPeriod(value)}
          className={`rounded-lg px-2.5 py-2 text-[10px] font-bold transition ${period === value ? 'bg-rose-50 text-rose-700' : 'text-muted'}`}
        >{label}</button>)}
      </div>
    </div>

    {visibleCategories.length > 0 ? <div className="glass-surface rounded-[24px] border border-line/70 bg-white p-4 shadow-card sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-rose-50/70 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-rose-600"><ChartNoAxesColumnIncreasing size={19} /></span>
          <div className="min-w-0"><p className="text-[10px] font-semibold text-rose-700">Pengeluaran terbanyak</p><p className="truncate text-sm font-extrabold text-ink">{largest.category}</p></div>
        </div>
        <p className="shrink-0 text-sm font-extrabold text-rose-700">{formatCurrency(largest.amount)}</p>
      </div>

      <div className="space-y-4">
        {visibleCategories.map((item, index) => {
          const share = total ? (item.amount / total) * 100 : 0;
          return <div key={item.category} className="category-row" style={{ animationDelay: `${index * 55}ms` }}>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="truncate text-xs font-bold text-ink">{item.category}</span>
              <span className="shrink-0 text-right text-xs font-bold text-ink">{formatCurrency(item.amount)} <span className="ml-1 text-[10px] font-medium text-muted">{Math.round(share)}%</span></span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-rose-50"
              role="progressbar"
              aria-label={`Porsi pengeluaran kategori ${item.category}`}
              aria-valuenow={Math.round(share)}
              aria-valuemin={0}
              aria-valuemax={100}
            ><div className="category-progress h-full rounded-full bg-rose-400" style={{ width: `${share}%` }} /></div>
          </div>;
        })}
      </div>
      {categoryTotals.length > visibleCategories.length && <Link to="/transactions" className="mt-5 flex items-center justify-center gap-1 border-t border-line pt-4 text-xs font-bold text-brand">Lihat semua transaksi <ArrowRight size={14} /></Link>}
    </div> : <div className="glass-surface rounded-[24px] border border-dashed border-line bg-white px-5 py-7 text-center">
      <p className="text-sm font-bold text-ink">Belum ada pengeluaran {period === 'month' ? 'bulan ini' : ''}</p>
      <p className="mt-1 text-xs text-muted">Data per kategori akan muncul setelah transaksi dicatat.</p>
    </div>}
  </section>;
}
