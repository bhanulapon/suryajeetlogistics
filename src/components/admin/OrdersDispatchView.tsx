import { useState, FormEvent } from 'react';
import {
  Plus,
  Truck,
  X,
  Calendar,
  MapPin,
  Search,
  AlertCircle,
} from 'lucide-react';
import {
  DRIVERS_AND_CARRIERS,
  ShipmentOrder,
  ShipmentStatus,
} from '../../data/adminDashboardData';
import { StatusBadge } from './AdminOverview';

interface OrdersDispatchViewProps {
  orders: ShipmentOrder[];
  searchQuery: string;
  onCreateOrder: (order: ShipmentOrder) => void;
  onUpdateDispatch: (
    orderId: string,
    updates: {
      assignedDriver: string;
      carrier: string;
      vehicleNumber: string;
      route: string;
      pickupSlot: string;
      eta: string;
      status: ShipmentStatus;
    }
  ) => void;
  onInspectTracking: (order: ShipmentOrder) => void;
  externalAssignOrder: ShipmentOrder | null;
  onClearExternalAssign: () => void;
  externalNewOrderOpen: boolean;
  onCloseExternalNewOrder: () => void;
}

const STATUS_FILTERS: ('All' | ShipmentStatus)[] = [
  'All',
  'Pending',
  'In Transit',
  'Delayed',
  'Delivered',
];

