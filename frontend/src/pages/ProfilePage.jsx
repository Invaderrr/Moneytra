import { ArrowUpRight, Heart, Sparkles, Smartphone } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';

const features = [
  ['Pencatatan mudah', 'Catat pemasukan dan pengeluaran dalam beberapa langkah.'],
  ['Kelola banyak dompet', 'Pantau uang tunai, rekening bank, dan e-wallet dalam satu tempat.'],
  ['Privasi data', 'Data transaksi tersimpan di database proyek Anda sendiri.']
];

export default function ProfilePage() {
  return <div className="pb-28 md:pb-10">
    <PageHeader title="Profil" subtitle="Tentang Moneytra" />
    <section className="profile-hero glass-surface-strong rounded-[28px] border border-line/70 bg-white p-7 text-center shadow-card sm:p-9">
      <span className="profile-mark mx-auto grid h-[76px] w-[76px] place-items-center rounded-[25px] bg-brand text-3xl font-extrabold text-white shadow-[0_10px_24px_rgba(52,120,91,.2)]">M</span>
      <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-.7px] text-ink">Moneytra</h2>
      <p className="mt-1 text-sm font-medium text-muted">Money Tracker</p>
      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-[11px] font-bold text-brand"><Smartphone size={13} /> Siap dipasang di perangkat Anda</span>
    </section>

    <section className="profile-info-card glass-surface mt-5 rounded-[24px] border border-line/70 bg-white p-5 shadow-card">
      <h3 className="font-display text-base font-extrabold text-ink">Keuangan lebih tertata, setiap hari</h3>
      <p className="mt-2 text-sm leading-7 text-muted">Moneytra membantu Anda mencatat transaksi dan memantau saldo dompet dalam satu aplikasi yang praktis. Pahami arus pemasukan dan pengeluaran, serta kelola keuangan dengan lebih teratur dari berbagai perangkat.</p>
    </section>

    <section className="profile-info-card glass-surface mt-5 rounded-[24px] border border-line/70 bg-white p-5 shadow-card">
      <h3 className="mb-2 font-display text-base font-extrabold text-ink">Yang bisa kamu lakukan</h3>
      {features.map(([title, description]) => <div key={title} className="border-t border-line py-3 first:border-t-0"><p className="text-sm font-bold text-ink">{title}</p><p className="mt-1 text-xs leading-5 text-muted">{description}</p></div>)}
    </section>

    <section className="glass-surface mt-5 flex items-start gap-3 rounded-[24px] border border-line/70 bg-white p-5 shadow-card">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Heart size={18} /></span>
      <div>
        <h3 className="text-sm font-extrabold text-ink">Dibuat untuk membantu Anda mengelola keuangan</h3>
        <p className="mt-1 text-xs leading-5 text-muted">Catat setiap transaksi, pantau saldo dompet, dan dapatkan gambaran keuangan Anda dengan lebih jelas.</p>
        <p className="mt-2 text-[11px] font-semibold text-brand">Versi 1.0.0</p>
      </div>
    </section>

    <footer className="mt-7 flex items-center justify-center gap-2 text-xs text-muted"><Sparkles size={14} className="text-brand" /><span>Kelola keuangan dengan lebih terarah</span><ArrowUpRight size={13} /></footer>
  </div>;
}
