import { useState } from 'react';
import { apiRequest } from '../lib/api.js';
import { useAppData } from '../context/AppContext.jsx';

export default function WalletForm({ onClose }) {
  const { refresh, showToast } = useAppData();
  const [form, setForm] = useState({ name: '', type: 'Cash', balance: '0', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/wallets', { method: 'POST', body: JSON.stringify({ ...form, balance: Number(form.balance) }) });
      await refresh();
      showToast('Dompet berhasil ditambahkan');
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={submit} className="space-y-4">
    <label className="form-label">Nama dompet<input className="form-input" required maxLength={80} placeholder="Contoh: BCA Utama" value={form.name} onChange={update('name')} /></label>
    <label className="form-label">Jenis dompet<select className="form-input" value={form.type} onChange={update('type')}><option>Cash</option><option>Bank</option><option>E-Wallet</option></select></label>
    <label className="form-label">Saldo awal<input className="form-input" required type="number" min="0" step="1" value={form.balance} onChange={update('balance')} /></label>
    <label className="form-label">Deskripsi <span className="font-normal text-muted">(opsional)</span><textarea className="form-input min-h-20 resize-y" maxLength={250} placeholder="Catatan tentang dompet ini" value={form.description} onChange={update('description')} /></label>
    {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
    <button disabled={saving} className="primary-button w-full disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan dompet'}</button>
  </form>;
}
