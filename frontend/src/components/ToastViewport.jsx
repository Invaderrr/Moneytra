import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useAppData } from '../context/AppContext.jsx';

export default function ToastViewport() {
  const { toast, dismissToast } = useAppData();
  if (!toast) return null;

  const isError = toast.type === 'error';
  const Icon = isError ? CircleAlert : CircleCheck;

  return <div key={toast.id} className={`toast-enter fixed inset-x-4 top-4 z-[70] mx-auto flex max-w-sm items-center gap-3 overflow-hidden rounded-2xl border bg-white px-4 py-3 shadow-float ${isError ? 'border-rose-100' : 'border-emerald-100'}`} role={isError ? 'alert' : 'status'} aria-live={isError ? 'assertive' : 'polite'}>
    <span className={`toast-icon grid h-9 w-9 shrink-0 place-items-center rounded-xl ${isError ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}`}><Icon size={19} /></span>
    <p className="min-w-0 flex-1 text-sm font-bold text-ink">{toast.message}</p>
    <button type="button" onClick={dismissToast} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-paper hover:text-ink" aria-label="Tutup notifikasi"><X size={16} /></button>
    <span className={`toast-progress absolute inset-x-0 bottom-0 h-[2px] ${isError ? 'bg-rose-400' : 'bg-emerald-500'}`} />
  </div>;
}
