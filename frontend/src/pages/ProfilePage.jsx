import { useState } from 'react';
import { ArrowUpRight, Check, Download, Heart, Sparkles, Smartphone } from 'lucide-react';
import Modal from '../components/Modal.jsx';
import PageHeader from '../components/PageHeader.jsx';

const features = [
  ['Pencatatan mudah', 'Catat pemasukan dan pengeluaran dalam beberapa langkah.'],
  ['Kelola banyak dompet', 'Pantau uang tunai, rekening bank, dan e-wallet dalam satu tempat.'],
  ['Privasi data', 'Data transaksi tersimpan di database proyek Anda sendiri.']
];

function getInstallSteps() {
  const userAgent = navigator.userAgent;
  const isAppleMobile = /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if (isAppleMobile) {
    return [
      'Buka Moneytra di Safari.',
      'Ketuk tombol Bagikan.',
      'Pilih Tambahkan ke Layar Utama, lalu ketuk Tambah.'
    ];
  }

  if (/Android/i.test(userAgent)) {
    return [
      'Buka Moneytra di Chrome.',
      'Ketuk menu ⋮ di kanan atas.',
      'Pilih Install app atau Tambahkan ke layar utama, lalu konfirmasi.'
    ];
  }

  return [
    'Buka menu browser Anda.',
    'Pilih Install app atau Tambahkan ke layar utama jika tersedia.'
  ];
}

export default function ProfilePage({ canInstall, isInstalled, onInstall }) {
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [installError, setInstallError] = useState('');

  async function handleInstallClick() {
    if (isInstalled) return;
    setInstallError('');

    if (!canInstall) {
      setShowInstallGuide(true);
      return;
    }

    try {
      const accepted = await onInstall();
      if (!accepted) setShowInstallGuide(true);
    } catch (error) {
      setInstallError(error instanceof Error ? error.message : 'Tidak dapat membuka pemasangan aplikasi.');
    }
  }

  return <div className="pb-28 md:pb-10">
    <PageHeader title="Profil" subtitle="Tentang Moneytra" />
    <section className="profile-hero glass-surface-strong rounded-[28px] border border-line/70 bg-white p-7 text-center shadow-card sm:p-9">
      <span className="profile-mark mx-auto grid h-[76px] w-[76px] place-items-center rounded-[25px] bg-brand text-3xl font-extrabold text-white shadow-[0_10px_24px_rgba(52,120,91,.2)]">M</span>
      <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-.7px] text-ink">Moneytra</h2>
      <p className="mt-1 text-sm font-medium text-muted">Money Tracker</p>
      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-[11px] font-bold text-brand"><Smartphone size={13} /> Siap dipasang di perangkat Anda</span>
    </section>

    <section className="profile-info-card glass-surface mt-5 rounded-[24px] border border-line/70 bg-white p-5 shadow-card">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
          {isInstalled ? <Check size={18} /> : <Download size={18} />}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-extrabold text-ink">{isInstalled ? 'Moneytra sudah terpasang' : 'Pasang Moneytra di perangkat'}</h3>
          <p className="mt-1 text-xs leading-5 text-muted">
            {isInstalled
              ? 'Buka Moneytra langsung dari layar utama perangkat Anda.'
              : 'Tambahkan Moneytra ke layar utama agar lebih mudah dibuka seperti aplikasi.'}
          </p>
        </div>
      </div>
      <button type="button" className="primary-button mt-4 w-full" onClick={handleInstallClick} disabled={isInstalled}>
        {isInstalled ? <><Check size={16} /> Sudah terpasang</> : canInstall ? <><Download size={16} /> Install aplikasi</> : <><Smartphone size={16} /> Cara memasang</>}
      </button>
      {installError && <p className="mt-3 text-xs font-semibold text-red-600" role="alert">{installError}</p>}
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

    {showInstallGuide && <Modal title="Cara memasang Moneytra" onClose={() => setShowInstallGuide(false)}>
      <p className="mb-4 text-sm leading-6 text-muted">Ikuti langkah berikut di browser perangkat Anda:</p>
      <ol className="list-inside list-decimal space-y-3 text-sm font-medium leading-6 text-ink">
        {getInstallSteps().map((step) => <li key={step}>{step}</li>)}
      </ol>
    </Modal>}
  </div>;
}
