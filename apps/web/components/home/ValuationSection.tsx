'use client';

import React from 'react';
import { ArrowRight, BarChart3, Check } from 'lucide-react';
import { formatNumber } from '@estateflow/ui';

type City = 'Hyderabad' | 'Bengaluru';

export interface ValuationSectionProps {
  selectedCity: City;
  aiLocality: string;
  setAiLocality: (v: string) => void;
  aiBhk: number;
  setAiBhk: (v: number) => void;
  aiSqft: number;
  setAiSqft: (v: number) => void;
  estimatedValue: number;
  projected1YrAppreciation: number;
  estimatedMonthlyRent: number;
  onRequestReport: () => void;
}

const LOCALITIES: Record<City, { value: string; label: string }[]> = {
  Bengaluru: [
    { value: 'indiranagar', label: 'Indiranagar' },
    { value: 'whitefield', label: 'Whitefield' },
    { value: 'koramangala', label: 'Koramangala' },
    { value: 'sadashivnagar', label: 'Sadashivnagar' },
  ],
  Hyderabad: [
    { value: 'kokapet', label: 'Kokapet Neopolis' },
    { value: 'financial_district', label: 'Financial District' },
    { value: 'jubilee_hills', label: 'Jubilee Hills' },
    { value: 'kondapur', label: 'Kondapur' },
  ],
};

const fieldClass =
  'w-full rounded-xl border border-line bg-canvas px-3.5 py-3 text-sm text-ink focus:border-ink/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/40';

export function ValuationSection({
  selectedCity,
  aiLocality,
  setAiLocality,
  aiBhk,
  setAiBhk,
  aiSqft,
  setAiSqft,
  estimatedValue,
  projected1YrAppreciation,
  estimatedMonthlyRent,
  onRequestReport,
}: ValuationSectionProps) {
  return (
    <section className="py-20 sm:py-28" aria-labelledby="valuation-heading">
      <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="max-w-lg space-y-5">
          <p className="eyebrow">Instant valuation</p>
          <h2 id="valuation-heading" className="h-section">
            What is your home worth today?
          </h2>
          <p className="text-base leading-relaxed text-muted">
            Get a fair-value estimate for any home in {selectedCity} in seconds, based on recent registered sales
            and live listings nearby.
          </p>
          <ul className="space-y-3 text-sm text-ink/80">
            {['Based on registered sale prices', 'Rental yield and 1-year outlook', 'Free detailed report by email'].map(
              (item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-tint">
                    <Check className="h-3.5 w-3.5 text-gold-deep" />
                  </span>
                  {item}
                </li>
              )
            )}
          </ul>
        </div>

        <div className="card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink">
              <BarChart3 className="h-5 w-5 text-gold" />
            </span>
            <div>
              <p className="text-base font-semibold text-ink">Valuation estimate</p>
              <p className="text-sm text-muted">{selectedCity}</p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">Locality</span>
              <select value={aiLocality} onChange={(e) => setAiLocality(e.target.value)} className={fieldClass}>
                {LOCALITIES[selectedCity].map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">Bedrooms</span>
                <select value={aiBhk} onChange={(e) => setAiBhk(Number(e.target.value))} className={fieldClass}>
                  <option value={2}>2 BHK</option>
                  <option value={3}>3 BHK</option>
                  <option value={4}>4 BHK</option>
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">Area (sq ft)</span>
                <input
                  type="number"
                  min={200}
                  value={aiSqft}
                  onChange={(e) => setAiSqft(Number(e.target.value))}
                  className={fieldClass}
                />
              </label>
            </div>

            <div className="rounded-2xl bg-ink p-5 text-white">
              <p className="text-sm text-white/60">Estimated fair value</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-gold sm:text-4xl">
                ₹{(estimatedValue / 10000000).toFixed(2)} Cr
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-sm">
                <div>
                  <p className="text-white/60">1-year outlook</p>
                  <p className="font-medium">+₹{(projected1YrAppreciation / 100000).toFixed(1)} L (12.5%)</p>
                </div>
                <div>
                  <p className="text-white/60">Est. monthly rent</p>
                  <p className="font-medium">₹{formatNumber(estimatedMonthlyRent)}</p>
                </div>
              </div>
            </div>

            <button type="button" onClick={onRequestReport} className="btn-primary w-full">
              Get the full report
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
