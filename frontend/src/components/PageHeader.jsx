import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PageHeader({ title, subtitle, back = false, action }) {
  const navigate = useNavigate();
  return (
    <div className="page-heading mb-6 flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        {back && <button onClick={() => navigate(-1)} className="icon-button back-button shrink-0" aria-label="Kembali"><ArrowLeft size={19} /></button>}
        <div className="min-w-0">
          {subtitle && <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-brand">{subtitle}</p>}
          <h1 className="font-display truncate text-[28px] font-extrabold tracking-[-1.1px] text-ink sm:text-[30px]">{title}</h1>
        </div>
      </div>
      {action}
    </div>
  );
}
