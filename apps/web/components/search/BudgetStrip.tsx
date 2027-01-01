import React from 'react';
import { MapPin, Wallet } from 'lucide-react';

interface BudgetStripProps {
  city: string;
  bands: { label: string; min?: number; max?: number }[];
  localities: { name: string; count: number }[];
  onBand: (band: { min?: number; max?: number }) => void;
  onLocality: (name: string) => void;
}

/** Shown between results: budget tiles and popular localities for the city. */
export function BudgetStrip({ city, bands, localities, onBand, onLocality }: BudgetStripProps) {
  return (
    <section data-testid="budget-strip" aria-labelledby="bs-heading" className="panel !p-5 sm:!p-6">
      <h2 id="bs-heading" className="text-lg font-bold text-ink">Homes in {city} by budget</h2>
      <p className="mt-0.5 text-sm text-muted">Jump straight to the price range that suits you.</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
        {bands.map((b) => (
          <button key={b.label} type="button" onClick={() => onBand(b)} className="group flex items-center gap-2.5 rounded-xl border border-line p-3 text-left transition-colors hover:border-ink">
            <span data-allow-colour className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-ink">
              <Wallet className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-ink">{b.label}</span>
          </button>
        ))}
      </div>
      {localities.length > 1 && (
        <>
          <h3 className="mt-5 text-sm font-bold text-ink">Popular localities</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {localities.slice(0, 10).map((l) => (
              <button key={l.name} type="button" onClick={() => onLocality(l.name)} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink">
                <MapPin className="h-3 w-3 text-muted" /> {l.name} <span className="font-normal text-muted">({l.count})</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
