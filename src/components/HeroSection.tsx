import { useState, FormEvent, RefObject } from 'react';
import {
  Search,
  Package,
  ArrowRight,
  MapPin,
  Scale,
  AlertCircle,
  Check,
} from 'lucide-react';
import {
  HERO_IMAGE,
  TrackingQueryType,
  calculateShippingRate,
  RateEstimate,
} from '../data/logisticsData';

interface HeroSectionProps {
  activeTab: 'track' | 'ship';
  onTabChange: (tab: 'track' | 'ship') => void;
  onTrackSubmit: (query: string, type: TrackingQueryType) => void;
  onBookPickupFromRate: (prefill: {
    pickupPincode: string;
    deliveryPincode: string;
    weightKg: number;
    serviceOption: string;
    estimatedPrice: number;
  }) => void;
  trackInputRef: RefObject<HTMLInputElement | null>;
  pickupInputRef: RefObject<HTMLInputElement | null>;
}

const QUERY_OPTIONS: { value: TrackingQueryType; label: string; placeholder: string }[] = [
  { value: 'tracking_id', label: 'Tracking ID', placeholder: 'e.g. SJD84920144' },
  { value: 'order_id', label: 'Order ID', placeholder: 'e.g. ORD-99241' },
  { value: 'mobile', label: 'Mobile Number', placeholder: 'e.g. 9876543210' },
];

const QUICK_WEIGHTS = [0.5, 2, 5, 10];

