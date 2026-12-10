import { useEffect, useState } from 'react';
import {
  X,
  Check,
  MapPin,
  Package,
  Copy,
  Headphones,
  Clock,
  Truck,
} from 'lucide-react';
import { TrackingResult } from '../data/logisticsData';

interface TrackingModalProps {
  result: TrackingResult | null;
  onClose: () => void;
  onNeedHelp: (awbNumber: string) => void;
}

export default function TrackingModal({ result, onClose, onNeedHelp }: TrackingModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!result) return;
    setCopied(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [result, onClose]);

  if (!result) return null;

  const progressPercent = (result.currentStepIndex / (result.steps.length - 1)) * 100;

  const handleCopy = () => {
    const shareText = `Suryajeet Logistics Tracking — AWB: ${result.awbNumber} | Status: ${result.statusLabel} | Route: ${result.origin} to ${result.destination}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white text-[#111111] rounded-xl shadow-2xl border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Charcoal Header */}
        <div className="bg-[#111111] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-400">
              <span>Tracking Status</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-white">{result.awbNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{result.orderNumber}</span>
            </div>
            <h2
              id="tracking-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-white"
            >
              {result.statusLabel}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#E31E24] shrink-0" />
              <span>{result.estimatedDelivery}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tracking window"
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shipment Summary Metadata Strip */}
        <div className="bg-[#F7F7F7] px-6 py-4 border-b border-neutral-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-neutral-500 block">Route</span>
            <span className="font-semibold text-[#111111] mt-0.5 block">
              {result.origin.split(',')[0]} → {result.destination}
            </span>
          </div>
          <div>
            <span className="text-neutral-500 block">Service & Weight</span>
            <span className="font-semibold text-[#111111] mt-0.5 block tabular-nums">
              {result.serviceType} · {result.weightKg}
            </span>
          </div>
          <div>
            <span className="text-neutral-500 block">Last Hub Scan</span>
            <span className="font-semibold text-[#111111] mt-0.5 block tabular-nums">
              {result.lastUpdated}
            </span>
          </div>
        </div>

        {/* 4-Step Delivery Progress Bar */}
        <div className="px-6 py-6 border-b border-neutral-200">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-sm font-bold text-[#111111]">
              4-Step Delivery Progress
            </h3>
            <span className="text-xs font-mono text-neutral-500 tabular-nums">
              Step {result.currentStepIndex + 1} of {result.steps.length}
            </span>
          </div>

          {/* Desktop / Horizontal Progress Bar */}
          <div className="relative">
            <div
              className="hidden sm:block absolute top-4 left-6 right-6 h-0.5 bg-neutral-200"
              aria-hidden="true"
            >
              <div
                className="h-full bg-[#E31E24] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-2 relative">
              {result.steps.map((step) => (
                <li
                  key={step.id}
                  className="flex sm:flex-col items-start sm:items-center sm:text-center gap-3 sm:gap-2"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border-2 transition-colors ${
                      step.completed
                        ? 'bg-[#E31E24] border-[#E31E24] text-white'
                        : 'bg-white border-neutral-300 text-neutral-400'
                    }`}
                  >
                    {step.completed ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <span className="tabular-nums">{step.id}</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div
                      className={`text-xs font-bold ${
                        step.current
                          ? 'text-[#E31E24]'
                          : step.completed
                            ? 'text-[#111111]'
                            : 'text-neutral-400'
                      }`}
                    >
                      {step.label}
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5 tabular-nums">
                      {step.timestamp}
                    </div>
                    <div className="text-[11px] text-neutral-500 truncate max-w-[160px] sm:max-w-[130px]">
                      {step.location.split(',')[0]}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Scan Activity Log */}
        <div className="px-6 py-5">
          <h3 className="font-display text-sm font-bold text-[#111111] mb-4 flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#E31E24]" />
            <span>Shipment Checkpoint History</span>
          </h3>
          <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
            {result.scans.map((scan, idx) => (
              <div
                key={`${scan.timestamp}-${idx}`}
                className={`p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2 ${
                  idx === 0 ? 'bg-[#F7F7F7]' : 'bg-white'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#111111] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                    <span>{scan.hub}</span>
                  </div>
                  <p className="text-xs text-neutral-600 pl-5">{scan.activity}</p>
                </div>
                <span className="text-[11px] font-mono text-neutral-500 whitespace-nowrap tabular-nums pl-5 sm:pl-0">
                  {scan.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#F7F7F7] border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNeedHelp(result.awbNumber)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 hover:text-[#E31E24] transition-colors cursor-pointer"
          >
            <Headphones className="w-4 h-4" />
            <span>Need help with this shipment?</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#111111] bg-white border border-neutral-300 hover:border-[#111111] rounded-md transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#E31E24]" />
                  <span>Details Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Tracking Info</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#111111] hover:bg-neutral-800 rounded-md transition-colors cursor-pointer"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Done</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
