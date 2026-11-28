import { FileText } from 'lucide-react';

export default function EmptyState({ title, message, action }) {
  return <div className="empty-state flex flex-col items-center rounded-[24px] border border-dashed border-line bg-white px-6 py-10 text-center">
    <span className="empty-state-icon mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand"><FileText size={21} /></span>
    <h3 className="font-bold text-ink">{title}</h3>
    <p className="mt-1 max-w-xs text-sm leading-6 text-muted">{message}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>;
}
