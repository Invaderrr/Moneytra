import { useEffect, useRef, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowUpRight, House, Plus, ReceiptText, UserRound, WalletCards } from 'lucide-react';
import Brand from './components/Brand.jsx';
import BottomNav from './components/BottomNav.jsx';
import Modal from './components/Modal.jsx';
import ToastViewport from './components/ToastViewport.jsx';
import TransactionForm from './components/TransactionForm.jsx';
import { useAppData } from './context/AppContext.jsx';
import HomePage from './pages/HomePage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import TransactionDetail from './pages/TransactionDetail.jsx';
import WalletsPage from './pages/WalletsPage.jsx';
import WalletDetail from './pages/WalletDetail.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

const desktopTabs = [
  { to: '/', label: 'Ringkasan', Icon: House, end: true },
  { to: '/transactions', label: 'Transaksi', Icon: ReceiptText },
  { to: '/wallets', label: 'Dompet', Icon: WalletCards },
  { to: '/profile', label: 'Profil', Icon: UserRound }
];

export default function App() {
  const [showForm, setShowForm] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [showLaunchSplash, setShowLaunchSplash] = useState(true);
  const [launchSplashLeaving, setLaunchSplashLeaving] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  );
  const launchStartedAt = useRef(Date.now());
  const location = useLocation();
  const { loading } = useAppData();
  const isWalletListPage = location.pathname.replace(/\/+$/, '') === '/wallets';

  useEffect(() => {
    function handleBeforeInstallPrompt(event) {
      event.preventDefault();
      setDeferredInstallPrompt(event);
    }

    function handleAppInstalled() {
      setDeferredInstallPrompt(null);
      setIsInstalled(true);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (loading || !showLaunchSplash || launchSplashLeaving) return undefined;

    const minimumDuration = 1200;
    const remaining = Math.max(0, minimumDuration - (Date.now() - launchStartedAt.current));
    const timeout = window.setTimeout(() => setLaunchSplashLeaving(true), remaining);
    return () => window.clearTimeout(timeout);
  }, [loading, showLaunchSplash, launchSplashLeaving]);

  useEffect(() => {
    if (!launchSplashLeaving) return undefined;
    const timeout = window.setTimeout(() => setShowLaunchSplash(false), 420);
    return () => window.clearTimeout(timeout);
  }, [launchSplashLeaving]);

  async function promptInstall() {
    if (!deferredInstallPrompt) return false;

    await deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    setDeferredInstallPrompt(null);
    if (outcome === 'accepted') setIsInstalled(true);
    return outcome === 'accepted';
  }

  return <div className="app-shell min-h-screen">
    <div className="mx-auto min-h-screen max-w-6xl md:grid md:grid-cols-[230px_minmax(0,1fr)] md:gap-10 md:px-8">
      <aside className="app-sidebar sticky top-0 hidden h-screen flex-col py-8 md:flex">
        <Brand />
        <div className="mb-3 mt-12 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-muted/70">Ruang keuangan</div>
        <nav className="space-y-1.5" aria-label="Navigasi utama">
          {desktopTabs.map(({ to, label, Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `desktop-nav-link ${isActive ? 'is-active' : ''}`}>
            {({ isActive }) => <><Icon size={18} strokeWidth={isActive ? 2.3 : 1.8} /><span>{label}</span>{isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand" />}</>}
          </NavLink>)}
        </nav>
        <div className="sidebar-note mt-auto">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15"><ArrowUpRight size={17} /></span>
          <p className="mt-4 text-sm font-extrabold">Lebih sadar. Lebih terarah.</p>
          <p className="mt-1 text-xs leading-5 text-white/70">Kebiasaan kecil hari ini membentuk tujuan finansialmu.</p>
        </div>
      </aside>

      <main className="app-main mx-auto w-full max-w-2xl px-5 pt-6 md:mx-0 md:max-w-none md:px-0 md:py-10">
        {location.pathname !== '/' && <header className="mb-7 flex items-center justify-between md:hidden"><Brand /></header>}
        <div key={location.pathname} className="page-enter">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/transactions/:id" element={<TransactionDetail />} />
            <Route path="/wallets" element={<WalletsPage />} />
            <Route path="/wallets/:id" element={<WalletDetail />} />
            <Route path="/profile" element={<ProfilePage
              canInstall={Boolean(deferredInstallPrompt)}
              isInstalled={isInstalled}
              onInstall={promptInstall}
            />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </div>
      </main>
      {!isWalletListPage && <button onClick={() => setShowForm(true)} className="quick-add-button quick-add-fab grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white shadow-float transition hover:-translate-y-1 hover:bg-brand-dark" aria-label="Tambah transaksi"><Plus size={23} /></button>}
    </div>
    <BottomNav />
    {showForm && <Modal title="Transaksi baru" onClose={() => setShowForm(false)}><TransactionForm onClose={() => setShowForm(false)} /></Modal>}
    <ToastViewport />
    {showLaunchSplash && <div className={`launch-splash ${launchSplashLeaving ? 'is-leaving' : ''}`} role="status" aria-label="Membuka Moneytra">
      <div className="launch-splash-glow" aria-hidden="true" />
      <div className="launch-splash-content">
        <span className="launch-splash-mark" aria-hidden="true">M</span>
        <p className="launch-splash-wordmark">moneytra<span>.</span></p>
        <p className="launch-splash-caption">Menyiapkan ruang keuanganmu</p>
        <span className="launch-splash-progress" aria-hidden="true"><span /></span>
        <button type="button" className="launch-splash-skip" onClick={() => setShowLaunchSplash(false)}>
          Lewati
        </button>
      </div>
    </div>}
  </div>;
}
