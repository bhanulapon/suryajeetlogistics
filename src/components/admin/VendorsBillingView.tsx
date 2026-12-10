import { useState } from 'react';
import { Building2, Scale, Receipt, CheckCircle2 } from 'lucide-react';
import {
  CarrierVendor,
  FREIGHT_RATE_QUOTES,
  InvoiceAuditStatus,
  VendorInvoice,
} from '../../data/adminDashboardData';

interface VendorsBillingViewProps {
  vendors: CarrierVendor[];
  invoices: VendorInvoice[];
  onUpdateInvoiceStatus: (invoiceId: string, nextStatus: InvoiceAuditStatus) => void;
}

const CORRIDORS = Array.from(new Set(FREIGHT_RATE_QUOTES.map((q) => q.corridor)));

export default function VendorsBillingView({
  vendors,
  invoices,
  onUpdateInvoiceStatus,
}: VendorsBillingViewProps) {
  const [selectedCorridor, setSelectedCorridor] = useState(CORRIDORS[0]);
  const [sampleWeight, setSampleWeight] = useState(100);
  const [auditFilter, setAuditFilter] = useState<'All' | InvoiceAuditStatus>('All');
  const [toastMsg, setToastMsg] = useState('');

  const corridorQuotes = FREIGHT_RATE_QUOTES.filter(
    (q) => q.corridor === selectedCorridor
  ).map((q) => ({
    ...q,
    estimatedTotal: q.baseRateInr + q.perKgInr * sampleWeight,
  }));

  const lowestCost = Math.min(...corridorQuotes.map((q) => q.estimatedTotal));

  const filteredInvoices =
    auditFilter === 'All'
      ? invoices
      : invoices.filter((inv) => inv.status === auditFilter);

  const handleStatusChange = (invoice: VendorInvoice, next: InvoiceAuditStatus) => {
    onUpdateInvoiceStatus(invoice.id, next);
    setToastMsg(`Invoice ${invoice.id} status updated to ${next}.`);
    setTimeout(() => setToastMsg(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
          Vendors & Billing Administration
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Manage carrier partnerships, benchmark lane freight rates, and audit vendor invoices.
        </p>
      </div>

      {toastMsg && (
        <div className="px-4 py-2.5 bg-blue-50 border border-blue-200 text-blue-900 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Carrier Directory */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0F172A] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#1D4ED8]" />
            <span>Carriers & Transporters Directory</span>
          </h2>
          <span className="text-xs text-slate-500">{vendors.length} contracted partners</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Carrier / Transporter</th>
                <th className="py-3 px-4">Service Mode</th>
                <th className="py-3 px-4 text-right">Active Lanes</th>
                <th className="py-3 px-4 text-right">On-Time SLA</th>
                <th className="py-3 px-4">Operations Contact</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {vendors.map((vendor) => (
                <tr key={vendor.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#0F172A]">{vendor.name}</div>
                    <div className="font-mono text-[11px] text-slate-500">{vendor.id}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{vendor.category}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                    {vendor.activeLanes}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                    {vendor.onTimeRate.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[#0F172A]">{vendor.contactName}</div>
                    <div className="text-[11px] text-slate-500">{vendor.contactEmail}</div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 text-[11px] font-semibold rounded border ${
                        vendor.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {vendor.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Freight Rate Comparison */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#1D4ED8]" />
              <span>Freight Rate Comparison</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare contracted base rates and per-kg tariffs by corridor and load weight
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Select corridor"
              value={selectedCorridor}
              onChange={(e) => setSelectedCorridor(e.target.value)}
              className="h-9 px-3 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-[#0F172A]"
            >
              {CORRIDORS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="rate-weight-input" className="text-slate-600 font-medium">
                Load (kg):
              </label>
              <input
                id="rate-weight-input"
                type="number"
                min={10}
                max={5000}
                step={10}
                value={sampleWeight}
                onChange={(e) => setSampleWeight(Math.max(10, Number(e.target.value) || 10))}
                className="w-24 h-9 px-2.5 font-mono text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {corridorQuotes.map((quote) => {
            const isBestPrice = quote.estimatedTotal === lowestCost;
            return (
              <div
                key={`${quote.carrier}-${quote.mode}`}
                className={`p-4 rounded-xl border ${
                  isBestPrice
                    ? 'border-[#1D4ED8] bg-blue-50/40'
                    : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">{quote.carrier}</span>
                  {isBestPrice && (
                    <span className="text-[11px] font-semibold text-[#1D4ED8]">Lowest Cost</span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {quote.mode} · Transit {quote.transitDays}
                </div>
                <div className="mt-3 font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
                  ₹{quote.estimatedTotal.toLocaleString('en-IN')}
                </div>
                <div className="mt-2 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-600 font-mono tabular-nums">
                  <span>
                    Base ₹{quote.baseRateInr} + ₹{quote.perKgInr}/kg
                  </span>
                  <span>SLA {quote.onTimeSla}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invoice Audit Status Tracker */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#1D4ED8]" />
              <span>Invoice Audit Status Tracker</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review billed freight variances, approve settlements, and mark disbursements paid
            </p>
          </div>

          <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start">
            {(['All', 'Pending Review', 'Approved', 'Paid'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setAuditFilter(status)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  auditFilter === status
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Invoice ID</th>
                <th className="py-3 px-4">Vendor</th>
                <th className="py-3 px-4">Billing Period</th>
                <th className="py-3 px-4 text-right">Shipments</th>
                <th className="py-3 px-4 text-right">Billed Amount</th>
                <th className="py-3 px-4 text-right">Variance</th>
                <th className="py-3 px-4">Audit Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredInvoices.map((inv) => {
                const statusTone =
                  inv.status === 'Paid'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : inv.status === 'Approved'
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200';
                return (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                      {inv.id}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#0F172A]">{inv.vendorName}</td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {inv.billingPeriod}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {inv.shipmentsCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                      ₹{inv.billedAmountInr.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      {inv.varianceInr > 0 ? (
                        <span className="text-red-600 font-semibold">
                          +₹{inv.varianceInr.toLocaleString('en-IN')}
                        </span>
                      ) : (
                        <span className="text-slate-400">₹0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 text-[11px] font-semibold rounded border ${statusTone}`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {inv.status === 'Pending Review' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(inv, 'Approved')}
                          className="px-2.5 py-1.5 text-[11px] font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {inv.status === 'Approved' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(inv, 'Paid')}
                          className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                      {inv.status === 'Paid' && (
                        <span className="text-[11px] text-slate-400 font-medium">Settled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
