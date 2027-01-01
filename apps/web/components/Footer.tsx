import React from 'react';
import Link from 'next/link';
import { MessageCircle, ShieldCheck } from 'lucide-react';

const columns = [
  {
    title: 'Explore',
    links: [
      { href: '/search?transactionType=BUY', label: 'Buy a home' },
      { href: '/search?transactionType=RENT', label: 'Rent a home' },
      { href: '/projects', label: 'New launches' },
      { href: '/search?transactionType=COMMERCIAL', label: 'Commercial spaces' },
      { href: '/search?locality=Kondapur', label: 'Villas near the IT corridor' },
      { href: '/search?locality=Kokapet', label: 'Kokapet high-rises' },
    ],
  },
  {
    title: 'Tools',
    links: [
      { href: '/mortgage-calculator', label: 'EMI calculator' },
      { href: '/valuation', label: 'Instant valuation' },
      { href: '/resale-trends', label: 'Resale price trends' },
      { href: '/rent-agreement', label: 'Online rent agreement' },
      { href: '/stamp-duty', label: 'Stamp duty calculator' },
      { href: '/nri-desk', label: 'NRI investment desk' },
      { href: '/home-loans', label: 'Home loan eligibility' },
      { href: '/rera-advice', label: 'RERA buyer rights' },
      { href: '/analytics', label: 'Locality analytics' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/contact', label: 'Contact & support' },
      { href: '/saved', label: 'Saved properties' },
      { href: '/guides', label: 'Buyer & seller guides' },
      { href: '/post-property', label: 'Post a free listing' },
      { href: '/legal-advisory', label: 'Privacy & terms' },
    ],
  },
];

export const Footer: React.FC = () => {
  return (
    <footer className="mt-24 w-full bg-ink text-white/70">
      <div className="container-site pb-10 pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-10">
          <div className="max-w-sm space-y-5">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold font-serif text-base font-semibold text-ink">
                E
              </span>
              <span className="font-serif text-2xl font-semibold tracking-tight text-white">
                Estate<span className="text-gold">Flow</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed">
              Verified homes, new launches and commercial spaces across Hyderabad and Bengaluru, with legal checks
              and expert advice at every step.
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-gold">
                <ShieldCheck className="h-3.5 w-3.5" />
                TS-RERA Reg: P02400007890
              </span>
            </div>
            <a
              href="https://wa.me/919000072227"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              Chat on WhatsApp · +91 90000 72227
            </a>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="mb-4 text-sm font-semibold text-white">{col.title}</h2>
                <ul className="space-y-2.5 text-sm">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="transition-colors hover:text-gold">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-16 select-none overflow-hidden whitespace-nowrap font-serif text-[18vw] font-semibold leading-none tracking-tight text-white/[0.04] lg:text-[200px]"
        >
          EstateFlow
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© 2026 EstateFlow Platform Inc. Hyderabad · Bengaluru · Mumbai · NCR</p>
          <div className="flex flex-wrap items-center gap-5">
            <span>TS-RERA compliant</span>
            <span>ISO 27001</span>
            <Link href="/sitemap.xml" className="transition-colors hover:text-white">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
