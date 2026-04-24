type BrandLockupProps = {
  compact?: boolean;
};

export function BrandLockup({ compact = false }: BrandLockupProps) {
  return (
    <span className={`brand-lockup ${compact ? "is-compact" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <span className="brand-mark-core">ICI</span>
      </span>
      <span className="brand-copy">
        <strong className="brand-name">ICI Cirebon</strong>
        {!compact ? <span className="brand-tagline">Inter Club Indonesia Cirebon</span> : null}
      </span>
    </span>
  );
}
