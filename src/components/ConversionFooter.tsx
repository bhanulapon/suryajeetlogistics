import { useState } from 'react';
import { ArrowRight, Mail, Phone, MapPin } from 'lucide-react';
import {
  CORE_SERVICES,
  HERO_IMAGE,
  SOLUTIONS,
  ServiceItem,
  SolutionItem,
} from '../data/logisticsData';

interface ConversionFooterProps {
  onOpenAccountModal: (mode: 'personal' | 'business') => void;
  onSelectService: (service: ServiceItem) => void;
  onSelectSolution: (solution: SolutionItem) => void;
  onNavigateTrack: () => void;
  onNavigateShip: () => void;
  onOpenSupport: () => void;
  onOpenLegal: (docKey: 'terms' | 'privacy' | 'prohibited' | 'claims') => void;
}

export default function ConversionFooter({
  onOpenAccountModal,
  onSelectService,
  onSelectSolution,
  onNavigateTrack,
  onNavigateShip,
  onOpenSupport,
  onOpenLegal,
}: ConversionFooterProps) {
  const [bgFailed, setBgFailed] = useState(false);

  return (
    <div className="relative bg-[#111111] text-white overflow-hidden">
      {/* Delivery Boy Wallpaper Background */}
      <div className="absolute inset-0 pointer-events-none select-none">
        {!bgFailed ? (
          <img
            src={HERO_IMAGE}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-cover object-[center_25%] opacity-45"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1A1A1A] via-[#111111] to-[#231011]" />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/80 to-black/90"
          aria-hidden="true"
        />
      </div>

      {/* Bottom Conversion Banner */}
      <section className="relative z-10 overflow-hidden border-b border-white/15">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold text-[#E31E24]">
                Get Started Today
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
                Ready to ship with Suryajeet Logistics?
              </h2>
              <p className="text-base text-neutral-300 leading-relaxed">
                Book an immediate doorstep parcel pickup for personal items or activate a
                corporate logistics account with volume rates and API credentials.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAccountModal('personal')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#E31E24] hover:bg-[#C4161C] text-white font-display font-bold text-sm rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Personal Shipping</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenAccountModal('business')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white hover:bg-neutral-100 text-[#111111] font-display font-bold text-sm rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E31E24]"
              >
                <span>Business Account</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Column Corporate Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Contact */}
          <div className="lg:col-span-4 space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <svg
                width="26"
                height="26"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect width="28" height="28" rx="4" fill="#E31E24" />
                <path d="M7 18.5L13.5 9.5H20.5L14 18.5H7Z" fill="#FFFFFF" />
                <path
                  d="M15.5 18.5L18.5 14.2H21.5L18.5 18.5H15.5Z"
                  fill="#FFFFFF"
                  fillOpacity="0.65"
                />
              </svg>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                Suryajeet <span className="text-[#E31E24]">Logistics</span>
              </span>
            </div>

            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Technology-driven express parcel, fulfillment warehousing, and heavy freight
              infrastructure built for reliability across India.
            </p>

            <div className="space-y-2.5 text-xs text-neutral-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                <span>Plot 14, Logistics Park Sector 18, Gurugram, Haryana 122015</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-neutral-500 shrink-0" />
                <span className="tabular-nums">1800-209-7482 (24/7 Operations Desk)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-neutral-500 shrink-0" />
                <span>support@suryajeetlogistics.com</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-1">
              {[
                {
                  name: 'LinkedIn',
                  path: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z M4 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
                },
                {
                  name: 'X',
                  path: 'M4 4l11.733 16h4.267l-11.733 -16z M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772',
                },
                {
                  name: 'Instagram',
                  path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01',
                },
              ].map((social) => (
                <button
                  key={social.name}
                  type="button"
                  aria-label={`Suryajeet Logistics on ${social.name}`}
                  onClick={onOpenSupport}
                  className="w-9 h-9 rounded-md border border-white/15 bg-white/[0.03] hover:border-[#E31E24] hover:bg-[#E31E24] text-neutral-300 hover:text-white inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={social.path} />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          {/* Column 2: Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-bold text-white">Services</h3>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              {CORE_SERVICES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Solutions & Quick Tools */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-sm font-bold text-white">Solutions</h3>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              {SOLUTIONS.map((sol) => (
                <li key={sol.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSolution(sol)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {sol.title}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onNavigateTrack}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Track Shipment
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateShip}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Rate Calculator
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Support & Legal */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-bold text-white">Support & Policies</h3>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <button
                  type="button"
                  onClick={onOpenSupport}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  24/7 Help Desk & Escalations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('prohibited')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Prohibited & Restricted Items
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('claims')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Refund & Claims Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 Suryajeet Logistics Pvt. Ltd. All rights reserved.</p>
          <p>ISO 9001:2015 Certified · CIN U63090HR2019PTC084211</p>
        </div>
      </footer>
    </div>
  );
}
