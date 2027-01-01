import { describe, expect, it } from 'vitest';
import { applySearch, parseSearch, serializeSearch, type SearchListing } from '../apps/web/lib/searchListings';

const L = (o: Partial<SearchListing> & { id: string }): SearchListing => ({
  transactionType: 'BUY', propertyType: 'APARTMENT', price: 10_000_000, bedrooms: 2, areaSqFt: 1200,
  verified: true, updatedAt: '2026-08-01T00:00:00.000Z', city: 'Hyderabad', locality: 'Kondapur',
  possession: 'READY', kind: 'RESALE', postedBy: 'AGENT', furnishing: 'SEMI', qualityScore: 80, ...o,
});

const data = [
  L({ id: 'a', price: 8_500_000, bedrooms: 2, areaSqFt: 1100 }),
  L({ id: 'b', price: 14_500_000, bedrooms: 3, areaSqFt: 1850, locality: 'Gachibowli', kind: 'NEW_LAUNCH', possession: 'UNDER_CONSTRUCTION', qualityScore: 95 }),
  L({ id: 'c', price: 32_500_000, bedrooms: 4, areaSqFt: 3400, propertyType: 'VILLA', postedBy: 'OWNER', verified: false, updatedAt: '2026-09-01T00:00:00.000Z' }),
  L({ id: 'd', city: 'Bengaluru', locality: 'Whitefield' }),
  L({ id: 'e', transactionType: 'RENT', price: 45_000 }),
];
const ids = (r: SearchListing[]) => r.map((x) => x.id);

describe('applySearch', () => {
  it('keeps only the chosen transaction type and city', () => {
    expect(ids(applySearch(data, parseSearch('transactionType=BUY&city=Hyderabad')))).toEqual(['b', 'a', 'c']);
  });
  it('filters by budget, BHK (4 means 4+), type and locality text', () => {
    const base = 'transactionType=BUY&city=Hyderabad';
    expect(ids(applySearch(data, parseSearch(`${base}&minPrice=9000000&maxPrice=20000000`)))).toEqual(['b']);
    expect(ids(applySearch(data, parseSearch(`${base}&bhk=2,4`)))).toEqual(['a', 'c']);
    expect(ids(applySearch(data, parseSearch(`${base}&type=VILLA`)))).toEqual(['c']);
    expect(ids(applySearch(data, parseSearch(`${base}&q=gachi`)))).toEqual(['b']);
  });
  it('applies quick pills', () => {
    const base = 'transactionType=BUY&city=Hyderabad';
    expect(ids(applySearch(data, parseSearch(`${base}&pill=NEW_LAUNCH`)))).toEqual(['b']);
    expect(ids(applySearch(data, parseSearch(`${base}&pill=OWNER`)))).toEqual(['c']);
    expect(ids(applySearch(data, parseSearch(`${base}&pill=READY`)))).toEqual(['a', 'c']);
    expect(ids(applySearch(data, parseSearch(`${base}&pill=VERIFIED`)))).toEqual(['b', 'a']);
  });
  it('sorts', () => {
    const base = 'transactionType=BUY&city=Hyderabad';
    expect(ids(applySearch(data, parseSearch(`${base}&sort=price_asc`)))).toEqual(['a', 'b', 'c']);
    expect(ids(applySearch(data, parseSearch(`${base}&sort=price_desc`)))).toEqual(['c', 'b', 'a']);
    expect(ids(applySearch(data, parseSearch(`${base}&sort=newest`)))[0]).toBe('c');
    expect(ids(applySearch(data, parseSearch(`${base}&sort=area_desc`)))).toEqual(['c', 'b', 'a']);
  });
});

describe('parseSearch / serializeSearch', () => {
  it('round-trips and drops defaults', () => {
    const s = parseSearch('transactionType=BUY&city=Bengaluru&bhk=3&sort=price_asc&pill=ALL');
    expect(s.bhk).toEqual([3]);
    expect(serializeSearch(s)).toBe('transactionType=BUY&city=Bengaluru&bhk=3&sort=price_asc');
  });
  it('ignores junk values', () => {
    const s = parseSearch('transactionType=NOPE&bhk=x,2&minPrice=abc&sort=zzz');
    expect(s.transactionType).toBe('BUY');
    expect(s.bhk).toEqual([2]);
    expect(s.minPrice).toBeUndefined();
    expect(s.sort).toBe('relevance');
  });
  it('accepts the homepage locality param as the search text', () => {
    expect(parseSearch('transactionType=BUY&locality=Kondapur').q).toBe('Kondapur');
  });
});
