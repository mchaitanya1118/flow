/** Budget presets and labels for sale (₹ lakh / crore) and rent (₹ per month). */
const SALE_STEPS = [2_500_000, 5_000_000, 7_500_000, 10_000_000, 15_000_000, 20_000_000, 30_000_000, 50_000_000];
const RENT_STEPS = [10_000, 20_000, 30_000, 50_000, 75_000, 100_000, 200_000];

export const budgetSteps = (transactionType: string) => (transactionType === 'RENT' ? RENT_STEPS : SALE_STEPS);

export function formatBudget(v: number, transactionType: string): string {
  if (transactionType === 'RENT') return v >= 100_000 ? `₹${v / 100_000} L/mo` : `₹${v / 1000}k/mo`;
  return v >= 10_000_000 ? `₹${+(v / 10_000_000).toFixed(2)} Cr` : `₹${v / 100_000} L`;
}

/** Quick budget bands for the top bar and the right column. */
export function budgetBands(transactionType: string): { label: string; min?: number; max?: number }[] {
  if (transactionType === 'RENT')
    return [
      { label: 'Under ₹20k/mo', max: 20_000 },
      { label: '₹20k – 50k/mo', min: 20_000, max: 50_000 },
      { label: '₹50k – 1 L/mo', min: 50_000, max: 100_000 },
      { label: 'Above ₹1 L/mo', min: 100_000 },
    ];
  return [
    { label: 'Under ₹50 L', max: 5_000_000 },
    { label: '₹50 L – 1 Cr', min: 5_000_000, max: 10_000_000 },
    { label: '₹1 – 2 Cr', min: 10_000_000, max: 20_000_000 },
    { label: '₹2 – 5 Cr', min: 20_000_000, max: 50_000_000 },
    { label: 'Above ₹5 Cr', min: 50_000_000 },
  ];
}
