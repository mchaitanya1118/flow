'use client';

import React from 'react';
import Link from 'next/link';
import { Check, MapPin, MessageCircle, Plus, ShieldCheck } from 'lucide-react';
import { formatNumber } from '@estateflow/ui';
import type { DEMO_PROPERTIES } from '../../lib/mockData';
import { responsiveSrc } from '../../lib/responsiveImage';
import { formatListingPrice } from '../../lib/formatPrice';

export type ListingProperty = (typeof DEMO_PROPERTIES)[number];

export interface ListingCardProps {
  property: ListingProperty;
  isCompared: boolean;
  onToggleCompare: (id: string, e: React.MouseEvent) => void;
}


const TYPE_LABEL: Record<string, string> = {
  BUY: 'For sale',
  RENT: 'For rent',
  COMMERCIAL: 'Commercial',
  NEW_PROJECT: 'New launch',
};

export function ListingCard({ property: p, isCompared, onToggleCompare }: ListingCardProps) {
  const agentName = p.agent?.name || 'Rajesh Sharma';
  return (
    <article
      data-testid="listing-card"
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow duration-300 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink">
        <img
          {...responsiveSrc(p.mainImage)}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          alt={p.title}
          loading="lazy"
          decoding="async"
          width={640}
          height={480}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <span
          data-badge
          className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-gold-deep" />
          Verified
        </span>
        <button
          type="button"
          onClick={(e) => onToggleCompare(p.id, e)}
          aria-pressed={isCompared}
          className={`absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur transition-colors ${
            isCompared ? 'bg-ink text-gold' : 'bg-white/95 text-ink hover:bg-white'
          }`}
        >
          {isCompared ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          Compare
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-2xl font-bold text-ink">{formatListingPrice(p)}</p>
          <span className="shrink-0 text-xs text-muted">{TYPE_LABEL[p.transactionType] || p.transactionType}</span>
        </div>
        <h3 className="mt-1.5 line-clamp-2 break-words text-[15px] font-medium leading-snug text-ink">
          {/* Stretched link: the whole card opens the listing; Compare and WhatsApp sit above it. */}
          <Link href={`/property/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:underline">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {p.location.locality}, {p.location.city}
          </span>
        </p>
        <p className="mt-3 flex flex-wrap gap-x-2 text-sm text-ink/80">
          {p.bedrooms > 0 && (
            <>
              <span>{p.bedrooms} BHK</span>
              <span className="text-line">|</span>
            </>
          )}
          <span>{p.bathrooms} baths</span>
          <span className="text-line">|</span>
          <span>{formatNumber(p.areaSqFt)} sq ft</span>
        </p>

        <div className="min-h-4 flex-1" />
        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-tint text-xs font-semibold text-gold-deep">
              {agentName.substring(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-ink">{agentName}</span>
              <span className="block truncate text-xs text-muted">{p.agent?.agencyName || 'Apex Prime Realty'}</span>
            </span>
          </div>
          <a
            href="https://wa.me/919000072227"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Message ${agentName} on WhatsApp`}
            className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-brand transition-colors hover:border-brand hover:bg-brand-tint"
          >
            <MessageCircle className="h-[18px] w-[18px]" />
          </a>
        </div>
      </div>
    </article>
  );
}
