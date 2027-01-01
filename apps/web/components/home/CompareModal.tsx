'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { formatNumber } from '@estateflow/ui';
import { formatListingPrice } from '../../lib/formatPrice';
import type { ListingProperty } from './ListingCard';

const TYPE: Record<string, string> = { BUY: 'For sale', RENT: 'For rent', COMMERCIAL: 'Commercial', NEW_PROJECT: 'New launch' };

export function CompareModal({ properties, onClose }: { properties: ListingProperty[]; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const monthly = (p: ListingProperty) => formatListingPrice(p).endsWith('/mo');
  const rows: { label: string; value: (p: ListingProperty) => React.ReactNode }[] = [
    { label: 'Price', value: (p) => <span className="text-base font-bold text-ink">{formatListingPrice(p)}</span> },
    { label: 'Type', value: (p) => TYPE[p.transactionType] || p.transactionType },
    { label: 'Location', value: (p) => `${p.location.locality}, ${p.location.city}` },
    { label: 'Bedrooms', value: (p) => (p.bedrooms > 0 ? `${p.bedrooms} BHK` : '—') },
    { label: 'Bathrooms', value: (p) => p.bathrooms },
    { label: 'Area', value: (p) => `${formatNumber(p.areaSqFt)} sq ft` },
    {
      label: 'Price per sq ft',
      value: (p) => (monthly(p) ? `₹${formatNumber(Math.round(p.price / p.areaSqFt))}/sq ft/mo` : `₹${formatNumber(Math.round(p.price / p.areaSqFt))}`),
    },
    { label: 'RERA verified', value: (p) => (p.verified ? 'Yes' : 'Pending') },
  ];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-title"
      onClick={onClose}
    >
      <div data-testid="compare-modal" className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-card bg-white p-5 shadow-lift sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h3 id="compare-title" className="text-xl font-bold text-ink sm:text-2xl">
            Compare homes
          </h3>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-4" style={{ gridTemplateColumns: `minmax(90px,140px) repeat(${properties.length}, minmax(160px,1fr))` }}>
          <div />
          {properties.map((p) => (
            <div key={p.id} data-testid="compare-col" className="min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.mainImage} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" loading="lazy" />
              <Link href={`/property/${p.slug}`} className="mt-2 line-clamp-2 text-sm font-semibold text-ink hover:text-gold-deep">
                {p.title}
              </Link>
            </div>
          ))}
          {rows.map((r) => (
            <React.Fragment key={r.label}>
              <div className="border-t border-line pt-3 text-sm text-muted">{r.label}</div>
              {properties.map((p) => (
                <div key={p.id} className="border-t border-line pt-3 text-sm text-ink">
                  {r.value(p)}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
