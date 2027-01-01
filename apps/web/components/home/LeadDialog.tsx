'use client';

import React from 'react';
import { BadgeCheck, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Dialog } from './Dialog';

export interface LeadDialogProps {
  titleId: string;
  icon: LucideIcon;
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  /** Shown on the emerald side under the intro (e.g. a valuation figure). */
  highlight?: React.ReactNode;
  points?: string[];
  promises?: { icon: LucideIcon; text: string }[];
  formTitle: string;
  formSubtitle?: string;
  onClose: () => void;
  testId?: string;
  children: React.ReactNode;
}

const DEFAULT_PROMISES = [
  { icon: BadgeCheck, text: 'Free, no obligation' },
  { icon: Clock, text: 'Call back in 30 min' },
  { icon: ShieldCheck, text: 'Number kept private' },
];

/** Two-panel lead popup: emerald "what you get" side + white form side (stacked on phones). */
export function LeadDialog({
  titleId,
  icon: Icon,
  eyebrow,
  title,
  intro,
  highlight,
  points = [],
  promises = DEFAULT_PROMISES,
  formTitle,
  formSubtitle,
  onClose,
  testId,
  children,
}: LeadDialogProps) {
  return (
    <Dialog labelledBy={titleId} onClose={onClose} size="sm:max-w-[860px]" testId={testId}
      className="text-white"
      closeClassName="bg-white/10 text-white hover:bg-white/20 md:bg-canvas md:text-ink md:hover:bg-line"
    >
      <div className="dialog-scroll grid min-h-0 overflow-y-auto overscroll-contain md:grid-cols-[0.95fr_1.05fr]">
        <aside className="relative overflow-hidden bg-ink px-6 pb-6 pt-8 text-white md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold/15 blur-2xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-brand/30 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3 pr-10">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold text-ink shadow-lg shadow-black/20">
                <Icon className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">{eyebrow}</p>
                <h3 id={titleId} className="text-xl font-extrabold leading-tight md:text-2xl">
                  {title}
                </h3>
              </div>
            </div>
            {intro && <p className="mt-4 text-sm leading-relaxed text-white/75">{intro}</p>}
            {highlight && <div className="mt-5">{highlight}</div>}
            {points.length > 0 && (
              <ul className="mt-5 hidden space-y-3 md:block">
                {points.map((pt) => (
                  <li key={pt} className="flex gap-2.5 text-sm text-white/90">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    {pt}
                  </li>
                ))}
              </ul>
            )}
            <ul className="mt-5 flex flex-wrap gap-2 md:mt-8 md:grid md:gap-2.5 md:border-t md:border-white/10 md:pt-6">
              {promises.map(({ icon: P, text }) => (
                <li key={text} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 md:bg-transparent md:p-0 md:text-sm">
                  <P className="h-3.5 w-3.5 text-gold md:h-4 md:w-4" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </aside>
        <section className="bg-white px-6 py-6 text-ink md:p-8">
          <h4 className="text-lg font-bold text-ink">{formTitle}</h4>
          {formSubtitle && <p className="mt-1 text-sm text-muted">{formSubtitle}</p>}
          <div className="mt-5">{children}</div>
        </section>
      </div>
    </Dialog>
  );
}
