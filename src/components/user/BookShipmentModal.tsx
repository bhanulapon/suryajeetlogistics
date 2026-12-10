import { useState, FormEvent, useEffect } from 'react';
import {
  X,
  MapPin,
  User,
  Scale,
  Zap,
  Truck,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import {
  CustomerShipment,
  DeliverySpeed,
  SavedAddress,
  estimateCustomerPrice,
} from '../../data/userPortalData';

interface BookShipmentModalProps {
  open: boolean;
  savedAddresses: SavedAddress[];
  onClose: () => void;
  onBookSuccess: (shipment: CustomerShipment) => void;
}

function extractCityShort(address: string): string {
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return parts.slice(-2).join(', ').replace(/\b\d{6}\b/g, '').trim().replace(/,\s*$/, '');
  }
  return address.trim().slice(0, 24) || 'India Hub';
}

export default function BookShipmentModal({
  open,
  savedAddresses,
  onClose,
  onBookSuccess,
}: BookShipmentModalProps) {
  const defaultAddr = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];

  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [weightKg, setWeightKg] = useState('2.0');
  const [deliveryType, setDeliveryType] = useState<DeliverySpeed>('Express');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (defaultAddr && !pickupAddress) {
      setPickupAddress(`${defaultAddr.addressLine}, ${defaultAddr.city} ${defaultAddr.pincode}`);
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, defaultAddr, onClose]);

  if (!open) return null;

  const parsedWeight = parseFloat(weightKg);
  const validWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0.5;
  const standardEstimate = estimateCustomerPrice(validWeight, 'Standard');
  const expressEstimate = estimateCustomerPrice(validWeight, 'Express');
  const liveEstimate = deliveryType === 'Express' ? expressEstimate : standardEstimate;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pickupAddress.trim().length < 6) {
      setError('Please enter a complete pickup address.');
      return;
    }
    if (dropoffAddress.trim().length < 6) {
      setError('Please enter a complete drop-off address.');
      return;
    }
    if (recipientName.trim().length < 2) {
      setError('Please enter the recipient full name.');
      return;
    }
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0 || parsedWeight > 100) {
      setError('Enter a package weight between 0.1 kg and 100 kg.');
      return;
    }

    const trackingId = `SJD${Math.floor(84950000 + Math.random() * 49999)}`;
    const invoiceNumber = `INV-SJ-${Math.floor(4500 + Math.random() * 5000)}`;
    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newShipment: CustomerShipment = {
      trackingId,
      invoiceNumber,
      recipientName: recipientName.trim(),
      pickupAddress: pickupAddress.trim(),
      originCity: extractCityShort(pickupAddress),
      dropoffAddress: dropoffAddress.trim(),
      destinationCity: extractCityShort(dropoffAddress),
      date: todayStr,
      estimatedDelivery:
        deliveryType === 'Express' ? 'Est. 1 – 2 Business Days' : 'Est. 3 – 5 Business Days',
      weightKg: Number(parsedWeight.toFixed(1)),
      deliveryType,
      costInr: liveEstimate,
      status: 'In Transit',
      currentStepIndex: 0,
      latestScan: 'Order placed online — Pickup executive assigned for doorstep collection',
    };

    onBookSuccess(newShipment);
    setDropoffAddress('');
    setRecipientName('');
    setWeightKg('2.0');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-shipment-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-white text-[#0F172A] rounded-xl shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#0F172A] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-orange-300">Suryajeet Logistics Dispatch</p>
            <h2 id="book-shipment-title" className="font-display text-xl font-bold mt-0.5">
              Book New Shipment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {/* Saved Pickup Address Quick Selector */}
          {savedAddresses.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Quick-fill pickup:</span>
              {savedAddresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() =>
                    setPickupAddress(`${addr.addressLine}, ${addr.city} ${addr.pincode}`)
                  }
                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:border-[#2563EB] hover:text-[#2563EB] text-slate-700 font-medium transition-colors cursor-pointer"
                >
                  {addr.label}
                </button>
              ))}
            </div>
          )}

          <div>
            <label
              htmlFor="book-pickup-address"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Pickup Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                id="book-pickup-address"
                type="text"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="Street, Area, City, Pincode"
                className="w-full h-10 pl-10 pr-3.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="book-dropoff-address"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Drop-off Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-orange-500 absolute left-3.5 top-3 pointer-events-none" />
              <input
                id="book-dropoff-address"
                type="text"
                value={dropoffAddress}
                onChange={(e) => setDropoffAddress(e.target.value)}
                placeholder="Flat/Building, Street, City, Pincode"
                className="w-full h-10 pl-10 pr-3.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="book-recipient-name"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Recipient Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="book-recipient-name"
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Riya Kapoor"
                  className="w-full h-10 pl-10 pr-3.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="book-weight"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Package Weight (kg)
              </label>
              <div className="relative">
                <Scale className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="book-weight"
                  type="number"
                  step="0.5"
                  min="0.1"
                  max="100"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full h-10 pl-10 pr-10 text-sm font-mono rounded-lg border border-slate-300 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                  kg
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Type Selector with Live Pricing */}
          <div>
            <p className="text-xs font-semibold text-[#0F172A] mb-2">Delivery Type</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryType('Standard')}
                className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  deliveryType === 'Standard'
                    ? 'border-[#2563EB] bg-blue-50/60'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                    <Truck className="w-4 h-4 text-[#2563EB]" />
                    Standard Surface
                  </span>
                  <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                    ₹{standardEstimate}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  3 – 5 Business Days · Doorstep pickup included
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('Express')}
                className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  deliveryType === 'Express'
                    ? 'border-[#EA580C] bg-orange-50/60'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                    <Zap className="w-4 h-4 text-[#EA580C]" />
                    Express Air
                  </span>
                  <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                    ₹{expressEstimate}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  1 – 2 Business Days · Priority air linehaul
                </p>
              </button>
            </div>
          </div>

          {/* Live Price Summary Strip */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#0F172A]">
                Estimated Total (incl. 18% GST)
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                {deliveryType} Delivery · {validWeight.toFixed(1)} kg · Instant Tracking ID
              </div>
            </div>
            <div className="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
              ₹{liveEstimate.toLocaleString('en-IN')}
            </div>
          </div>

          {error && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
            >
              <span>Confirm & Generate Tracking ID</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
