import { useState } from 'react';
import { ArrowRight, Landmark, Plus, Smartphone, Wallet, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import WalletForm from '../components/WalletForm.jsx';
import LoadingState from '../components/LoadingState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAppData } from '../context/AppContext.jsx';
import { formatCurrency } from '../lib/api.js';

const walletIcon = { Cash: Wallet, Bank: Landmark, 'E-Wallet': Smartphone };

export default function WalletsPage() {
  const { wallets, loading, error, refresh } = useAppData();
  const [showForm, setShowForm] = useState(false);
  const total = wallets.reduce((sum, wallet) => sum + Number(wallet.balance), 0);
  const action = <button onClick={() => setShowForm(true)} className="primary-button !h-10 !rounded-xl !px-3 !py-2 !text-xs"><Plus size={16} />Tambah</button>;

  return <div className="pb-28 md:pb-10">
    <PageHeader title="Dompet saya" subtitle="Semua sumber dana" action={action} />
    <section className="wallet-total-card mb-6 flex items-end justify-between gap-4 overflow-hidden rounded-[26px] p-5 text-white sm:p-6">
      <div className="relative z-10"><p className="text-xs font-semibold text-white/75">Total saldo tersimpan</p><p className="mt-2 font-display text-[27px] font-extrabold tracking-[-1px] sm:text-3xl">{formatCurrency(total)}</p><p className="mt-2 text-[11px] text-white/65">{wallets.length} dompet terhubung</p></div>
      <span className="wallet-total-icon relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 text-white"><WalletCards size={23} /></span>
    </section>
    {loading ? <LoadingState variant="wallets" /> : error ? <EmptyState title="Dompet belum tersedia" message={error} action={<button className="text-sm font-bold text-brand" onClick={refresh}>Coba lagi</button>} /> :
      wallets.length ? <div className="space-y-3">{wallets.map((wallet, index) => {
        const Icon = walletIcon[wallet.type] || Wallet;
        const share = total > 0 ? (Number(wallet.balance) / total) * 100 : 0;
        return <Link key={wallet.id} to={`/wallets/${wallet.id}`} className="wallet-list-card glass-surface group relative flex items-center gap-4 overflow-hidden rounded-[23px] border border-line/70 bg-white p-4 shadow-card sm:p-5" style={{ animationDelay: `${index * 55}ms` }}>
          <span className="wallet-type-icon grid h-12 w-12 shrink-0 place-items-center rounded-[17px] bg-brand-soft text-brand"><Icon size={21} strokeWidth={1.8} /></span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-extrabold text-ink">{wallet.name}</span><span className="mt-1 block truncate text-xs text-muted">{wallet.type}{wallet.description ? ` · ${wallet.description}` : ''}</span>
            <span className="mt-3 block h-1 w-full max-w-36 overflow-hidden rounded-full bg-paper"><span className="block h-full rounded-full bg-brand/70 transition-all duration-500" style={{ width: `${share}%` }} /></span>
          </span>
          <span className="text-right"><span className="block whitespace-nowrap text-sm font-extrabold text-ink">{formatCurrency(wallet.balance)}</span><span className="mt-1 block text-[10px] font-medium text-muted">{Math.round(share)}% dari total</span></span>
          <span className="wallet-arrow grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-muted transition-all group-hover:translate-x-0.5 group-hover:bg-brand-soft group-hover:text-brand"><ArrowRight size={14} /></span>
        </Link>;
      })}</div> :
        <EmptyState title="Belum ada dompet" message="Tambahkan dompet atau rekening untuk mulai mengelola keuangan." action={<button className="primary-button" onClick={() => setShowForm(true)}><Wallet size={16} /> Tambah dompet</button>} />}
    {showForm && <Modal title="Dompet baru" onClose={() => setShowForm(false)}><WalletForm onClose={() => setShowForm(false)} /></Modal>}
  </div>;
}
