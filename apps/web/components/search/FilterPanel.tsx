'use client';

import React from 'react';
import { SelectMenu } from '../home/SelectMenu';
import type { Furnishing, Possession, PostedBy, SearchState } from '../../lib/searchListings';
import { FURNISHING_LABEL, POSSESSION_LABEL, POSTED_BY_LABEL, TYPE_LABEL } from '../../lib/listingDetails';
import { budgetSteps, formatBudget } from './budget';

interface FilterPanelProps {
  state: SearchState;
  onChange: (patch: Partial<SearchState>) => void;
  onClear: () => void;
  activeCount: number;
  /** Property types present for this transaction type. */
  types: string[];
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const AREA_STEPS = [500, 750, 1000, 1500, 2000, 3000, 5000];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line py-4 first:border-t-0 first:pt-0">
      <legend className="float-left mb-3 w-full text-sm font-bold text-ink">{title}</legend>
      <div className="clear-left">{children}</div>
    </fieldset>
  );
}

function Check<T extends string>({ value, checked, label, onToggle }: { value: T; checked: boolean; label: string; onToggle: (v: T) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-ink">
      <input type="checkbox" checked={checked} onChange={() => onToggle(value)} className="h-4 w-4 rounded border-line accent-ink" />
      {label}
    </label>
  );
}

/** Left-column filters on desktop; the same panel sits in a bottom sheet on phones. */
export function FilterPanel({ state: s, onChange, onClear, activeCount, types }: FilterPanelProps) {
  const steps = budgetSteps(s.transactionType);
  const minOpts = [{ value: '', label: 'No min' }, ...steps.map((v) => ({ value: String(v), label: formatBudget(v, s.transactionType) }))];
  const maxOpts = [{ value: '', label: 'No max' }, ...steps.map((v) => ({ value: String(v), label: formatBudget(v, s.transactionType) }))];
  const areaMin = [{ value: '', label: 'No min' }, ...AREA_STEPS.map((v) => ({ value: String(v), label: `${v.toLocaleString('en-IN')} sq ft` }))];
  const areaMax = [{ value: '', label: 'No max' }, ...AREA_STEPS.map((v) => ({ value: String(v), label: `${v.toLocaleString('en-IN')} sq ft` }))];
  const n = (v: string) => (v === '' ? undefined : Number(v));

  return (
    <div data-testid="search-filters">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-extrabold text-ink">Filters</h2>
        {activeCount > 0 && (
          <button type="button" onClick={onClear} className="text-sm font-semibold text-ink underline underline-offset-2 hover:text-muted">
            Clear all
          </button>
        )}
      </div>

      <Section title="Budget">
        <div className="grid grid-cols-2 gap-2">
          <SelectMenu name="Minimum budget" value={s.minPrice === undefined ? '' : String(s.minPrice)} options={minOpts} onChange={(v) => onChange({ minPrice: n(v) })} buttonClassName="!h-10 !px-3 text-xs" />
          <SelectMenu name="Maximum budget" value={s.maxPrice === undefined ? '' : String(s.maxPrice)} options={maxOpts} onChange={(v) => onChange({ maxPrice: n(v) })} buttonClassName="!h-10 !px-3 text-xs" />
        </div>
      </Section>

      {s.transactionType !== 'COMMERCIAL' && (
        <Section title="Bedrooms">
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((b) => {
              const on = s.bhk.includes(b);
              return (
                <button
                  key={b}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange({ bhk: toggle(s.bhk, b) })}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'}`}
                >
                  {b === 4 ? '4+ BHK' : `${b} BHK`}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {types.length > 1 && (
        <Section title="Property type">
          {types.map((t) => (
            <Check key={t} value={t} checked={s.types.includes(t)} label={TYPE_LABEL[t] || t} onToggle={(v) => onChange({ types: toggle(s.types, v) })} />
          ))}
        </Section>
      )}

      <Section title="Area">
        <div className="grid grid-cols-2 gap-2">
          <SelectMenu name="Minimum area" value={s.minArea === undefined ? '' : String(s.minArea)} options={areaMin} onChange={(v) => onChange({ minArea: n(v) })} buttonClassName="!h-10 !px-3 text-xs" />
          <SelectMenu name="Maximum area" value={s.maxArea === undefined ? '' : String(s.maxArea)} options={areaMax} onChange={(v) => onChange({ maxArea: n(v) })} buttonClassName="!h-10 !px-3 text-xs" />
        </div>
      </Section>

      <Section title="Possession">
        {(Object.keys(POSSESSION_LABEL) as Possession[]).map((v) => (
          <Check key={v} value={v} checked={s.possession.includes(v)} label={POSSESSION_LABEL[v]} onToggle={(x) => onChange({ possession: toggle(s.possession, x) })} />
        ))}
      </Section>

      <Section title="Posted by">
        {(Object.keys(POSTED_BY_LABEL) as PostedBy[]).map((v) => (
          <Check key={v} value={v} checked={s.postedBy.includes(v)} label={POSTED_BY_LABEL[v]} onToggle={(x) => onChange({ postedBy: toggle(s.postedBy, x) })} />
        ))}
      </Section>

      <Section title="Furnishing">
        {(Object.keys(FURNISHING_LABEL) as Furnishing[]).map((v) => (
          <Check key={v} value={v} checked={s.furnishing.includes(v)} label={FURNISHING_LABEL[v]} onToggle={(x) => onChange({ furnishing: toggle(s.furnishing, x) })} />
        ))}
      </Section>
    </div>
  );
}
