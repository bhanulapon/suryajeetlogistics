import { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  MapPinned,
  FileText,
  Warehouse,
  Building2,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  Shield,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import type { AuthUser } from '../AuthModals';
import {
  AdminNotification,
  ComplianceDocument,
  DockScheduleItem,
  INITIAL_DISCREPANCIES,
  INITIAL_DOCK_SCHEDULES,
  INITIAL_DOCUMENTS,
  INITIAL_EXCEPTIONS,
  INITIAL_INVENTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_VENDOR_INVOICES,
  INITIAL_VENDORS,
  InventoryItem,
  InvoiceAuditStatus,
  ShipmentException,
  ShipmentOrder,
  ShipmentStatus,
  StockDiscrepancy,
  VendorInvoice,
} from '../../data/adminDashboardData';
import AdminOverview from './AdminOverview';
import OrdersDispatchView from './OrdersDispatchView';
import LiveTrackingView from './LiveTrackingView';
import DocumentsComplianceView from './DocumentsComplianceView';
import InventoryWarehouseView from './InventoryWarehouseView';
import VendorsBillingView from './VendorsBillingView';

export type AdminNavSection =
  | 'overview'
  | 'orders'
  | 'tracking'
  | 'documents'
  | 'inventory'
  | 'vendors';

interface ServerSecuritySnapshot {
  storageMode: 'mongodb' | 'memory';
  stats: {
    totalAccounts: number;
    adminAccounts: number;
    standardUsers: number;
    recordedFailedAttempts: number;
  };
  accounts: AuthUser[];
}

interface AdminDashboardProps {
  admin: AuthUser;
  adminToken: string | null;
  onLogout: () => Promise<void>;
  onReturnToWebsite: () => void;
}

const NAV_ITEMS: {
  id: AdminNavSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders & Dispatch', icon: ClipboardList },
  { id: 'tracking', label: 'Live Tracking', icon: MapPinned },
  { id: 'documents', label: 'Documents & Compliance', icon: FileText },
  { id: 'inventory', label: 'Inventory', icon: Warehouse },
  { id: 'vendors', label: 'Vendors & Billing', icon: Building2 },
];

export default function AdminDashboard({
  admin,
  adminToken,
  onLogout,
  onReturnToWebsite,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminNavSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Core operational datasets
  const [orders, setOrders] = useState<ShipmentOrder[]>(INITIAL_ORDERS);
  const [exceptions, setExceptions] = useState<ShipmentException[]>(INITIAL_EXCEPTIONS);
  const [documents, setDocuments] = useState<ComplianceDocument[]>(INITIAL_DOCUMENTS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [dockSchedules, setDockSchedules] = useState<DockScheduleItem[]>(INITIAL_DOCK_SCHEDULES);
  const [discrepancies, setDiscrepancies] = useState<StockDiscrepancy[]>(INITIAL_DISCREPANCIES);
  const [invoices, setInvoices] = useState<VendorInvoice[]>(INITIAL_VENDOR_INVOICES);
  const [notifications, setNotifications] = useState<AdminNotification[]>(INITIAL_NOTIFICATIONS);

  // Cross-module UI state
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [securitySnapshot, setSecuritySnapshot] = useState<ServerSecuritySnapshot | null>(null);
  const [reportNotice, setReportNotice] = useState('');

  const [selectedTrackingOrderId, setSelectedTrackingOrderId] = useState<string | null>(
    INITIAL_ORDERS[0]?.id ?? null
  );
  const [pendingAssignOrder, setPendingAssignOrder] = useState<ShipmentOrder | null>(null);
  const [newOrderRequested, setNewOrderRequested] = useState(false);

  const headerDropdownRef = useRef<HTMLDivElement>(null);

  // Load verified server account security stats from /api/admin/dashboard
  useEffect(() => {
    const headers: Record<string, string> = {};
    if (adminToken) {
      headers.Authorization = `Bearer ${adminToken}`;
    }
    fetch('/api/admin/dashboard', { credentials: 'include', headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.stats && Array.isArray(data?.accounts)) {
          setSecuritySnapshot({
            storageMode: data.storageMode,
            stats: data.stats,
            accounts: data.accounts,
          });
        }
      })
      .catch(() => {});
  }, [adminToken]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerDropdownRef.current && !headerDropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchFocused(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchFocused(false);
        setSecurityModalOpen(false);
        setSidebarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const openExceptionsCount = exceptions.filter((e) => e.status !== 'Resolved').length;

  const trimmedSearch = globalSearch.trim().toLowerCase();
  const searchMatches = trimmedSearch
    ? orders
        .filter(
          (o) =>
            o.id.toLowerCase().includes(trimmedSearch) ||
            o.trackingNumber.toLowerCase().includes(trimmedSearch) ||
            o.customer.toLowerCase().includes(trimmedSearch)
        )
        .slice(0, 6)
    : [];

  // Handlers across modules
  const handleCreateOrder = (created: ShipmentOrder) => {
    setOrders((prev) => [created, ...prev]);
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        title: `New Shipment Created — ${created.id}`,
        detail: `${created.customer} (${created.origin} → ${created.destination}) awaiting dispatch.`,
        time: 'Just now',
        severity: 'info',
        read: false,
        targetTab: 'orders',
        orderId: created.id,
      },
      ...prev,
    ]);
  };

  const handleUpdateDispatch = (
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
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const updatedMilestones = order.milestones.map((m, idx) => {
          if (updates.status === 'Delivered') {
            return { ...m, completed: true, current: idx === order.milestones.length - 1 };
          }
          if (updates.status === 'In Transit' && idx <= 1) {
            return {
              ...m,
              completed: true,
              current: idx === 1,
              timestamp: idx === 1 && m.timestamp === 'Pending dispatch' ? 'Dispatched now' : m.timestamp,
            };
          }
          return m;
        });
        return {
          ...order,
          ...updates,
          milestones: updatedMilestones,
        };
      })
    );
  };

  const handleAdvanceMilestone = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextIdx = order.milestones.findIndex((m) => !m.completed);
        if (nextIdx === -1) return order;

        const nextMilestones = order.milestones.map((m, idx) => ({
          ...m,
          completed: idx <= nextIdx,
          current: idx === nextIdx,
          timestamp: idx === nextIdx ? 'Updated just now' : m.timestamp,
        }));
        const isNowDelivered = nextIdx === order.milestones.length - 1;

        return {
          ...order,
          status: isNowDelivered ? 'Delivered' : 'In Transit',
          eta: isNowDelivered ? 'Delivered Today' : order.eta,
          milestones: nextMilestones,
        };
      })
    );
  };

  const handleLogException = (exc: ShipmentException) => {
    setExceptions((prev) => [exc, ...prev]);
    setOrders((prev) =>
      prev.map((o) => (o.id === exc.orderId ? { ...o, status: 'Delayed' } : o))
    );
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        title: `${exc.type} — ${exc.orderId}`,
        detail: exc.description,
        time: 'Just now',
        severity: 'alert',
        read: false,
        targetTab: 'tracking',
        orderId: exc.orderId,
      },
      ...prev,
    ]);
  };

  const handleResolveException = (exceptionId: string) => {
    const target = exceptions.find((e) => e.id === exceptionId);
    setExceptions((prev) =>
      prev.map((e) => (e.id === exceptionId ? { ...e, status: 'Resolved' } : e))
    );
    if (target) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === target.orderId && o.status === 'Delayed'
            ? { ...o, status: 'In Transit' }
            : o
        )
      );
    }
  };

  const handleSendCustomerEtaUpdate = (
    exceptionId: string,
    orderId: string,
    revisedEta: string,
    note: string
  ) => {
    setExceptions((prev) =>
      prev.map((e) =>
        e.id === exceptionId
          ? {
              ...e,
              status: e.status === 'Open' ? 'Investigating' : e.status,
              revisedEta,
              lastCustomerUpdate: `Just now — ${note.slice(0, 64)}`,
            }
          : e
      )
    );
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, eta: revisedEta } : o))
    );
  };

  const handleAddDocument = (doc: ComplianceDocument) => {
    setDocuments((prev) => [doc, ...prev]);
  };

  const handleVerifyDocument = (docId: string) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status: 'Verified', updatedAt: 'Just now' } : d))
    );
  };

  const handleLogDiscrepancy = (entry: StockDiscrepancy) => {
    setDiscrepancies((prev) => [entry, ...prev]);
    setInventory((prev) =>
      prev.map((item) =>
        item.sku === entry.sku
          ? { ...item, onHand: entry.actualQty, lastAudit: 'Just now' }
          : item
      )
    );
  };

  const handleUpdateDockStatus = (dockId: string, status: DockScheduleItem['status']) => {
    setDockSchedules((prev) =>
      prev.map((d) => (d.id === dockId ? { ...d, status } : d))
    );
  };

  const handleUpdateInvoiceStatus = (invoiceId: string, nextStatus: InvoiceAuditStatus) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: nextStatus } : inv))
    );
  };

  const handleGenerateCsvReport = () => {
    const header = [
      'Order ID',
      'Tracking Number',
      'Customer',
      'Origin',
      'Destination',
      'Driver',
      'Carrier',
      'ETA',
      'Weight (kg)',
      'Value (INR)',
      'Status',
    ];
    const rows = orders.map((o) =>
      [
        o.id,
        o.trackingNumber,
        `"${o.customer.replace(/"/g, '""')}"`,
        `"${o.origin}"`,
        `"${o.destination}"`,
        `"${o.assignedDriver}"`,
        `"${o.carrier}"`,
        `"${o.eta}"`,
        o.weightKg,
        o.valueInr,
        o.status,
      ].join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `suryajeet-logistics-operations-report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setReportNotice('Operations CSV report exported successfully.');
    setTimeout(() => setReportNotice(''), 3200);
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];
  const adminInitials = admin.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/55 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen w-64 bg-[#0F172A] text-slate-200 flex flex-col border-r border-slate-800 transition-transform duration-200 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <path d="M5 19L12.5 8.5H21.5L14 19H5Z" fill="#FFFFFF" />
                <path
                  d="M15.5 19L19 14H23L19.5 19H15.5Z"
                  fill="#93C5FD"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-extrabold text-white truncate">
                Suryajeet Logistics
              </div>
              <div className="text-[11px] text-slate-400 truncate">Admin Operations</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav aria-label="Admin dashboard navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount =
              item.id === 'tracking' && openExceptionsCount > 0
                ? openExceptionsCount
                : item.id === 'orders'
                  ? orders.filter((o) => o.status === 'Pending').length
                  : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Logout & Storefront Link */}
        <div className="p-3 border-t border-slate-800 space-y-1.5">
          <button
            type="button"
            onClick={onReturnToWebsite}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Public Storefront</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Sticky Header */}
        <header
          ref={headerDropdownRef}
          className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4"
        >
          {/* Left: Mobile Menu + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap">
              <span>Admin</span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#0F172A]">{activeNavMeta.label}</span>
            </div>
          </div>

          {/* Center: Global Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalSearch}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search Order ID, Tracking Number, or Client..."
              className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1D4ED8] transition-colors"
            />

            {searchFocused && trimmedSearch.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-40">
                {searchMatches.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">
                    No matching orders for "{globalSearch}"
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {searchMatches.map((match) => (
                      <button
                        key={match.id}
                        type="button"
                        onClick={() => {
                          setSelectedTrackingOrderId(match.id);
                          setActiveTab('tracking');
                          setSearchFocused(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0F172A] truncate">
                            {match.customer}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {match.id} · {match.trackingNumber}
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#1D4ED8] shrink-0">
                          {match.status}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Notification Bell & Admin Profile Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className="relative w-9 h-9 rounded-lg border border-slate-200 hover:bg-slate-50 inline-flex items-center justify-center text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-[#0F172A]">
                      Operational Alerts ({unreadNotifs} unread)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                      }
                      className="text-[11px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifications((prev) =>
                            prev.map((item) =>
                              item.id === n.id ? { ...item, read: true } : item
                            )
                          );
                          if (n.orderId) setSelectedTrackingOrderId(n.orderId);
                          setActiveTab(n.targetTab);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3 cursor-pointer ${
                          n.read ? 'bg-white' : 'bg-blue-50/40'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {n.severity === 'alert' ? (
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                          ) : n.severity === 'warning' ? (
                            <AlertTriangle className="w-4 h-4 text-amber-600" />
                          ) : (
                            <Info className="w-4 h-4 text-[#1D4ED8]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#0F172A]">{n.title}</div>
                          <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                            {n.detail}
                          </p>
                          <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-md bg-[#0F172A] text-white text-xs font-display font-bold flex items-center justify-center shrink-0">
                  {adminInitials || 'AD'}
                </span>
                <span className="hidden sm:block text-left leading-tight">
                  <span className="block text-xs font-semibold text-[#0F172A] max-w-[120px] truncate">
                    {admin.name}
                  </span>
                  <span className="block text-[10px] font-mono uppercase text-slate-500">
                    {admin.role}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <div className="text-xs font-bold text-[#0F172A] truncate">{admin.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{admin.email}</div>
                    <div className="mt-1 text-[10px] font-mono text-[#1D4ED8]">
                      Role: {admin.role} ·{' '}
                      {securitySnapshot?.storageMode === 'mongodb' ? 'MongoDB' : 'Preview Store'}
                    </div>
                  </div>
                  <div className="p-1.5 space-y-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setSecurityModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>Accounts & Auth Security</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onReturnToWebsite();
                      }}
                      className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                      <span>View Public Website</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-md hover:bg-red-50 text-red-700 font-semibold flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {reportNotice && (
            <div className="mb-5 px-4 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{reportNotice}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <AdminOverview
              orders={orders}
              openExceptionsCount={openExceptionsCount}
              onNewOrder={() => {
                setNewOrderRequested(true);
                setActiveTab('orders');
              }}
              onAssignDispatch={(order) => {
                setPendingAssignOrder(order ?? orders[0] ?? null);
                setActiveTab('orders');
              }}
              onGenerateReport={handleGenerateCsvReport}
              onInspectOrder={(order) => {
                setSelectedTrackingOrderId(order.id);
                setActiveTab('tracking');
              }}
              onViewAllOrders={() => setActiveTab('orders')}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersDispatchView
              orders={orders}
              searchQuery={globalSearch}
              onCreateOrder={handleCreateOrder}
              onUpdateDispatch={handleUpdateDispatch}
              onInspectTracking={(order) => {
                setSelectedTrackingOrderId(order.id);
                setActiveTab('tracking');
              }}
              externalAssignOrder={pendingAssignOrder}
              onClearExternalAssign={() => setPendingAssignOrder(null)}
              externalNewOrderOpen={newOrderRequested}
              onCloseExternalNewOrder={() => setNewOrderRequested(false)}
            />
          )}

          {activeTab === 'tracking' && (
            <LiveTrackingView
              orders={orders}
              exceptions={exceptions}
              selectedOrderId={selectedTrackingOrderId}
              onSelectOrder={setSelectedTrackingOrderId}
              onAdvanceMilestone={handleAdvanceMilestone}
              onLogException={handleLogException}
              onResolveException={handleResolveException}
              onSendCustomerEtaUpdate={handleSendCustomerEtaUpdate}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsComplianceView
              orders={orders}
              documents={documents}
              onAddDocument={handleAddDocument}
              onVerifyDocument={handleVerifyDocument}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryWarehouseView
              inventory={inventory}
              dockSchedules={dockSchedules}
              discrepancies={discrepancies}
              adminName={admin.name}
              onLogDiscrepancy={handleLogDiscrepancy}
              onUpdateDockStatus={handleUpdateDockStatus}
            />
          )}

          {activeTab === 'vendors' && (
            <VendorsBillingView
              vendors={INITIAL_VENDORS}
              invoices={invoices}
              onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
            />
          )}
        </main>
      </div>

      {/* Server-Backed Admin Accounts & Security Modal */}
      {securityModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65"
          onClick={() => setSecurityModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] text-blue-300 font-mono">
                  Protected by verifyAdmin JWT Middleware
                </p>
                <h2 className="font-display text-lg font-bold">
                  Registered Accounts & Auth Security
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSecurityModalOpen(false)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {securitySnapshot ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="text-[11px] text-slate-500">Total Accounts</div>
                      <div className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                        {securitySnapshot.stats.totalAccounts}
                      </div>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="text-[11px] text-slate-500">Admins</div>
                      <div className="font-display text-xl font-extrabold text-[#1D4ED8] tabular-nums mt-0.5">
                        {securitySnapshot.stats.adminAccounts}
                      </div>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="text-[11px] text-slate-500">Users</div>
                      <div className="font-display text-xl font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                        {securitySnapshot.stats.standardUsers}
                      </div>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="text-[11px] text-slate-500">Failed Logins</div>
                      <div className="font-display text-xl font-extrabold text-red-600 tabular-nums mt-0.5">
                        {securitySnapshot.stats.recordedFailedAttempts}
                      </div>
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-lg overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2.5 px-3 font-semibold">Name</th>
                          <th className="py-2.5 px-3 font-semibold">Email</th>
                          <th className="py-2.5 px-3 font-semibold">Role</th>
                          <th className="py-2.5 px-3 font-semibold text-right">Failed Logins</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {securitySnapshot.accounts.map((acc) => (
                          <tr key={acc.id}>
                            <td className="py-2.5 px-3 font-medium text-[#0F172A]">{acc.name}</td>
                            <td className="py-2.5 px-3 font-mono text-slate-600">{acc.email}</td>
                            <td className="py-2.5 px-3 font-mono font-semibold text-[#1D4ED8]">
                              {acc.role}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                              {acc.failedLoginAttempts}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-600">
                  Loading authenticated account records from /api/admin/dashboard...
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
