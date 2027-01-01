/** EstateFlow brand mark: three rising towers with a growth line on a gold tile. */
export function LogoMark({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      data-testid="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect width="48" height="48" rx="12" className="fill-gold" />
      <rect x="11" y="26" width="7" height="12" rx="1.5" className="fill-ink" />
      <rect x="20.5" y="19" width="7" height="19" rx="1.5" className="fill-ink" />
      <path d="M30 38V14.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5V38z" className="fill-ink" />
      <path
        d="M10 20 L22 11 L28 14 L37 8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Mark + "EstateFlow" wordmark, for dark backgrounds. */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="text-xl font-extrabold tracking-tight text-white">
        Estate<span className="text-gold">Flow</span>
      </span>
    </span>
  );
}
