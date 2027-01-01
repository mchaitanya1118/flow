'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, type LucideIcon } from 'lucide-react';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectMenuProps<T extends string> {
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  /** Accessible name, e.g. "City" gives "City: Hyderabad". */
  name: string;
  icon?: LucideIcon;
  /** Shown on the button instead of the chosen label (e.g. "Budget" while nothing is chosen). */
  buttonText?: string;
  /** test id for the wrapper. */
  testId?: string;
  /** test id for the button. */
  buttonTestId?: string;
  className?: string;
  buttonClassName?: string;
  /** Highlights the button when a non-default value is chosen. */
  active?: boolean;
}

/**
 * Dropdown list. The list is positioned `fixed` from the button, so parents with overflow
 * clipping never cut it off; it follows the button on scroll/resize.
 * Keyboard: arrows, Home/End, Enter/Space, Escape, Tab.
 */
export function SelectMenu<T extends string>({
  value, options, onChange, name, icon: Icon, buttonText, testId, buttonTestId, className = '', buttonClassName = '', active = false,
}: SelectMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(0);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value);

  const place = () => {
    const r = button.current?.getBoundingClientRect();
    if (!r) return;
    const width = Math.max(r.width, 200);
    setPos({ top: r.bottom + 8, left: Math.min(r.left, window.innerWidth - width - 8), width });
  };
  const show = () => {
    place();
    setHover(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const pick = (v: T) => {
    onChange(v);
    close();
  };

  useLayoutEffect(() => {
    if (open) list.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (!list.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) close(false);
    };
    const follow = () => place();
    document.addEventListener('mousedown', outside);
    window.addEventListener('scroll', follow, { passive: true, capture: true });
    window.addEventListener('resize', follow);
    return () => {
      document.removeEventListener('mousedown', outside);
      window.removeEventListener('scroll', follow, { capture: true });
      window.removeEventListener('resize', follow);
    };
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (e.key === 'ArrowDown') setHover((i) => Math.min(last, i + 1));
    else if (e.key === 'ArrowUp') setHover((i) => Math.max(0, i - 1));
    else if (e.key === 'Home') setHover(0);
    else if (e.key === 'End') setHover(last);
    else if (e.key === 'Enter' || e.key === ' ') pick(options[hover].value);
    else if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab') close(false);
    else return;
    if (e.key !== 'Tab') e.preventDefault();
  };

  return (
    <div data-testid={testId} className={`relative shrink-0 ${className}`}>
      <button
        ref={button}
        type="button"
        data-testid={buttonTestId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${name}: ${current?.label ?? value}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            show();
          }
        }}
        className={`flex h-12 w-full items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          active ? 'bg-ink text-white hover:bg-ink-soft' : 'bg-canvas text-ink hover:bg-line'
        } ${buttonClassName}`}
      >
        {Icon && <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white/70' : 'text-muted'}`} />}
        <span className="flex-1 truncate text-left">{buttonText ?? current?.label ?? value}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${active ? 'text-white/70' : 'text-muted'} ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={name}
          aria-activedescendant={`${id}-opt-${hover}`}
          onKeyDown={onListKey}
          style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width }}
          className="z-[130] max-h-[60vh] origin-top animate-[popIn_.16s_ease-out] overflow-auto rounded-2xl border border-line bg-white p-1.5 text-ink shadow-lift focus:outline-none"
        >
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <li
                key={o.value}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setHover(i)}
                onClick={() => pick(o.value)}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm ${i === hover ? 'bg-canvas' : ''} ${selected ? 'font-semibold' : 'font-medium'}`}
              >
                {Icon && <Icon className="h-4 w-4 text-muted" />}
                <span className="flex-1">{o.label}</span>
                {selected && <Check className="h-4 w-4 text-accent-deep" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
