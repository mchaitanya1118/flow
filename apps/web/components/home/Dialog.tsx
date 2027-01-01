'use client';

import React, { createContext, forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { X } from 'lucide-react';

export interface DialogProps {
  labelledBy: string;
  onClose: () => void;
  children: React.ReactNode;
  /** Tailwind max-width class for the panel on larger screens. */
  size?: string;
  testId?: string;
  className?: string;
  /** Colours for the close button, to suit what sits under it. */
  closeClassName?: string;
}

export interface DialogHandle {
  /** Play the exit animation, then call onClose (or `then`, if given). */
  close: (then?: () => void) => void;
}

/** Lets content inside a Dialog close it with the exit animation. */
export const DialogCloseContext = createContext<((then?: () => void) => void) | null>(null);

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
const EXIT_MS = 200;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Shared popup shell: animated in and out (bottom sheet on phones, centred card from sm up),
 * Escape / outside-click / X to close, page scroll lock without layout shift, focus trap,
 * and focus returned to the opener on close.
 */
export const Dialog = forwardRef<DialogHandle, DialogProps>(function Dialog(
  { labelledBy, onClose, children, size = 'sm:max-w-md', testId, className = '', closeClassName = 'bg-canvas text-ink hover:bg-line' },
  ref,
) {
  const panel = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const close = useCallback((then?: () => void) => {
    if (closingRef.current) return;
    closingRef.current = true;
    const done = then || onCloseRef.current;
    if (reducedMotion()) return done();
    setClosing(true);
    window.setTimeout(done, EXIT_MS);
  }, []);
  useImperativeHandle(ref, () => ({ close }), [close]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const body = document.body;
    const prev = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    // Hiding the page scrollbar would shift the page sideways; pad by its width instead.
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    body.style.overflow = 'hidden';

    const first = panel.current?.querySelector<HTMLElement>('input,select,textarea') || panel.current?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null && !el.closest('[inert]'));
      if (!items.length) return;
      const [head, tail] = [items[0], items[items.length - 1]];
      if (!panel.current.contains(document.activeElement)) {
        e.preventDefault();
        head.focus();
      } else if (e.shiftKey && document.activeElement === head) {
        e.preventDefault();
        tail.focus();
      } else if (!e.shiftKey && document.activeElement === tail) {
        e.preventDefault();
        head.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.paddingRight;
      opener?.focus?.({ preventScroll: true });
    };
  }, [close]);

  return (
    <div
      className={`fixed inset-0 z-[120] flex items-end justify-center bg-ink/60 backdrop-blur-sm motion-reduce:animate-none sm:items-center sm:p-6 ${
        closing ? 'animate-[fadeOut_.2s_ease-in_forwards]' : 'animate-[fadeIn_.2s_ease-out]'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      data-state={closing ? 'closing' : 'open'}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        ref={panel}
        data-testid={testId}
        className={`relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-white shadow-[0_30px_80px_-20px_rgba(10,46,36,.45)] motion-reduce:animate-none sm:rounded-[1.5rem] ${
          closing
            ? 'animate-[sheetDown_.2s_ease-in_forwards] sm:animate-[popOut_.2s_ease-in_forwards]'
            : 'animate-[sheetUp_.32s_cubic-bezier(.2,.9,.3,1)] sm:animate-[popIn_.24s_cubic-bezier(.2,.9,.3,1)]'
        } ${size} ${className}`}
      >
        <span aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-1.5 w-10 -translate-x-1/2 rounded-full bg-current opacity-25 sm:hidden" />
        <button
          type="button"
          onClick={() => close()}
          aria-label="Close"
          className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${closeClassName}`}
        >
          <X className="h-[18px] w-[18px]" />
        </button>
        <DialogCloseContext.Provider value={close}>{children}</DialogCloseContext.Provider>
      </div>
    </div>
  );
});
