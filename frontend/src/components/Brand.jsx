import { Link } from 'react-router-dom';

export default function Brand({ compact = false }) {
  return (
    <Link to="/" className="brand-link flex items-center gap-2.5" aria-label="Moneytra, beranda">
      <span className="brand-mark grid h-10 w-10 place-items-center rounded-[14px] text-lg font-extrabold tracking-tight text-white">M</span>
      {!compact && (
        <span className="font-display text-[20px] font-extrabold tracking-[-.7px] text-ink">
          moneytra<span className="text-brand">.</span>
        </span>
      )}
    </Link>
  );
}
