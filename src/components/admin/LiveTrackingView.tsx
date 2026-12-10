import { useState, FormEvent } from 'react';
import {
  Check,
  AlertTriangle,
  Send,
  Plus,
  X,
  MapPin,
  Clock,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import {
  ExceptionType,
  ShipmentException,
  ShipmentOrder,
} from '../../data/adminDashboardData';
import { StatusBadge } from './AdminOverview';

interface LiveTrackingViewProps {
  orders: ShipmentOrder[];
  exceptions: ShipmentException[];
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onAdvanceMilestone: (orderId: string) => void;
  onLogException: (exc: ShipmentException) => void;
  onResolveException: (exceptionId: string) => void;
  onSendCustomerEtaUpdate: (
    exceptionId: string,
    orderId: string,
    revisedEta: string,
    note: string
  ) => void;
}

export default function LiveTrackingView({
  orders,
  exceptions,
  selectedOrderId,
  onSelectOrder,
  onAdvanceMilestone,
  onLogException,
  onResolveException,
  onSendCustomerEtaUpdate,
}: LiveTrackingViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'timeline' | 'exceptions'>('timeline');
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [etaModalException, setEtaModalException] = useState<ShipmentException | null>(null);

  // Log exception form state
  const [excOrderId, setExcOrderId] = useState(orders[0]?.id ?? '');
  const [excType, setExcType] = useState<ExceptionType>('Delay');
  const [excSeverity, setExcSeverity] = useState<'High' | 'Medium' | 'Low'>('High');
  const [excDesc, setExcDesc] = useState('');

  // ETA update form state
  const [revisedEtaInput, setRevisedEtaInput] = useState('');
  const [etaMessageInput, setEtaMessageInput] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const activeOrder =
    orders.find((o) => o.id === selectedOrderId) ?? orders[0] ?? null;

  const openCount = exceptions.filter((e) => e.status !== 'Resolved').length;

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  const handleCreateException = (e: FormEvent) => {
    e.preventDefault();
    const targetOrder = orders.find((o) => o.id === excOrderId) ?? orders[0];
    if (!targetOrder || !excDesc.trim()) return;

    const newException: ShipmentException = {
      id: `EXC-${Math.floor(410 + Math.random() * 500)}`,
      orderId: targetOrder.id,
      trackingNumber: targetOrder.trackingNumber,
      customer: targetOrder.customer,
      type: excType,
      severity: excSeverity,
      description: excDesc.trim(),
      reportedAt: 'Just now',
      status: 'Open',
      revisedEta: targetOrder.eta,
    };

    onLogException(newException);
    setExcDesc('');
    setLogModalOpen(false);
    setActiveSubTab('exceptions');
    triggerToast(`Exception ${newException.id} logged for ${targetOrder.id}.`);
  };

  const handleSendEtaSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!etaModalException || !revisedEtaInput.trim()) return;

    onSendCustomerEtaUpdate(
      etaModalException.id,
      etaModalException.orderId,
      revisedEtaInput.trim(),
      etaMessageInput.trim() || 'Updated delivery schedule sent via SMS & email.'
    );
    triggerToast(`Revised ETA notification sent to ${etaModalException.customer}.`);
    setEtaModalException(null);
    setRevisedEtaInput('');
    setEtaMessageInput('');
  };

  return (
    <div className="space-y-5">
      {/* Header + Sub-Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
            Live Tracking & Issue Resolution
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Monitor shipment checkpoints, resolve transit holds, and push ETA alerts to clients.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex p-1 bg-slate-100 border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveSubTab('timeline')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeSubTab === 'timeline'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Live Timeline
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('exceptions')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeSubTab === 'exceptions'
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Exceptions / Issues{' '}
              <span className="font-mono text-[11px] text-red-600">({openCount})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setExcOrderId(activeOrder?.id ?? orders[0]?.id ?? '');
              setLogModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Issue</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="px-4 py-2.5 bg-blue-50 border border-blue-200 text-blue-900 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* TAB 1: LIVE SHIPMENT TIMELINE */}
      {activeSubTab === 'timeline' && activeOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Shipment Selector List */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-50">
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-slate-600">
                Active Shipments ({orders.length})
              </h2>
            </div>
            <div className="divide-y divide-slate-200 max-h-[540px] overflow-y-auto">
              {orders.map((order) => {
                const isSelected = order.id === activeOrder.id;
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => onSelectOrder(order.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#0F172A]">
                        {order.id}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="mt-1 text-xs font-semibold text-slate-800 truncate">
                      {order.customer}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 flex items-center justify-between gap-2">
                      <span className="truncate">
                        {order.origin} → {order.destination}
                      </span>
                      <span className="font-mono shrink-0">{order.trackingNumber}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detailed Timeline Panel */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#0F172A]">
                    {activeOrder.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{activeOrder.trackingNumber}</span>
                  <span aria-hidden="true">·</span>
                  <StatusBadge status={activeOrder.status} />
                </div>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  {activeOrder.customer}
                </h2>
                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>
                    {activeOrder.origin} → {activeOrder.destination} ({activeOrder.route})
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                {activeOrder.status !== 'Delivered' && (
                  <button
                    type="button"
                    onClick={() => {
                      onAdvanceMilestone(activeOrder.id);
                      triggerToast(`Advanced checkpoint status for ${activeOrder.id}.`);
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                  >
                    Advance Checkpoint
                  </button>
                )}
              </div>
            </div>

            {/* Metadata Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <span className="text-slate-500 block">Assigned Driver</span>
                <span className="font-semibold text-[#0F172A] mt-0.5 block">
                  {activeOrder.assignedDriver}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Carrier & Vehicle</span>
                <span className="font-semibold text-[#0F172A] mt-0.5 block truncate">
                  {activeOrder.carrier}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Current ETA</span>
                <span className="font-mono font-semibold text-[#0F172A] mt-0.5 block tabular-nums">
                  {activeOrder.eta}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Weight & Value</span>
                <span className="font-mono font-semibold text-[#0F172A] mt-0.5 block tabular-nums">
                  {activeOrder.weightKg} kg · ₹{activeOrder.valueInr.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Vertical Status Timeline */}
            <div>
              <h3 className="font-display text-sm font-bold text-[#0F172A] mb-4 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#1D4ED8]" />
                <span>Checkpoint Timeline</span>
              </h3>

              <ol className="space-y-4">
                {activeOrder.milestones.map((ms, idx) => {
                  const isLast = idx === activeOrder.milestones.length - 1;
                  return (
                    <li key={ms.id} className="relative flex items-start gap-4">
                      {!isLast && (
                        <span
                          className={`absolute left-[13px] top-7 bottom-[-18px] w-0.5 ${
                            ms.completed ? 'bg-[#1D4ED8]' : 'bg-slate-200'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center border-2 shrink-0 relative z-10 ${
                          ms.completed
                            ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                            : 'bg-white border-slate-300 text-slate-400'
                        }`}
                      >
                        {ms.completed ? (
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        ) : (
                          <span className="text-[11px] font-mono tabular-nums">{idx + 1}</span>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2">
                        <div>
                          <div
                            className={`text-sm font-semibold ${
                              ms.current
                                ? 'text-[#1D4ED8]'
                                : ms.completed
                                  ? 'text-[#0F172A]'
                                  : 'text-slate-400'
                            }`}
                          >
                            {ms.label}
                          </div>
                          <div className="text-xs text-slate-500">{ms.location}</div>
                        </div>
                        <div className="text-xs font-mono text-slate-500 tabular-nums flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{ms.timestamp}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXCEPTIONS / ISSUES RESOLUTION */}
      {activeSubTab === 'exceptions' && (
        <div className="space-y-4">
          {exceptions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No transit exceptions logged. All shipments are operating normally.
            </div>
          ) : (
            exceptions.map((exc) => {
              const statusTone =
                exc.status === 'Resolved'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : exc.status === 'Investigating'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-red-50 text-red-800 border-red-200';
              return (
                <div
                  key={exc.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#0F172A]">{exc.id}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono text-slate-600">{exc.orderId}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-semibold text-red-700 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {exc.type} ({exc.severity})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${statusTone}`}
                      >
                        {exc.status}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-[#0F172A]">{exc.customer}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{exc.description}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-1">
                      <span>Reported: {exc.reportedAt}</span>
                      {exc.revisedEta && (
                        <span className="font-mono text-[#0F172A]">
                          Revised ETA: {exc.revisedEta}
                        </span>
                      )}
                      {exc.lastCustomerUpdate && (
                        <span className="text-emerald-700 font-medium">
                          Client notified: {exc.lastCustomerUpdate}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEtaModalException(exc);
                        setRevisedEtaInput(exc.revisedEta || 'Tomorrow, 04:00 PM');
                        setEtaMessageInput(
                          `Dear ${exc.customer}, your shipment ${exc.orderId} has an updated delivery estimate.`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send ETA Update</span>
                    </button>

                    {exc.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => {
                          onResolveException(exc.id);
                          triggerToast(`Exception ${exc.id} marked resolved.`);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Resolved</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Modal: Log New Exception */}
      {logModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
          onClick={() => setLogModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Log Shipment Exception</h2>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateException} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Shipment Order
                </label>
                <select
                  value={excOrderId}
                  onChange={(e) => setExcOrderId(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.customer} ({o.destination})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Exception Type
                  </label>
                  <select
                    value={excType}
                    onChange={(e) => setExcType(e.target.value as ExceptionType)}
                    className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="Delay">Delay</option>
                    <option value="Damaged Goods">Damaged Goods</option>
                    <option value="Customs / Hold">Customs / Hold</option>
                    <option value="Address Issue">Address Issue</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Severity
                  </label>
                  <select
                    value={excSeverity}
                    onChange={(e) =>
                      setExcSeverity(e.target.value as 'High' | 'Medium' | 'Low')
                    }
                    className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Incident Details
                </label>
                <textarea
                  rows={3}
                  required
                  value={excDesc}
                  onChange={(e) => setExcDesc(e.target.value)}
                  placeholder="Describe hub hold, damage inspection, or transit delay..."
                  className="w-full p-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLogModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                >
                  Log Exception
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Send ETA Update to Customer */}
      {etaModalException && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
          onClick={() => setEtaModalException(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] text-blue-300 font-mono">
                  {etaModalException.orderId} · {etaModalException.customer}
                </p>
                <h2 className="font-display text-base font-bold">
                  Send ETA Update to Customer
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEtaModalException(null)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSendEtaSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Revised ETA
                </label>
                <input
                  type="text"
                  required
                  value={revisedEtaInput}
                  onChange={(e) => setRevisedEtaInput(e.target.value)}
                  placeholder="03 Dec, 02:00 PM"
                  className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Customer Message (SMS & Email)
                </label>
                <textarea
                  rows={3}
                  value={etaMessageInput}
                  onChange={(e) => setEtaMessageInput(e.target.value)}
                  className="w-full p-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEtaModalException(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Update</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
