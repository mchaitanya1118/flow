'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpDown, BedDouble, Building, ChevronRight, Home, IndianRupee, Phone, Search, SearchX, SlidersHorizontal } from 'lucide-react';
import { DEMO_PROJECTS, DEMO_PROPERTIES } from '../../lib/mockData';
import { activeFilterCount, applySearch, parseSearch, PILLS, serializeSearch, type Pill, type SearchState, type Sort } from '../../lib/searchListings';
import { toResultListing, TYPE_LABEL, type ResultListing } from '../../lib/listingDetails';
import { CityDropdown } from '../../components/home/CityDropdown';
import { SelectMenu } from '../../components/home/SelectMenu';
import { Dialog } from '../../components/home/Dialog';
import { LeadDialog } from '../../components/home/LeadDialog';
import { EnquiryForm } from '../../components/home/EnquiryForm';
import { CompareModal } from '../../components/home/CompareModal';
import { ResultCard } from '../../components/search/ResultCard';
import { FilterPanel } from '../../components/search/FilterPanel';
import { NewProjectsStrip } from '../../components/search/NewProjectsStrip';
import { BudgetStrip } from '../../components/search/BudgetStrip';
import { BuyHub } from '../../components/search/BuyHub';
import { cityStats } from '../../lib/marketStats';
import { budgetBands } from '../../components/search/budget';
import { formatListingPrice } from '../../lib/formatPrice';

const CITIES = ['Hyderabad', 'Bengaluru'] as const;
type City = (typeof CITIES)[number];
const PAGE = 12;
const ALL_LISTINGS: ResultListing[] = DEMO_PROPERTIES.map(toResultListing);

const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest first' },
  { value: 'area_desc', label: 'Area: largest first' },
];
const PILL_LABEL: Record<Pill, string> = {
  ALL: 'All', READY: 'Ready to move', UNDER_CONSTRUCTION: 'Under construction', NEW_LAUNCH: 'New launch',
  RESALE: 'Resale', OWNER: 'Owner listed', VERIFIED: 'Verified only',
};
const PAGE_COPY: Record<string, { crumb: string; heading: (c: string) => string }> = {
  BUY: { crumb: 'Buy', heading: (c) => `Homes for sale in ${c}` },
  RENT: { crumb: 'Rent', heading: (c) => `Homes for rent in ${c}` },
  COMMERCIAL: { crumb: 'Commercial', heading: (c) => `Commercial property in ${c}` },
  NEW_PROJECT: { crumb: 'New projects', heading: (c) => `New projects in ${c}` },
};

function SearchPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const state = useMemo(() => parseSearch(params.toString()), [params]);
  const city = (CITIES as readonly string[]).includes(state.city ?? '') ? (state.city as City) : undefined;

  const [shown, setShown] = useState(PAGE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [contact, setContact] = useState<ResultListing | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [compared, setCompared] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [query, setQuery] = useState(state.q ?? '');

  const update = useCallback(
    (patch: Partial<SearchState>) => {
      const next = serializeSearch({ ...state, ...patch });
      router.replace(`${pathname}?${next}`, { scroll: false });
    },
    [state, router, pathname],
  );

  // The city last picked (homepage or here) leads on the hub page.
  const [homeCity, setHomeCity] = useState<City>('Hyderabad');
  const [summaryOpen, setSummaryOpen] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem('estateflow_city');
    if ((CITIES as readonly string[]).includes(stored ?? '')) setHomeCity(stored as City);
  }, []);

  useEffect(() => {
    setSaved(JSON.parse(localStorage.getItem('estateflow_shortlist') || '[]'));
  }, []);
  useEffect(() => setQuery(state.q ?? ''), [state.q]);
  useEffect(() => setShown(PAGE), [params]);

  const results = useMemo(() => (city ? applySearch(ALL_LISTINGS, state) : []), [state, city]);
  const inScope = useMemo(() => ALL_LISTINGS.filter((l) => l.transactionType === state.transactionType && l.city === city), [state.transactionType, city]);
  const types = useMemo(() => Array.from(new Set<string>(inScope.map((l) => l.propertyType))), [inScope]);
  const localities = useMemo(() => {
    const m = new Map<string, number>();
    inScope.forEach((l) => m.set(l.locality, (m.get(l.locality) || 0) + 1));
    return Array.from(m).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [inScope]);
  const projects = useMemo(() => DEMO_PROJECTS.filter((p) => p.city === city), [city]);
  const stats = useMemo(() => cityStats(inScope), [inScope]);
  const bands = budgetBands(state.transactionType);
  const count = activeFilterCount(state);
  const copy = PAGE_COPY[state.transactionType];

  const changeCity = (c: City) => {
    localStorage.setItem('estateflow_city', c);
    update({ city: c, q: undefined });
  };
  const clearAll = () =>
    update({ q: undefined, minPrice: undefined, maxPrice: undefined, minArea: undefined, maxArea: undefined, bhk: [], types: [], possession: [], postedBy: [], furnishing: [], pill: 'ALL' });
  const toggleSave = (id: string) =>
    setSaved((list) => {
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      localStorage.setItem('estateflow_shortlist', JSON.stringify(next));
      return next;
    });
  const toggleCompare = (id: string) => setCompared((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length >= 3 ? list : [...list, id]));

  const bandValue = bands.findIndex((b) => b.min === state.minPrice && b.max === state.maxPrice);
  const bhkValue = state.bhk.length === 1 ? String(state.bhk[0]) : state.bhk.length ? 'multi' : '';
  const typeValue = state.types.length === 1 ? state.types[0] : state.types.length ? 'multi' : '';

  if (!city) return <BuyHub transactionType={state.transactionType} listings={ALL_LISTINGS} defaultCity={homeCity} />;
  const priceOf = (v: number) => formatListingPrice({ price: v, transactionType: state.transactionType });

  const visible = results.slice(0, shown);
  const filterPanel = <FilterPanel state={state} onChange={update} onClear={clearAll} activeCount={count} types={types} />;

  return (
    <div className="min-h-screen bg-canvas pb-16 text-ink">
      {/* Sticky search + filter bar */}
      <div className="sticky top-[65px] z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-site flex flex-col gap-2 py-3 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 gap-2">
            <CityDropdown testId="city-switch" value={city} options={CITIES} onChange={changeCity} className="" />
            <form
              role="search"
              className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3 focus-within:border-ink"
              onSubmit={(e) => {
                e.preventDefault();
                update({ q: query.trim() || undefined });
              }}
            >
              <Search className="h-4 w-4 shrink-0 text-muted" />
              <label className="sr-only" htmlFor="search-q">Locality</label>
              <input
                id="search-q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onBlur={() => query.trim() !== (state.q ?? '') && update({ q: query.trim() || undefined })}
                placeholder={`Search locality in ${city}`}
                className="h-12 min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none"
              />
            </form>
          </div>
          <div className="hidden gap-2 lg:flex">
            <SelectMenu
              name="Budget"
              icon={IndianRupee}
              value={bandValue >= 0 ? String(bandValue) : state.minPrice !== undefined || state.maxPrice !== undefined ? 'custom' : ''}
              options={[{ value: '', label: 'Any budget' }, ...bands.map((b, i) => ({ value: String(i), label: b.label })), ...(bandValue < 0 && (state.minPrice !== undefined || state.maxPrice !== undefined) ? [{ value: 'custom', label: 'Custom' }] : [])]}
              onChange={(v) => (v === '' ? update({ minPrice: undefined, maxPrice: undefined }) : v !== 'custom' && update({ minPrice: bands[+v].min, maxPrice: bands[+v].max }))}
              buttonText={bandValue >= 0 ? bands[bandValue].label : state.minPrice !== undefined || state.maxPrice !== undefined ? 'Custom budget' : 'Budget'}
              active={state.minPrice !== undefined || state.maxPrice !== undefined}
            />
            {state.transactionType !== 'COMMERCIAL' && (
              <SelectMenu
                name="Bedrooms"
                icon={BedDouble}
                value={bhkValue}
                options={[{ value: '', label: 'Any BHK' }, { value: '1', label: '1 BHK' }, { value: '2', label: '2 BHK' }, { value: '3', label: '3 BHK' }, { value: '4', label: '4+ BHK' }, ...(bhkValue === 'multi' ? [{ value: 'multi', label: `${state.bhk.join(', ')} BHK` }] : [])]}
                onChange={(v) => v !== 'multi' && update({ bhk: v ? [Number(v)] : [] })}
                buttonText={state.bhk.length ? `${state.bhk.map((b) => (b >= 4 ? '4+' : b)).join(', ')} BHK` : 'BHK'}
                active={state.bhk.length > 0}
              />
            )}
            {types.length > 1 && (
              <SelectMenu
                name="Property type"
                icon={Building}
                value={typeValue}
                options={[{ value: '', label: 'All types' }, ...types.map((t) => ({ value: t, label: TYPE_LABEL[t] || t })), ...(typeValue === 'multi' ? [{ value: 'multi', label: `${state.types.length} types` }] : [])]}
                onChange={(v) => v !== 'multi' && update({ types: v ? [v] : [] })}
                buttonText={state.types.length === 1 ? TYPE_LABEL[state.types[0]] : state.types.length ? `${state.types.length} types` : 'Property type'}
                active={state.types.length > 0}
              />
            )}
          </div>
        </div>
      </div>

      <div className="container-site pt-5">
        {/* Breadcrumb, heading, count, sort */}
        <nav data-testid="breadcrumb" aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-ink"><Home className="h-3.5 w-3.5" /> Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>{copy.crumb}</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span aria-current="page" className="font-medium text-ink">{city}</span>
        </nav>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{copy.heading(city)}</h1>
            <p data-testid="result-count" className="mt-1 text-sm text-muted">
              Showing <span className="font-semibold text-ink">{results.length}</span> {results.length === 1 ? 'home' : 'homes'}
              {state.q ? <> matching “{state.q}”</> : null} · updated today
            </p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters{count ? ` (${count})` : ''}
            </button>
            <SelectMenu
              name="Sort"
              icon={ArrowUpDown}
              buttonTestId="sort"
              value={state.sort}
              options={SORT_OPTIONS}
              onChange={(v) => update({ sort: v })}
              className="flex-1 sm:flex-none"
              buttonClassName="!h-11 border border-line !bg-white sm:min-w-[210px]"
            />
          </div>
        </div>

        {stats.count > 0 && (
          <div data-testid="city-summary" className="mt-3 max-w-4xl text-sm leading-relaxed text-muted">
            <p className={summaryOpen ? '' : 'line-clamp-2'}>
              {city} has <span className="font-semibold text-ink">{stats.count}</span> verified {copy.crumb === 'Rent' ? 'rentals' : 'listings'} on EstateFlow, priced from{' '}
              <span className="font-semibold text-ink">{priceOf(stats.min)}</span> to <span className="font-semibold text-ink">{priceOf(stats.max)}</span>.
              {state.transactionType !== 'RENT' && stats.avgPerSqft > 0 && <> The average asking price is <span className="font-semibold text-ink">₹{stats.avgPerSqft.toLocaleString('en-IN')}/sq ft</span>.</>}{' '}
              {stats.avgByType.map((t, i) => (
                <React.Fragment key={t.type}>
                  {i === 0 ? 'On average, ' : ', '}
                  {(TYPE_LABEL[t.type] || t.type).toLowerCase()}s cost {priceOf(t.avg)}
                </React.Fragment>
              ))}
              . {stats.topLocalities.join(', ')} have the most homes listed right now. Prices are asking prices from live listings and change daily.
            </p>
            <button type="button" onClick={() => setSummaryOpen((o) => !o)} className="mt-1 text-sm font-semibold text-ink underline underline-offset-2">
              {summaryOpen ? 'Read less' : 'Read more'}
            </button>
          </div>
        )}

        {/* Quick pills */}
        <div data-testid="quick-pills" className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {PILLS.map((p) => {
            const on = state.pill === p;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={on}
                onClick={() => update({ pill: p })}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'}`}
              >
                {PILL_LABEL[p]}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="panel sticky top-[150px] max-h-[calc(100vh-170px)] overflow-y-auto !p-5 dialog-scroll">{filterPanel}</div>
          </aside>

          <main className="min-w-0 space-y-4">
            {results.length === 0 ? (
              <div className="panel flex flex-col items-center gap-3 !py-14 text-center">
                <SearchX className="h-10 w-10 text-muted" />
                <h2 className="text-lg font-bold">No homes match these filters</h2>
                <p className="max-w-sm text-sm text-muted">Try a wider budget or fewer filters. New homes are added every day.</p>
                <button type="button" onClick={clearAll} className="btn-primary mt-2">Clear all filters</button>
              </div>
            ) : (
              visible.map((l, i) => (
                <React.Fragment key={l.id}>
                  <ResultCard
                    listing={l}
                    eager={i < 2}
                    saved={saved.includes(l.id)}
                    compared={compared.includes(l.id)}
                    onSave={() => toggleSave(l.id)}
                    onCompare={() => toggleCompare(l.id)}
                    onContact={() => setContact(l)}
                  />
                  {i === Math.min(3, visible.length - 1) && <NewProjectsStrip city={city} projects={projects} />}
                  {i === Math.min(7, visible.length - 1) && (
                    <BudgetStrip
                      city={city}
                      bands={bands}
                      localities={localities}
                      onBand={(band) => update({ minPrice: band.min, maxPrice: band.max })}
                      onLocality={(name) => update({ q: name })}
                    />
                  )}
                </React.Fragment>
              ))
            )}
            {shown < results.length && (
              <div className="pt-2 text-center">
                <button type="button" data-testid="show-more" onClick={() => setShown((n) => n + PAGE)} className="btn-secondary">
                  Show more homes ({results.length - shown} more)
                </button>
              </div>
            )}
          </main>

        </div>
      </div>

      {/* Compare bar */}
      {compared.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
          <div className="flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-lift">
            <span>{compared.length} of 3 selected</span>
            <button type="button" onClick={() => setCompared([])} className="text-white/70 underline hover:text-white">Clear</button>
            <button type="button" disabled={compared.length < 2} onClick={() => setShowCompare(true)} className="btn-gold h-9 !px-4 disabled:opacity-50">
              Compare now
            </button>
          </div>
        </div>
      )}

      {filtersOpen && (
        <Dialog labelledBy="filters-title" onClose={() => setFiltersOpen(false)} size="sm:max-w-md">
          <h2 id="filters-title" className="sr-only">Filters</h2>
          <div className="dialog-scroll min-h-0 overflow-y-auto overscroll-contain p-5 pt-8">{filterPanel}</div>
          <div className="border-t border-line bg-white p-4">
            <button type="button" onClick={() => setFiltersOpen(false)} className="btn-primary w-full">
              Show {results.length} {results.length === 1 ? 'home' : 'homes'}
            </button>
          </div>
        </Dialog>
      )}

      {contact && (
        <LeadDialog
          titleId="contact-title"
          icon={Phone}
          eyebrow={`${contact.locality}, ${contact.city}`}
          title={`${formatListingPrice(contact)} · ${contact.bedrooms ? `${contact.bedrooms} BHK ` : ''}${(TYPE_LABEL[contact.propertyType] || 'property').toLowerCase()}`}
          intro={`${contact.areaSqFt.toLocaleString('en-IN')} sq ft in ${contact.locality}. Share your number and the ${contact.postedBy === 'OWNER' ? 'owner' : 'agent'} will call you back.`}
          formTitle={`Contact the ${contact.postedBy === 'OWNER' ? 'owner' : contact.postedBy === 'BUILDER' ? 'builder' : 'agent'}`}
          onClose={() => setContact(null)}
        >
          <EnquiryForm
            source={`SEARCH_${state.transactionType}`}
            propertyId={contact.id}
            message={`Interested in ${contact.title} (${contact.locality}, ${contact.city})`}
            submitLabel="Request a call back"
            options={{ label: 'I would like to', values: ['Visit the home', 'Get more photos', 'Negotiate price'] }}
            successTitle="Request sent"
            onDone={() => setContact(null)}
          />
        </LeadDialog>
      )}

      {showCompare && <CompareModal properties={ALL_LISTINGS.filter((l) => compared.includes(l.id))} onClose={() => setShowCompare(false)} />}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SearchPageContent />
    </Suspense>
  );
}
