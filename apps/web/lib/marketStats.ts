import type { ResultListing } from './listingDetails';

export interface LocalityStat {
  name: string;
  city: string;
  count: number;
  avgPerSqft: number;
}

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
const perSqft = (l: ResultListing) => (l.areaSqFt ? l.price / l.areaSqFt : 0);

/** Localities with listing counts and average ₹/sq ft, busiest first. */
export function localityStats(listings: ResultListing[]): LocalityStat[] {
  const by = new Map<string, ResultListing[]>();
  listings.forEach((l) => by.set(`${l.city}|${l.locality}`, [...(by.get(`${l.city}|${l.locality}`) || []), l]));
  return Array.from(by.values())
    .map((ls) => ({ name: ls[0].locality, city: ls[0].city, count: ls.length, avgPerSqft: avg(ls.map(perSqft)) }))
    .sort((a, b) => b.count - a.count || b.avgPerSqft - a.avgPerSqft);
}

/** Price range, average ₹/sq ft and average price per property type for one city's listings. */
export function cityStats(listings: ResultListing[]) {
  const prices = listings.map((l) => l.price);
  const byType = new Map<string, number[]>();
  listings.forEach((l) => byType.set(l.propertyType, [...(byType.get(l.propertyType) || []), l.price]));
  return {
    count: listings.length,
    min: prices.length ? Math.min(...prices) : 0,
    max: prices.length ? Math.max(...prices) : 0,
    avgPerSqft: avg(listings.map(perSqft)),
    avgByType: Array.from(byType).map(([type, ps]) => ({ type, avg: avg(ps), count: ps.length })).sort((a, b) => b.count - a.count),
    topLocalities: localityStats(listings).slice(0, 3).map((l) => l.name),
  };
}
