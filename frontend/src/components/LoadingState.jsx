function SkeletonRows({ count, wallets = false }) {
  return <div className="loading-skeleton-list" aria-hidden="true">
    {Array.from({ length: count }, (_, index) => <div key={index} className="loading-skeleton-row glass-surface">
      <span className="skeleton skeleton-avatar" />
      <span className="loading-skeleton-copy">
        <span className={`skeleton skeleton-line ${index % 2 ? 'is-short' : ''}`} />
        <span className="skeleton skeleton-line is-meta" />
        {wallets && <span className="skeleton skeleton-progress" />}
      </span>
      <span className="loading-skeleton-value">
        <span className="skeleton skeleton-line is-amount" />
        <span className="skeleton skeleton-line is-meta" />
      </span>
    </div>)}
  </div>;
}

function DetailSkeleton() {
  return <div className="loading-detail-layout" aria-hidden="true">
    <div className="loading-detail-hero glass-surface-strong">
      <span className="skeleton skeleton-avatar is-large" />
      <span className="skeleton skeleton-line is-detail-title" />
      <span className="skeleton skeleton-line is-detail-amount" />
    </div>
    <div className="loading-detail-info glass-surface">
      <span className="skeleton skeleton-line is-detail-heading" />
      {Array.from({ length: 3 }, (_, index) => <span key={index} className="loading-detail-item">
        <span className="skeleton skeleton-avatar is-small" />
        <span className="skeleton skeleton-line" />
      </span>)}
    </div>
  </div>;
}

export default function LoadingState({ label = 'Memuat data...', variant = 'list' }) {
  return <div className={`loading-state loading-state-${variant}`} role="status" aria-label={label}>
    <span className="sr-only">{label}</span>
    {variant === 'detail' ? <DetailSkeleton /> : <SkeletonRows count={variant === 'activity' ? 3 : 4} wallets={variant === 'wallets'} />}
  </div>;
}
