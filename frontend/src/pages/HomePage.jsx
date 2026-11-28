import { useState } from 'react';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Eye, EyeOff, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppData } from '../context/AppContext.jsx';
import { formatCurrency } from '../lib/api.js';
import Brand from '../components/Brand.jsx';
import TransactionRow from '../components/TransactionRow.jsx';
import Modal from '../components/Modal.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import LoadingState from '../components/LoadingState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SpendingAnalytics from '../components/SpendingAnalytics.jsx';
import CategorySpending from '../components/CategorySpending.jsx';

function SummaryCard({ label, amount, icon: Icon, tone, loading }) {
  return <div className="summary-card glass-surface rounded-[22px] border border-line/70 bg-white p-4 shadow-card sm:p-5">
    <span className={`mb-4 grid h-9 w-9 place-items-center rounded-xl ${tone}`}><Icon size={17} /></span>
    <p className="text-[11px] font-semibold text-muted">{label}</p>
    <p className="mt-1 truncate font-display text-[17px] font-extrabold tracking-[-.4px] text-ink sm:text-[19px]">{loading ? <span aria-hidden="true" className="skeleton skeleton-metric" /> : amount == null ? '••••••' : formatCurrency(amount)}</p>
  </div>;
}

export default function HomePage() {
  const { wallets, transactions, loading, error, refresh } = useAppData();
  const [showForm, setShowForm] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [recentFilter, setRecentFilter] = useState('all');
  const totalBalance = wallets.reduce((sum, wallet) => sum + Number(wallet.balance), 0);
  const totalIncome = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0);
  const totalExpense = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0);
  const recentTransactions = transactions
    .filter((transaction) => recentFilter === 'all' || transaction.type === recentFilter)
    .slice(0, 5);

  return <div className="pb-28 md:pb-10">
    <header className="mb-8 flex items-center justify-between">
      <Brand />
    </header>

    <section className="hero-card enter-up relative overflow-hidden rounded-[30px] bg-brand p-6 text-white shadow-[0_18px_38px_rgba(52,120,91,.18)] sm:p-8">
      <div aria-hidden="true" className="hero-orbit pointer-events-none absolute -right-14 -top-20 h-64 w-64 rounded-full" />
      <div className="relative">
        <div className="flex items-center gap-2 text-sm font-medium text-white/75">
          <WalletCards size={16} /> Total saldo
          <button type="button" onClick={() => setHideBalance((hidden) => !hidden)} aria-label={hideBalance ? 'Tampilkan saldo' : 'Sembunyikan saldo'} aria-pressed={hideBalance} className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white">
            {hideBalance ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        <h1 key={loading ? 'loading' : hideBalance ? 'hidden' : `shown-${totalBalance}`} aria-label={loading ? 'Saldo sedang dimuat' : undefined} className="balance-value mt-3 font-display text-[32px] font-extrabold tracking-[-1.4px] transition-all sm:text-[38px]">{loading ? <span aria-hidden="true" className="skeleton skeleton-balance" /> : hideBalance ? '••••••••' : formatCurrency(totalBalance)}</h1>
        <p className="mt-2 text-xs text-white/70">{loading ? <span aria-hidden="true" className="skeleton skeleton-balance-meta" /> : `Tersebar di ${wallets.length} dompet aktif`}</p>
        <Link to="/wallets" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-xs font-bold transition hover:bg-white/25">Lihat dompet <ArrowRight size={14} /></Link>
      </div>
      <span className="absolute right-6 top-6 grid h-11 w-11 place-items-center rounded-2xl bg-white/15"><WalletCards size={20} /></span>
    </section>

    <section className="enter-up mt-5 grid grid-cols-2 gap-3" style={{ animationDelay: '70ms' }}>
      <SummaryCard label="Total pemasukan" amount={hideBalance ? null : totalIncome} icon={ArrowDownLeft} tone="bg-emerald-50 text-emerald-700" loading={loading} />
      <SummaryCard label="Total pengeluaran" amount={hideBalance ? null : totalExpense} icon={ArrowUpRight} tone="bg-rose-50 text-rose-600" loading={loading} />
    </section>

    <SpendingAnalytics transactions={transactions} loading={loading} />
    <CategorySpending transactions={transactions} loading={loading} />

    <section className="enter-up mt-9" style={{ animationDelay: '140ms' }}>
      <div className="mb-3 flex items-center justify-between">
        <div><p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-brand">Aktivitas</p><h2 className="mt-1 font-display text-xl font-extrabold tracking-[-.5px] text-ink">Transaksi terbaru</h2></div>
        <Link to="/transactions" className="flex items-center gap-1 text-xs font-bold text-brand">Semua <ArrowRight size={14} /></Link>
      </div>
      <div className="mb-3 flex gap-2" aria-label="Filter transaksi terbaru">
        {[['all', 'Semua'], ['income', 'Masuk'], ['expense', 'Keluar']].map(([value, label]) => <button
          key={value}
          type="button"
          aria-pressed={recentFilter === value}
          onClick={() => setRecentFilter(value)}
          className={`filter-chip rounded-full px-3 py-1.5 text-[10px] font-bold transition ${recentFilter === value ? 'bg-brand text-white shadow-sm' : 'glass-surface bg-white text-muted ring-1 ring-line hover:text-ink'}`}
        >{label}</button>)}
      </div>
      {loading ? <LoadingState variant="activity" /> : error ? <EmptyState title="Belum dapat memuat data" message={error} action={<button className="text-sm font-bold text-brand" onClick={refresh}>Coba lagi</button>} /> :
        recentTransactions.length ? <div className="glass-surface divide-y divide-line/70 rounded-[24px] border border-line/70 bg-white px-4 shadow-card sm:px-5">
          {recentTransactions.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} compact />)}
        </div> : <EmptyState title={transactions.length ? 'Tidak ada transaksi di filter ini' : 'Belum ada transaksi'} message={transactions.length ? 'Pilih filter lain untuk melihat transaksi.' : 'Mulai catat pemasukan atau pengeluaran pertamamu.'} action={transactions.length ? null : <button className="text-sm font-bold text-brand" onClick={() => setShowForm(true)}>Tambah transaksi</button>} />}
    </section>

    {showForm && <Modal title="Transaksi baru" onClose={() => setShowForm(false)}><TransactionForm onClose={() => setShowForm(false)} /></Modal>}
  </div>;
}