export default function HeroSection({
  activeTab,
  onTabChange,
  onTrackSubmit,
  onBookPickupFromRate,
  trackInputRef,
  pickupInputRef,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Track Order state
  const [queryType, setQueryType] = useState<TrackingQueryType>('tracking_id');
  const [trackingInput, setTrackingInput] = useState('');
  const [trackError, setTrackError] = useState('');

  // Ship Order state
  const [pickupPincode, setPickupPincode] = useState('');
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const [weightKg, setWeightKg] = useState('1.0');
  const [shipError, setShipError] = useState('');
  const [rateEstimate, setRateEstimate] = useState<RateEstimate | null>(null);
  const [selectedRateId, setSelectedRateId] = useState<'express' | 'surface'>('express');

  const activeQueryOption =
    QUERY_OPTIONS.find((opt) => opt.value === queryType) ?? QUERY_OPTIONS[0];

  const handleTrackForm = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = trackingInput.trim();
    if (!trimmed) {
      setTrackError(`Please enter a valid ${activeQueryOption.label} to track your shipment.`);
      return;
    }
    if (queryType === 'mobile' && !/^\+?\d[\d\s-]{8,14}$/.test(trimmed)) {
      setTrackError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setTrackError('');
    onTrackSubmit(trimmed, queryType);
  };

  const handleQuickSample = (sampleValue: string, sampleType: TrackingQueryType) => {
    setQueryType(sampleType);
    setTrackingInput(sampleValue);
    setTrackError('');
    onTabChange('track');
    onTrackSubmit(sampleValue, sampleType);
  };

  const handleRateForm = (e: FormEvent) => {
    e.preventDefault();
    const cleanPickup = pickupPincode.trim();
    const cleanDelivery = deliveryPincode.trim();
    const parsedWeight = parseFloat(weightKg);

    if (!/^\d{6}$/.test(cleanPickup)) {
      setShipError('Enter a valid 6-digit Pickup Pincode (e.g. 110001).');
      return;
    }
    if (!/^\d{6}$/.test(cleanDelivery)) {
      setShipError('Enter a valid 6-digit Delivery Pincode (e.g. 400001).');
      return;
    }
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0 || parsedWeight > 500) {
      setShipError('Enter a package weight between 0.1 kg and 500 kg.');
      return;
    }

    setShipError('');
    const result = calculateShippingRate(cleanPickup, cleanDelivery, parsedWeight);
    setRateEstimate(result);
    setSelectedRateId('express');
  };

  const chosenOption =
    rateEstimate?.options.find((opt) => opt.id === selectedRateId) ?? rateEstimate?.options[0];

  return (
    <section
      id="hero-utility"
      className="relative bg-[#111111] text-white overflow-hidden"
    >
      {/* Background Delivery Boy Wallpaper + Measured Contrast Scrim */}
      <div className="absolute inset-0 pointer-events-none select-none">
        {!heroImgFailed ? (
          <img
            src={HERO_IMAGE}
            alt="Suryajeet Logistics courier holding a parcel beside his delivery scooter at dusk"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="w-full h-full object-cover object-[center_22%] opacity-80"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1A1A1A] via-[#111111] to-[#231011]" />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/40"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30"
          aria-hidden="true"
        />
      </div>

      {/* Hero Split Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Headline & Operational Value */}
          <div className="lg:col-span-7 space-y-6">
            <p className="text-sm font-medium text-[#F5A3A6] tracking-wide">
              Suryajeet Logistics Supply Chain Network
            </p>

            <h1
              className="font-display font-extrabold text-white tracking-tight text-balance leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)' }}
            >
              Fast, Reliable, Fully Integrated Logistics
            </h1>

            <p className="text-base sm:text-lg text-neutral-300 max-w-xl leading-relaxed">
              From single doorstep parcels to nationwide enterprise freight, we combine automated
              sortation hubs, intelligent routing, and transparent last-mile execution across India.
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm text-neutral-400 pt-1">
              <span>ISO 9001:2015 Certified</span>
              <span aria-hidden="true">·</span>
              <span>Automated Cross-Belt Hubs</span>
              <span aria-hidden="true">·</span>
              <span>Real-Time Milestone Visibility</span>
            </div>

            {/* Quick Sample Tracking Links */}
            <div className="pt-3 border-t border-white/10 max-w-xl">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-400">
                <span>Try live tracking:</span>
                <button
                  type="button"
                  onClick={() => handleQuickSample('SJD84920144', 'tracking_id')}
                  className="font-mono text-white hover:text-[#E31E24] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  SJD84920144
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => handleQuickSample('SJD30291847', 'tracking_id')}
                  className="font-mono text-white hover:text-[#E31E24] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  SJD30291847
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => handleQuickSample('ORD-99241', 'order_id')}
                  className="font-mono text-white hover:text-[#E31E24] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  ORD-99241
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Elevated White Utility Card */}
          <div className="lg:col-span-5">
            <div className="bg-white text-[#111111] rounded-xl shadow-2xl border border-neutral-200 overflow-hidden">
              {/* Two-Tab Header */}
              <div
                role="tablist"
                aria-label="Shipment utility tools"
                className="grid grid-cols-2 border-b border-neutral-200 bg-[#F7F7F7]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'track'}
                  onClick={() => onTabChange('track')}
                  className={`relative py-4 px-4 text-sm font-display font-bold flex items-center justify-center gap-2 transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    activeTab === 'track'
                      ? 'bg-white text-[#111111]'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  <Search
                    className={`w-4 h-4 ${
                      activeTab === 'track' ? 'text-[#E31E24]' : 'text-neutral-500'
                    }`}
                  />
                  <span>Track Order</span>
                  {activeTab === 'track' && (
                    <span
                      className="absolute bottom-0 inset-x-0 h-[3px] bg-[#E31E24]"
                      aria-hidden="true"
                    />
                  )}
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'ship'}
                  onClick={() => onTabChange('ship')}
                  className={`relative py-4 px-4 text-sm font-display font-bold flex items-center justify-center gap-2 transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    activeTab === 'ship'
                      ? 'bg-white text-[#111111]'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  <Package
                    className={`w-4 h-4 ${
                      activeTab === 'ship' ? 'text-[#E31E24]' : 'text-neutral-500'
                    }`}
                  />
                  <span>Ship Order</span>
                  {activeTab === 'ship' && (
                    <span
                      className="absolute bottom-0 inset-x-0 h-[3px] bg-[#E31E24]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              {/* Card Body */}
              <div className="p-6 sm:p-7">
                {activeTab === 'track' ? (
                  <form onSubmit={handleTrackForm} className="space-y-5" noValidate>
                    <div>
                      <p className="text-xs font-semibold text-neutral-500 mb-3">
                        Track shipment by
                      </p>
                      <div
                        role="radiogroup"
                        aria-label="Tracking identifier type"
                        className="grid grid-cols-3 gap-2"
                      >
                        {QUERY_OPTIONS.map((option) => {
                          const isSelected = queryType === option.value;
                          return (
                            <label
                              key={option.value}
                              className={`flex items-center gap-2 px-2.5 py-2.5 rounded-md border text-xs font-semibold cursor-pointer transition-colors duration-150 ${
                                isSelected
                                  ? 'border-[#E31E24] bg-[#E31E24]/[0.04] text-[#111111]'
                                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                              }`}
                            >
                              <input
                                type="radio"
                                name="trackingType"
                                value={option.value}
                                checked={isSelected}
                                onChange={() => {
                                  setQueryType(option.value);
                                  setTrackError('');
                                }}
                                className="sr-only"
                              />
                              <span
                                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSelected ? 'border-[#E31E24]' : 'border-neutral-400'
                                }`}
                                aria-hidden="true"
                              >
                                {isSelected && (
                                  <span className="w-2 h-2 rounded-full bg-[#E31E24]" />
                                )}
                              </span>
                              <span className="truncate">{option.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="tracking-query-input"
                        className="block text-sm font-semibold text-[#111111] mb-1.5"
                      >
                        {activeQueryOption.label}
                      </label>
                      <input
                        ref={trackInputRef}
                        id="tracking-query-input"
                        type={queryType === 'mobile' ? 'tel' : 'text'}
                        value={trackingInput}
                        onChange={(e) => {
                          setTrackingInput(e.target.value);
                          if (trackError) setTrackError('');
                        }}
                        placeholder={activeQueryOption.placeholder}
                        className="w-full h-12 px-4 rounded-md border border-neutral-300 bg-white text-[#111111] placeholder:text-neutral-400 font-mono text-sm focus:outline-none focus:border-[#E31E24] focus:ring-2 focus:ring-[#E31E24]/15 transition-colors"
                      />
                      {trackError && (
                        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#E31E24]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{trackError}</span>
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full h-12 px-6 bg-[#E31E24] hover:bg-[#C4161C] text-white font-display font-bold text-sm rounded-md transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                    >
                      <span>Track Order</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <p className="text-xs text-neutral-500 leading-relaxed">
                      Enter any Tracking ID, Order ID, or registered mobile number to inspect
                      live hub scans and delivery milestones.
                    </p>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <form onSubmit={handleRateForm} className="space-y-4" noValidate>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="pickup-pincode"
                            className="block text-xs font-semibold text-[#111111] mb-1.5"
                          >
                            Pickup Pincode
                          </label>
                          <div className="relative">
                            <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              ref={pickupInputRef}
                              id="pickup-pincode"
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              value={pickupPincode}
                              onChange={(e) => {
                                setPickupPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                                if (shipError) setShipError('');
                              }}
                              placeholder="110001"
                              className="w-full h-11 pl-9 pr-3 rounded-md border border-neutral-300 bg-white text-[#111111] font-mono text-sm placeholder:text-neutral-400 focus:outline-none focus:border-[#E31E24] focus:ring-2 focus:ring-[#E31E24]/15"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="delivery-pincode"
                            className="block text-xs font-semibold text-[#111111] mb-1.5"
                          >
                            Delivery Pincode
                          </label>
                          <div className="relative">
                            <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="delivery-pincode"
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              value={deliveryPincode}
                              onChange={(e) => {
                                setDeliveryPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                                if (shipError) setShipError('');
                              }}
                              placeholder="400001"
                              className="w-full h-11 pl-9 pr-3 rounded-md border border-neutral-300 bg-white text-[#111111] font-mono text-sm placeholder:text-neutral-400 focus:outline-none focus:border-[#E31E24] focus:ring-2 focus:ring-[#E31E24]/15"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="package-weight"
                            className="text-xs font-semibold text-[#111111]"
                          >
                            Package Weight (kg)
                          </label>
                          <div className="flex items-center gap-1.5">
                            {QUICK_WEIGHTS.map((w) => (
                              <button
                                key={w}
                                type="button"
                                onClick={() => setWeightKg(String(w))}
                                className={`px-2 py-0.5 text-[11px] font-mono rounded border transition-colors cursor-pointer ${
                                  parseFloat(weightKg) === w
                                    ? 'border-[#111111] bg-[#111111] text-white'
                                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
                                }`}
                              >
                                {w}kg
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="relative">
                          <Scale className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="package-weight"
                            type="number"
                            step="0.1"
                            min="0.1"
                            max="500"
                            value={weightKg}
                            onChange={(e) => {
                              setWeightKg(e.target.value);
                              if (shipError) setShipError('');
                            }}
                            placeholder="1.0"
                            className="w-full h-11 pl-9 pr-12 rounded-md border border-neutral-300 bg-white text-[#111111] font-mono text-sm placeholder:text-neutral-400 focus:outline-none focus:border-[#E31E24] focus:ring-2 focus:ring-[#E31E24]/15"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-neutral-500">
                            kg
                          </span>
                        </div>
                      </div>

                      {shipError && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-[#E31E24]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{shipError}</span>
                        </p>
                      )}

                      <button
                        type="submit"
                        className="w-full h-11 px-5 bg-[#E31E24] hover:bg-[#C4161C] text-white font-display font-bold text-sm rounded-md transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Calculate Instant Rate</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Rate Estimate Output */}
                    {rateEstimate && chosenOption && (
                      <div className="pt-4 border-t border-neutral-200 space-y-3">
                        <div className="flex items-center justify-between text-xs text-neutral-600">
                          <span className="font-medium text-[#111111]">
                            {rateEstimate.pickupCity} → {rateEstimate.deliveryCity}
                          </span>
                          <span className="tabular-nums text-neutral-500">
                            {rateEstimate.zoneLabel}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          {rateEstimate.options.map((opt) => {
                            const active = opt.id === selectedRateId;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setSelectedRateId(opt.id)}
                                className={`text-left p-3 rounded-md border transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#E31E24] bg-[#E31E24]/[0.04]'
                                    : 'border-neutral-200 hover:border-neutral-300 bg-white'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-[#111111]">
                                    {opt.name}
                                  </span>
                                  {active && <Check className="w-3.5 h-3.5 text-[#E31E24]" />}
                                </div>
                                <div className="mt-1.5 font-mono text-lg font-bold text-[#111111] tabular-nums">
                                  ₹{opt.priceInr}
                                </div>
                                <div className="text-[11px] text-neutral-500 mt-0.5">
                                  {opt.transitTime}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onBookPickupFromRate({
                              pickupPincode: rateEstimate.pickupPincode,
                              deliveryPincode: rateEstimate.deliveryPincode,
                              weightKg: rateEstimate.weightKg,
                              serviceOption: chosenOption.name,
                              estimatedPrice: chosenOption.priceInr,
                            })
                          }
                          className="w-full h-10 px-4 bg-[#111111] hover:bg-neutral-800 text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
                        >
                          Book {chosenOption.name} Pickup · ₹{chosenOption.priceInr}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
