'use client';

import React from 'react';
import Link from 'next/link';
import { formatNumber } from '@estateflow/ui';
import { formatListingPrice } from '../../lib/formatPrice';
import type { ListingProperty } from './ListingCard';
import { Dialog } from './Dialog';

const TYPE: Record<string, string> = { BUY: 'For sale', RENT: 'For rent', COMMERCIAL: 'Commercial', NEW_PROJECT: 'New launch' };

export function CompareModal({ properties, onClose }: { properties: ListingProperty[]; onClose: () => void }) {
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
    <Dialog labelledBy="compare-title" onClose={onClose} size={properties.length >= 3 ? 'sm:max-w-5xl' : 'sm:max-w-3xl'} testId="compare-modal">
      <div className="dialog-scroll min-h-0 overflow-auto overscroll-contain p-5 pt-7 sm:p-8">
        <div className="mb-6 pr-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-deep">Side by side</p>
          <h3 id="compare-title" className="text-xl font-extrabold text-ink sm:text-2xl">
            Compare {properties.length} homes
          </h3>
        </div>
        <div className="grid" style={{ gridTemplateColumns: `minmax(92px,140px) repeat(${properties.length}, minmax(170px,1fr))` }}>
          <div />
          {properties.map((p) => (
            <div key={p.id} data-testid="compare-col" className="min-w-0 px-2 pb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.mainImage} alt="" className="aspect-[16/10] w-full rounded-2xl object-cover" loading="lazy" />
              <Link href={`/property/${p.slug}`} className="mt-3 line-clamp-2 text-sm font-semibold text-ink hover:text-gold-deep">
                {p.title}
              </Link>
            </div>
          ))}
          {rows.map((r, i) => (
            <React.Fragment key={r.label}>
              <div className={`flex items-center rounded-l-xl px-3 py-3 text-sm text-muted ${i % 2 ? '' : 'bg-canvas'}`}>{r.label}</div>
              {properties.map((p, j) => (
                <div
                  key={p.id}
                  className={`flex items-center px-3 py-3 text-sm text-ink ${i % 2 ? '' : 'bg-canvas'} ${j === properties.length - 1 ? 'rounded-r-xl' : ''}`}
                >
                  {r.value(p)}
                </div>
              ))}
            </React.Fragment>
          ))}
          <div />
          {properties.map((p) => (
            <div key={p.id} className="px-2 pt-5">
              <Link href={`/property/${p.slug}`} className="btn-primary w-full text-sm">
                View home
              </Link>
            </div>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
