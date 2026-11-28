import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CalendarDays, CreditCard, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import LoadingState from '../components/LoadingState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAppData } from '../context/AppContext.jsx';
import { apiRequest, formatCurrency, formatDate } from '../lib/api.js';

export default function TransactionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refresh, showToast } = useAppData();
  const [transaction, setTransaction] = useState(null);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest(`/transactions/${id}`).then((data) => {
      if (active) setTransaction(data);
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    });
    return () => { active = false; };
  }, [id]);

  async function remove() {
    if (!window.confirm('Hapus transaksi ini? Saldo dompet akan disesuaikan kembali.')) return;
    setDeleting(true);
    try {
      await apiRequest(`/transactions/${id}`, { method: 'DELETE' });
      await refresh();
      showToast('Transaksi berhasil dihapus');
      navigate('/transactions', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      setDeleting(false);
    }
  }

  return <div className="pb-28 md:pb-10">
    <PageHeader title="Detail transaksi" subtitle="Rincian aktivitas" back />
    {error && !transaction ? <EmptyState title="Transaksi tidak tersedia" message={error} action={<button onClick={() => navigate('/transactions')} className="text-sm font-bold text-brand">Kembali ke transaksi</button>} /> :
      !transaction ? <LoadingState variant="detail" /> : <>
        <section className={`transaction-detail-hero glass-surface-strong rounded-[28px] border border-line/70 bg-white p-6 text-center shadow-card sm:p-9 ${transaction.type === 'income' ? 'is-income' : 'is-expense'}`}>
          <span className={`transaction-detail-icon mx-auto grid h-14 w-14 place-items-center rounded-[20px] ${transaction.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>{transaction.type === 'income' ? <ArrowDownLeft size={25} /> : <ArrowUpRight size={25} />}</span>
          <p className="mt-4 text-sm font-medium text-muted">{transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</p>
          <h2 className={`mt-2 font-display text-3xl font-extrabold tracking-[-1px] ${transaction.type === 'income' ? 'text-emerald-700' : 'text-rose-600'}`}>{transaction.type === 'income' ? '+' : '−'}{formatCurrency(transaction.amount)}</h2>
          <p className="mt-2 text-sm font-semibold text-ink">{transaction.title}</p>
        </section>
        <section className="detail-surface glass-surface mt-4 rounded-[24px] border border-line/70 bg-white p-5 shadow-card">
          <h3 className="mb-4 text-sm font-extrabold text-ink">Informasi transaksi</h3>
          <DetailItem icon={CalendarDays} label="Tanggal" value={formatDate(transaction.transaction_date)} />
          <DetailItem icon={CreditCard} label="Dompet" value={`${transaction.wallets?.name || 'Dompet'} · ${transaction.wallets?.type || ''}`} />
          <DetailItem icon={ArrowUpRight} label="Kategori" value={transaction.category} />
          {transaction.notes && <div className="mt-4 border-t border-line pt-4"><p className="text-xs font-semibold text-muted">Catatan</p><p className="mt-1 text-sm leading-6 text-ink">{transaction.notes}</p></div>}
        </section>
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        <button onClick={remove} disabled={deleting} className="delete-action mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-100 bg-white py-3.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"><Trash2 size={16} />{deleting ? 'Menghapus...' : 'Hapus transaksi'}</button>
      </>}
  </div>;
}

function DetailItem({ icon: Icon, label, value }) {
  return <div className="flex items-center gap-3 border-t border-line py-3 first:border-t-0">
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-paper text-muted"><Icon size={16} /></span>
    <span className="flex-1"><span className="block text-[11px] font-medium text-muted">{label}</span><span className="mt-0.5 block text-sm font-bold text-ink">{value}</span></span>
  </div>;
}
