'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, BarChart3, Calculator, ChevronRight, FileCheck2, Home, IndianRupee, LineChart, MapPin, Search, ShieldCheck, TrendingUp,
} from 'lucide-react';
import { DEMO_PROJECTS } from '../../lib/mockData';
import { TYPE_LABEL, type ResultListing } from '../../lib/listingDetails';
import { localityStats } from '../../lib/marketStats';
import { formatListingPrice } from '../../lib/formatPrice';
import { responsiveSrc } from '../../lib/responsiveImage';

const CITIES = ['Hyderabad', 'Bengaluru'] as const;
const CITY_IMAGE: Record<string, string> = { Hyderabad: '/video/hero-hyderabad.jpg', Bengaluru: '/video/hero-bengaluru.jpg' };

const COPY: Record<string, { crumb: string; lead: string; gold: string; sub: string; noun: string }> = {
  BUY: { crumb: 'Buy', lead: 'Find your', gold: 'dream home', sub: 'Verified homes for sale in Hyderabad and Bengaluru', noun: 'for sale' },
  RENT: { crumb: 'Rent', lead: 'Find your next', gold: 'rental home', sub: 'Verified rentals in Hyderabad and Bengaluru', noun: 'for rent' },
  COMMERCIAL: { crumb: 'Commercial', lead: 'Find the right', gold: 'workspace', sub: 'Offices and shops in Hyderabad and Bengaluru', noun: 'for sale and lease' },
  NEW_PROJECT: { crumb: 'New projects', lead: 'Find your', gold: 'new launch', sub: 'RERA-registered projects in Hyderabad and Bengaluru', noun: 'launching' },
};

const TOOLS = [
  { icon: BarChart3, title: 'Home valuation', text: 'Know the fair value of any home from recent registered sales.', href: '/valuation', cta: 'Try now' },
  { icon: LineChart, title: 'Resale price trends', text: 'Ten years of price movement, locality by locality.', href: '/resale-trends', cta: 'See trends' },
  { icon: MapPin, title: 'Locality insights', text: 'Schools, commute, water and upcoming infrastructure.', href: '/locality-insights', cta: 'Explore' },
  { icon: Calculator, title: 'EMI calculator', text: 'Work out your monthly instalment and total interest.', href: '/mortgage-calculator', cta: 'Calculate' },
  { icon: IndianRupee, title: 'Stamp duty', text: 'Estimate stamp duty and registration charges.', href: '/stamp-duty', cta: 'Estimate' },
  { icon: ShieldCheck, title: 'RERA check', text: 'Confirm a project is registered before you pay.', href: '/rera-check', cta: 'Check now' },
];

const FAQ = [
  ['How do I know a listing is genuine?', 'Listings marked Verified have had ownership documents and the site checked by our team. You can also ask for the sale deed and encumbrance certificate before paying any token amount.'],
  ['What do I pay on top of the price?', 'Plan for stamp duty and registration (set by the state), GST on under-construction homes, society or maintenance deposits, and brokerage if you buy through an agent. Our stamp duty tool gives an estimate.'],
  ['Should I buy new launch or resale?', 'New launches usually cost less per sq ft and come with builder payment plans, but you wait for possession. Resale homes are ready to move into and you can see exactly what you get.'],
  ['How do I check RERA registration?', 'Every project with more than 8 units must be registered with the state RERA. Use our RERA check, or search the project on the state RERA website, before booking.'],
  ['Can you help with a home loan?', 'Yes. Our home loan desk compares offers from several banks and helps with paperwork. Use the EMI calculator to see what fits your budget.'],
];

