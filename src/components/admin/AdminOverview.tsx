import {
  Truck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Send,
  FileSpreadsheet,
  ArrowUpRight,
} from 'lucide-react';
import {
  ShipmentOrder,
  ShipmentStatus,
  WEEKLY_DELIVERY_METRICS,
} from '../../data/adminDashboardData';

interface AdminOverviewProps {
  orders: ShipmentOrder[];
  openExceptionsCount: number;
  onNewOrder: () => void;
  onAssignDispatch: (order?: ShipmentOrder) => void;
  onGenerateReport: () => void;
  onInspectOrder: (order: ShipmentOrder) => void;
  onViewAllOrders: () => void;
}

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  const styles: Record<ShipmentStatus, string> = {
    Pending: 'bg-amber-50 text-amber-800 border-amber-200',
    'In Transit': 'bg-blue-50 text-blue-800 border-blue-200',
    Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Delayed: 'bg-red-50 text-red-800 border-red-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded border whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default function AdminOverview({
  orders,
  openExceptionsCount,
  onNewOrder,
  onAssignDispatch,
  onGenerateReport,
  onInspectOrder,
  onViewAllOrders,
}: AdminOverviewProps) {
  const activeShipments = orders.filter((o) => o.status !== 'Delivered').length;
  const pendingDispatches = orders.filter((o) => o.status === 'Pending').length;
  const delayedCount = orders.filter((o) => o.status === 'Delayed').length;
  const onTimeCount = orders.filter((o) => o.status !== 'Delayed').length;
  const onTimeRate = orders.length > 0 ? ((onTimeCount / orders.length) * 100).toFixed(1) : '100.0';
  const flaggedIssues = Math.max(delayedCount, openExceptionsCount);

  const firstPendingOrder = orders.find((o) => o.status === 'Pending');
  const maxBarValue = Math.max(
    ...WEEKLY_DELIVERY_METRICS.map((d) => d.delivered + d.delayed)
  );

  const kpis = [
    {
      label: 'Active Shipments',
      value: String(activeShipments),
      detail: `${orders.filter((o) => o.status === 'In Transit').length} currently moving on corridors`,
      icon: Truck,
      accent: 'text-blue-700 bg-blue-50 border-blue-100',
    },
    {
      label: 'Pending Dispatches',
      value: String(pendingDispatches),
      detail: 'Awaiting vehicle or carrier assignment',
      icon: Clock,
      accent: 'text-amber-700 bg-amber-50 border-amber-100',
    },
    {
      label: 'On-Time Delivery Rate',
      value: `${onTimeRate}%`,
      detail: 'Rolling 7-day corridor SLA compliance',
      icon: CheckCircle2,
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Delayed / Flagged Issues',
      value: String(flaggedIssues),
      detail: `${openExceptionsCount} open exception tickets`,
      icon: AlertTriangle,
      accent: 'text-red-700 bg-red-50 border-red-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
            Operations Overview
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Real-time dispatch readiness, corridor SLA performance, and active shipments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onNewOrder}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Order</span>
          </button>

          <button
            type="button"
            onClick={() => onAssignDispatch(firstPendingOrder)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Assign Dispatch</span>
          </button>

          <button
            type="button"
            onClick={onGenerateReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600" />
            <span>Generate Report</span>
          </button>
        </div>
      </div>

      {/* 4-Column KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] tracking-tight tabular-nums">
                  {kpi.value}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">{kpi.detail}</p>
              </div>
              <div
                className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${kpi.accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly Throughput & SLA Chart + Corridor Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Weekly Delivery Volume
              </h2>
              <p className="text-xs text-slate-500">
                Completed on-time deliveries vs. delayed exceptions over the last 7 days
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#1D4ED8]" aria-hidden="true" />
                <span>Delivered</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-500" aria-hidden="true" />
                <span>Delayed</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {WEEKLY_DELIVERY_METRICS.map((item) => {
              const deliveredPct = Math.round((item.delivered / maxBarValue) * 100);
              const delayedPct = Math.max(4, Math.round((item.delayed / maxBarValue) * 100));
              return (
                <div key={item.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {item.delivered}
                  </span>
                  <div className="w-full max-w-[36px] flex flex-col justify-end h-28 bg-slate-100 rounded-t-md overflow-hidden">
                    <div
                      className="w-full bg-red-500 transition-all"
                      style={{ height: `${delayedPct}%` }}
                      title={`${item.delayed} delayed`}
                    />
                    <div
                      className="w-full bg-[#1D4ED8] transition-all"
                      style={{ height: `${deliveredPct}%` }}
                      title={`${item.delivered} delivered`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-600">{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Regional Hub Capacity Snapshot */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Hub Dispatch Load
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Current outbound dock utilization by gateway
            </p>

            <div className="mt-5 space-y-4">
              {[
                { hub: 'Gurugram FC-1', pct: 84, parcels: '3,420 parcels' },
                { hub: 'Mumbai Bhiwandi', pct: 76, parcels: '2,890 parcels' },
                { hub: 'Bengaluru FC-2', pct: 68, parcels: '2,140 parcels' },
                { hub: 'Chennai Gateway', pct: 59, parcels: '1,610 parcels' },
              ].map((row) => (
                <div key={row.hub} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{row.hub}</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {row.parcels} · {row.pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        row.pct >= 80 ? 'bg-[#1D4ED8]' : 'bg-slate-700'
                      }`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>All 4 regional gateways active</span>
            <button
              type="button"
              onClick={onViewAllOrders}
              className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Manage dispatch
            </button>
          </div>
        </div>
      </div>

      {/* Recent Shipments Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Recent Shipments
            </h2>
            <p className="text-xs text-slate-500">
              Click any row to open live milestone tracking or assign a driver
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAllOrders}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            <span>View all orders ({orders.length})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Origin / Destination</th>
                <th className="py-3 px-4">Assigned Driver / Carrier</th>
                <th className="py-3 px-4">ETA</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {orders.slice(0, 7).map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-mono text-xs font-semibold text-[#0F172A]">
                      {order.id}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {order.trackingNumber}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[#0F172A] text-xs sm:text-sm">
                      {order.customer}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {order.weightKg} kg · ₹{order.valueInr.toLocaleString('en-IN')}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                    <span className="font-medium text-[#0F172A]">{order.origin}</span>
                    <span className="mx-1.5 text-slate-400">→</span>
                    <span>{order.destination}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-xs font-medium text-[#0F172A]">
                      {order.assignedDriver}
                    </div>
                    <div className="text-[11px] text-slate-500">{order.carrier}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono text-slate-700 whitespace-nowrap tabular-nums">
                    {order.eta}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    {order.status === 'Pending' ? (
                      <button
                        type="button"
                        onClick={() => onAssignDispatch(order)}
                        className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] hover:underline cursor-pointer"
                      >
                        Assign
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onInspectOrder(order)}
                        className="text-xs font-semibold text-slate-700 hover:text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        Track
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
