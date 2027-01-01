'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';

interface CityDropdownProps<T extends string> {
  value: T;
  options: readonly T[];
  onChange: (city: T) => void;
  testId?: string;
}

/**
 * City picker for the hero search bar. The list is positioned `fixed` from the button,
 * so the hero's overflow clipping never cuts it off. Keyboard: arrows, Home/End, Enter, Escape.
 */
export function CityDropdown<T extends string>({ value, options, onChange, testId }: CityDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const place = () => {
    const r = button.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 8, left: r.left, width: Math.max(r.width, 200) });
  };

  const show = () => {
    place();
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const pick = (city: T) => {
    onChange(city);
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
    // Keep the list attached to the button while the page scrolls or resizes.
    const follow = () => place();
    document.addEventListener('mousedown', outside);
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    return () => {
      document.removeEventListener('mousedown', outside);
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
    };
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (e.key === 'ArrowDown') setActive((i) => Math.min(last, i + 1));
    else if (e.key === 'ArrowUp') setActive((i) => Math.max(0, i - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(last);
    else if (e.key === 'Enter' || e.key === ' ') pick(options[active]);
    else if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab') close(false);
    else return;
    if (e.key !== 'Tab') e.preventDefault();
  };

  return (
    <div data-testid={testId} className="relative shrink-0 sm:mr-2">
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`City: ${value}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            show();
          }
        }}
        className="flex h-12 w-full items-center gap-2 rounded-xl bg-canvas px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-line focus:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-auto"
      >
        <MapPin className="h-4 w-4 shrink-0 text-muted" />
        <span className="flex-1 text-left">{value}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label="Choose a city"
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={onListKey}
          style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width }}
          className="z-[90] origin-top animate-[popIn_.16s_ease-out] rounded-2xl border border-line bg-white p-1.5 text-ink shadow-lift focus:outline-none"
        >
          {options.map((city, i) => {
            const selected = city === value;
            return (
              <li
                key={city}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(city)}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${
                  i === active ? 'bg-canvas' : ''
                } ${selected ? 'font-semibold' : ''}`}
              >
                <MapPin className="h-4 w-4 text-muted" />
                <span className="flex-1">{city}</span>
                {selected && <Check className="h-4 w-4 text-accent-deep" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
