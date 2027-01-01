'use client';

import React, { useEffect, useRef } from 'react';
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

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Shared popup shell: animated backdrop + panel (bottom sheet on phones, centred card
 * from sm up), Escape / outside-click / X to close, page scroll lock, focus trap,
 * and focus returned to the opener on close.
 */
export function Dialog({
  labelledBy,
  onClose,
  children,
  size = 'sm:max-w-md',
  testId,
  className = '',
  closeClassName = 'bg-canvas text-ink hover:bg-line',
}: DialogProps) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const first = panel.current?.querySelector<HTMLElement>('input,select,textarea') || panel.current?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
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
      document.body.style.overflow = prevOverflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-ink/60 backdrop-blur-sm animate-[fadeIn_.2s_ease-out] motion-reduce:animate-none sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        data-testid={testId}
        className={`relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-white shadow-[0_30px_80px_-20px_rgba(10,46,36,.45)] animate-[sheetUp_.32s_cubic-bezier(.2,.9,.3,1)] motion-reduce:animate-none sm:rounded-[1.5rem] sm:animate-[popIn_.24s_cubic-bezier(.2,.9,.3,1)] ${size} ${className}`}
      >
        <span aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-1.5 w-10 -translate-x-1/2 rounded-full bg-current opacity-25 sm:hidden" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${closeClassName}`}
        >
          <X className="h-[18px] w-[18px]" />
        </button>
        {children}
      </div>
    </div>
  );
}
