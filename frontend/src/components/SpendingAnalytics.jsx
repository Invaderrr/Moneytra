import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../lib/api.js';

const modes = [
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' }
];

const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getPeriods(mode, now) {
  const periods = [];
  if (mode === 'daily') {
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      periods.push({
        start: dateKey(date),
        end: dateKey(date),
        label: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date),
        range: new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
      });
    }
    return periods;
  }

  if (mode === 'weekly') {
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    for (let offset = 7; offset >= 0; offset -= 1) {
      const start = new Date(monday);
      start.setDate(monday.getDate() - offset * 7);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      periods.push({
        start: dateKey(start),
        end: dateKey(end),
        label: new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(start),
        range: `${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(start)}–${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(end)}`
      });
    }
    return periods;
  }

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    periods.push({
      start: dateKey(date),
      end: dateKey(end),
      label: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date),
      range: new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(date)
    });
  }
  return periods;
}

function compactCurrency(value) {
  if (!value) return '';
  return new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value);
}

export default function SpendingAnalytics({ transactions, loading = false }) {
  const [mode, setMode] = useState('daily');
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const expenses = useMemo(() => transactions.filter((transaction) => transaction.type === 'expense'), [transactions]);
  const periods = useMemo(() => getPeriods(mode, new Date()), [mode]);
  const chartData = periods.map((period) => ({
    ...period,
    income: transactions.reduce((sum, transaction) => {
      const transactionDate = transaction.transaction_date?.slice(0, 10);
      return transaction.type === 'income' && transactionDate >= period.start && transactionDate <= period.end
        ? sum + Number(transaction.amount)
        : sum;
    }, 0),
    expense: expenses.reduce((sum, transaction) => {
      const transactionDate = transaction.transaction_date?.slice(0, 10);
      return transactionDate >= period.start && transactionDate <= period.end
        ? sum + Number(transaction.amount)
        : sum;
    }, 0)
  }));
  const maxAmount = Math.max(1, ...chartData.flatMap((period) => [period.income, period.expense]));
  const totalIncome = chartData.reduce((sum, period) => sum + period.income, 0);
  const totalExpense = chartData.reduce((sum, period) => sum + period.expense, 0);
  const selectedTransactions = expenses.filter(
    (transaction) => transaction.transaction_date?.slice(0, 10) === selectedDate
  );
  const selectedTotal = selectedTransactions.reduce((sum, transaction) => sum + Number(transaction.amount), 0);
  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  const firstWeekday = (new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay() + 6) % 7;
  const dailyTotals = new Map();
  for (const transaction of expenses) {
    const key = transaction.transaction_date?.slice(0, 10);
    if (key) dailyTotals.set(key, (dailyTotals.get(key) || 0) + Number(transaction.amount));
  }
  const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(visibleMonth);

  function changeMonth(offset) {
    const nextMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1);
    setVisibleMonth(nextMonth);
    setSelectedDate(dateKey(nextMonth));
  }

  if (loading) return <section className="mt-9">
    <div className="mb-4">
      <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-brand">Ringkasan keuangan</p>
      <h2 className="mt-1 font-display text-xl font-extrabold tracking-[-.5px] text-ink">Pemasukan & pengeluaran</h2>
    </div>
    <div className="dashboard-card glass-surface rounded-[24px] border border-line/70 p-4 shadow-card sm:p-5" role="status" aria-label="Memuat grafik dan ringkasan">
      <span className="sr-only">Memuat grafik dan ringkasan</span>
      <div className="flex items-center justify-between"><span className="skeleton skeleton-line is-meta" /><span className="skeleton skeleton-periods" /></div>
      <div className="mt-4 grid grid-cols-2 gap-2"><span className="skeleton skeleton-total" /><span className="skeleton skeleton-total" /></div>
      <div className="skeleton-chart mt-5"><span /><span /><span /><span /><span /><span /><span /></div>
    </div>
    <div className="dashboard-card glass-surface mt-4 rounded-[24px] border border-line/70 p-4 shadow-card sm:p-5" aria-hidden="true">
      <div className="mb-4 flex items-center justify-between"><span className="skeleton skeleton-calendar-title" /><span className="skeleton skeleton-calendar-controls" /></div>
      <div className="grid grid-cols-7 gap-1">{Array.from({ length: 28 }, (_, index) => <span key={index} className="skeleton skeleton-calendar-day" />)}</div>
    </div>
  </section>;

  return <section className="mt-9">
    <div className="mb-4">
      <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-brand">Ringkasan keuangan</p>
      <h2 className="mt-1 font-display text-xl font-extrabold tracking-[-.5px] text-ink">Pemasukan & pengeluaran</h2>
    </div>

    <div className="dashboard-card glass-surface rounded-[24px] border border-line/70 bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-semibold text-muted">Total {mode === 'daily' ? '7 hari' : mode === 'weekly' ? '8 minggu' : '6 bulan'}</p>
        <div className="flex rounded-xl bg-paper p-1" aria-label="Periode grafik">
          {modes.map((item) => <button
            key={item.value}
            type="button"
            aria-pressed={mode === item.value}
            onClick={() => setMode(item.value)}
            className={`period-toggle rounded-lg px-3 py-2 text-[11px] font-bold transition ${mode === item.value ? 'bg-white text-brand shadow-sm' : 'text-muted'}`}
          >{item.label}</button>)}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-emerald-50/80 px-3 py-2.5">
          <p className="text-[10px] font-semibold text-emerald-700">Pemasukan</p>
          <p className="mt-1 truncate text-sm font-extrabold text-emerald-700">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="rounded-2xl bg-rose-50/80 px-3 py-2.5">
          <p className="text-[10px] font-semibold text-rose-700">Pengeluaran</p>
          <p className="mt-1 truncate text-sm font-extrabold text-rose-700">{formatCurrency(totalExpense)}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-4 text-[10px] font-semibold text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />Pemasukan</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" />Pengeluaran</span>
      </div>

      <div className="relative mt-5">
        <p className="mb-2 text-right text-[9px] font-medium text-muted">Pilih batang untuk melihat tanggalnya</p>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[112px] flex-col justify-between">
          <span className="border-t border-dashed border-line" />
          <span className="border-t border-dashed border-line" />
          <span className="border-t border-dashed border-line" />
        </div>
        <div key={mode} className={`relative grid h-[140px] items-end gap-1 sm:gap-2 ${chartData.length === 8 ? 'grid-cols-8' : chartData.length === 6 ? 'grid-cols-6' : 'grid-cols-7'}`}>
          {chartData.map((period, index) => {
            const incomeHeight = period.income ? Math.max(5, (period.income / maxAmount) * 100) : 3;
            const expenseHeight = period.expense ? Math.max(5, (period.expense / maxAmount) * 100) : 3;
            return <button
              key={`${period.start}-${period.end}`}
              type="button"
              onClick={() => {
                const date = new Date(`${period.start}T00:00:00`);
                setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1));
                setSelectedDate(period.start);
              }}
              aria-label={`Pilih periode ${period.range}, pemasukan ${formatCurrency(period.income)}, pengeluaran ${formatCurrency(period.expense)}`}
              aria-pressed={selectedDate >= period.start && selectedDate <= period.end}
              className="period-column flex h-full min-w-0 flex-col items-center justify-end rounded-lg px-0.5"
            >
              <div className="flex h-[100px] w-full items-end justify-center gap-0.5 sm:gap-1">
                <div
                  title={`${period.range}: pemasukan ${formatCurrency(period.income)}`}
                  aria-label={`${period.range}: pemasukan ${formatCurrency(period.income)}`}
                  className={`chart-bar w-2/5 max-w-4 rounded-t-[5px] transition-all ${period.income ? 'chart-bar-income' : 'bg-line'}`}
                  style={{ height: `${incomeHeight}%`, animationDelay: `${index * 45}ms` }}
                />
                <div
                  title={`${period.range}: pengeluaran ${formatCurrency(period.expense)}`}
                  aria-label={`${period.range}: pengeluaran ${formatCurrency(period.expense)}`}
                  className={`chart-bar w-2/5 max-w-4 rounded-t-[5px] transition-all ${period.expense ? 'chart-bar-expense' : 'bg-line'}`}
                  style={{ height: `${expenseHeight}%`, animationDelay: `${index * 45 + 20}ms` }}
                />
              </div>
              <span className="mt-2 w-full truncate text-center text-[9px] font-medium text-muted sm:text-[10px]">{period.label}</span>
            </button>;
          })}
        </div>
      </div>
    </div>

    <div className="dashboard-card glass-surface rounded-[24px] border border-line/70 bg-white p-4 shadow-card sm:p-5">
      <div className="calendar-header mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-600"><CalendarDays size={17} /></span>
          <div><h3 className="text-sm font-extrabold text-ink">Kalender pengeluaran</h3><p className="text-[10px] text-muted">Pilih tanggal untuk melihat detail</p></div>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" className="icon-button !h-8 !w-8 !rounded-xl" onClick={() => changeMonth(-1)} aria-label="Bulan sebelumnya"><ChevronLeft size={16} /></button>
          <span className="min-w-[112px] text-center text-xs font-bold capitalize text-ink">{monthLabel}</span>
          <button type="button" className="icon-button !h-8 !w-8 !rounded-xl" onClick={() => changeMonth(1)} aria-label="Bulan berikutnya"><ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekdays.map((day) => <span key={day} className="pb-1 text-center text-[9px] font-bold text-muted">{day}</span>)}
        {Array.from({ length: firstWeekday }, (_, index) => <span key={`empty-${index}`} aria-hidden="true" />)}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), index + 1);
          const key = dateKey(date);
          const amount = dailyTotals.get(key) || 0;
          const selected = key === selectedDate;
          const isToday = key === dateKey(new Date());
          return <button
            key={key}
            type="button"
            onClick={() => setSelectedDate(key)}
            aria-pressed={selected}
            aria-label={`${index + 1} ${monthLabel}${amount ? `, pengeluaran ${formatCurrency(amount)}` : ', tidak ada pengeluaran'}`}
            title={amount ? `Pengeluaran ${formatCurrency(amount)}` : 'Tidak ada pengeluaran'}
            className={`calendar-day flex min-h-[48px] flex-col items-center justify-center rounded-xl border text-[11px] transition sm:min-h-[54px] ${selected ? 'border-rose-500 bg-rose-500 text-white' : amount ? 'border-rose-100 bg-rose-50 text-rose-700 hover:bg-rose-100' : 'border-transparent text-ink hover:bg-paper'} ${isToday && !selected ? 'font-extrabold ring-1 ring-rose-400' : 'font-medium'}`}
          >
            <span>{index + 1}</span>
            {amount > 0 && <span className={`mt-0.5 max-w-full truncate text-[8px] ${selected ? 'text-white/80' : 'text-rose-700'}`}>{compactCurrency(amount)}</span>}
          </button>;
        })}
      </div>

      <div className="mt-4 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-2">
          <div><p className="text-[10px] font-semibold text-muted">Pengeluaran pada {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${selectedDate}T00:00:00`))}</p><p className="mt-1 font-display text-lg font-extrabold text-rose-600">{formatCurrency(selectedTotal)}</p></div>
          <span className="rounded-full bg-paper px-3 py-1.5 text-[10px] font-bold text-muted">{selectedTransactions.length} transaksi</span>
        </div>
        {selectedTransactions.length > 0 && <div className="mt-2 divide-y divide-line/70">
          {selectedTransactions.map((transaction) => <Link key={transaction.id} to={`/transactions/${transaction.id}`} className="flex items-center justify-between gap-3 py-2.5">
            <span className="min-w-0"><span className="block truncate text-xs font-bold text-ink">{transaction.title}</span><span className="mt-0.5 block text-[10px] text-muted">{transaction.category}</span></span>
            <span className="shrink-0 text-xs font-bold text-rose-600">−{formatCurrency(transaction.amount)}</span>
          </Link>)}
        </div>}
        {selectedTransactions.length === 0 && <p className="mt-2 text-xs text-muted">Tidak ada pengeluaran pada tanggal ini.</p>}
      </div>
    </div>
  </section>;
}
