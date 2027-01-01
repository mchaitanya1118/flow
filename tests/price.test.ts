import { describe, expect, it } from 'vitest';
import { formatListingPrice } from '../apps/web/lib/formatPrice';

describe('formatListingPrice', () => {
  it('shows sale prices in crore', () => {
    expect(formatListingPrice({ price: 14500000, transactionType: 'BUY' })).toBe('₹1.45 Cr');
  });
  it('shows sale prices under a crore in lakh', () => {
    expect(formatListingPrice({ price: 8500000, transactionType: 'BUY' })).toBe('₹85 L');
  });
  it('shows small rents in thousands per month', () => {
    expect(formatListingPrice({ price: 45000, transactionType: 'RENT' })).toBe('₹45k/mo');
  });
  it('shows commercial leases per month, not as a tiny crore sale price', () => {
    expect(formatListingPrice({ price: 185000, transactionType: 'COMMERCIAL' })).toBe('₹1.85 L/mo');
  });
  it('keeps commercial sales of a crore or more in crore', () => {
    expect(formatListingPrice({ price: 42000000, transactionType: 'COMMERCIAL' })).toBe('₹4.20 Cr');
  });
});
