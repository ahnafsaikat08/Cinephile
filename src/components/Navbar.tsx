import {useEffect, useRef, useState, type FormEvent} from 'react';
import {Menu, Search, X} from 'lucide-react';
import type {AppView} from '../types/omdb';

interface NavbarProps {
  activeView: AppView;
  watchlistCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (value: string) => void;
  onNavigate: (view: Exclude<AppView, 'detail'>) => void;
}

const NAV_ITEMS: {id: Exclude<AppView, 'detail'>; label: string}[] = [
  {id: 'browse', label: 'Browse'},
  {id: 'movies', label: 'Movies'},
  {id: 'series', label: 'Series'},
  {id: 'watchlist', label: 'Watchlist'},
];

export function Navbar({
  activeView,
  watchlistCount,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
}: NavbarProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearchSubmit(searchQuery);
    setMobileSearchOpen(false);
  };

  const handleNavClick = (view: Exclude<AppView, 'detail'>) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#070709]/92 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-gradient-to-b from-[#070709]/95 via-[#070709]/70 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand icon and wordmark */}
        <a
          href="#/browse"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('browse');
          }}
          className="group inline-flex items-center gap-2.5 font-display text-2xl font-semibold leading-none tracking-tight text-[#F4F4F5] hover:text-[#E5A93B] transition-colors whitespace-nowrap shrink-0"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-[#E5A93B]/45 bg-[#0A0A0E] transition-colors group-hover:border-[#E5A93B] shrink-0">
            <img
              src="/favicon.ico"
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full scale-[1.2] object-cover"
            />
          </span>
          <span>Cinephile</span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-[#F4F4F5]' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {item.label}
                {item.id === 'watchlist' && watchlistCount > 0 && (
                  <span className="ml-1.5 font-mono-tabular text-xs text-[#E5A93B]">
                    {watchlistCount}
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-[2px] bg-[#E5A93B] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single search action / compact desktop input */}
        <div className="flex items-center gap-2 shrink-0">
          <form onSubmit={handleSubmit} className="hidden sm:flex items-center relative">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#A1A1AA]"
              aria-hidden="true"
            />
            <input
              ref={desktopInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search titles..."
              aria-label="Search movies and series"
              className="h-9 w-48 lg:w-64 rounded-lg bg-[#101014]/90 border border-white/[0.1] pl-9 pr-8 text-sm text-[#F4F4F5] placeholder:text-[#71717A] transition-colors focus:border-[#E5A93B] focus:bg-[#17171D] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  desktopInputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-2 rounded p-0.5 text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setMobileSearchOpen((prev) => !prev);
            }}
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
            className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#F4F4F5] hover:bg-white/[0.08] cursor-pointer"
          >
            {mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#F4F4F5] hover:bg-white/[0.08] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile expandable search row */}
      {mobileSearchOpen && (
        <div className="sm:hidden border-t border-white/[0.08] bg-[#070709]/95 px-4 py-2.5">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#A1A1AA]"
              aria-hidden="true"
            />
            <input
              ref={mobileInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search movies and series..."
              aria-label="Search movies and series"
              className="h-10 w-full rounded-lg bg-[#101014] border border-white/[0.12] pl-9 pr-9 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#E5A93B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 rounded p-1 text-[#A1A1AA] hover:text-[#F4F4F5]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      )}

      {/* Mobile dropdown navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/[0.08] bg-[#070709]/98 px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex h-11 items-center justify-between rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#17171D] text-[#E5A93B]'
                    : 'text-[#F4F4F5] hover:bg-white/[0.05]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'watchlist' && watchlistCount > 0 && (
                  <span className="font-mono-tabular text-xs text-[#A1A1AA]">
                    {watchlistCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
