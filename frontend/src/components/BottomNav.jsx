import { NavLink } from 'react-router-dom';
import { House, ReceiptText, WalletCards, UserRound } from 'lucide-react';

const tabs = [
  { to: '/', label: 'Home', Icon: House, end: true },
  { to: '/transactions', label: 'Transaksi', Icon: ReceiptText },
  { to: '/wallets', label: 'Dompet', Icon: WalletCards },
  { to: '/profile', label: 'Profil', Icon: UserRound }
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav-shell fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 md:hidden" aria-label="Navigasi utama">
      <div className="bottom-nav mx-auto grid max-w-md grid-cols-4">
        {tabs.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `bottom-nav-link relative flex flex-col items-center gap-1 py-1 text-[10px] font-semibold transition-colors ${isActive ? 'text-brand' : 'text-muted'}`}>
            {({ isActive }) => <><span className={`tab-indicator ${isActive ? 'is-active' : ''}`} /><Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} /><span>{label}</span></>}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
