import React from 'react';
import Link from 'next/link';
import { ArrowRight, Building2 } from 'lucide-react';
import { responsiveSrc } from '../../lib/responsiveImage';

interface Project {
  id: string;
  title: string;
  developerName: string;
  location: string;
  startingPrice: number;
  status: string;
  availableUnits: number;
  mainImage: string;
}

const crore = (v: number) => `₹${+(v / 10_000_000).toFixed(2)} Cr`;

/** "New projects in {city}" strip shown between results. */
export function NewProjectsStrip({ city, projects }: { city: string; projects: Project[] }) {
  if (!projects.length) return null;
  return (
    <section data-testid="new-projects-strip" aria-labelledby="np-heading" className="rounded-card bg-ink p-5 text-white sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p data-allow-colour className="text-sm font-semibold text-accent">New projects</p>
          <h2 id="np-heading" className="text-xl font-bold">Launching in {city}</h2>
        </div>
        <Link href="/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-white/80 hover:text-white">
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {projects.map((p) => {
          const img = responsiveSrc(p.mainImage, [320, 480]);
          return (
            <Link key={p.id} href="/projects" className="group flex gap-3 rounded-2xl bg-white/5 p-2.5 ring-1 ring-white/10 transition-colors hover:bg-white/10">
              <img src={img.src} srcSet={img.srcSet} sizes="120px" alt="" loading="lazy" className="h-24 w-28 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 py-0.5">
                <p className="truncate text-sm font-bold">{p.title}</p>
                <p className="flex items-center gap-1 truncate text-xs text-white/65">
                  <Building2 className="h-3 w-3 shrink-0" /> {p.developerName}
                </p>
                <p className="mt-1 truncate text-xs text-white/65">{p.location}</p>
                <p className="mt-1.5 text-sm">
                  from <span data-allow-colour className="font-bold text-accent">{crore(p.startingPrice)}</span>
                  <span className="ml-2 text-xs text-white/60">{p.status}</span>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
