import { useMemo, useState } from 'react';
import { CalendarDays, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import TransactionRow from '../components/TransactionRow.jsx';
import LoadingState from '../components/LoadingState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAppData } from '../context/AppContext.jsx';

export default function TransactionsPage() {
  const { transactions, wallets, loading, error, refresh } = useAppData();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [category, setCategory] = useState('');
  const [walletId, setWalletId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const hasAdvancedFilters = Boolean(category || walletId || dateFrom || dateTo);
  const categoryOptions = useMemo(
    () => [...new Set(transactions.map((transaction) => transaction.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id')),
    [transactions]
  );
  const visible = useMemo(() => transactions.filter((transaction) => {
    const matchesText = `${transaction.title} ${transaction.category} ${transaction.wallets?.name || ''}`.toLowerCase().includes(query.toLowerCase());
    const transactionDate = transaction.transaction_date?.slice(0, 10) || '';
    return matchesText &&
      (filter === 'all' || transaction.type === filter) &&
      (!category || transaction.category === category) &&
      (!walletId || transaction.wallet_id === walletId) &&
      (!dateFrom || transactionDate >= dateFrom) &&
      (!dateTo || transactionDate <= dateTo);
  }), [transactions, query, filter, category, walletId, dateFrom, dateTo]);

  function clearFilters() {
    setQuery('');
    setFilter('all');
    setCategory('');
    setWalletId('');
    setDateFrom('');
    setDateTo('');
  }

  return <div className="pb-28 md:pb-10">
    <PageHeader title="Transaksi" subtitle="Catatan keuanganmu" />
    <div className="mb-4 flex gap-2">
      <label className="glass-surface flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl border border-line bg-white px-4 py-3 text-muted transition focus-within:border-brand/50 focus-within:shadow-[0_0_0_4px_rgba(52,120,91,.08)]">
        <Search size={17} /><input aria-label="Cari transaksi" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70" placeholder="Cari transaksi..." value={query} onChange={(event) => setQuery(event.target.value)} />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian"><X size={15} /></button>}
      </label>
      <button type="button" onClick={() => setShowFilters((visible) => !visible)} aria-expanded={showFilters} aria-label="Tampilkan filter lanjutan" className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl border transition ${showFilters || hasAdvancedFilters ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-brand'}`}>
        <SlidersHorizontal size={17} />
        {hasAdvancedFilters && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">{[category, walletId, dateFrom, dateTo].filter(Boolean).length}</span>}
      </button>
    </div>
    <div className="mb-5 flex gap-2">
      {[['all', 'Semua'], ['income', 'Pemasukan'], ['expense', 'Pengeluaran']].map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`filter-chip rounded-full px-4 py-2 text-xs font-bold transition ${filter === value ? 'bg-brand text-white' : 'glass-surface bg-white text-muted ring-1 ring-line'}`}>{label}</button>)}
    </div>
    {showFilters && <section className="filter-panel glass-surface-strong mb-5 rounded-[22px] border border-line/70 bg-white p-4 shadow-card" aria-label="Filter lanjutan">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-ink">Filter lanjutan</h2>
        {hasAdvancedFilters && <button type="button" onClick={clearFilters} className="flex items-center gap-1 text-[11px] font-bold text-brand"><RotateCcw size={13} />Reset</button>}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="form-label">Kategori
          <select className="form-input" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Semua kategori</option>
            {categoryOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label className="form-label">Dompet
          <select className="form-input" value={walletId} onChange={(event) => setWalletId(event.target.value)}>
            <option value="">Semua dompet</option>
            {wallets.map((wallet) => <option key={wallet.id} value={wallet.id}>{wallet.name}</option>)}
          </select>
        </label>
        <label className="form-label">Dari tanggal
          <span className="relative block"><CalendarDays size={15} className="pointer-events-none absolute left-3 top-[18px] text-muted" /><input className="form-input pl-9" type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => setDateFrom(event.target.value)} /></span>
        </label>
        <label className="form-label">Sampai tanggal
          <span className="relative block"><CalendarDays size={15} className="pointer-events-none absolute left-3 top-[18px] text-muted" /><input className="form-input pl-9" type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => setDateTo(event.target.value)} /></span>
        </label>
      </div>
    </section>}
    {!loading && !error && <p className="mb-3 text-xs font-medium text-muted" aria-live="polite">Menampilkan <strong className="text-ink">{visible.length}</strong> dari {transactions.length} transaksi</p>}
    {loading ? <LoadingState variant="list" /> : error ? <EmptyState title="Data belum tersedia" message={error} action={<button className="text-sm font-bold text-brand" onClick={refresh}>Coba lagi</button>} /> :
      visible.length ? <div className="glass-surface divide-y divide-line/70 rounded-[24px] border border-line/70 bg-white px-4 shadow-card sm:px-5">{visible.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} />)}</div> :
        <EmptyState title={transactions.length ? 'Tidak ada yang cocok' : 'Belum ada transaksi'} message={transactions.length ? 'Coba kata kunci atau filter yang berbeda.' : 'Transaksi yang kamu catat akan muncul di sini.'} action={transactions.length ? <button type="button" onClick={clearFilters} className="text-sm font-bold text-brand">Hapus semua filter</button> : null} />}
  </div>;
}
