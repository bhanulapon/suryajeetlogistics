import { useEffect, useState, FormEvent } from 'react';
import { X, Check, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { LEGAL_DOCS, ServiceItem, SolutionItem } from '../data/logisticsData';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ title, subtitle, onClose, children }: ModalShellProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white text-[#111111] rounded-xl shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#111111] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            {subtitle && (
              <p className="text-xs font-medium text-[#F5A3A6] mb-1">{subtitle}</p>
            )}
            <h2 className="font-display text-xl font-bold text-white">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function ServiceDetailModal({
  service,
  onClose,
  onRequestAccount,
}: {
  service: ServiceItem | null;
  onClose: () => void;
  onRequestAccount: (mode: 'personal' | 'business') => void;
}) {
  if (!service) return null;

  return (
    <ModalShell
      title={service.title}
      subtitle={`Service ${service.number} · ${service.specLine}`}
      onClose={onClose}
    >
      <div className="space-y-5">
        <p className="text-sm text-neutral-700 leading-relaxed">{service.overview}</p>

        <div className="space-y-2.5">
          <h3 className="font-display text-sm font-bold text-[#111111]">
            Operational Capabilities
          </h3>
          <ul className="space-y-2">
            {service.capabilities.map((cap) => (
              <li key={cap} className="flex items-start gap-2.5 text-sm text-neutral-700">
                <Check className="w-4 h-4 text-[#E31E24] shrink-0 mt-0.5" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 bg-[#F7F7F7] rounded-lg border border-neutral-200 flex items-start gap-3 text-xs text-neutral-700">
          <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
          <span>{service.slaNote}</span>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:border-[#111111] rounded-md transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestAccount(service.id === 'express-parcel' ? 'personal' : 'business');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#E31E24] hover:bg-[#C4161C] rounded-md transition-colors cursor-pointer"
          >
            <span>Get Started with {service.title}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function SolutionDetailModal({
  solution,
  onClose,
  onStartMode,
}: {
  solution: SolutionItem | null;
  onClose: () => void;
  onStartMode: (mode: 'personal' | 'business') => void;
}) {
  if (!solution) return null;

  return (
    <ModalShell title={solution.title} subtitle={solution.kicker} onClose={onClose}>
      <div className="space-y-5">
        <p className="text-sm text-neutral-700 leading-relaxed">{solution.overview}</p>

        <div className="space-y-2.5">
          <h3 className="font-display text-sm font-bold text-[#111111]">
            What You Get
          </h3>
          <ul className="space-y-2">
            {solution.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-700">
                <Check className="w-4 h-4 text-[#E31E24] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-neutral-500">{solution.metricsLine}</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartMode(solution.ctaMode);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#E31E24] hover:bg-[#C4161C] rounded-md transition-colors cursor-pointer"
          >
            <span>{solution.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export interface PickupPrefill {
  pickupPincode?: string;
  deliveryPincode?: string;
  weightKg?: number;
  serviceOption?: string;
  estimatedPrice?: number;
}

export function AccountBookingModal({
  mode,
  prefill,
  onClose,
}: {
  mode: 'personal' | 'business' | null;
  prefill?: PickupPrefill | null;
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pickupPin, setPickupPin] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState('100 – 1,000 shipments');
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    setError('');
    setSubmittedRef(null);
    setPickupPin(prefill?.pickupPincode ?? '');
  }, [mode, prefill]);

  if (!mode) return null;

  const isBusiness = mode === 'business';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (isBusiness && !companyName.trim()) {
      setError('Please enter your company or brand name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^\+?\d[\d\s-]{8,14}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!isBusiness && !/^\d{6}$/.test(pickupPin.trim())) {
      setError('Please enter a valid 6-digit pickup pincode.');
      return;
    }

    setError('');
    const refId = isBusiness
      ? `SJD-BIZ-${Math.floor(100000 + Math.random() * 900000)}`
      : `SJD-PKP-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refId);
  };

  return (
    <ModalShell
      title={isBusiness ? 'Open a Business Shipping Account' : 'Schedule Doorstep Personal Pickup'}
      subtitle={isBusiness ? 'D2C & Enterprise Onboarding' : 'Personal Courier Booking'}
      onClose={onClose}
    >
      {submittedRef ? (
        <div className="py-4 space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#E31E24]/10 text-[#E31E24] flex items-center justify-center">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-[#111111]">
              {isBusiness ? 'Business Account Request Confirmed' : 'Pickup Slot Registered'}
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              {isBusiness
                ? `Our enterprise onboarding team will contact ${email} within 2 business hours with custom rate slabs and API sandbox credentials.`
                : `A Suryajeet Logistics executive has been queued for pincode ${pickupPin}. Confirmation details have been sent to ${phone}.`}
            </p>
          </div>
          <div className="p-4 bg-[#F7F7F7] border border-neutral-200 rounded-lg text-xs flex items-center justify-between">
            <span className="text-neutral-600">Reference Number</span>
            <span className="font-mono font-bold text-[#111111]">{submittedRef}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 bg-[#111111] hover:bg-neutral-800 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
          >
            Back to Suryajeet Logistics
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {prefill?.estimatedPrice && (
            <div className="p-3.5 bg-[#F7F7F7] border border-neutral-200 rounded-lg text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#111111]">
                {prefill.serviceOption} ({prefill.pickupPincode} → {prefill.deliveryPincode},{' '}
                {prefill.weightKg} kg)
              </span>
              <span className="font-mono font-bold text-[#E31E24] tabular-nums">
                Est. ₹{prefill.estimatedPrice}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
              />
            </div>

            {isBusiness ? (
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1">
                  Company / Store Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Verve Apparel Pvt. Ltd."
                  className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1">
                  Pickup Pincode
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pickupPin}
                  onChange={(e) => setPickupPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="110001"
                  className="w-full h-11 px-3.5 rounded-md border border-neutral-300 font-mono text-sm focus:outline-none focus:border-[#E31E24]"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full h-11 px-3.5 rounded-md border border-neutral-300 font-mono text-sm focus:outline-none focus:border-[#E31E24]"
              />
            </div>
          </div>

          {isBusiness && (
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Estimated Monthly Shipment Volume
              </label>
              <select
                value={monthlyVolume}
                onChange={(e) => setMonthlyVolume(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#E31E24]"
              >
                <option>Under 100 shipments / month</option>
                <option>100 – 1,000 shipments / month</option>
                <option>1,000 – 10,000 shipments / month</option>
                <option>10,000+ shipments / month (Enterprise)</option>
              </select>
            </div>
          )}

          {error && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#E31E24]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            className="w-full h-12 bg-[#E31E24] hover:bg-[#C4161C] text-white font-display font-bold text-sm rounded-md transition-colors cursor-pointer"
          >
            {isBusiness ? 'Request Business Account' : 'Confirm Pickup Booking'}
          </button>
        </form>
      )}
    </ModalShell>
  );
}

export function SupportModal({
  open,
  prefillAwb,
  onClose,
}: {
  open: boolean;
  prefillAwb?: string;
  onClose: () => void;
}) {
  const [awb, setAwb] = useState('');
  const [topic, setTopic] = useState('Delivery Delay or Reattempt');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAwb(prefillAwb ?? '');
      setError('');
      setTicketId(null);
    }
  }, [open, prefillAwb]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) {
      setError('Please enter your phone number or email so our desk can reply.');
      return;
    }
    if (!message.trim()) {
      setError('Please describe how we can assist with your shipment.');
      return;
    }
    setError('');
    setTicketId(`TKT-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  return (
    <ModalShell
      title="24/7 Live Support & Escalation Desk"
      subtitle="Toll-Free: 1800-209-7482 · support@suryajeetlogistics.com"
      onClose={onClose}
    >
      {ticketId ? (
        <div className="py-4 space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#E31E24]/10 text-[#E31E24] flex items-center justify-center">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-[#111111]">
              Support Ticket Created
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Our operations specialist has received your request and will respond via{' '}
              <span className="font-semibold text-[#111111]">{contact}</span> within 30 minutes.
            </p>
          </div>
          <div className="p-4 bg-[#F7F7F7] border border-neutral-200 rounded-lg text-xs flex items-center justify-between">
            <span className="text-neutral-600">Ticket ID</span>
            <span className="font-mono font-bold text-[#111111]">{ticketId}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 bg-[#111111] hover:bg-neutral-800 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Tracking / AWB Number (Optional)
              </label>
              <input
                type="text"
                value={awb}
                onChange={(e) => setAwb(e.target.value)}
                placeholder="SJD84920144"
                className="w-full h-11 px-3.5 rounded-md border border-neutral-300 font-mono text-sm focus:outline-none focus:border-[#E31E24]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Issue Category
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#E31E24]"
              >
                <option>Delivery Delay or Reattempt</option>
                <option>Pickup Reschedule</option>
                <option>Address / Phone Correction</option>
                <option>Business Billing & COD Remittance</option>
                <option>Damage or Missing Item Claim</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Phone Number or Email
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="9876543210 or name@company.com"
              className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Details
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share relevant delivery instructions or hub details..."
              className="w-full p-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#E31E24]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            className="w-full h-11 bg-[#E31E24] hover:bg-[#C4161C] text-white font-display font-bold text-sm rounded-md transition-colors cursor-pointer"
          >
            Submit Support Request
          </button>
        </form>
      )}
    </ModalShell>
  );
}

export function LegalModal({
  docKey,
  onClose,
}: {
  docKey: 'terms' | 'privacy' | 'prohibited' | 'claims' | null;
  onClose: () => void;
}) {
  if (!docKey) return null;
  const doc = LEGAL_DOCS[docKey];
  if (!doc) return null;

  return (
    <ModalShell title={doc.title} subtitle={doc.updated} onClose={onClose}>
      <div className="space-y-4">
        {doc.paragraphs.map((p, idx) => (
          <p key={idx} className="text-sm text-neutral-700 leading-relaxed">
            {p}
          </p>
        ))}
        <div className="pt-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#111111] hover:bg-neutral-800 rounded-md transition-colors cursor-pointer"
          >
            Close Policy
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
