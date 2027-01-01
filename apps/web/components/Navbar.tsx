'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button, Modal, Input } from '@estateflow/ui';
import {
  ChevronDown,
  PlusCircle,
  User,
  Menu,
  X,
  Bot,
  Scale,
  Building,
  LogOut,
  LayoutDashboard,
  Heart,
  Calendar,
  Sparkles,
  ShieldCheck,
  Phone,
  MapPin,
  Check,
} from 'lucide-react';

interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export const Navbar: React.FC = () => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Auth Form Inputs
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'USER' | 'OWNER' | 'AGENT' | 'DEVELOPER'>('USER');

  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreDropdownOpen, setIsMoreDropdownOpen] = useState(false);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const [selectedCity, setSelectedCity] = useState('Hyderabad');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const savedCity = localStorage.getItem('estateflow_city');
    if (savedCity && (savedCity === 'Hyderabad' || savedCity === 'Bengaluru')) {
      setSelectedCity(savedCity);
    }

    const handleStorageChange = () => {
      const current = localStorage.getItem('estateflow_city');
      if (current) setSelectedCity(current);
    };

    window.addEventListener('estateflow_city_change', handleStorageChange);
    return () => window.removeEventListener('estateflow_city_change', handleStorageChange);
  }, []);

  const handleCityChange = (newCity: string) => {
    setSelectedCity(newCity);
    localStorage.setItem('estateflow_city', newCity);
    window.dispatchEvent(new Event('estateflow_city_change'));
  };

  // Check active user session on load
  useEffect(() => {
    const savedUser = localStorage.getItem('estateflow_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('estateflow_user');
      }
    }

    // Verify session with server API
    fetch('/api/v1/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.user) {
          setCurrentUser(data.user);
          localStorage.setItem('estateflow_user', JSON.stringify(data.user));
        }
      })
      .catch(() => {});
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError(null);

    const endpoint = authMode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
    const payload =
      authMode === 'login'
        ? { email, password }
        : { fullName, email, password, role };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || json.message || 'Authentication failed');
      }

      setCurrentUser(json.user);
      localStorage.setItem('estateflow_user', JSON.stringify(json.user));
      setIsAuthOpen(false);
      setEmail('');
      setPassword('');
      setFullName('');
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST' });
    } catch {}
    setCurrentUser(null);
    localStorage.removeItem('estateflow_user');
    setIsUserDropdownOpen(false);
  };

  const primaryNavLinks = [
    { href: '/search?transactionType=BUY', label: 'Buy' },
    { href: '/search?transactionType=RENT', label: 'Rent' },
    { href: '/projects', label: 'Projects' },
    { href: '/search?transactionType=COMMERCIAL', label: 'Commercial' },
    { href: '/agents', label: 'Agents' },
  ];

  const megaMenuColumns = [
    {
      title: 'AI Intelligence & Calculators',
      icon: Bot,
      links: [
        { href: '/fractional-investing', label: 'Tokenized Fractional Real Estate' },
        { href: '/locality-insights', label: 'Locality Price CAGR & Heatmaps' },
        { href: '/ai-matchmaker', label: 'AI Property Smart Matcher' },
        { href: '/commercial-yield', label: 'Commercial Yield Engine' },
        { href: '/valuation', label: 'Instant AI Valuation' },
        { href: '/stamp-duty', label: 'Stamp Duty & Fee Calculator' },
        { href: '/mortgage-calculator', label: 'Mortgage EMI Calculator' },
        { href: '/resale-trends', label: '10-Yr Resale Price Trends' },
      ],
    },
    {
      title: 'Legal, RERA & Bank Desks',
      icon: Scale,
      links: [
        { href: '/title-clearance', label: 'AI Property Title & EC Audit' },
        { href: '/auctions', label: 'Bank E-Auction & SARFAESI Desk' },
        { href: '/sro-booking', label: 'Sub-Registrar Slot Booking' },
        { href: '/rent-agreement', label: 'Online Rent Agreement & E-Stamp' },
        { href: '/rera-advice', label: 'TS-RERA Buyer Rights Guide' },
        { href: '/rera-check', label: 'RERA Registration Title Check' },
        { href: '/legal-advisory', label: 'Property Legal Title Audit' },
        { href: '/home-loans', label: 'Home Loan Pre-Approval' },
        { href: '/nri-desk', label: 'NRI Investment & Tax Desk' },
      ],
    },
    {
      title: 'Directories & Management',
      icon: Building,
      links: [
        { href: '/co-living', label: 'Managed Co-Living & Tech Suites' },
        { href: '/developers', label: 'Master Developers Hub' },
        { href: '/agencies', label: 'Certified Agencies Directory' },
        { href: '/interiors', label: 'Turnkey Interior Studio' },
        { href: '/inventory', label: 'Builder Unit Availability Matrix' },
        { href: '/bookings', label: 'My Viewing Bookings' },
        { href: '/compare', label: 'Property Matrix Compare' },
        { href: '/analytics', label: 'Locality Market Analytics' },
        { href: '/saved', label: 'Saved Properties & Alerts' },
        { href: '/contact', label: 'Customer Support' },
        { href: '/about', label: 'About EstateFlow' },
      ],
    },
  ];

  const cities = [
    { name: 'Hyderabad', state: 'Telangana' },
    { name: 'Bengaluru', state: 'Karnataka' },
  ];

  const userLinks = [
    { href: '/dashboard', label: 'My dashboard', icon: LayoutDashboard },
    { href: '/bookings', label: 'My viewings', icon: Calendar },
    { href: '/saved', label: 'Saved properties', icon: Heart },
  ];

  const openSignIn = () => {
    setAuthMode('login');
    setAuthError(null);
    setIsAuthOpen(true);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-[100] w-full border-b transition-colors duration-300 ${
          isScrolled ? 'border-white/10 bg-ink/95 backdrop-blur-xl' : 'border-transparent bg-ink'
        }`}
        suppressHydrationWarning
      >
        <div className="container-site flex h-16 items-center justify-between gap-4">
          {/* Logo & city */}
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="EstateFlow home">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-base font-extrabold text-ink">
                E
              </span>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Estate<span className="text-gold">Flow</span>
              </span>
            </Link>

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                aria-expanded={isCityDropdownOpen}
                className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
              >
                <MapPin className="h-3.5 w-3.5 text-gold" />
                <span>{selectedCity}</span>
                <ChevronDown className={`h-3.5 w-3.5 text-white/60 transition-transform ${isCityDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isCityDropdownOpen && (
                <div
                  className="absolute left-0 z-[110] mt-2 w-52 rounded-2xl border border-line bg-white p-1.5 shadow-lift"
                  onMouseLeave={() => setIsCityDropdownOpen(false)}
                >
                  {cities.map((city) => (
                    <button
                      key={city.name}
                      type="button"
                      onClick={() => {
                        handleCityChange(city.name);
                        setIsCityDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        selectedCity === city.name ? 'bg-gold-tint text-ink' : 'text-ink/80 hover:bg-canvas'
                      }`}
                    >
                      <span className="flex flex-col">
                        <span className="font-medium">{city.name}</span>
                        <span className="text-xs text-muted">{city.state}</span>
                      </span>
                      {selectedCity === city.name && <Check className="h-4 w-4 text-gold-deep" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Desktop links */}
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary">
            {primaryNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </Link>
            ))}

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMoreDropdownOpen(!isMoreDropdownOpen)}
                aria-expanded={isMoreDropdownOpen}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isMoreDropdownOpen ? 'bg-white/15 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                Tools
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isMoreDropdownOpen ? 'rotate-180 text-gold' : ''}`} />
              </button>

              {isMoreDropdownOpen && (
                <div
                  className="fixed left-1/2 top-[4.5rem] z-[100] w-[min(860px,calc(100vw-2rem))] -translate-x-1/2 rounded-3xl border border-line bg-white p-7 shadow-lift"
                  onMouseLeave={() => setIsMoreDropdownOpen(false)}
                >
                  <div className="grid grid-cols-3 gap-8">
                    {megaMenuColumns.map((col) => {
                      const IconComp = col.icon;
                      return (
                        <div key={col.title}>
                          <div className="mb-3 flex items-center gap-2 border-b border-line pb-3 text-sm font-semibold text-ink">
                            <IconComp className="h-4 w-4 text-gold-deep" />
                            {col.title}
                          </div>
                          <div className="space-y-0.5">
                            {col.links.map((link) => (
                              <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsMoreDropdownOpen(false)}
                                className="block rounded-lg px-2.5 py-1.5 text-sm text-ink/70 transition-colors hover:bg-canvas hover:text-ink"
                              >
                                {link.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2 xl:flex">
            <Link href="/post-property" className="inline-flex items-center gap-2 rounded-lg border border-gold/70 px-3.5 py-2 text-sm font-semibold text-gold transition-colors hover:bg-gold hover:text-ink">
              <PlusCircle className="h-4 w-4" />
              Post property
            </Link>

            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  aria-expanded={isUserDropdownOpen}
                  className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-3.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-xs font-bold text-ink">
                    {currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U'}
                  </span>
                  <span className="max-w-[110px] truncate">{currentUser.fullName || currentUser.email}</span>
                </button>

                {isUserDropdownOpen && (
                  <div
                    className="absolute right-0 z-[100] mt-2 w-60 rounded-2xl border border-line bg-white p-2 shadow-lift"
                    onMouseLeave={() => setIsUserDropdownOpen(false)}
                  >
                    <div className="border-b border-line px-3 py-2">
                      <p className="truncate text-sm font-semibold text-ink">{currentUser.fullName}</p>
                      <p className="truncate text-xs text-muted">{currentUser.email}</p>
                      <p className="mt-1 text-xs capitalize text-gold-deep">{currentUser.role.toLowerCase()}</p>
                    </div>
                    <div className="space-y-0.5 py-1 text-sm">
                      {userLinks.map(({ href, label, icon: Icon }) => (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-ink/80 hover:bg-canvas hover:text-ink"
                        >
                          <Icon className="h-4 w-4 text-muted" />
                          {label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button type="button" className="btn-gold !rounded-lg !px-4 !py-2" onClick={openSignIn}>
                <User className="h-4 w-4" />
                Sign in
              </button>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            data-testid="nav-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white xl:hidden"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile panel */}
        {isMobileMenuOpen && (
          <div
            data-testid="nav-menu-panel"
            className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-line bg-white xl:hidden"
          >
            <div className="container-site space-y-6 py-5">
              <div className="flex gap-2 sm:hidden">
                {cities.map((city) => (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => handleCityChange(city.name)}
                    className={`flex-1 rounded-full border px-3 py-2 text-sm font-medium ${
                      selectedCity === city.name ? 'border-ink bg-ink text-white' : 'border-line text-ink'
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1">
                {primaryNavLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-base font-medium text-ink hover:bg-canvas"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              {megaMenuColumns.map((col) => (
                <div key={col.title}>
                  <p className="mb-2 px-3 text-sm font-semibold text-gold-deep">{col.title}</p>
                  <div className="space-y-0.5">
                    {col.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm text-ink/75 hover:bg-canvas hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              <div className="grid gap-2 border-t border-line pt-5">
                <Link href="/post-property" onClick={() => setIsMobileMenuOpen(false)} className="btn-secondary w-full">
                  <PlusCircle className="h-4 w-4" />
                  Post property — free
                </Link>
                {currentUser ? (
                  <button
                    type="button"
                    className="btn-secondary w-full !text-rose-600"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out ({currentUser.fullName || currentUser.email})
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary w-full"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openSignIn();
                    }}
                  >
                    Sign in or register
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* AUTH MODAL */}
      <Modal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        title={authMode === 'login' ? 'Welcome back' : 'Create your account'}
      >
        <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs">
          {authError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {authError}
            </div>
          )}

          {authMode === 'register' && (
            <>
              <Input
                label="Full Name"
                placeholder="John Doe"
                value={fullName}
                onChange={(e: any) => setFullName(e.target.value)}
                required
              />
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">I am a</label>
                <select
                  value={role}
                  onChange={(e: any) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-line bg-white p-2.5 text-sm"
                >
                  <option value="USER">Property Seeker / Buyer</option>
                  <option value="OWNER">Property Owner</option>
                  <option value="AGENT">Certified Agent</option>
                  <option value="DEVELOPER">Builder / Developer</option>
                </select>
              </div>
            </>
          )}

          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e: any) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e: any) => setPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            variant="primary"
            className="btn-primary w-full"
            disabled={isLoading}
          >
            {isLoading
              ? 'Processing...'
              : authMode === 'login'
              ? 'Sign in'
              : 'Create account'}
          </Button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setAuthError(null);
              }}
              className="text-sm font-medium text-brand hover:underline"
            >
              {authMode === 'login'
                ? "New to EstateFlow? Create an account"
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
