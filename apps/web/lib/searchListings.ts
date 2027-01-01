/** Filtering, sorting and URL state for the Buy / Rent / Commercial results page. Pure: no React. */

export type Possession = 'READY' | 'UNDER_CONSTRUCTION';
export type ListingKind = 'RESALE' | 'NEW_LAUNCH';
export type PostedBy = 'OWNER' | 'AGENT' | 'BUILDER';
export type Furnishing = 'FURNISHED' | 'SEMI' | 'UNFURNISHED';

/** The fields the search needs; real listings are mapped to this shape. */
export interface SearchListing {
  id: string;
  transactionType: string;
  propertyType: string;
  price: number;
  bedrooms: number;
  areaSqFt: number;
  verified: boolean;
  updatedAt: string;
  city: string;
  locality: string;
  possession: Possession;
  kind: ListingKind;
  postedBy: PostedBy;
  furnishing: Furnishing;
  qualityScore: number;
}

export const TRANSACTIONS = ['BUY', 'RENT', 'COMMERCIAL', 'NEW_PROJECT'] as const;
export const SORTS = ['relevance', 'price_asc', 'price_desc', 'newest', 'area_desc'] as const;
export const PILLS = ['ALL', 'READY', 'UNDER_CONSTRUCTION', 'NEW_LAUNCH', 'RESALE', 'OWNER', 'VERIFIED'] as const;
export type Sort = (typeof SORTS)[number];
export type Pill = (typeof PILLS)[number];

export interface SearchState {
  transactionType: (typeof TRANSACTIONS)[number];
  city?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  bhk: number[];
  types: string[];
  minArea?: number;
  maxArea?: number;
  possession: Possession[];
  postedBy: PostedBy[];
  furnishing: Furnishing[];
  pill: Pill;
  sort: Sort;
}

const num = (v: string | null) => {
  if (v === null || v.trim() === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};
const list = (v: string | null) => (v ? v.split(',').map((x) => x.trim()).filter(Boolean) : []);
const oneOf = <T extends string>(v: string | null, all: readonly T[], fallback: T): T =>
  (all as readonly string[]).includes(v ?? '') ? (v as T) : fallback;
const subset = <T extends string>(v: string | null, all: readonly T[]) => list(v).filter((x): x is T => (all as readonly string[]).includes(x));

export function parseSearch(query: string | URLSearchParams): SearchState {
  const p = typeof query === 'string' ? new URLSearchParams(query) : query;
  return {
    transactionType: oneOf(p.get('transactionType'), TRANSACTIONS, 'BUY'),
    city: p.get('city') || undefined,
    q: p.get('q') || p.get('locality') || undefined,
    minPrice: num(p.get('minPrice')),
    maxPrice: num(p.get('maxPrice')),
    bhk: list(p.get('bhk')).map(Number).filter((n) => Number.isInteger(n) && n > 0),
    types: list(p.get('type')),
    minArea: num(p.get('minArea')),
    maxArea: num(p.get('maxArea')),
    possession: subset(p.get('possession'), ['READY', 'UNDER_CONSTRUCTION'] as const),
    postedBy: subset(p.get('postedBy'), ['OWNER', 'AGENT', 'BUILDER'] as const),
    furnishing: subset(p.get('furnishing'), ['FURNISHED', 'SEMI', 'UNFURNISHED'] as const),
    pill: oneOf(p.get('pill'), PILLS, 'ALL'),
    sort: oneOf(p.get('sort'), SORTS, 'relevance'),
  };
}

/** Query string for a state, leaving out empty values and defaults. */
export function serializeSearch(s: SearchState): string {
  const p = new URLSearchParams();
  p.set('transactionType', s.transactionType);
  if (s.city) p.set('city', s.city);
  if (s.q) p.set('q', s.q);
  if (s.minPrice !== undefined) p.set('minPrice', String(s.minPrice));
  if (s.maxPrice !== undefined) p.set('maxPrice', String(s.maxPrice));
  if (s.bhk.length) p.set('bhk', s.bhk.join(','));
  if (s.types.length) p.set('type', s.types.join(','));
  if (s.minArea !== undefined) p.set('minArea', String(s.minArea));
  if (s.maxArea !== undefined) p.set('maxArea', String(s.maxArea));
  if (s.possession.length) p.set('possession', s.possession.join(','));
  if (s.postedBy.length) p.set('postedBy', s.postedBy.join(','));
  if (s.furnishing.length) p.set('furnishing', s.furnishing.join(','));
  if (s.pill !== 'ALL') p.set('pill', s.pill);
  if (s.sort !== 'relevance') p.set('sort', s.sort);
  return p.toString().replace(/%2C/g, ',');
}

/** Number of filters the user has set (for the "Filters (n)" button and Clear all). */
export function activeFilterCount(s: SearchState): number {
  return [s.q, s.minPrice, s.maxPrice, s.minArea, s.maxArea].filter((v) => v !== undefined).length +
    s.bhk.length + s.types.length + s.possession.length + s.postedBy.length + s.furnishing.length + (s.pill !== 'ALL' ? 1 : 0);
}

const pillMatch = (l: SearchListing, pill: Pill) => {
  switch (pill) {
    case 'READY': return l.possession === 'READY';
    case 'UNDER_CONSTRUCTION': return l.possession === 'UNDER_CONSTRUCTION';
    case 'NEW_LAUNCH': return l.kind === 'NEW_LAUNCH';
    case 'RESALE': return l.kind === 'RESALE';
    case 'OWNER': return l.postedBy === 'OWNER';
    case 'VERIFIED': return l.verified;
    default: return true;
  }
};

export function applySearch<T extends SearchListing>(items: T[], s: SearchState): T[] {
  const q = s.q?.trim().toLowerCase();
  const out = items.filter((l) => {
    if (l.transactionType !== s.transactionType) return false;
    if (s.city && l.city !== s.city) return false;
    if (q && !`${l.locality} ${l.city}`.toLowerCase().includes(q) && !q.includes(l.locality.toLowerCase())) return false;
    if (s.minPrice !== undefined && l.price < s.minPrice) return false;
    if (s.maxPrice !== undefined && l.price > s.maxPrice) return false;
    if (s.bhk.length && !s.bhk.some((b) => (b >= 4 ? l.bedrooms >= 4 : l.bedrooms === b))) return false;
    if (s.types.length && !s.types.includes(l.propertyType)) return false;
    if (s.minArea !== undefined && l.areaSqFt < s.minArea) return false;
    if (s.maxArea !== undefined && l.areaSqFt > s.maxArea) return false;
    if (s.possession.length && !s.possession.includes(l.possession)) return false;
    if (s.postedBy.length && !s.postedBy.includes(l.postedBy)) return false;
    if (s.furnishing.length && !s.furnishing.includes(l.furnishing)) return false;
    return pillMatch(l, s.pill);
  });
  const by: Record<Sort, (a: T, b: T) => number> = {
    relevance: (a, b) => b.qualityScore - a.qualityScore,
    price_asc: (a, b) => a.price - b.price,
    price_desc: (a, b) => b.price - a.price,
    newest: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
    area_desc: (a, b) => b.areaSqFt - a.areaSqFt,
  };
  return out.sort(by[s.sort]);
}
