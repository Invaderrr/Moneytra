import { useState } from 'react';
import { apiRequest } from '../lib/api.js';
import { useAppData } from '../context/AppContext.jsx';

export default function WalletBalanceForm({ wallet, onSaved }) {
  const { refresh, showToast } = useAppData();
  const [balance, setBalance] = useState(String(Number(wallet.balance)));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updatedWallet = await apiRequest(`/wallets/${wallet.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ balance: Number(balance) })
      });
      await refresh();
      showToast('Saldo dompet berhasil diperbarui');
      onSaved(updatedWallet);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={submit} className="space-y-4">
    <label className="form-label">
      Saldo saat ini
      <input
        className="form-input"
        required
        type="number"
        min="0"
        max="9999999999999.99"
        step="0.01"
        inputMode="decimal"
        value={balance}
        onChange={(event) => setBalance(event.target.value)}
      />
    </label>
    <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">
      Perubahan saldo tidak mengubah riwayat transaksi dompet.
    </p>
    {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
    <button disabled={saving} className="primary-button w-full disabled:opacity-60">
      {saving ? 'Menyimpan...' : 'Simpan saldo'}
    </button>
  </form>;
}
