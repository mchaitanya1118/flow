'use client';

import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

export interface EnquiryFormProps {
  /** Where the enquiry came from, e.g. DEVELOPER_DESK or VALUATION_REPORT. */
  source: string;
  message: string;
  propertyId?: string;
  submitLabel?: string;
  successText?: string;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

/** Name / phone / email enquiry that posts to /api/leads. */
export function EnquiryForm({
  source,
  message,
  propertyId,
  submitLabel = 'Request a call back',
  successText = 'Thanks! Our team will call you within one working day.',
}: EnquiryFormProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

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
          message,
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
      <p data-testid="enquiry-success" role="status" className="flex items-center gap-2 rounded-xl bg-brand-tint p-3 text-sm text-ink">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
        {successText}
      </p>
    );
  }

  const field = 'w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30';
  return (
    <form data-testid="enquiry-form" onSubmit={onSubmit} className="space-y-2.5">
      <label className="block">
        <span className="sr-only">Your name</span>
        <input name="name" required minLength={2} autoComplete="name" placeholder="Your name" className={field} />
      </label>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Mobile number</span>
          <input name="phone" type="tel" required pattern="[0-9+\s\-]{10,15}" autoComplete="tel" placeholder="Mobile number" className={field} />
        </label>
        <label className="block">
          <span className="sr-only">Email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
        </label>
      </div>
      {status === 'error' && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <button type="submit" disabled={status === 'sending'} className="btn-gold w-full disabled:opacity-70">
        {status === 'sending' && <Loader2 className="h-4 w-4 animate-spin" />}
        {status === 'sending' ? 'Sending…' : submitLabel}
      </button>
    </form>
  );
}