function CityTabs({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div className="flex gap-2" role="tablist">
      {CITIES.map((c) => (
        <button
          key={c}
          type="button"
          role="tab"
          aria-selected={value === c}
          onClick={() => onChange(c)}
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${value === c ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'}`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function Section({ id, title, sub, right, children }: { id: string; title: string; sub?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section data-testid={id} aria-labelledby={`${id}-h`} className="panel mt-6 !p-5 sm:!p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={`${id}-h`} className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
          {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
        </div>
        {right}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Landing page for Buy / Rent / Commercial before a city is chosen. */
export function BuyHub({ transactionType, listings, defaultCity }: { transactionType: string; listings: ResultListing[]; defaultCity: string }) {
  const router = useRouter();
  const copy = COPY[transactionType] || COPY.BUY;
  const scoped = useMemo(() => listings.filter((l) => l.transactionType === transactionType), [listings, transactionType]);
  const [text, setText] = useState('');
  const [typeTab, setTypeTab] = useState<string | null>(null);
  const [projCity, setProjCity] = useState(defaultCity);
  const [locCity, setLocCity] = useState(defaultCity);

  const href = (city: string, extra: Record<string, string> = {}) => `/search?${new URLSearchParams({ transactionType, city, ...extra }).toString()}`;
  const locs = useMemo(() => localityStats(scoped), [scoped]);
  const types = useMemo(() => Array.from(new Set<string>(scoped.map((l) => l.propertyType))), [scoped]);
  const activeType = typeTab && types.includes(typeTab) ? typeTab : types[0];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    const lower = q.toLowerCase();
    const city = CITIES.find((c) => lower.includes(c.toLowerCase())) ||
      locs.find((l) => lower.includes(l.name.toLowerCase()) || l.name.toLowerCase().includes(lower))?.city ||
      defaultCity;
    const rest = q.replace(new RegExp(`,?\\s*${city}\\s*$`, 'i'), '').trim();
    router.push(href(city, rest && rest.toLowerCase() !== city.toLowerCase() ? { q: rest } : {}));
  };

  return (
    <div className="bg-canvas pb-16 text-ink">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <img src={CITY_IMAGE[defaultCity]} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/30 via-ink/40 to-ink/80" />
        <div className="container-site py-10 sm:py-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-white/70">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white"><Home className="h-3.5 w-3.5" /> Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span aria-current="page" className="text-white">{copy.crumb}</span>
          </nav>
          <div className="mx-auto mt-6 max-w-2xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {copy.lead} <span data-allow-colour className="text-accent">{copy.gold}</span>
            </h1>
            <p className="mt-3 text-white/80">{copy.sub}</p>
            <form data-testid="hub-search" role="search" onSubmit={submit} className="mt-6 flex gap-2 rounded-2xl bg-white p-2 text-ink shadow-lift">
              <label className="flex min-w-0 flex-1 items-center gap-2 px-2">
                <Search className="h-5 w-5 shrink-0 text-muted" />
                <span className="sr-only">City or locality</span>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search city or locality" className="h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted focus:outline-none" />
              </label>
              <button type="submit" className="btn-gold h-11 shrink-0 !px-5 sm:!px-7">Search</button>
            </form>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wide text-white/70"><TrendingUp className="h-3.5 w-3.5" /> Trending</span>
              {locs.slice(0, 5).map((l) => (
                <Link key={`${l.city}-${l.name}`} href={href(l.city, { q: l.name })} className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 font-medium backdrop-blur hover:bg-white/20">
                  {l.name}, {l.city}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container-site">
        {/* Cities */}
        <Section id="hub-cities" title={`Homes ${copy.noun} by city`} sub="Pick a city to see every verified listing.">
          <div className="grid gap-4 sm:grid-cols-2">
            {CITIES.map((c) => {
              const ls = scoped.filter((l) => l.city === c);
              const from = ls.length ? Math.min(...ls.map((l) => l.price)) : 0;
              return (
                <Link key={c} data-testid="city-tile" href={href(c)} className="group relative isolate flex h-44 flex-col justify-end overflow-hidden rounded-2xl p-5 text-white sm:h-52">
                  <img src={CITY_IMAGE[c]} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
                  <p className="text-2xl font-extrabold">{c}</p>
                  <p className="mt-1 text-sm text-white/80">
                    {ls.length} {ls.length === 1 ? 'home' : 'homes'}
                    {from ? <> · from <span data-allow-colour className="font-semibold text-accent">{formatListingPrice({ price: from, transactionType })}</span></> : null}
                  </p>
                  <span className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur transition-colors group-hover:bg-white group-hover:text-ink">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </Section>

        {/* Property types */}
        {types.length > 0 && (
          <Section id="type-links" title={`Residential and commercial ${copy.noun}`} sub="Browse by the kind of home you want.">
            <div className="flex flex-wrap gap-2" role="tablist">
              {types.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={activeType === t}
                  onClick={() => setTypeTab(t)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${activeType === t ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'}`}
                >
                  {TYPE_LABEL[t] || t}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {CITIES.flatMap((c) => {
                const n = scoped.filter((l) => l.city === c && l.propertyType === activeType).length;
                const bhks = Array.from(new Set(scoped.filter((l) => l.city === c && l.propertyType === activeType && l.bedrooms > 0).map((l) => Math.min(l.bedrooms, 4)))).sort();
                return [
                  <Link key={`${c}-all`} href={href(c, { type: activeType })} className="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-sm font-semibold text-ink hover:border-ink">
                    <span>{TYPE_LABEL[activeType] || activeType}s in {c} <span className="font-normal text-muted">({n})</span></span>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </Link>,
                  ...bhks.slice(0, 3).map((b) => (
                    <Link key={`${c}-${b}`} href={href(c, { type: activeType, bhk: String(b) })} className="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-sm text-ink hover:border-ink">
                      <span>{b === 4 ? '4+' : b} BHK in {c}</span>
                      <ChevronRight className="h-4 w-4 text-muted" />
                    </Link>
                  )),
                ];
              })}
            </div>
          </Section>
        )}

        {/* Featured projects */}
        <Section id="featured-projects" title="Featured projects" sub="RERA-registered launches from established builders." right={<CityTabs value={projCity} onChange={setProjCity} />}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_PROJECTS.filter((p) => p.city === projCity).map((p) => {
              const img = responsiveSrc(p.mainImage, [400, 640]);
              return (
                <article key={p.id} className="overflow-hidden rounded-2xl border border-line bg-white">
                  <img src={img.src} srcSet={img.srcSet} sizes="(min-width: 1024px) 280px, 50vw" alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <div className="p-4">
                    <h3 className="font-bold leading-snug text-ink">{p.title}</h3>
                    <p className="mt-0.5 text-sm text-muted">{p.location}</p>
                    <p className="mt-2 text-sm">from <span className="font-extrabold text-ink">{formatListingPrice({ price: p.startingPrice, transactionType: 'BUY' })}</span> · <span className="text-muted">{p.status}</span></p>
                    <Link href="/projects" className="btn-gold mt-3 h-10 w-full">View details</Link>
                  </div>
                </article>
              );
            })}
          </div>
          <Link href="/projects" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ink hover:underline">
            View all projects in {projCity} <ArrowRight className="h-4 w-4" />
          </Link>
        </Section>

        {/* Localities */}
        <Section id="hub-localities" title="Best localities to buy" sub="Compare average prices and supply across neighbourhoods." right={<CityTabs value={locCity} onChange={setLocCity} />}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {locs.filter((l) => l.city === locCity).slice(0, 8).map((l) => (
              <Link key={l.name} href={href(l.city, { q: l.name })} className="rounded-2xl border border-line p-4 transition-colors hover:border-ink">
                <p className="flex items-center gap-1.5 font-bold text-ink"><MapPin className="h-4 w-4 text-muted" /> {l.name}</p>
                <div className="mt-3 flex justify-between text-xs text-muted">
                  <span>Avg price</span>
                  <span>Listings</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-ink">
                  <span>{transactionType === 'RENT' ? '—' : `₹${l.avgPerSqft.toLocaleString('en-IN')}/sq ft`}</span>
                  <span>{l.count}</span>
                </div>
              </Link>
            ))}
          </div>
        </Section>

        {/* Tools */}
        <Section id="hub-tools" title="Tools to help you buy smarter" sub="Free, data-backed tools from our research desk.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((t) => (
              <div key={t.title} className="flex flex-col rounded-2xl border border-line p-5">
                <span data-allow-colour className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-ink"><t.icon className="h-5 w-5" /></span>
                <h3 className="mt-3 font-bold text-ink">{t.title}</h3>
                <p className="mt-1 flex-1 text-sm text-muted">{t.text}</p>
                <Link href={t.href} className="btn-primary mt-4 h-10">{t.cta} <ArrowRight className="h-4 w-4" /></Link>
              </div>
            ))}
          </div>
        </Section>

        {/* FAQ */}
        <Section id="hub-faq" title="Buying a home: common questions">
          <div className="divide-y divide-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-1 font-semibold text-ink">
                  {q}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted"><FileCheck2 className="h-3.5 w-3.5" /> General guidance, not legal advice.</p>
        </Section>
      </div>
    </div>
  );
}
