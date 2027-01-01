'use client';

import React, { useState, useEffect } from 'react';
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
import { HeroMedia } from '../components/home/HeroMedia';
import { CompareModal } from '../components/home/CompareModal';
import { EnquiryForm } from '../components/home/EnquiryForm';
import { ServiceModal, type ServiceInfo } from '../components/home/ServiceModal';
import { LeadDialog } from '../components/home/LeadDialog';
import { responsiveSrc } from '../lib/responsiveImage';
import {
  TrendingUp,
  BadgeCheck,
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
  Landmark,
  Sofa,
  BarChart3,
  Receipt,
  FileSignature,
  Scale,
  Globe,
} from 'lucide-react';

// CMS strings are sometimes stored in all caps; show them in sentence case.
function toSentenceCase(text: string) {
  if (text !== text.toUpperCase()) return text;
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export default function HomePage() {
  const router = useRouter();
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
  const [activeService, setActiveService] = useState<ServiceInfo | null>(null);

  // VIP Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribedMessage, setSubscribedMessage] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  // Dynamic CMS State from Admin Control Panel
  const [cmsBadgeText, setCmsBadgeText] = useState("India's Premier Sovereign Real Estate Marketplace");
  const [cmsHeading1, setCmsHeading1] = useState('Architectural Mastery');
  const [cmsHeading2, setCmsHeading2] = useState('Meets Capital Growth');
  const [cmsSubheading, setCmsSubheading] = useState(
    'Discover Telangana & Karnataka’s finest collection of 100% RERA-cleared luxury villas, high-rise penthouses, and commercial yields.'
  );
  const [cmsHeroVideo, setCmsHeroVideo] = useState('/video/hero-hyderabad.mp4');
  const [cmsHeroVideoBengaluru, setCmsHeroVideoBengaluru] = useState('/video/hero-bengaluru.mp4');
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
          if (d.heroVideoUrlBengaluru) setCmsHeroVideoBengaluru(d.heroVideoUrlBengaluru);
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

  const hydCorridors = [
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
  const blrCorridors: typeof hydCorridors = [
    {
      name: 'Whitefield & ITPL',
      href: '/search?city=Bengaluru&locality=Whitefield',
      tag: 'IT corridor',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      stats: '₹8,900/sq ft avg · 4,120 listings · 10.5% growth this year',
    },
    {
      name: 'Sarjapur Road & Electronic City',
      href: '/search?city=Bengaluru&locality=Sarjapur',
      tag: 'South-east growth belt',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      stats: '₹7,600/sq ft avg · 3,380 listings · 12.8% growth this year',
    },
  ];
  const corridors = selectedCity === 'Bengaluru' ? blrCorridors : hydCorridors;

  const cityVideo = selectedCity === 'Bengaluru' ? cmsHeroVideoBengaluru : cmsHeroVideo;

  const services: ServiceInfo[] = [
    {
      id: 'home_loans', label: 'Home loans', icon: Landmark, title: 'Home loans',
      intro: 'Compare home loan offers from our partner banks and housing finance companies, and let our team handle the paperwork.',
      points: ['Offers from multiple lenders, compared side by side', 'Free eligibility check before you apply', 'Balance transfer and top-up loans too'],
      cta: 'Get loan offers',
      options: { label: 'Loan type', values: ['New home loan', 'Balance transfer', 'Top-up'] },
    },
    {
      id: 'interiors', label: 'Interiors', icon: Sofa, title: 'Home interiors',
      intro: 'Modular kitchens, wardrobes and complete home interiors by vetted design partners.',
      points: ['Free design consultation and 3D layout', 'Fixed quote and delivery timeline', 'Site supervision until handover'],
      cta: 'Book a free consultation',
      options: { label: 'Home size', values: ['1–2 BHK', '3 BHK', '4 BHK+', 'Villa'] },
    },
    {
      id: 'valuation', label: 'Valuation', icon: BarChart3, title: 'Property valuation',
      intro: 'Know what your home is worth, based on recent registered sales and live listings nearby.',
      points: ['Fair-value estimate for your exact locality', 'Rental yield and one-year outlook', 'Expert-reviewed report on request'],
      cta: 'Request an expert valuation',
      options: { label: 'Purpose', values: ['Selling', 'Buying', 'Loan or tax'] },
    },
    {
      id: 'stamp_duty', label: 'Stamp duty', icon: Receipt, title: 'Stamp duty & registration',
      intro: 'Find out the exact stamp duty and registration charges for your property, and get help registering it.',
      points: ['Charges worked out for your property and state', 'Sub-registrar office slot booking', 'Document checklist and drafting help'],
      cta: 'Get my charges',
      options: { label: 'State', values: ['Telangana', 'Karnataka', 'Other'] },
    },
    {
      id: 'rera_check', label: 'RERA check', icon: ShieldCheck, title: 'RERA check',
      intro: "Before you book, we verify the project's registration with the state RERA authority.",
      points: ['Registration, approvals and completion date checked', 'Past complaints and delays flagged', 'Plain-language report in 24 hours'],
      cta: 'Check a project',
      options: { label: 'Project stage', values: ['Pre-launch', 'Under construction', 'Ready to move'] },
    },
    {
      id: 'rent_agreement', label: 'Rent agreement', icon: FileSignature, title: 'Rent agreement',
      intro: 'A legally drafted, e-stamped rent agreement without visiting an office.',
      points: ['Drafted by legal experts, e-stamped', 'Sign online or get it delivered', 'Tenant police-verification help'],
      cta: 'Create my agreement',
      options: { label: 'I am the', values: ['Owner', 'Tenant'] },
    },
    {
      id: 'legal_check', label: 'Legal check', icon: Scale, title: 'Legal check (title clearance)',
      intro: 'Make sure the property has a clean title before you pay a token amount.',
      points: ['Title and ownership history searched', 'Encumbrance certificate and approvals checked', 'Lawyer-signed opinion report'],
      cta: 'Start a legal check',
      options: { label: 'Property type', values: ['Apartment', 'Villa or house', 'Plot'] },
    },
    {
      id: 'nri_desk', label: 'NRI desk', icon: Globe, title: 'NRI desk',
      intro: 'Buy, sell or manage property in India from anywhere in the world.',
      points: ['Virtual site visits and verified listings', 'Power of attorney and FEMA guidance', 'Property management and rent collection'],
      cta: 'Talk to the NRI desk',
      options: { label: 'I want to', values: ['Buy', 'Sell', 'Manage or rent out'] },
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


  return (
    <div className="w-full bg-canvas text-ink antialiased">
      {/* 1. First screen: hero + services fill exactly the viewport below the 65px header (64 + border) */}
      <div data-testid="first-screen" className="flex flex-col lg:min-h-[calc(100svh-4rem-1px)]">
      <section className="relative isolate flex w-full flex-1 flex-col justify-center overflow-hidden bg-ink text-white">
        <HeroMedia videoUrl={cityVideo} fallbackUrl={cmsHeroVideo} />

        <div className="container-site pb-16 pt-14 sm:pb-24 sm:pt-20 lg:pb-[clamp(2.5rem,7svh,6rem)] lg:pt-[clamp(1.25rem,5svh,4rem)]">
          <div className="max-w-3xl space-y-5 lg:space-y-[clamp(0.75rem,2.2svh,1.25rem)] [text-shadow:0_2px_16px_rgba(0,0,0,0.55)]">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-ink/40 px-3.5 py-1.5 text-sm font-medium text-gold backdrop-blur">
              <ShieldCheck className="h-4 w-4" />
              {toSentenceCase(cmsBadgeText)}
            </p>
            <h1 className="h-display text-white lg:!text-[clamp(2.25rem,min(5vw,8svh),4rem)]">
              {cmsHeading1}
              <br />
              <span data-allow-colour className="text-accent">{cmsHeading2}</span>
            </h1>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-white/85 sm:text-lg">
              <span>Verified homes across {selectedCity}, from search to keys.</span>
              <span className="inline-flex items-center gap-2 font-semibold text-gold">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {heroStats[2].value} {heroStats[2].label}
              </span>
            </p>
          </div>

          {/* Tabbed search */}
          <div className="mt-10 max-w-4xl lg:mt-[clamp(1rem,4svh,2.5rem)]">
            <div className="flex gap-1 overflow-x-auto pt-3 [scrollbar-width:none]" role="tablist" aria-label="Search type">
              {searchTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative shrink-0 rounded-t-xl border border-b-0 px-4 py-3 text-sm font-semibold backdrop-blur transition-colors sm:px-6 ${
                    activeTab === tab.id
                      ? 'border-white/25 bg-white/20 text-white'
                      : 'border-white/10 bg-ink/50 text-white/75 hover:text-white'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && <span className="absolute inset-x-4 bottom-1.5 h-0.5 rounded-full bg-gold" />}
                </button>
              ))}
              <Link
                href="/post-property"
                className="relative shrink-0 rounded-t-xl border border-b-0 border-white/10 bg-ink/50 px-4 py-3 text-sm font-semibold text-white/75 backdrop-blur transition-colors hover:text-white sm:px-6"
              >
                Post property
                <span data-testid="hero-tab-badge" className="absolute -top-2.5 right-3 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-ink shadow-sm">Free</span>
              </Link>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col gap-2 rounded-2xl rounded-tl-none bg-white p-2 text-ink shadow-lift sm:flex-row sm:items-center sm:gap-0"
            >
              <div data-testid="city-switch" className="flex shrink-0 gap-1 rounded-xl bg-canvas p-1 sm:mr-2" role="group" aria-label="City">
                {(['Hyderabad', 'Bengaluru'] as const).map((city) => (
                  <button
                    key={city}
                    type="button"
                    aria-pressed={selectedCity === city}
                    onClick={() => changeCity(city)}
                    className={`flex-1 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                      selectedCity === city ? 'bg-ink text-white' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
              <label className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5">
                <Search className="h-5 w-5 shrink-0 text-muted" />
                <span className="sr-only">Locality</span>
                <input
                  data-testid="hero-search-location"
                  type="text"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  placeholder={`Search by locality in ${selectedCity}`}
                  className="w-full bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
                />
              </label>
              <button type="submit" data-testid="hero-search-submit" className="btn-gold h-12 shrink-0 px-8 text-base">
                Search
              </button>
            </form>
          </div>

          <p className="mt-6 lg:mt-[clamp(0.75rem,2.5svh,1.5rem)] flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
            {heroStats.map((s) => (
              <span key={s.label}>
                <span className="font-bold text-white">{s.value}</span> {s.label}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* Services */}
      <section className="container-site relative z-10 -mt-6 sm:-mt-8" aria-label="Services">
        <div className="panel grid grid-cols-4 gap-y-6 !py-6 sm:grid-cols-8 lg:!py-[clamp(0.875rem,2.6svh,1.5rem)]">
          {services.map((svc) => (
            <button
              key={svc.id}
              type="button"
              data-testid="service-item"
              onClick={() => setActiveService(svc)}
              aria-haspopup="dialog"
              className="group flex flex-col items-center gap-2 rounded-2xl text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span data-allow-colour className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent transition-colors group-hover:bg-accent-deep sm:h-14 sm:w-14 lg:h-[clamp(2.75rem,7svh,3.5rem)] lg:w-[clamp(2.75rem,7svh,3.5rem)]">
                <svc.icon className="h-6 w-6 text-ink" />
              </span>
              <span className="text-xs font-medium leading-tight text-ink sm:text-sm">{svc.label}</span>
            </button>
          ))}
        </div>
      </section>
      </div>

      {/* 4. Featured listings */}
      <section className="container-site mt-6" aria-labelledby="listings-heading">
        <div className="panel">
          <div className="mb-8 flex flex-col gap-5">
            <div className="max-w-2xl space-y-2">
              <h2 id="listings-heading" className="h-section">
                Featured homes in {selectedCity}
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Every listing is RERA-checked. Add up to three to compare side by side.
              </p>
            </div>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8" role="tablist" aria-label="Filter listings">
              {inventoryPills.map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={inventoryTab === pill.id}
                  onClick={() => setInventoryTab(pill.id)}
                  className={`chip ${inventoryTab === pill.id ? 'chip-active' : ''}`}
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

          <div className="mt-8 flex justify-center">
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
      <section className="container-site mt-6" aria-labelledby="emi-heading">
        <div className="panel">
          <div className="mb-8 max-w-2xl space-y-2">
            <h2 id="emi-heading" className="h-section">
              EMI and rental yield calculator
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              See your monthly payment, rental yield and Section 24 tax benefit before you commit.
            </p>
          </div>

          <div className="grid overflow-hidden rounded-2xl border border-line lg:grid-cols-12">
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
                  <p className="mt-1 text-4xl font-bold text-gold sm:text-5xl">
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
      <section className="container-site mt-6" aria-labelledby="dev-heading">
        <div className="panel">
          <div className="mb-8 max-w-2xl space-y-2">
            <h2 id="dev-heading" className="h-section">
              Partner developers
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">Buy directly from RERA-registered builders with zero brokerage.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {developers.map((dev) => (
              <div key={dev.name} className="flex flex-col rounded-2xl border border-line p-6 transition-shadow hover:shadow-card">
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
      <section data-testid="corridors" className="container-site mt-6" aria-labelledby="corridor-heading">
        <div className="panel">
          <div className="mb-8 max-w-2xl space-y-2">
            <h2 id="corridor-heading" className="h-section">
              Top growth corridors
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">Average prices, live listings and year-on-year growth at a glance.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {corridors.map((c) => (
              <Link
                key={c.name}
                href={c.href}
                className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-2xl p-6 text-white sm:h-96 sm:p-8"
              >
                <img
                  {...responsiveSrc(c.image, [480, 800, 1200])}
                  sizes="(min-width: 1024px) 560px, 100vw"
                  alt={c.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <div className="relative space-y-2">
                  <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-gold backdrop-blur">
                    {c.tag}
                  </span>
                  <h3 className="text-2xl font-bold sm:text-3xl">{c.name}</h3>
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
      <section className="container-site mt-6" aria-labelledby="circle-heading">
        <div>
          <div className="relative overflow-hidden rounded-card bg-ink px-6 py-14 text-center text-white sm:px-14 sm:py-20">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl space-y-4">
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-gold">
                <Lock className="h-4 w-4" />
                Private investor circle
              </p>
              <h2 id="circle-heading" className="text-3xl font-bold sm:text-4xl">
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
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setNewsletterError('');
                    try {
                      const res = await fetch('/api/v1/newsletter', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: newsletterEmail, city: selectedCity }),
                      });
                      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || 'Could not sign you up.');
                      setSubscribedMessage(true);
                    } catch (err) {
                      setNewsletterError(err instanceof Error ? err.message : 'Could not sign you up.');
                    }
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
              {newsletterError && (
                <p role="alert" className="mt-3 text-sm text-red-300">
                  {newsletterError}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Valuation report modal */}
      {showAiModal && (
        <LeadDialog
          titleId="ai-modal-title"
          icon={BarChart3}
          eyebrow={`Valuation · ${selectedCity}`}
          title="Your valuation report"
          intro="Based on recent registered sales, sub-registrar land rates and current demand in the area."
          highlight={
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-white/60">Estimated fair value</p>
              <p className="mt-1 text-4xl font-extrabold text-gold">₹{(estimatedValue / 10000000).toFixed(2)} Cr</p>
              <p className="mt-2 text-sm capitalize text-white/75">
                {aiBhk} BHK · {formatNumber(aiSqft)} sq ft · {aiLocality.replace('_', ' ')}
              </p>
            </div>
          }
          points={['Comparable recent sales in your area', 'Rental yield and one-year price outlook', 'Reviewed by a local property expert']}
          promises={[
            { icon: BadgeCheck, text: 'Free detailed report' },
            { icon: Mail, text: 'Sent to your inbox' },
            { icon: ShieldCheck, text: 'Details kept private' },
          ]}
          formTitle="Get the detailed report"
          formSubtitle="We'll email the full PDF and an expert can walk you through it."
          onClose={() => setShowAiModal(false)}
        >
          <EnquiryForm
            source="VALUATION_REPORT"
            message={`Valuation report: ${aiBhk} BHK, ${aiSqft} sq ft in ${aiLocality.replace('_', ' ')} (est. ₹${(estimatedValue / 10000000).toFixed(2)} Cr).`}
            submitLabel="Send my report"
            options={{ label: 'Planning to', values: ['Sell', 'Rent out', 'Just curious'] }}
            successTitle="Your detailed report is on its way."
            nextSteps={['Check your inbox for the PDF in a few minutes.', 'An expert may call to fine-tune the estimate.', 'Ready to sell? We can list it for you, free.']}
            onDone={() => setShowAiModal(false)}
          />
        </LeadDialog>
      )}

      {/* Developer contact modal */}
      {activeService && (
        <ServiceModal
          service={activeService}
          city={selectedCity}
          onClose={() => setActiveService(null)}
          action={
            activeService.id === 'valuation'
              ? {
                  label: 'Or try the instant estimate',
                  onClick: () => {
                    setActiveService(null);
                    document.getElementById('valuation')?.scrollIntoView({ behavior: 'smooth' });
                  },
                }
              : undefined
          }
        />
      )}

      {showCompareModal && comparedProperties.length > 0 && (
        <CompareModal
          properties={DEMO_PROPERTIES.filter((p) => comparedProperties.includes(p.id))}
          onClose={() => setShowCompareModal(false)}
        />
      )}

      {selectedDeveloper && (
        <LeadDialog
          titleId="dev-modal-title"
          icon={Building2}
          eyebrow="Builder desk"
          title={selectedDeveloper.name}
          intro={
            <>
              <span className="mb-2 inline-flex rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/80">RERA {selectedDeveloper.rera}</span>
              <span className="block">{selectedDeveloper.desc}</span>
            </>
          }
          highlight={
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/5 p-4">
                <dt className="text-xs text-white/60">Delivered</dt>
                <dd className="mt-0.5 text-lg font-bold">{selectedDeveloper.delivered}</dd>
              </div>
              <div className="rounded-2xl bg-white/5 p-4">
                <dt className="text-xs text-white/60">Live projects</dt>
                <dd className="mt-0.5 text-lg font-bold">{selectedDeveloper.active}</dd>
              </div>
            </dl>
          }
          points={['Direct builder pricing with zero brokerage', 'Priority site visits and unit selection', 'Early access to new launches']}
          formTitle="Talk to the builder desk"
          formSubtitle="Get prices, floor plans and a site-visit slot."
          onClose={() => setSelectedDeveloper(null)}
        >
          <EnquiryForm
            key={selectedDeveloper.name}
            source="DEVELOPER_DESK"
            message={`Interested in projects by ${selectedDeveloper.name} (${selectedCity}).`}
            submitLabel="Get a call from the builder desk"
            options={{ label: 'Interested in', values: ['Ongoing projects', 'Upcoming launches', 'Site visit'] }}
            onDone={() => setSelectedDeveloper(null)}
          />
          <a
            href="https://wa.me/919000072227"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            <MessageSquare className="h-4 w-4" />
            Or WhatsApp the desk
          </a>
        </LeadDialog>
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
