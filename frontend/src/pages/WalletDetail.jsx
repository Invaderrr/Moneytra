import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2, WalletCards } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppData } from '../context/AppContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import TransactionRow from '../components/TransactionRow.jsx';
import LoadingState from '../components/LoadingState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import WalletBalanceForm from '../components/WalletBalanceForm.jsx';
import { apiRequest, formatCurrency } from '../lib/api.js';

export default function WalletDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refresh, showToast } = useAppData();
  const [wallet, setWallet] = useState(null);
  const [error, setError] = useState('');
  const [showBalanceForm, setShowBalanceForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest(`/wallets/${id}`).then((data) => {
      if (active) setWallet(data);
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    });
    return () => { active = false; };
  }, [id]);

  async function deleteWallet() {
    setDeleting(true);
    setActionError('');
    try {
      await apiRequest(`/wallets/${id}`, { method: 'DELETE' });
      await refresh();
      showToast('Dompet dan transaksinya berhasil dihapus');
      navigate('/wallets', { replace: true });
    } catch (requestError) {
      setActionError(requestError.message);
      setDeleting(false);
    }
  }

  return <div className="pb-28 md:pb-10">
    <PageHeader title="Detail dompet" subtitle="Ringkasan sumber dana" back />
    {error && !wallet ? <EmptyState title="Dompet tidak ditemukan" message={error} /> :
      !wallet ? <LoadingState variant="detail" /> : <>
        <section className="wallet-detail-hero relative overflow-hidden rounded-[28px] bg-brand p-6 text-white shadow-[0_18px_38px_rgba(52,120,91,.17)]">
          <span aria-hidden="true" className="wallet-detail-orbit wallet-detail-orbit-one" />
          <span aria-hidden="true" className="wallet-detail-orbit wallet-detail-orbit-two" />
          <div className="relative z-10">
            <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-white/75">{wallet.type}</p><h2 className="mt-1 font-display text-2xl font-extrabold">{wallet.name}</h2></div><span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15"><WalletCards size={20} /></span></div>
            <div className="mt-7 flex items-end justify-between gap-3">
              <div><p className="text-xs font-medium text-white/75">Saldo saat ini</p><p className="mt-1 font-display text-3xl font-extrabold tracking-[-1px]">{formatCurrency(wallet.balance)}</p></div>
              <button type="button" onClick={() => setShowBalanceForm(true)} className="mb-1 flex shrink-0 items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/25" aria-label="Edit saldo dompet"><Pencil size={14} />Edit saldo</button>
            </div>
            {wallet.description && <p className="mt-3 text-sm text-white/75">{wallet.description}</p>}
          </div>
        </section>
        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-brand">Riwayat</p><h3 className="mt-1 font-display text-xl font-extrabold text-ink">Mutasi dompet</h3></div><span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-muted">{wallet.transactions?.length || 0} transaksi</span></div>
          {wallet.transactions?.length ? <div className="glass-surface divide-y divide-line/70 rounded-[24px] border border-line/70 bg-white px-4 shadow-card sm:px-5">{wallet.transactions.map((transaction) => <TransactionRow key={transaction.id} transaction={{ ...transaction, wallets: { name: wallet.name } }} />)}</div> :
            <EmptyState title="Belum ada mutasi" message="Transaksi yang menggunakan dompet ini akan muncul di sini." />}
        </section>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="glass-surface rounded-[20px] border border-line bg-white p-4"><span className="flex items-center gap-2 text-xs font-semibold text-muted"><ArrowDownLeft size={15} className="text-emerald-600" />Pemasukan</span><p className="mt-2 text-sm font-extrabold text-ink">{formatCurrency((wallet.transactions || []).filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0))}</p></div>
          <div className="glass-surface rounded-[20px] border border-line bg-white p-4"><span className="flex items-center gap-2 text-xs font-semibold text-muted"><ArrowUpRight size={15} className="text-rose-600" />Pengeluaran</span><p className="mt-2 text-sm font-extrabold text-ink">{formatCurrency((wallet.transactions || []).filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0))}</p></div>
        </div>
        {actionError && <p role="alert" className="mt-4 text-sm text-red-600">{actionError}</p>}
        <button type="button" onClick={() => setShowDeleteConfirm(true)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-100 bg-white py-3.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-50"><Trash2 size={16} />Hapus dompet</button>
      </>}
    {wallet && showBalanceForm && <Modal title="Perbarui saldo" onClose={() => setShowBalanceForm(false)}>
      <WalletBalanceForm
        wallet={wallet}
        onSaved={(updatedWallet) => {
          setWallet((current) => ({ ...current, ...updatedWallet }));
          setShowBalanceForm(false);
        }}
      />
    </Modal>}
    {wallet && showDeleteConfirm && <Modal title="Hapus dompet?" onClose={() => {
      if (!deleting) setShowDeleteConfirm(false);
    }}>
      <div className="space-y-4">
        <p className="text-sm leading-6 text-muted">
          Dompet <strong className="text-ink">{wallet.name}</strong> dan seluruh transaksi di dalamnya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
        </p>
        {actionError && <p role="alert" className="text-sm text-red-600">{actionError}</p>}
        <div className="grid grid-cols-2 gap-3">
          <button type="button" disabled={deleting} onClick={() => setShowDeleteConfirm(false)} className="rounded-2xl border border-line bg-white py-3 text-sm font-bold text-muted disabled:opacity-60">Batalkan</button>
          <button type="button" disabled={deleting} onClick={deleteWallet} className="danger-button disabled:opacity-60"><Trash2 size={16} />{deleting ? 'Menghapus...' : 'Hapus permanen'}</button>
        </div>
      </div>
    </Modal>}
  </div>;
}
