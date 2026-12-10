import { useState, FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Package,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  DockScheduleItem,
  InventoryItem,
  StockDiscrepancy,
} from '../../data/adminDashboardData';

interface InventoryWarehouseViewProps {
  inventory: InventoryItem[];
  dockSchedules: DockScheduleItem[];
  discrepancies: StockDiscrepancy[];
  adminName: string;
  onLogDiscrepancy: (entry: StockDiscrepancy) => void;
  onUpdateDockStatus: (dockId: string, status: DockScheduleItem['status']) => void;
}

export default function InventoryWarehouseView({
  inventory,
  dockSchedules,
  discrepancies,
  adminName,
  onLogDiscrepancy,
  onUpdateDockStatus,
}: InventoryWarehouseViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSku, setSelectedSku] = useState(inventory[0]?.sku ?? '');
  const [actualQtyInput, setActualQtyInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const totalUnits = inventory.reduce((sum, i) => sum + i.onHand, 0);
  const totalInbound = inventory.reduce((sum, i) => sum + i.inboundToday, 0);
  const totalOutbound = inventory.reduce((sum, i) => sum + i.outboundToday, 0);
  const lowStockCount = inventory.filter((i) => i.onHand < i.reorderLevel).length;

  const selectedItem = inventory.find((i) => i.sku === selectedSku) ?? inventory[0];

  const handleOpenDiscrepancy = (sku?: string) => {
    const target = inventory.find((i) => i.sku === sku) ?? inventory[0];
    if (target) {
      setSelectedSku(target.sku);
      setActualQtyInput(String(Math.max(0, target.onHand - 5)));
    }
    setReasonInput('');
    setModalOpen(true);
  };

  const handleSubmitDiscrepancy = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    const actual = parseInt(actualQtyInput, 10);
    if (Number.isNaN(actual) || actual < 0 || !reasonInput.trim()) return;

    const entry: StockDiscrepancy = {
      id: `DSC-${Math.floor(210 + Math.random() * 700)}`,
      sku: selectedItem.sku,
      itemName: selectedItem.name,
      warehouse: selectedItem.warehouse,
      expectedQty: selectedItem.onHand,
      actualQty: actual,
      variance: actual - selectedItem.onHand,
      reason: reasonInput.trim(),
      loggedBy: adminName,
      loggedAt: 'Just now',
    };

    onLogDiscrepancy(entry);
    setModalOpen(false);
    setToastMsg(
      `Discrepancy ${entry.id} logged for ${entry.sku} (variance ${entry.variance > 0 ? `+${entry.variance}` : entry.variance}).`
    );
    setTimeout(() => setToastMsg(''), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
            Inventory & Warehouse Support
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track hub stock levels, coordinate inbound/outbound bays, and audit stock variances.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenDiscrepancy()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Log Stock Discrepancy</span>
        </button>
      </div>

      {toastMsg && (
        <div className="px-4 py-2.5 bg-blue-50 border border-blue-200 text-blue-900 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 4 Warehouse KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total On-Hand Units</div>
          <div className="mt-1.5 font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {totalUnits.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{inventory.length} tracked SKUs</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
            <span>Inbound Today</span>
          </div>
          <div className="mt-1.5 font-display text-2xl font-extrabold text-emerald-700 tabular-nums">
            +{totalInbound.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Scheduled receiving bays</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Outbound Today</span>
          </div>
          <div className="mt-1.5 font-display text-2xl font-extrabold text-[#1D4ED8] tabular-nums">
            {totalOutbound.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Allocated to linehaul</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Below Reorder / Alerts</div>
          <div className="mt-1.5 font-display text-2xl font-extrabold text-amber-700 tabular-nums">
            {lowStockCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {discrepancies.length} discrepancy logs recorded
          </div>
        </div>
      </div>

      {/* Stock Level Overview Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0F172A] flex items-center gap-2">
            <Package className="w-4 h-4 text-[#1D4ED8]" />
            <span>Warehouse Stock Levels</span>
          </h2>
          <span className="text-xs text-slate-500">Live cycle-count inventory</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">SKU & Description</th>
                <th className="py-3 px-4">Hub</th>
                <th className="py-3 px-4 text-right">On Hand</th>
                <th className="py-3 px-4 text-right">Reorder Pt</th>
                <th className="py-3 px-4 text-right">In / Out Today</th>
                <th className="py-3 px-4">Stock Status</th>
                <th className="py-3 px-4 text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {inventory.map((item) => {
                const isLow = item.onHand < item.reorderLevel;
                return (
                  <tr key={item.sku} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-semibold text-[#0F172A]">{item.sku}</div>
                      <div className="text-slate-700">{item.name}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {item.warehouse}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0F172A] tabular-nums">
                      {item.onHand.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-500 tabular-nums">
                      {item.reorderLevel.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className="text-emerald-700">+{item.inboundToday}</span>
                      <span className="mx-1 text-slate-300">/</span>
                      <span className="text-blue-700">-{item.outboundToday}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 text-[11px] font-semibold rounded border ${
                          isLow
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {isLow ? 'Low Stock' : 'Optimal'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenDiscrepancy(item.sku)}
                        className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        Log Variance
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split: Inbound/Outbound Dock Schedules + Stock Discrepancy Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Inbound & Outbound Dock Schedule
            </h2>
          </div>
          <div className="divide-y divide-slate-200 text-xs">
            {dockSchedules.map((dock) => (
              <div
                key={dock.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${
                        dock.type === 'Inbound'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}
                    >
                      {dock.type}
                    </span>
                    <span className="font-semibold text-[#0F172A]">
                      {dock.warehouse} · {dock.dockBay}
                    </span>
                  </div>
                  <div className="text-slate-600">
                    {dock.carrier} · <span className="font-mono tabular-nums">{dock.units}</span>{' '}
                    units · {dock.window}
                  </div>
                </div>
                <select
                  aria-label={`Status for ${dock.dockBay}`}
                  value={dock.status}
                  onChange={(e) =>
                    onUpdateDockStatus(
                      dock.id,
                      e.target.value as DockScheduleItem['status']
                    )
                  }
                  className="h-8 px-2.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-[#0F172A]"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="At Dock">At Dock</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Stock Discrepancy Log
            </h2>
            <span className="font-mono text-xs text-slate-500">{discrepancies.length} entries</span>
          </div>
          <div className="divide-y divide-slate-200 text-xs max-h-80 overflow-y-auto">
            {discrepancies.map((d) => (
              <div key={d.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#0F172A]">
                    {d.id} · {d.sku}
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      d.variance < 0 ? 'text-red-600' : 'text-emerald-700'
                    }`}
                  >
                    {d.variance > 0 ? `+${d.variance}` : d.variance} units
                  </span>
                </div>
                <div className="text-slate-700 font-medium">
                  {d.itemName} ({d.warehouse})
                </div>
                <p className="text-slate-600 leading-relaxed">{d.reason}</p>
                <div className="text-[11px] text-slate-400">
                  Expected {d.expectedQty} → Counted {d.actualQty} · Logged by {d.loggedBy} (
                  {d.loggedAt})
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal: Log Stock Discrepancy */}
      {modalOpen && selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Log Stock Discrepancy</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitDiscrepancy} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Select SKU
                </label>
                <select
                  value={selectedSku}
                  onChange={(e) => {
                    const next = inventory.find((i) => i.sku === e.target.value);
                    setSelectedSku(e.target.value);
                    if (next) setActualQtyInput(String(next.onHand));
                  }}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  {inventory.map((i) => (
                    <option key={i.sku} value={i.sku}>
                      {i.sku} — {i.name} ({i.warehouse})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    System Expected Qty
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={selectedItem.onHand}
                    className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-200 bg-slate-50 text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Physical Counted Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={actualQtyInput}
                    onChange={(e) => setActualQtyInput(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Discrepancy Reason
                </label>
                <textarea
                  rows={3}
                  required
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="Describe shortage, damaged pallet, or mislabeled inbound batch..."
                  className="w-full p-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                >
                  Record & Adjust Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
