/**
 * Brand mark: the doorway from public/logo.png redrawn as a vector in the site palette.
 * The wing uses currentColor (light on dark backgrounds); frame and slats are gold: the one
 * place colour appears in the otherwise black/white/grey site.
 */
export const LOGO_GOLD = '#d9b26e'; // same as --c-accent in globals.css
/** Deeper gold for text on light backgrounds (same as --c-accent-deep). */
export const LOGO_GOLD_DEEP = '#c49a52';

export function LogoMark({ size = 36, className = 'text-gold-tint' }: { size?: number; className?: string }) {
  return (
    <svg data-testid="brand-mark" data-allow-colour width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M20.6 3.1 L1.4 15.3 H11 V45.3 H20.6 Z" fill="currentColor"/>
      <path d="M1.4 15.3 H11 V21.3 Z" fill={LOGO_GOLD}/>
      <path fillRule="evenodd" d="M21.1 8.9 H46.6 V45.5 H21.1 Z M21.1 13.2 H42.5 V42.2 H21.1 Z" fill={LOGO_GOLD}/>
      <path d="M22.2 15.6 h1 V42.2 h-1 Z M24 16.9 h1 V42.2 h-1 Z M25.8 18.2 h1 V42.2 h-1 Z M27.6 19.5 h1 V42.2 h-1 Z" fill={LOGO_GOLD} opacity=".85"/>
      <path d="M37 42.2 V30.5 M37 35 l-3 -2.5 M37 33 l2.8 -2.2" fill="none" stroke="#a3a3a3" strokeWidth="1" strokeLinecap="round"/>
      <circle cx="37" cy="28.6" r="3" fill="#a3a3a3"/><circle cx="33.6" cy="31.6" r="2.1" fill="#a3a3a3"/><circle cx="40.2" cy="30.4" r="2.2" fill="#a3a3a3"/>
    </svg>
  );
}

/** Mark + "EstateFlow" wordmark. `onLight` makes the wing and "Estate" black for light backgrounds. */
export function Logo({ size = 36, tone = 'onDark' }: { size?: number; tone?: 'onDark' | 'onLight' }) {
  const dark = tone === 'onLight';
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} className={dark ? 'text-ink' : 'text-gold-tint'} />
      <span className={`text-xl font-extrabold tracking-tight ${dark ? 'text-ink' : 'text-white'}`}>
        Estate<span data-allow-colour style={{ color: dark ? LOGO_GOLD_DEEP : LOGO_GOLD }}>Flow</span>
      </span>
    </span>
  );
}
