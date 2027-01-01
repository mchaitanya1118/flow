'use client';

import React, { useContext, useId, useState } from 'react';
import { DialogCloseContext } from './Dialog';
import { Check, Loader2, Lock, Mail, Phone, User } from 'lucide-react';

export interface EnquiryFormProps {
  /** Where the enquiry came from, e.g. DEVELOPER_DESK or VALUATION_REPORT. */
  source: string;
  message: string;
  propertyId?: string;
  submitLabel?: string;
  /** Optional quick-choice chips; the choice is added to the message. */
  options?: { label: string; values: string[] };
  successTitle?: string;
  nextSteps?: string[];
  onDone?: () => void;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

const DEFAULT_STEPS = [
  'An advisor calls you within 30 minutes (9 am – 9 pm).',
  'We understand your needs and share options that fit.',
  'You decide. No obligation, no spam.',
];

/** Name / mobile / email enquiry that posts to /api/leads. */
export function EnquiryForm({
  source,
  message,
  propertyId,
  submitLabel = 'Request a call back',
  options,
  successTitle = "Request received. We'll call you shortly.",
  nextSteps = DEFAULT_STEPS,
  onDone,
}: EnquiryFormProps) {
  const uid = useId();
  const closeDialog = useContext(DialogCloseContext);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [choice, setChoice] = useState(options?.values[0] ?? '');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seekerName: String(f.get('name') || '').trim(),
          seekerPhone: String(f.get('phone') || '').replace(/\D/g, ''),
          seekerEmail: String(f.get('email') || '').trim(),
          message: options && choice ? `${message} ${options.label}: ${choice}.` : message,
          propertyId,
          source,
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || 'Something went wrong');
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error && err.message !== 'Invalid lead payload' ? err.message : 'Please check your details and try again.');
    }
  };

  if (status === 'sent') {
    return (
      <div data-testid="enquiry-success" role="status" className="py-2 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-tint animate-[popIn_.3s_ease-out] motion-reduce:animate-none">
          <Check className="h-8 w-8 text-brand" strokeWidth={3} />
        </span>
        <p className="mt-4 text-lg font-bold text-ink">{successTitle}</p>
        <div className="mt-5 rounded-2xl bg-canvas p-4 text-left">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">What happens next</p>
          <ol className="mt-3 space-y-3">
            {nextSteps.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm text-ink">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-gold">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        {onDone && (
          <button type="button" onClick={() => (closeDialog ? closeDialog(onDone) : onDone())} className="btn-secondary mt-5 w-full">
            Done
          </button>
        )}
      </div>
    );
  }

  const label = 'mb-1.5 block text-[13px] font-semibold text-ink';
  const box =
    'flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 transition focus-within:border-gold focus-within:ring-4 focus-within:ring-gold/20';
  const input = 'h-12 w-full min-w-0 bg-transparent text-[15px] text-ink placeholder:text-muted/70 focus:outline-none';

  return (
    <form data-testid="enquiry-form" onSubmit={onSubmit} className="space-y-4" noValidate={false}>
      {options && (
        <fieldset>
          <legend className={label}>{options.label}</legend>
          <div role="radiogroup" aria-label={options.label} className="flex flex-wrap gap-2">
            {options.values.map((v) => {
              const on = v === choice;
              return (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setChoice(v)}
                  className={`rounded-full border px-3.5 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink/40'
                  }`}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor={`${uid}-name`} className={label}>
          Full name
        </label>
        <div className={box}>
          <User className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input id={`${uid}-name`} name="name" required minLength={2} autoComplete="name" placeholder="e.g. Ananya Rao" className={input} />
        </div>
      </div>

      <div className="grid gap-4">
        <div>
          <label htmlFor={`${uid}-phone`} className={label}>
            Mobile number
          </label>
          <div className={box}>
            <Phone className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <span className="border-r border-line pr-2.5 text-[15px] font-medium text-ink">+91</span>
            <input
              id={`${uid}-phone`}
              name="phone"
              type="tel"
              inputMode="numeric"
              required
              pattern="[0-9]{10}"
              maxLength={10}
              title="10-digit mobile number"
              autoComplete="tel-national"
              placeholder="98765 43210"
              className={input}
            />
          </div>
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={label}>
            Email
          </label>
          <div className={box}>
            <Mail className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input id={`${uid}-email`} name="email" type="email" required autoComplete="email" placeholder="you@email.com" className={input} />
          </div>
        </div>
      </div>

      {status === 'error' && (
        <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="sticky bottom-0 -mx-1 bg-white px-1 pb-1 pt-1">
        <button type="submit" disabled={status === 'sending'} className="btn-gold h-12 w-full text-[15px] disabled:opacity-70">
          {status === 'sending' && <Loader2 className="h-4 w-4 animate-spin" />}
          {status === 'sending' ? 'Sending…' : submitLabel}
        </button>
        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-muted">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Your number stays private. We never share it with brokers.
        </p>
      </div>
    </form>
  );
}
