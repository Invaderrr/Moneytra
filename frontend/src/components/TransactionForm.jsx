import { useState } from 'react';
import { apiRequest, today } from '../lib/api.js';
import { useAppData } from '../context/AppContext.jsx';

const categories = ['Makanan', 'Transport', 'Belanja', 'Tagihan', 'Hiburan', 'Kesehatan', 'Gaji', 'Lainnya'];

function formatAmountInput(value) {
  const digits = value.replace(/\D/g, '');
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export default function TransactionForm({ onClose }) {
  const { wallets, refresh, showToast } = useAppData();
  const [type, setType] = useState('expense');
  const [form, setForm] = useState({
    title: '', amount: '', wallet_id: wallets[0]?.id || '', category: 'Makanan',
    transaction_date: today(), notes: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/transactions', {
        method: 'POST',
        body: JSON.stringify({ ...form, amount: Number(form.amount.replace(/,/g, '')), type })
      });
      await refresh();
      showToast(type === 'income' ? 'Pemasukan berhasil dicatat' : 'Pengeluaran berhasil dicatat');
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  function updateAmount(event) {
    const input = event.currentTarget;
    const cursorPosition = input.selectionStart ?? input.value.length;
    const digitsBeforeCursor = (input.value.slice(0, cursorPosition).match(/\d/g) || []).length;
    const formattedAmount = formatAmountInput(input.value);
    setForm((current) => ({ ...current, amount: formattedAmount }));

    window.requestAnimationFrame(() => {
      let nextCursorPosition = 0;
      let digitsSeen = 0;
      for (let index = 0; index < formattedAmount.length; index += 1) {
        if (/\d/.test(formattedAmount[index])) digitsSeen += 1;
        if (digitsSeen === digitsBeforeCursor) {
          nextCursorPosition = index + 1;
          break;
        }
      }
      if (input.value[cursorPosition - 1] === ',') nextCursorPosition += 1;
      input.setSelectionRange(nextCursorPosition, nextCursorPosition);
    });
  }

  if (wallets.length === 0) return <p className="rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">Tambahkan dompet terlebih dahulu sebelum mencatat transaksi.</p>;

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="transaction-type-tabs grid grid-cols-2 rounded-2xl bg-paper p-1">
        {['expense', 'income'].map((value) => <button key={value} type="button" aria-pressed={type === value} onClick={() => setType(value)} className={`rounded-[13px] py-2.5 text-sm font-bold transition ${type === value ? value === 'income' ? 'bg-emerald-50 text-emerald-700 shadow-sm' : 'bg-rose-50 text-rose-700 shadow-sm' : 'text-muted'}`}>{value === 'expense' ? 'Pengeluaran' : 'Pemasukan'}</button>)}
      </div>
      <label className="form-label">Nama transaksi<input className="form-input" required maxLength={100} placeholder="Contoh: Makan siang" value={form.title} onChange={update('title')} /></label>
      <label className="form-label">Nominal<input className="form-input" required type="text" inputMode="numeric" placeholder="0" value={form.amount} onChange={updateAmount} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="form-label">Kategori<select className="form-input" value={form.category} onChange={update('category')}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label className="form-label">Tanggal<input className="form-input" required type="date" value={form.transaction_date} onChange={update('transaction_date')} /></label>
      </div>
      <label className="form-label">Sumber dana<select className="form-input" required value={form.wallet_id} onChange={update('wallet_id')}>{wallets.map((wallet) => <option key={wallet.id} value={wallet.id}>{wallet.name}</option>)}</select></label>
      <label className="form-label">Catatan <span className="font-normal text-muted">(opsional)</span><textarea className="form-input min-h-20 resize-y" maxLength={500} placeholder="Tambahkan catatan..." value={form.notes} onChange={update('notes')} /></label>
      {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
      <button disabled={saving} className="primary-button w-full disabled:cursor-not-allowed disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan transaksi'}</button>
    </form>
  );
}
