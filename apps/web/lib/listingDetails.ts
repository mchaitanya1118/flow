import type { PropertySummary } from '@estateflow/types';
import type { Furnishing, ListingKind, Possession, PostedBy, SearchListing } from './searchListings';

/** A listing with the extra details the Buy page shows and filters on. */
export type ResultListing = PropertySummary & SearchListing & { facing: string; photoCount: number };

// Demo data has no possession/facing/etc. yet, so derive stable values from the id until the API provides them.
const hash = (s: string) => s.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const FACINGS = ['East', 'North', 'North-East', 'West', 'South-East'];

export function toResultListing(p: PropertySummary): ResultListing {
  const h = hash(p.id);
  const isNew = p.transactionType === 'NEW_PROJECT';
  const possession: Possession = isNew || h % 3 === 0 ? 'UNDER_CONSTRUCTION' : 'READY';
  const kind: ListingKind = isNew || h % 5 === 0 ? 'NEW_LAUNCH' : 'RESALE';
  const postedBy: PostedBy = kind === 'NEW_LAUNCH' ? 'BUILDER' : h % 4 === 0 ? 'OWNER' : 'AGENT';
  const furnishing: Furnishing = (['FURNISHED', 'SEMI', 'UNFURNISHED'] as const)[h % 3];
  return {
    ...p,
    city: p.location.city,
    locality: p.location.locality,
    possession,
    kind,
    postedBy,
    furnishing,
    facing: FACINGS[h % FACINGS.length],
    photoCount: 6 + (h % 14),
  };
}

export const POSSESSION_LABEL: Record<Possession, string> = { READY: 'Ready to move', UNDER_CONSTRUCTION: 'Under construction' };
export const FURNISHING_LABEL: Record<Furnishing, string> = { FURNISHED: 'Furnished', SEMI: 'Semi-furnished', UNFURNISHED: 'Unfurnished' };
export const POSTED_BY_LABEL: Record<PostedBy, string> = { OWNER: 'Owner', AGENT: 'Agent', BUILDER: 'Builder' };
export const TYPE_LABEL: Record<string, string> = {
  APARTMENT: 'Apartment', VILLA: 'Villa', PENTHOUSE: 'Penthouse', HOUSE: 'Independent house', PLOT: 'Plot', OFFICE: 'Office space', RETAIL: 'Shop', WAREHOUSE: 'Warehouse',
};
