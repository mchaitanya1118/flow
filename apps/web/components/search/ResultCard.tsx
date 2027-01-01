'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, BedDouble, CalendarCheck, Camera, Check, Compass, Heart, MapPin, MessageCircle, Phone, Plus, Ruler, Sofa, Star, UserRound } from 'lucide-react';
import { formatListingPrice } from '../../lib/formatPrice';
import { FURNISHING_LABEL, POSSESSION_LABEL, POSTED_BY_LABEL, TYPE_LABEL, type ResultListing } from '../../lib/listingDetails';
import { responsiveSrc } from '../../lib/responsiveImage';

interface ResultCardProps {
  listing: ResultListing;
  saved: boolean;
  compared: boolean;
  onSave: () => void;
  onCompare: () => void;
  onContact: () => void;
  /** First cards load eagerly (above the fold). */
  eager?: boolean;
}

const verb = (t: string) => (t === 'RENT' ? 'for rent' : 'for sale');

/** Horizontal result card: photo left, details and actions right (stacked on phones). */
export function ResultCard({ listing: l, saved, compared, onSave, onCompare, onContact, eager }: ResultCardProps) {
  const [showNumber, setShowNumber] = useState(false);
  const type = TYPE_LABEL[l.propertyType] || 'Property';
  const subtitle = `${l.bedrooms > 0 ? `${l.bedrooms} BHK ` : ''}${type.toLowerCase()} ${verb(l.transactionType)} in ${l.locality}, ${l.city}`;
  const perSqft = l.transactionType !== 'RENT' && l.areaSqFt ? Math.round(l.price / l.areaSqFt) : 0;
  const fresh = Date.now() - new Date(l.updatedAt).getTime() < 7 * 86_400_000;
  const contactWho = l.postedBy === 'OWNER' ? 'owner' : l.postedBy === 'BUILDER' ? 'builder' : 'agent';
  const facts: [React.ElementType, string, string][] = [
    [BedDouble, 'Configuration', l.bedrooms > 0 ? `${l.bedrooms} BHK + ${l.bathrooms} bath` : `${l.bathrooms} washrooms`],
    [Ruler, 'Super area', `${l.areaSqFt.toLocaleString('en-IN')} sq ft`],
    [CalendarCheck, 'Possession', POSSESSION_LABEL[l.possession]],
    [Compass, 'Facing', `${l.facing} facing`],
    [Sofa, 'Furnishing', FURNISHING_LABEL[l.furnishing]],
    [UserRound, 'Posted by', POSTED_BY_LABEL[l.postedBy]],
  ];
  const img = responsiveSrc(l.mainImage, [400, 640]);

  return (
    <article
      data-testid="result-card"
      data-price={l.price}
      className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-card transition-shadow hover:shadow-lift sm:flex-row"
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-canvas sm:aspect-auto sm:w-[270px] lg:w-[290px]">
        <img
          src={img.src}
          srcSet={img.srcSet}
          sizes="(min-width: 1024px) 290px, (min-width: 640px) 270px, 100vw"
          alt={subtitle}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-ink/75 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur">
            <Camera className="h-3.5 w-3.5" /> {l.photoCount}
          </span>
          {fresh && <span data-allow-colour className="rounded-md bg-accent px-2 py-1 text-[11px] font-bold text-ink">New</span>}
        </div>
        <button
          type="button"
          onClick={onSave}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from shortlist' : 'Shortlist'}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-ink shadow-sm transition-transform hover:scale-105"
        >
          <Heart className={`h-[18px] w-[18px] ${saved ? 'fill-current' : ''}`} />
        </button>
        {l.verified && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-ink shadow-sm">
            <BadgeCheck className="h-3.5 w-3.5" /> Verified
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <h2 className="text-base font-bold leading-snug text-ink">
          <Link href={`/property/${l.slug}`} className="hover:underline focus:outline-none focus-visible:underline">
            {l.title}
          </Link>
        </h2>
        <p className="mt-0.5 flex items-start gap-1 text-sm text-muted">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> <span>{subtitle}</span>
        </p>
        <p data-testid="result-price" className="mt-2 whitespace-nowrap text-xl font-extrabold leading-7 tracking-tight text-ink">
          {formatListingPrice(l)}
          {perSqft > 0 && <span className="ml-2 text-sm font-medium text-muted">₹{perSqft.toLocaleString('en-IN')}/sq ft</span>}
        </p>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-3 md:grid-cols-3">
          {facts.map(([Icon, k, v]) => (
            <div key={k} className="flex min-w-0 items-start gap-2">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
              <div className="min-w-0">
                <dt className="text-[11px] font-medium text-muted">{k}</dt>
                <dd className="text-sm font-semibold leading-tight text-ink">{v}</dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          {l.agent && (
            <div className="flex min-w-0 items-center gap-2.5">
              <img src={l.agent.avatar} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" loading="lazy" />
              <div className="min-w-0 leading-tight">
                <p className="text-sm font-semibold text-ink">
                  {l.postedBy === 'OWNER' ? 'Owner' : l.agent.name}
                  {l.postedBy !== 'OWNER' && (
                    <span className="ml-1.5 inline-flex items-center gap-0.5 text-xs font-medium text-muted">
                      <Star className="h-3 w-3 fill-current" /> {l.agent.rating}
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted">{l.postedBy === 'OWNER' ? 'No brokerage' : l.agent.agencyName}</p>
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCompare}
              aria-pressed={compared}
              aria-label={compared ? 'Remove from compare' : 'Compare'}
              title="Compare"
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${compared ? 'border-ink bg-ink text-white' : 'border-line text-ink hover:border-ink'}`}
            >
              {compared ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </button>
            <a
              href={`https://wa.me/919000072227?text=${encodeURIComponent(`Hi, I'm interested in: ${subtitle} (${formatListingPrice(l)})`)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              title="WhatsApp"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink transition-colors hover:border-ink"
            >
              <MessageCircle className="h-[18px] w-[18px]" />
            </a>
            {showNumber ? (
              <a href="tel:+919000072227" className="flex h-10 items-center gap-1.5 rounded-xl border border-ink px-3 text-sm font-semibold text-ink">
                <Phone className="h-4 w-4" /> +91 90000 72227
              </a>
            ) : (
              <button type="button" onClick={() => setShowNumber(true)} className="flex h-10 items-center gap-1.5 rounded-xl border border-ink px-3 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white">
                <Phone className="h-4 w-4" /> View number
              </button>
            )}
            <button type="button" onClick={onContact} className="btn-gold h-10 !px-4">
              Contact {contactWho}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
