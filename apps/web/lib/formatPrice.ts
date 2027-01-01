const CRORE = 10_000_000;
const LAKH = 100_000;

const trim = (n: number) => n.toFixed(2).replace(/\.?0+$/, '');

/**
 * Indian-style listing price. Rentals, and commercial listings under ₹1 Cr
 * (leases, priced per month), are shown per month.
 */
export function formatListingPrice(p: { price: number; transactionType: string }): string {
  const monthly = p.transactionType === 'RENT' || (p.transactionType === 'COMMERCIAL' && p.price < CRORE);
  if (monthly) {
    return p.price < LAKH ? `₹${Math.round(p.price / 1000)}k/mo` : `₹${(p.price / LAKH).toFixed(2)} L/mo`;
  }
  return p.price >= CRORE ? `₹${(p.price / CRORE).toFixed(2)} Cr` : `₹${trim(p.price / LAKH)} L`;
}
