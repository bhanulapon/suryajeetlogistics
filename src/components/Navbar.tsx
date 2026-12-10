import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, X, ArrowRight, User, Shield } from 'lucide-react';
import {
  CORE_SERVICES,
  HERO_IMAGE,
  SOLUTIONS,
  ServiceItem,
  SolutionItem,
} from '../data/logisticsData';
import type { AuthUser } from './AuthModals';

interface NavbarProps {
  onNavigateTrack: () => void;
  onNavigateShip: () => void;
  onOpenSupport: () => void;
  onSelectService: (service: ServiceItem) => void;
  onSelectSolution: (solution: SolutionItem) => void;
  onOpenUserLogin: () => void;
  onOpenAdminLogin: () => void;
  currentUser: AuthUser | null;
  currentAdmin: AuthUser | null;
}

export default function Navbar({
  onNavigateTrack,
  onNavigateShip,
  onOpenSupport,
  onSelectService,
  onSelectSolution,
  onOpenUserLogin,
  onOpenAdminLogin,
  currentUser,
  currentAdmin,
}: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<'services' | 'solutions' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<'services' | 'solutions' | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 w-full bg-[#111111]/85 backdrop-blur-md text-white border-b border-white/15"
      style={{
        backgroundImage: `linear-gradient(to right, rgba(17,17,17,0.88), rgba(17,17,17,0.78)), url('${HERO_IMAGE}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setOpenMenu(null);
            setMobileOpen(false);
          }}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E31E24]"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="4" fill="#E31E24" />
            <path
              d="M7 18.5L13.5 9.5H20.5L14 18.5H7Z"
              fill="#FFFFFF"
            />
            <path
              d="M15.5 18.5L18.5 14.2H21.5L18.5 18.5H15.5Z"
              fill="#FFFFFF"
              fillOpacity="0.65"
            />
          </svg>
          <span className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-white">
            Suryajeet <span className="text-[#E31E24]">Logistics</span>
          </span>
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {/* Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'services'}
              onClick={() => setOpenMenu(openMenu === 'services' ? null : 'services')}
              className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-neutral-200 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E31E24]"
            >
              <span>Services</span>
              <ChevronDown
                className={`w-4 h-4 text-neutral-400 transition-transform duration-150 ${
                  openMenu === 'services' ? 'rotate-180 text-[#E31E24]' : ''
                }`}
              />
            </button>

            {openMenu === 'services' && (
              <div className="absolute left-0 top-full mt-2 w-[540px] bg-white text-[#111111] rounded-lg shadow-2xl border border-neutral-200 p-4 grid grid-cols-2 gap-2">
                {CORE_SERVICES.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onSelectService(service);
                    }}
                    className="text-left p-3 rounded-md hover:bg-[#F7F7F7] transition-colors duration-150 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#111111] group-hover:text-[#E31E24] transition-colors">
                        {service.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="mt-1 text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                      {service.shortDesc}
                    </p>
                  </button>
                ))}
                <div className="col-span-2 pt-2 mt-1 border-t border-neutral-200 flex items-center justify-between px-2">
                  <span className="text-xs text-neutral-500">
                    Integrated pan-India parcel & freight network
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSection('services')}
                    className="text-xs font-semibold text-[#E31E24] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    View all services
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Solutions Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'solutions'}
              onClick={() => setOpenMenu(openMenu === 'solutions' ? null : 'solutions')}
              className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-neutral-200 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E31E24]"
            >
              <span>Solutions</span>
              <ChevronDown
                className={`w-4 h-4 text-neutral-400 transition-transform duration-150 ${
                  openMenu === 'solutions' ? 'rotate-180 text-[#E31E24]' : ''
                }`}
              />
            </button>

            {openMenu === 'solutions' && (
              <div className="absolute left-0 top-full mt-2 w-[360px] bg-white text-[#111111] rounded-lg shadow-2xl border border-neutral-200 p-3 flex flex-col gap-1">
                {SOLUTIONS.map((solution) => (
                  <button
                    key={solution.id}
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onSelectSolution(solution);
                    }}
                    className="text-left p-3 rounded-md hover:bg-[#F7F7F7] transition-colors duration-150 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#111111] group-hover:text-[#E31E24] transition-colors">
                        {solution.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                      {solution.shortDesc}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onNavigateTrack();
            }}
            className="py-2 text-sm font-medium text-neutral-200 hover:text-white border-b-2 border-transparent hover:border-[#E31E24] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E31E24]"
          >
            Track
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onOpenSupport();
            }}
            className="py-2 text-sm font-medium text-neutral-200 hover:text-white border-b-2 border-transparent hover:border-[#E31E24] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E31E24]"
          >
            Support
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('metrics')}
            className="py-2 text-sm font-medium text-neutral-200 hover:text-white border-b-2 border-transparent hover:border-[#E31E24] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E31E24]"
          >
            About Us
          </button>
        </nav>

        {/* Zone 3: User Login, Admin Login, Primary CTA & Mobile Hamburger */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setMobileOpen(false);
              onOpenUserLogin();
            }}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-neutral-100 hover:text-white border border-white/30 hover:border-white/70 bg-white/[0.06] hover:bg-white/12 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="max-w-[92px] truncate">
              {currentUser ? (
                currentUser.name.split(' ')[0]
              ) : (
                <>
                  <span className="hidden min-[440px]:inline">User Login</span>
                  <span className="min-[440px]:hidden">User</span>
                </>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setMobileOpen(false);
              onOpenAdminLogin();
            }}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E31E24]"
          >
            <Shield className="w-3.5 h-3.5 text-[#E31E24] shrink-0" />
            <span>
              {currentAdmin ? (
                'Admin Panel'
              ) : (
                <>
                  <span className="hidden min-[440px]:inline">Admin Login</span>
                  <span className="min-[440px]:hidden">Admin</span>
                </>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setMobileOpen(false);
              onNavigateShip();
            }}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#E31E24] hover:bg-[#C4161C] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ship Now
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#181818] border-t border-white/10 px-4 py-4 space-y-2 max-h-[80vh] overflow-y-auto">
          <div>
            <button
              type="button"
              onClick={() =>
                setMobileSubmenu(mobileSubmenu === 'services' ? null : 'services')
              }
              className="w-full flex items-center justify-between py-3 px-2 text-sm font-semibold text-white border-b border-white/10"
            >
              <span>Services</span>
              <ChevronDown
                className={`w-4 h-4 text-neutral-400 transition-transform ${
                  mobileSubmenu === 'services' ? 'rotate-180 text-[#E31E24]' : ''
                }`}
              />
            </button>
            {mobileSubmenu === 'services' && (
              <div className="py-2 pl-3 space-y-1">
                {CORE_SERVICES.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onSelectService(service);
                    }}
                    className="w-full text-left py-2.5 px-2 text-sm text-neutral-300 hover:text-white"
                  >
                    {service.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() =>
                setMobileSubmenu(mobileSubmenu === 'solutions' ? null : 'solutions')
              }
              className="w-full flex items-center justify-between py-3 px-2 text-sm font-semibold text-white border-b border-white/10"
            >
              <span>Solutions</span>
              <ChevronDown
                className={`w-4 h-4 text-neutral-400 transition-transform ${
                  mobileSubmenu === 'solutions' ? 'rotate-180 text-[#E31E24]' : ''
                }`}
              />
            </button>
            {mobileSubmenu === 'solutions' && (
              <div className="py-2 pl-3 space-y-1">
                {SOLUTIONS.map((solution) => (
                  <button
                    key={solution.id}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onSelectSolution(solution);
                    }}
                    className="w-full text-left py-2.5 px-2 text-sm text-neutral-300 hover:text-white"
                  >
                    {solution.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateTrack();
            }}
            className="w-full text-left py-3 px-2 text-sm font-semibold text-white border-b border-white/10"
          >
            Track
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSupport();
            }}
            className="w-full text-left py-3 px-2 text-sm font-semibold text-white border-b border-white/10"
          >
            Support
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('metrics')}
            className="w-full text-left py-3 px-2 text-sm font-semibold text-white border-b border-white/10"
          >
            About Us
          </button>

          <div className="pt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenUserLogin();
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white border border-white/25 rounded-md hover:bg-white/10 transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>{currentUser ? currentUser.name.split(' ')[0] : 'User Login'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdminLogin();
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-white/10 border border-white/20 rounded-md hover:bg-white/20 transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#E31E24]" />
              <span>{currentAdmin ? 'Admin Panel' : 'Admin Login'}</span>
            </button>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateShip();
              }}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#E31E24] hover:bg-[#C4161C] rounded-md transition-colors"
            >
              Ship Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