export default function OrdersDispatchView({
  orders,
  searchQuery,
  onCreateOrder,
  onUpdateDispatch,
  onInspectTracking,
  externalAssignOrder,
  onClearExternalAssign,
  externalNewOrderOpen,
  onCloseExternalNewOrder,
}: OrdersDispatchViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | ShipmentStatus>('All');
  const [localSearch, setLocalSearch] = useState('');
  const [editingOrder, setEditingOrder] = useState<ShipmentOrder | null>(null);
  const [newOrderModalOpen, setNewOrderModalOpen] = useState(false);

  const activeAssignOrder = editingOrder || externalAssignOrder;
  const isNewOrderOpen = newOrderModalOpen || externalNewOrderOpen;

  // Dispatch drawer fields
  const [selectedDriverIdx, setSelectedDriverIdx] = useState(0);
  const [routeInput, setRouteInput] = useState('');
  const [pickupSlotInput, setPickupSlotInput] = useState('');
  const [etaInput, setEtaInput] = useState('');
  const [statusInput, setStatusInput] = useState<ShipmentStatus>('In Transit');

  // New Order fields
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [originCity, setOriginCity] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('25');
  const [declaredValue, setDeclaredValue] = useState('45000');
  const [formError, setFormError] = useState('');

  const openDispatchDrawer = (order: ShipmentOrder) => {
    const matchedIdx = DRIVERS_AND_CARRIERS.findIndex(
      (d) => d.driver === order.assignedDriver
    );
    setSelectedDriverIdx(matchedIdx >= 0 ? matchedIdx : 0);
    setRouteInput(order.route);
    setPickupSlotInput(order.pickupSlot);
    setEtaInput(order.eta);
    setStatusInput(order.status === 'Pending' ? 'In Transit' : order.status);
    setEditingOrder(order);
  };

  // Sync external drawer trigger if passed from Overview
  const effectiveRoute = editingOrder ? routeInput : activeAssignOrder?.route ?? '';
  const effectivePickup = editingOrder ? pickupSlotInput : activeAssignOrder?.pickupSlot ?? '';
  const effectiveEta = editingOrder ? etaInput : activeAssignOrder?.eta ?? '';

  const closeDispatchDrawer = () => {
    setEditingOrder(null);
    onClearExternalAssign();
  };

  const handleDispatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeAssignOrder) return;
    const chosen = DRIVERS_AND_CARRIERS[selectedDriverIdx] ?? DRIVERS_AND_CARRIERS[0];
    onUpdateDispatch(activeAssignOrder.id, {
      assignedDriver: chosen.driver,
      carrier: chosen.carrier,
      vehicleNumber: chosen.vehicle,
      route: (routeInput || activeAssignOrder.route).trim(),
      pickupSlot: (pickupSlotInput || activeAssignOrder.pickupSlot).trim(),
      eta: (etaInput || activeAssignOrder.eta).trim(),
      status: statusInput,
    });
    closeDispatchDrawer();
  };

  const handleCreateOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !originCity.trim() || !destinationCity.trim()) {
      setFormError('Customer name, origin city, and destination city are required.');
      return;
    }
    const parsedWeight = parseFloat(weightKg);
    const parsedValue = parseFloat(declaredValue);
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setFormError('Enter a valid shipment weight in kg.');
      return;
    }

    const randomSuffix = Math.floor(88500 + Math.random() * 900);
    const trackingNum = `SJD${Math.floor(84930000 + Math.random() * 69999)}`;
    const nowLabel = 'Just now';

    const created: ShipmentOrder = {
      id: `ORD-${randomSuffix}`,
      trackingNumber: trackingNum,
      customer: customerName.trim(),
      customerEmail: customerEmail.trim() || 'ops@clientcompany.in',
      customerPhone: '+91 98100 55421',
      origin: originCity.trim(),
      destination: destinationCity.trim(),
      route: `${originCity.trim().split(',')[0]} – ${destinationCity.trim().split(',')[0]} Direct Lane`,
      assignedDriver: 'Unassigned',
      carrier: 'Pending Assignment',
      vehicleNumber: '—',
      pickupSlot: 'Today, 04:00 PM',
      eta: 'Est. +2 Business Days',
      weightKg: parsedWeight,
      valueInr: Number.isNaN(parsedValue) ? 25000 : parsedValue,
      status: 'Pending',
      createdAt: nowLabel,
      milestones: [
        {
          id: 'm1',
          label: 'Order Confirmed',
          location: originCity.trim(),
          timestamp: nowLabel,
          completed: true,
          current: true,
        },
        {
          id: 'm2',
          label: 'Picked Up',
          location: originCity.trim(),
          timestamp: 'Pending dispatch',
          completed: false,
        },
        {
          id: 'm3',
          label: 'Hub Sortation',
          location: 'Regional Gateway Hub',
          timestamp: 'Pending',
          completed: false,
        },
        {
          id: 'm4',
          label: 'Out for Delivery',
          location: destinationCity.trim(),
          timestamp: 'Pending',
          completed: false,
        },
        {
          id: 'm5',
          label: 'Delivered',
          location: destinationCity.trim(),
          timestamp: 'Est. +2 Business Days',
          completed: false,
        },
      ],
    };

    onCreateOrder(created);
    setCustomerName('');
    setCustomerEmail('');
    setOriginCity('');
    setDestinationCity('');
    setWeightKg('25');
    setDeclaredValue('45000');
    setFormError('');
    setNewOrderModalOpen(false);
    onCloseExternalNewOrder();
  };

  const combinedSearch = (localSearch || searchQuery).trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    const matchesSearch =
      !combinedSearch ||
      order.id.toLowerCase().includes(combinedSearch) ||
      order.trackingNumber.toLowerCase().includes(combinedSearch) ||
      order.customer.toLowerCase().includes(combinedSearch) ||
      order.origin.toLowerCase().includes(combinedSearch) ||
      order.destination.toLowerCase().includes(combinedSearch);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
            Orders & Dispatch Coordination
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Schedule doorstep pickups, allocate linehaul routes, and assign drivers or carriers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError('');
            setNewOrderModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Order</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {STATUS_FILTERS.map((st) => {
            const count =
              st === 'All' ? orders.length : orders.filter((o) => o.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {st} <span className="font-mono text-[11px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter by Order ID, client, city..."
            className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Order / Tracking</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Route & Pickup</th>
                <th className="py-3 px-4">Driver / Carrier</th>
                <th className="py-3 px-4">ETA</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Dispatch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No shipments match the active filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono font-semibold text-[#0F172A]">{order.id}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {order.trackingNumber}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#0F172A]">{order.customer}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {order.weightKg} kg · ₹{order.valueInr.toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#0F172A]">
                        {order.origin} → {order.destination}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.route} · Pickup: {order.pickupSlot}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#0F172A]">{order.assignedDriver}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {order.carrier} {order.vehicleNumber !== '—' ? `· ${order.vehicleNumber}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                      {order.eta}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDispatchDrawer(order)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-md transition-colors cursor-pointer"
                        >
                          {order.status === 'Pending' ? 'Schedule & Assign' : 'Reassign'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectTracking(order)}
                          className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-[#0F172A] border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          Track
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dispatch Coordination Slide-Over Drawer */}
      {activeAssignOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[1px]"
          onClick={closeDispatchDrawer}
        >
          <div
            className="w-full max-w-md bg-white h-full overflow-y-auto shadow-2xl border-l border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-[#0F172A] text-white flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-blue-300 font-mono">{activeAssignOrder.id}</p>
                <h2 className="font-display text-lg font-bold mt-0.5">
                  Dispatch & Route Assignment
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  {activeAssignOrder.origin} → {activeAssignOrder.destination}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDispatchDrawer}
                aria-label="Close dispatch drawer"
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleDispatchSubmit} className="p-6 space-y-5 flex-1">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                <div className="font-semibold text-[#0F172A]">{activeAssignOrder.customer}</div>
                <div className="text-slate-600 tabular-nums">
                  Tracking: <span className="font-mono">{activeAssignOrder.trackingNumber}</span> ·{' '}
                  {activeAssignOrder.weightKg} kg
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Driver & Carrier Fleet
                </label>
                <div className="relative">
                  <Truck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={selectedDriverIdx}
                    onChange={(e) => setSelectedDriverIdx(Number(e.target.value))}
                    className="w-full h-10 pl-9 pr-3 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {DRIVERS_AND_CARRIERS.map((entry, idx) => (
                      <option key={entry.vehicle} value={idx}>
                        {entry.driver} — {entry.carrier} ({entry.vehicle})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Assigned Corridor / Route
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={editingOrder ? routeInput : effectiveRoute}
                    onChange={(e) => {
                      if (!editingOrder) setEditingOrder(activeAssignOrder);
                      setRouteInput(e.target.value);
                    }}
                    className="w-full h-10 pl-9 pr-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Pickup Window
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={editingOrder ? pickupSlotInput : effectivePickup}
                      onChange={(e) => {
                        if (!editingOrder) setEditingOrder(activeAssignOrder);
                        setPickupSlotInput(e.target.value);
                      }}
                      className="w-full h-10 pl-8 pr-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Target ETA
                  </label>
                  <input
                    type="text"
                    value={editingOrder ? etaInput : effectiveEta}
                    onChange={(e) => {
                      if (!editingOrder) setEditingOrder(activeAssignOrder);
                      setEtaInput(e.target.value);
                    }}
                    className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Dispatch Status
                </label>
                <select
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value as ShipmentStatus)}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Delayed">Delayed</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeDispatchDrawer}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  Save & Confirm Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create New Order Modal */}
      {isNewOrderOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[1px]"
          onClick={() => {
            setNewOrderModalOpen(false);
            onCloseExternalNewOrder();
          }}
        >
          <div
            className="w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Create New Shipment Order</h2>
              <button
                type="button"
                onClick={() => {
                  setNewOrderModalOpen(false);
                  onCloseExternalNewOrder();
                }}
                aria-label="Close new order modal"
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOrderSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Customer / Company
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Meridian Retail Pvt. Ltd."
                    className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Client Email
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="ops@meridianretail.in"
                    className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Origin City
                  </label>
                  <input
                    type="text"
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    placeholder="Gurugram, HR"
                    className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Destination City
                  </label>
                  <input
                    type="text"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    placeholder="Bengaluru, KA"
                    className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Declared Value (₹)
                  </label>
                  <input
                    type="number"
                    min="100"
                    value={declaredValue}
                    onChange={(e) => setDeclaredValue(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              {formError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setNewOrderModalOpen(false);
                    onCloseExternalNewOrder();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                >
                  Create Shipment Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
