import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest } from '../lib/api.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [wallets, setWallets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const toastSequence = useRef(0);
  const backgroundRefreshFailed = useRef(false);

  const showToast = useCallback((message, type = 'success') => {
    toastSequence.current += 1;
    setToast({ id: toastSequence.current, message, type });
  }, []);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const [walletData, transactionData] = await Promise.all([
        apiRequest('/wallets'),
        apiRequest('/transactions')
      ]);
      setWallets(walletData);
      setTransactions(transactionData);
      setError('');
      backgroundRefreshFailed.current = false;
    } catch (requestError) {
      if (silent) {
        if (!backgroundRefreshFailed.current) {
          showToast('Data gagal diperbarui otomatis. Periksa koneksi internet.', 'error');
          backgroundRefreshFailed.current = true;
        }
      } else {
        setError(requestError.message);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    function refreshWhenVisible() {
      if (document.visibilityState === 'visible') refresh({ silent: true });
    }

    const interval = window.setInterval(refreshWhenVisible, 30_000);
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [refresh]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const value = useMemo(() => ({
    wallets, transactions, loading, error, refresh, toast, showToast, dismissToast
  }), [wallets, transactions, loading, error, refresh, toast, showToast, dismissToast]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppData must be used within AppProvider.');
  return context;
}
