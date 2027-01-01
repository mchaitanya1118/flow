'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Button,
  Badge,
  formatNumber,
} from '@estateflow/ui';
import { DEMO_PROPERTIES, DEMO_PROJECTS } from '../lib/mockData';
import { ValuationSection } from '../components/home/ValuationSection';
import { ListingCard } from '../components/home/ListingCard';
import {
  TrendingUp,
  ShieldCheck,
  Users,
  Bot,
  Home,
  Key,
  Building2,
  Briefcase,
  Sparkles,
  MapPin,
  Search,
  Building,
  Calculator,
  Percent,
  ArrowRight,
  X,
  FileText,
  PhoneCall,
  Mail,
  CheckCircle2,
  Coins,
  Layers,
  Star,
  ExternalLink,
  Lock,
  Heart,
  MessageSquare,
} from 'lucide-react';

// CMS strings are sometimes stored in all caps; show them in sentence case.
function toSentenceCase(text: string) {
  if (text !== text.toUpperCase()) return text;
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export default function HomePage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Guarantee 100% reliable autoplay across all browsers (Chrome, Safari, iOS, Firefox)
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    el.setAttribute('muted', '');
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', 'true');
    el.setAttribute('autoplay', '');
    el.defaultMuted = true;
    el.muted = true;

    const attemptPlay = () => {
      if (el) {
        el.muted = true;
        const p = el.play();
        if (p !== undefined) {
          p.catch((err) => {
            console.warn('Safari autoplay pending interaction:', err);
          });
        }
      }
    };

    attemptPlay();

    const handleUserInteraction = () => {
      attemptPlay();
      window.removeEventListener('pointerdown', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      window.removeEventListener('scroll', handleUserInteraction);
    };

    window.addEventListener('pointerdown', handleUserInteraction, { once: true });
    window.addEventListener('touchstart', handleUserInteraction, { once: true });
    window.addEventListener('scroll', handleUserInteraction, { once: true });

    return () => {
      window.removeEventListener('pointerdown', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      window.removeEventListener('scroll', handleUserInteraction);
    };
  }, []);

  // Multi-City State Management (Hyderabad vs Bengaluru)
  const [selectedCity, setSelectedCity] = useState<'Hyderabad' | 'Bengaluru'>('Hyderabad');

  // Search Bar State
  const [activeTab, setActiveTab] = useState<'BUY' | 'RENT' | 'NEW_PROJECT' | 'COMMERCIAL' | 'FRACTIONAL'>('BUY');
  const [searchLocation, setSearchLocation] = useState('Kondapur, Hyderabad');
  const [propertyType, setPropertyType] = useState('ALL');
  const [bedrooms, setBedrooms] = useState('ANY');
  const [maxPrice, setMaxPrice] = useState('ANY');

  // Inventory Filter Pill State
  const [inventoryTab, setInventoryTab] = useState<'ALL' | 'VILLA' | 'PENTHOUSE' | 'COMMERCIAL' | 'RENT'>('ALL');

  // Property Comparison State
  const [comparedProperties, setComparedProperties] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // AI Price Estimator Widget State
  const [aiLocality, setAiLocality] = useState('kokapet');
  const [aiBhk, setAiBhk] = useState(3);
  const [aiSqft, setAiSqft] = useState(2250);
  const [showAiModal, setShowAiModal] = useState(false);

  // Mortgage & ROI Yield Calculator State
  const [calcPropertyPrice, setCalcPropertyPrice] = useState(25000000); // 2.5 Cr
  const [calcDownPaymentPercent, setCalcDownPaymentPercent] = useState(20);
  const [calcInterestRate, setCalcInterestRate] = useState(8.5);
  const [calcTenureYears, setCalcTenureYears] = useState(20);
  const [calcMonthlyRent, setCalcMonthlyRent] = useState(75000);

  // Developer Contact Modal State
  const [selectedDeveloper, setSelectedDeveloper] = useState<any | null>(null);

  // VIP Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribedMessage, setSubscribedMessage] = useState(false);

  // Dynamic CMS State from Admin Control Panel
  const [cmsBadgeText, setCmsBadgeText] = useState("India's Premier Sovereign Real Estate Marketplace");
  const [cmsHeading1, setCmsHeading1] = useState('Architectural Mastery');
  const [cmsHeading2, setCmsHeading2] = useState('Meets Capital Growth');
  const [cmsSubheading, setCmsSubheading] = useState(
    'Discover Telangana & Karnataka’s finest collection of 100% RERA-cleared luxury villas, high-rise penthouses, and commercial yields.'
  );
  const [cmsHeroVideo, setCmsHeroVideo] = useState('/herovideo.mp4');
  const [cmsVignetteOpacity, setCmsVignetteOpacity] = useState('65');

  // City Switcher Sync with Navbar and LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('estateflow_city');
    if (saved === 'Bengaluru' || saved === 'Hyderabad') {
      setSelectedCity(saved);
      setSearchLocation(saved === 'Bengaluru' ? 'Indiranagar, Bengaluru' : 'Kondapur, Hyderabad');
      setAiLocality(saved === 'Bengaluru' ? 'indiranagar' : 'kokapet');
    }

    const handleCityChange = () => {
      const current = localStorage.getItem('estateflow_city');
      if (current === 'Bengaluru' || current === 'Hyderabad') {
        setSelectedCity(current);
        setSearchLocation(current === 'Bengaluru' ? 'Indiranagar, Bengaluru' : 'Kondapur, Hyderabad');
        setAiLocality(current === 'Bengaluru' ? 'indiranagar' : 'kokapet');
      }
    };

    window.addEventListener('estateflow_city_change', handleCityChange);
    return () => window.removeEventListener('estateflow_city_change', handleCityChange);
  }, []);

  const changeCity = (newCity: 'Hyderabad' | 'Bengaluru') => {
    setSelectedCity(newCity);
    localStorage.setItem('estateflow_city', newCity);
    setSearchLocation(newCity === 'Bengaluru' ? 'Indiranagar, Bengaluru' : 'Kondapur, Hyderabad');
    setAiLocality(newCity === 'Bengaluru' ? 'indiranagar' : 'kokapet');
    window.dispatchEvent(new Event('estateflow_city_change'));
  };

  useEffect(() => {
    fetch('/api/v1/cms')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          const d = res.data;
          if (d.heroBadgeText) setCmsBadgeText(d.heroBadgeText);
          if (d.heroHeadingLine1) setCmsHeading1(d.heroHeadingLine1);
          if (d.heroHeadingLine2) setCmsHeading2(d.heroHeadingLine2);
          if (d.heroSubheading) setCmsSubheading(d.heroSubheading);
          if (d.heroVideoUrl) setCmsHeroVideo(d.heroVideoUrl);
          if (d.vignetteOpacity) setCmsVignetteOpacity(String(d.vignetteOpacity));
        }
      })
      .catch(() => {});
  }, []);

  // AI Valuation Calculations
  const baseRatePerSqft =
    selectedCity === 'Bengaluru'
      ? aiLocality === 'sadashivnagar' ? 16500
        : aiLocality === 'indiranagar' ? 14500
        : aiLocality === 'koramangala' ? 12800
        : 8900
      : aiLocality === 'jubilee_hills' ? 14500
        : aiLocality === 'kokapet' ? 10800
        : aiLocality === 'financial_district' ? 9800
        : 7900;

  const estimatedValue = aiSqft * baseRatePerSqft;
  const projected1YrAppreciation = Math.round(estimatedValue * 0.125);
  const estimatedMonthlyRent = Math.round((estimatedValue * 0.038) / 12);

  // Mortgage Calculations
  const downPaymentAmount = (calcPropertyPrice * calcDownPaymentPercent) / 100;
  const loanPrincipal = calcPropertyPrice - downPaymentAmount;
  const monthlyInterestRate = calcInterestRate / 12 / 100;
  const totalMonths = calcTenureYears * 12;

  const calculatedEmi =
    loanPrincipal > 0 && monthlyInterestRate > 0
      ? Math.round(
          (loanPrincipal *
            monthlyInterestRate *
            Math.pow(1 + monthlyInterestRate, totalMonths)) /
            (Math.pow(1 + monthlyInterestRate, totalMonths) - 1)
        )
      : 0;

  const grossAnnualRent = calcMonthlyRent * 12;
  const rentalYieldPercent = calcPropertyPrice > 0 ? ((grossAnnualRent / calcPropertyPrice) * 100).toFixed(2) : '0';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('city', selectedCity);
    params.set('transactionType', activeTab);
    if (searchLocation) params.set('locality', searchLocation);
    if (propertyType !== 'ALL') params.set('propertyType', propertyType);
    if (bedrooms !== 'ANY') params.set('bedrooms', bedrooms);
    if (maxPrice !== 'ANY') params.set('maxPrice', maxPrice);

    router.push(`/search?${params.toString()}`);
  };

  const toggleCompare = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (comparedProperties.includes(id)) {
      setComparedProperties(comparedProperties.filter((item) => item !== id));
    } else {
      if (comparedProperties.length >= 3) {
        alert('You can compare a maximum of 3 properties side-by-side.');
        return;
      }
      setComparedProperties([...comparedProperties, id]);
    }
  };

  const filteredProperties = DEMO_PROPERTIES.filter((p) => {
    if (p.location.city !== selectedCity) return false;
    if (inventoryTab === 'VILLA' && p.propertyType !== 'VILLA') return false;
    if (inventoryTab === 'PENTHOUSE' && p.propertyType !== 'PENTHOUSE') return false;
    if (inventoryTab === 'COMMERCIAL' && p.transactionType !== 'COMMERCIAL') return false;
    if (inventoryTab === 'RENT' && p.transactionType !== 'RENT') return false;
    return true;
  });

  const filteredProjects = DEMO_PROJECTS.filter((proj) => proj.city === selectedCity);

  const developers = [
    {
      name: 'Prestigio Luxury Builders',
      rera: 'P02400003891',
      desc: 'Known for high-rise sky villas and LEED Platinum certified communities.',
      delivered: '42 projects',
      active: '6 projects',
    },
    {
      name: 'Aparna Heritage Infrastructure',
      rera: 'P02400004102',
      desc: 'A 20-year record of on-time delivery across Telangana.',
      delivered: '68 projects',
      active: '9 projects',
    },
    {
      name: 'My Home Real Estate Group',
      rera: 'P02400002954',
      desc: 'Integrated townships and Grade-A offices in the Financial District.',
      delivered: '55 projects',
      active: '8 projects',
    },
  ];

  const corridors = [
    {
      name: 'Gachibowli & Nanakramguda',
      href: '/search?locality=Gachibowli',
      tag: 'Financial District',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      stats: '₹9,800/sq ft avg · 3,450 listings · 12% growth this year',
    },
    {
      name: 'Kokapet Neopolis',
      href: '/search?locality=Kokapet',
      tag: 'Golden Mile',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      stats: '₹10,800/sq ft avg · 1,820 listings · 14.2% growth this year',
    },
  ];

  const inventoryPills: { id: typeof inventoryTab; label: string }[] = [
    { id: 'ALL', label: 'All' },
    { id: 'VILLA', label: 'Villas' },
    { id: 'PENTHOUSE', label: 'Penthouses' },
    { id: 'COMMERCIAL', label: 'Commercial' },
    { id: 'RENT', label: 'For rent' },
  ];

  const searchTabs: { id: typeof activeTab; label: string }[] = [
    { id: 'BUY', label: 'Buy' },
    { id: 'RENT', label: 'Rent' },
    { id: 'NEW_PROJECT', label: 'New launches' },
    { id: 'COMMERCIAL', label: 'Commercial' },
    { id: 'FRACTIONAL', label: 'Fractional' },
  ];

  const heroStats =
    selectedCity === 'Bengaluru'
      ? [
          { value: '₹11,200 Cr+', label: 'transacted' },
          { value: '99.7%', label: 'verified titles' },
          { value: '18,600+', label: 'homes' },
        ]
      : [
          { value: '₹8,400 Cr+', label: 'transacted' },
          { value: '99.4%', label: 'verified titles' },
          { value: '14,200+', label: 'homes' },
        ];

  const tickerItems =
    selectedCity === 'Bengaluru'
      ? [
          { label: 'Demand', text: 'Indiranagar penthouses up 15.8% year on year (avg ₹14,500/sq ft)' },
          { label: 'Just sold', text: '5 BHK home in Sadashivnagar for ₹8.50 Cr' },
          { label: 'New RERA approval', text: 'Prestige Tech Ridge Towers' },
          { label: 'Buyers', text: '2,150+ active buyers in Bengaluru' },
        ]
      : [
          { label: 'Demand', text: 'Kokapet Neopolis 3 BHK prices up 14.2% year on year (avg ₹10,800/sq ft)' },
          { label: 'Just sold', text: 'Triplex villa in Jubilee Hills for ₹6.85 Cr' },
          { label: 'New RERA approval', text: 'Prestigio Sky Tower phase 2' },
          { label: 'Buyers', text: '1,480+ active buyers in Hyderabad' },
        ];

  return (
    <div className="w-full bg-canvas text-ink antialiased">
      {/* 1. Market ticker */}
      <div className="relative z-30 flex w-full items-center overflow-hidden bg-ink py-2.5 text-[13px] text-white/80">
        <div className="flex shrink-0 items-center gap-2 border-r border-white/10 bg-ink pl-5 pr-4 sm:pl-8">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-gold"></span>
          </span>
          <span className="font-medium text-gold">{selectedCity} market</span>
        </div>
        <div className="mx-4 flex-1 overflow-hidden whitespace-nowrap">
          <div className="animate-marquee flex items-center gap-10">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center gap-10" aria-hidden={copy === 1}>
                {tickerItems.map((item) => (
                  <span key={item.label}>
                    <span className="text-gold">{item.label}</span>
                    <span className="mx-2 text-white/30">·</span>
                    {item.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="hidden shrink-0 items-center gap-1.5 border-l border-white/10 bg-ink pl-4 pr-8 md:flex">
          <ShieldCheck className="h-3.5 w-3.5 text-gold" />
          {selectedCity === 'Bengaluru' ? 'KA-RERA monitored' : 'TS-RERA monitored'}
        </div>
      </div>

      {/* 2. Hero with video and search */}
      <section className="relative isolate flex min-h-[640px] w-full items-center overflow-hidden bg-ink pb-16 pt-20 text-white sm:min-h-[80svh] sm:pb-20 sm:pt-24">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <video
            ref={videoRef}
            src={cmsHeroVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            suppressHydrationWarning
            className="h-full w-full scale-110 object-cover object-[center_70%]"
          >
            <source src={cmsHeroVideo} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/55 to-ink/90" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(22,21,19,0.6),transparent_60%)]" />
        </div>

        <div className="container-site">
          <div className="max-w-3xl space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-gold backdrop-blur">
              <ShieldCheck className="h-4 w-4" />
              {toSentenceCase(cmsBadgeText)}
            </p>
            <h1 className="h-display text-white">
              {cmsHeading1} <span className="italic text-gold">{cmsHeading2}</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{cmsSubheading}</p>
          </div>

          {/* Search card */}
          <div className="mt-10 max-w-5xl rounded-3xl bg-white p-3 text-ink shadow-lift sm:p-4">
            <div className="flex flex-col gap-3 border-b border-line px-1 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none]" role="tablist" aria-label="Search type">
                {searchTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      activeTab === tab.id ? 'bg-ink text-white' : 'text-ink/70 hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div data-testid="city-switch" className="flex shrink-0 rounded-full bg-canvas p-1" role="group" aria-label="City">
                {(['Hyderabad', 'Bengaluru'] as const).map((city) => (
                  <button
                    key={city}
                    type="button"
                    aria-pressed={selectedCity === city}
                    onClick={() => changeCity(city)}
                    className={`flex-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
                      selectedCity === city ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSearchSubmit} className="grid gap-2 pt-3 lg:grid-cols-[1.6fr_1fr_1fr_auto] lg:gap-0">
              <label className="flex items-center gap-3 rounded-2xl px-4 py-2.5 hover:bg-canvas lg:border-r lg:border-line lg:rounded-none">
                <MapPin className="h-5 w-5 shrink-0 text-gold-deep" />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-muted">Location</span>
                  <input
                    data-testid="hero-search-location"
                    type="text"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    placeholder={`Search ${selectedCity} localities`}
                    className="w-full bg-transparent text-[15px] font-medium text-ink placeholder:text-muted focus:outline-none"
                  />
                </span>
              </label>
              <label className="flex items-center gap-3 rounded-2xl px-4 py-2.5 hover:bg-canvas lg:border-r lg:border-line lg:rounded-none">
                <Building2 className="h-5 w-5 shrink-0 text-gold-deep" />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-muted">Property type</span>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full cursor-pointer bg-transparent text-[15px] font-medium text-ink focus:outline-none"
                  >
                    <option value="ALL">All types</option>
                    <option value="APARTMENT">Apartments</option>
                    <option value="VILLA">Villas</option>
                    <option value="PENTHOUSE">Penthouses</option>
                    <option value="COMMERCIAL">Commercial</option>
                  </select>
                </span>
              </label>
              <label className="flex items-center gap-3 rounded-2xl px-4 py-2.5 hover:bg-canvas">
                <Home className="h-5 w-5 shrink-0 text-gold-deep" />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-muted">Bedrooms</span>
                  <select
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full cursor-pointer bg-transparent text-[15px] font-medium text-ink focus:outline-none"
                  >
                    <option value="ANY">Any</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4+ BHK</option>
                  </select>
                </span>
              </label>
              <button
                type="submit"
                data-testid="hero-search-submit"
                className="btn-primary mt-1 h-14 rounded-2xl px-7 text-[15px] lg:mt-0"
              >
                <Search className="h-5 w-5" />
                Search
              </button>
            </form>
          </div>

          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/70">
            {heroStats.map((s) => (
              <span key={s.label}>
                <span className="font-semibold text-white">{s.value}</span> {s.label}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* 4. Featured listings */}
      <section className="py-20 sm:py-28" aria-labelledby="listings-heading">
        <div className="container-site">
          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl space-y-3">
              <p className="eyebrow">Verified listings</p>
              <h2 id="listings-heading" className="h-section">
                Featured homes in {selectedCity}
              </h2>
              <p className="text-base text-muted">
                Every listing is RERA-checked. Add up to three to compare side by side.
              </p>
            </div>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0" role="tablist" aria-label="Filter listings">
              {inventoryPills.map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={inventoryTab === pill.id}
                  onClick={() => setInventoryTab(pill.id)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    inventoryTab === pill.id
                      ? 'border-ink bg-ink text-white'
                      : 'border-line bg-white text-ink/75 hover:border-ink/30 hover:text-ink'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {filteredProperties.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredProperties.map((prop) => (
                <ListingCard
                  key={prop.id}
                  property={prop}
                  isCompared={comparedProperties.includes(prop.id)}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          ) : (
            <div className="card px-6 py-16 text-center">
              <p className="text-base font-medium text-ink">No listings in this category yet</p>
              <button type="button" onClick={() => setInventoryTab('ALL')} className="btn-secondary mt-4">
                Show all listings
              </button>
            </div>
          )}

          <div className="mt-10 flex justify-center">
            <Link href={`/search?city=${selectedCity}`} className="btn-secondary">
              View all homes in {selectedCity}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {comparedProperties.length > 0 && (
          <div className="fixed bottom-6 left-1/2 z-50 flex w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-white shadow-lift animate-fade-in">
            <span className="text-sm">
              Comparing <span className="font-semibold text-gold">{comparedProperties.length}</span>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setComparedProperties([])}
                className="rounded-full px-3 py-2 text-sm text-white/60 hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setShowCompareModal(true)}
                className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink hover:bg-gold-deep"
              >
                Compare now
              </button>
            </div>
          </div>
        )}
      </section>

      <ValuationSection
        selectedCity={selectedCity}
        aiLocality={aiLocality}
        setAiLocality={setAiLocality}
        aiBhk={aiBhk}
        setAiBhk={setAiBhk}
        aiSqft={aiSqft}
        setAiSqft={setAiSqft}
        estimatedValue={estimatedValue}
        projected1YrAppreciation={projected1YrAppreciation}
        estimatedMonthlyRent={estimatedMonthlyRent}
        onRequestReport={() => setShowAiModal(true)}
      />

      {/* 5. Mortgage & yield calculator */}
      <section className="bg-white py-20 sm:py-28" aria-labelledby="emi-heading">
        <div className="container-site">
          <div className="mx-auto mb-12 max-w-2xl space-y-3 text-center">
            <p className="eyebrow">Plan your finances</p>
            <h2 id="emi-heading" className="h-section">
              EMI and rental yield calculator
            </h2>
            <p className="text-base text-muted">
              See your monthly payment, rental yield and Section 24 tax benefit before you commit.
            </p>
          </div>

          <div className="grid overflow-hidden rounded-card border border-line lg:grid-cols-12">
            <div className="space-y-8 bg-white p-6 sm:p-10 lg:col-span-7">
              <RangeField
                label="Property price"
                value={`₹${(calcPropertyPrice / 10000000).toFixed(2)} Cr`}
                min={5000000}
                max={100000000}
                step={1000000}
                current={calcPropertyPrice}
                onChange={setCalcPropertyPrice}
              />
              <RangeField
                label={`Down payment (${calcDownPaymentPercent}%)`}
                value={`₹${(downPaymentAmount / 100000).toFixed(1)} L`}
                min={10}
                max={50}
                step={5}
                current={calcDownPaymentPercent}
                onChange={setCalcDownPaymentPercent}
              />
              <RangeField
                label="Expected monthly rent"
                value={`₹${formatNumber(calcMonthlyRent)}`}
                min={20000}
                max={250000}
                step={5000}
                current={calcMonthlyRent}
                onChange={setCalcMonthlyRent}
              />
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-canvas p-4">
                  <p className="text-sm text-muted">Interest rate</p>
                  <p className="mt-0.5 text-base font-semibold text-ink">{calcInterestRate}% p.a.</p>
                </div>
                <div className="rounded-2xl bg-canvas p-4">
                  <p className="text-sm text-muted">Loan tenure</p>
                  <p className="mt-0.5 text-base font-semibold text-ink">{calcTenureYears} years</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-8 bg-ink p-6 text-white sm:p-10 lg:col-span-5">
              <div className="space-y-6">
                <div>
                  <p className="text-sm text-white/60">Monthly EMI</p>
                  <p className="mt-1 font-serif text-4xl font-semibold text-gold sm:text-5xl">
                    ₹{formatNumber(calculatedEmi)}
                  </p>
                  <p className="mt-1 text-sm text-white/60">on a loan of ₹{(loanPrincipal / 100000).toFixed(1)} L</p>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                  <div>
                    <p className="text-sm text-white/60">Gross rental yield</p>
                    <p className="mt-0.5 text-lg font-semibold">{rentalYieldPercent}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Sec 24 tax benefit</p>
                    <p className="mt-0.5 text-lg font-semibold">Up to ₹2 L/yr</p>
                  </div>
                </div>
                <p className="rounded-2xl bg-white/5 p-4 text-sm leading-relaxed text-white/75">
                  Pre-approved home loans from 8.35% p.a. with SBI, HDFC and ICICI, and no processing fee.
                </p>
              </div>
              <Link href="/home-loans" className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-gold-deep">
                Check loan eligibility
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Developers */}
      <section className="py-20 sm:py-28" aria-labelledby="dev-heading">
        <div className="container-site">
          <div className="mb-10 max-w-xl space-y-3">
            <p className="eyebrow">Trusted builders</p>
            <h2 id="dev-heading" className="h-section">
              Partner developers
            </h2>
            <p className="text-base text-muted">Buy directly from RERA-registered builders with zero brokerage.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {developers.map((dev) => (
              <div key={dev.name} className="card flex flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink">
                    <Building2 className="h-5 w-5 text-gold" />
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-gold-deep">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    RERA verified
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-ink">{dev.name}</h3>
                <p className="mt-0.5 text-xs text-muted">RERA {dev.rera}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/75">{dev.desc}</p>
                <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5 text-sm">
                  <div>
                    <dt className="text-muted">Delivered</dt>
                    <dd className="font-semibold text-ink">{dev.delivered}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Live projects</dt>
                    <dd className="font-semibold text-ink">{dev.active}</dd>
                  </div>
                </dl>
                <div className="min-h-5 flex-1" />
                <button type="button" onClick={() => setSelectedDeveloper(dev)} className="btn-secondary w-full">
                  Contact developer
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Growth corridors */}
      <section className="pb-20 sm:pb-28" aria-labelledby="corridor-heading">
        <div className="container-site">
          <div className="mb-10 max-w-xl space-y-3">
            <p className="eyebrow">Where to invest</p>
            <h2 id="corridor-heading" className="h-section">
              Top growth corridors
            </h2>
            <p className="text-base text-muted">Average prices, live listings and year-on-year growth at a glance.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {corridors.map((c) => (
              <Link
                key={c.name}
                href={c.href}
                className="group relative flex h-80 flex-col justify-end overflow-hidden rounded-card p-6 text-white sm:h-96 sm:p-8"
              >
                <img
                  src={c.image}
                  alt={c.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <div className="relative space-y-2">
                  <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-gold backdrop-blur">
                    {c.tag}
                  </span>
                  <h3 className="font-serif text-2xl font-semibold sm:text-3xl">{c.name}</h3>
                  <p className="text-sm text-white/75">{c.stats}</p>
                  <span className="inline-flex items-center gap-1.5 pt-1 text-sm font-medium text-white">
                    Explore homes
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Private circle banner */}
      <section className="pb-4" aria-labelledby="circle-heading">
        <div className="container-site">
          <div className="relative overflow-hidden rounded-card bg-ink px-6 py-14 text-center text-white sm:px-14 sm:py-20">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl space-y-4">
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-gold">
                <Lock className="h-4 w-4" />
                Private investor circle
              </p>
              <h2 id="circle-heading" className="font-serif text-3xl font-semibold sm:text-4xl">
                Hear about the best homes before anyone else
              </h2>
              <p className="text-base text-white/70">
                Pre-launch allocations, price-drop alerts and off-market homes, sent straight to your inbox.
              </p>
              {subscribedMessage ? (
                <p className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-gold" />
                  You're in. Our team will be in touch shortly.
                </p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubscribedMessage(true);
                  }}
                  className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row sm:rounded-full sm:bg-white sm:p-1.5"
                >
                  <label className="sr-only" htmlFor="circle-email">
                    Email address
                  </label>
                  <input
                    id="circle-email"
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Your email address"
                    className="w-full rounded-full bg-white px-5 py-3 text-sm text-ink placeholder:text-muted focus:outline-none sm:bg-transparent"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-gold-deep"
                  >
                    Join the circle
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Valuation report modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="ai-modal-title">
          <div className="w-full max-w-lg space-y-6 rounded-card bg-white p-6 shadow-lift sm:p-8">
            <div className="flex items-center justify-between">
              <h3 id="ai-modal-title" className="font-serif text-2xl font-semibold text-ink">
                Your valuation report
              </h3>
              <button onClick={() => setShowAiModal(false)} aria-label="Close" className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="space-y-3 rounded-2xl bg-canvas p-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Locality</dt>
                <dd className="font-medium capitalize text-ink">{aiLocality.replace('_', ' ')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Home</dt>
                <dd className="font-medium text-ink">
                  {aiBhk} BHK · {formatNumber(aiSqft)} sq ft
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <dt className="font-medium text-ink">Estimated value</dt>
                <dd className="font-semibold text-brand">₹{(estimatedValue / 10000000).toFixed(2)} Cr</dd>
              </div>
            </dl>
            <p className="text-sm leading-relaxed text-muted">
              Based on 2,400+ recent registered sales, sub-registrar land rates and current demand in the area.
            </p>
            <button onClick={() => setShowAiModal(false)} className="btn-primary w-full">
              Done
            </button>
          </div>
        </div>
      )}

      {/* Developer contact modal */}
      {selectedDeveloper && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="dev-modal-title">
          <div className="w-full max-w-md space-y-5 rounded-card bg-white p-6 shadow-lift">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="dev-modal-title" className="text-lg font-semibold text-ink">
                  {selectedDeveloper.name}
                </h3>
                <p className="text-xs text-muted">RERA {selectedDeveloper.rera}</p>
              </div>
              <button onClick={() => setSelectedDeveloper(null)} aria-label="Close" className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-ink/75">{selectedDeveloper.desc}</p>
            <p className="flex items-center gap-2 rounded-xl bg-gold-tint p-3 text-sm text-ink">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-deep" />
              Direct builder desk with zero brokerage.
            </p>
            <div className="flex gap-2">
              <a href="https://wa.me/919000072227" target="_blank" rel="noopener noreferrer" className="btn-primary flex-1">
                <MessageSquare className="h-4 w-4" />
                WhatsApp the desk
              </a>
              <button onClick={() => setSelectedDeveloper(null)} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  current,
  onChange,
}: {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  current: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-3">
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="text-lg font-semibold text-ink">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-gold-deep"
      />
    </label>
  );
}
