import { useEffect, useRef, useState, FormEvent } from 'react';
import {
  LayoutDashboard,
  PackagePlus,
  Package,
  MapPinned,
  BookUser,
  Receipt,
  LifeBuoy,
  Search,
  Plus,
  Bell,
  ChevronDown,
  Menu,
  X,
  Truck,
  CheckCircle2,
  Wallet,
  Clock,
  Check,
  Download,
  ExternalLink,
  LogOut,
  Settings,
  MapPin,
  Trash2,
} from 'lucide-react';
import type { AuthUser } from '../AuthModals';
import {
  CustomerNotification,
  CustomerShipment,
  CustomerShipmentStatus,
  INITIAL_CUSTOMER_NOTIFICATIONS,
  INITIAL_CUSTOMER_SHIPMENTS,
  INITIAL_SAVED_ADDRESSES,
  INITIAL_SUPPORT_TICKETS,
  SavedAddress,
  SupportTicket,
  TRACKING_STEPS,
  downloadCustomerInvoice,
} from '../../data/userPortalData';
import BookShipmentModal from './BookShipmentModal';
import {
  deleteCustomerAddress,
  loadCustomerPortalData,
  saveAllCustomerAddresses,
  saveCustomerAddress,
  saveCustomerShipment,
  saveCustomerTicket,
} from '../../lib/firestoreSync';

type PortalTab =
  | 'overview'
  | 'shipments'
  | 'tracking'
  | 'addresses'
  | 'invoices'
  | 'support';

interface UserDashboardProps {
  user: AuthUser;
  onLogout: () => Promise<void>;
  onReturnToWebsite: () => void;
}

function ShipmentStatusBadge({ status }: { status: CustomerShipmentStatus }) {
  const styles: Record<CustomerShipmentStatus, string> = {
    'In Transit': 'bg-blue-50 text-blue-700 border-blue-200',
    'Out for Delivery': 'bg-amber-50 text-amber-800 border-amber-200',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Delayed: 'bg-red-50 text-red-700 border-red-200',
    Cancelled: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded border whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}

const STATUS_FILTERS: ('All' | 'In Transit' | 'Out for Delivery' | 'Delivered' | 'Delayed')[] = [
  'All',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Delayed',
];

export default function UserDashboard({
  user,
  onLogout,
  onReturnToWebsite,
}: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Dynamic Customer Portal state
  const [shipments, setShipments] = useState<CustomerShipment[]>(INITIAL_CUSTOMER_SHIPMENTS);
  const [selectedTrackingId, setSelectedTrackingId] = useState<string>(
    INITIAL_CUSTOMER_SHIPMENTS[0].trackingId
  );
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'In Transit' | 'Out for Delivery' | 'Delivered' | 'Delayed'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(INITIAL_SAVED_ADDRESSES);
  const [notifications, setNotifications] = useState<CustomerNotification[]>(
    INITIAL_CUSTOMER_NOTIFICATIONS
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_SUPPORT_TICKETS);

  // Modals & Popovers
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [cloudNotice, setCloudNotice] = useState('');

  // Profile Settings editable preferences
  const [displayName, setDisplayName] = useState(user.name);
  const [contactPhone, setContactPhone] = useState('+91 98110 22340');
  const [smsAlerts, setSmsAlerts] = useState(true);

  // Add Saved Address form state
  const [addrLabel, setAddrLabel] = useState('');
  const [addrContact, setAddrContact] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPin, setAddrPin] = useState('');

  // Support ticket form state
  const [ticketTracking, setTicketTracking] = useState(INITIAL_CUSTOMER_SHIPMENTS[0].trackingId);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');

  const headerRef = useRef<HTMLDivElement>(null);
  const trackerPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSidebarOpen(false);
        setSettingsModalOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3600);
  };

  // Load persisted Cloud Firestore records when signed in with Firebase Auth
  useEffect(() => {
    if (user.authProvider !== 'firebase' || !user.id) return;
    let active = true;

    loadCustomerPortalData(user.id)
      .then((data) => {
        if (!active) return;
        setCloudNotice('');
        if (data.shipments.length > 0) {
          const existingIds = new Set(data.shipments.map((s) => s.trackingId));
          const merged = [
            ...data.shipments,
            ...INITIAL_CUSTOMER_SHIPMENTS.filter((s) => !existingIds.has(s.trackingId)),
          ];
          setShipments(merged);
          setSelectedTrackingId(merged[0].trackingId);
        }
        if (data.addresses.length > 0) {
          setSavedAddresses(data.addresses);
        }
        if (data.tickets.length > 0) {
          const existingTicketIds = new Set(data.tickets.map((t) => t.id));
          setTickets([
            ...data.tickets,
            ...INITIAL_SUPPORT_TICKETS.filter((t) => !existingTicketIds.has(t.id)),
          ]);
        }
      })
      .catch(() => {
        if (!active) return;
        setCloudNotice(
          'Cloud Firestore sync needs Firestore Database and user-scoped rules enabled in your Firebase project (suryajeetlogistics). Local session data remains active.'
        );
      });

    return () => {
      active = false;
    };
  }, [user.authProvider, user.id]);

  // Dynamic KPIs
  const activeShipmentsCount = shipments.filter(
    (s) => s.status !== 'Delivered' && s.status !== 'Cancelled'
  ).length;
  const outForDeliveryCount = shipments.filter(
    (s) => s.status === 'Out for Delivery'
  ).length;
  const deliveredThisMonthCount = shipments.filter(
    (s) => s.status === 'Delivered'
  ).length;
  const totalSpentInr = shipments.reduce((sum, s) => sum + s.costInr, 0);

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  const selectedShipment =
    shipments.find((s) => s.trackingId === selectedTrackingId) ?? shipments[0];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredShipments = shipments.filter((s) => {
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    const matchesSearch =
      !normalizedQuery ||
      s.trackingId.toLowerCase().includes(normalizedQuery) ||
      s.recipientName.toLowerCase().includes(normalizedQuery) ||
      s.destinationCity.toLowerCase().includes(normalizedQuery) ||
      s.invoiceNumber.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesSearch;
  });

  const handleBookSuccess = (newShipment: CustomerShipment) => {
    setShipments((prev) => [newShipment, ...prev]);
    setSelectedTrackingId(newShipment.trackingId);
    setNotifications((prev) => [
      {
        id: `cntf-${Date.now()}`,
        title: `Shipment Booked — ${newShipment.trackingId}`,
        message: `${newShipment.deliveryType} parcel to ${newShipment.recipientName} (${newShipment.destinationCity}) scheduled for pickup.`,
        time: 'Just now',
        read: false,
        trackingId: newShipment.trackingId,
      },
      ...prev,
    ]);
    if (user.authProvider === 'firebase' && user.id) {
      saveCustomerShipment(user.id, newShipment).catch(() => {
        setCloudNotice(
          'Shipment saved for this session. Enable Cloud Firestore rules in Firebase Console to persist across reloads.'
        );
      });
    }
    showToast(
      `Shipment ${newShipment.trackingId} booked! Tracking and KPI counts updated.`
    );
  };

  const handleTrackRowClick = (shipment: CustomerShipment) => {
    setSelectedTrackingId(shipment.trackingId);
    if (activeTab !== 'overview' && activeTab !== 'tracking') {
      setActiveTab('tracking');
    } else {
      trackerPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleAddAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrLine.trim() || !addrCity.trim()) return;
    const created: SavedAddress = {
      id: `ADDR-${Date.now()}`,
      label: addrLabel.trim(),
      contactName: addrContact.trim() || displayName,
      phone: addrPhone.trim() || contactPhone,
      addressLine: addrLine.trim(),
      city: addrCity.trim(),
      pincode: addrPin.trim() || '110001',
      isDefault: savedAddresses.length === 0,
    };
    setSavedAddresses((prev) => [...prev, created]);
    if (user.authProvider === 'firebase' && user.id) {
      saveCustomerAddress(user.id, created).catch(() => {
        setCloudNotice(
          'Address saved for this session. Enable Cloud Firestore rules in Firebase Console to persist across reloads.'
        );
      });
    }
    setAddrLabel('');
    setAddrContact('');
    setAddrPhone('');
    setAddrLine('');
    setAddrCity('');
    setAddrPin('');
    showToast(`Saved address "${created.label}" added.`);
  };

  const handleSetDefaultAddress = (id: string) => {
    const updated = savedAddresses.map((a) => ({ ...a, isDefault: a.id === id }));
    setSavedAddresses(updated);
    if (user.authProvider === 'firebase' && user.id) {
      saveAllCustomerAddresses(user.id, updated).catch(() => {});
    }
    showToast('Default pickup address updated.');
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
    if (user.authProvider === 'firebase' && user.id) {
      deleteCustomerAddress(user.id, id).catch(() => {});
    }
    showToast('Saved address removed.');
  };

  const handleCreateSupportTicket = (e: FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    const newTicket: SupportTicket = {
      id: `SUP-${Math.floor(7200 + Math.random() * 2500)}`,
      trackingId: ticketTracking,
      subject: ticketSubject.trim(),
      status: 'Open',
      createdAt: 'Just now',
      message: ticketMessage.trim(),
    };
    setTickets((prev) => [newTicket, ...prev]);
    if (user.authProvider === 'firebase' && user.id) {
      saveCustomerTicket(user.id, newTicket).catch(() => {});
    }
    setTicketSubject('');
    setTicketMessage('');
    showToast(`Support ticket ${newTicket.id} submitted to our 24/7 desk.`);
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    setSettingsModalOpen(false);
    showToast('Profile settings saved.');
  };

  const userInitials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarItems: {
    id: PortalTab | 'book';
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'book', label: 'Book Shipment', icon: PackagePlus },
    { id: 'shipments', label: 'My Shipments', icon: Package },
    { id: 'tracking', label: 'Live Tracking', icon: MapPinned },
    { id: 'addresses', label: 'Saved Addresses', icon: BookUser },
    { id: 'invoices', label: 'Invoices', icon: Receipt },
    { id: 'support', label: 'Help & Support', icon: LifeBuoy },
  ];

  const renderTrackerPanel = () => {
    if (!selectedShipment) return null;
    const progressPercent =
      (selectedShipment.currentStepIndex / (TRACKING_STEPS.length - 1)) * 100;

    return (
      <section
        ref={trackerPanelRef}
        aria-label="Live shipment tracker"
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#0F172A]">Live Shipment Tracker</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-bold text-[#2563EB]">
                {selectedShipment.trackingId}
              </span>
              <span aria-hidden="true">·</span>
              <ShipmentStatusBadge status={selectedShipment.status} />
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
              {selectedShipment.originCity}{' '}
              <span className="text-slate-400 font-normal mx-1">→</span>{' '}
              {selectedShipment.destinationCity}
            </h2>
            <p className="text-xs text-slate-600">
              Recipient: <span className="font-semibold text-[#0F172A]">{selectedShipment.recipientName}</span>{' '}
              · {selectedShipment.deliveryType} ({selectedShipment.weightKg} kg)
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1">
            <span className="text-[11px] font-medium text-slate-500">
              Estimated Delivery Date
            </span>
            <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
              {selectedShipment.estimatedDelivery}
            </span>
            <button
              type="button"
              onClick={() => downloadCustomerInvoice(selectedShipment, displayName)}
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Invoice ({selectedShipment.invoiceNumber})</span>
            </button>
          </div>
        </div>

        {/* 5-Step Horizontal Progress Bar */}
        <div className="pt-2">
          <div className="relative">
            {/* Desktop connecting rail */}
            <div
              className="hidden sm:block absolute top-4 left-7 right-7 h-1 bg-slate-200 rounded-full"
              aria-hidden="true"
            >
              <div
                className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:gap-2 relative">
              {TRACKING_STEPS.map((stepLabel, idx) => {
                const completed = idx <= selectedShipment.currentStepIndex;
                const isCurrent = idx === selectedShipment.currentStepIndex;
                return (
                  <li
                    key={stepLabel}
                    className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-bold shrink-0 relative z-10 transition-colors ${
                        isCurrent
                          ? 'bg-[#EA580C] border-[#EA580C] text-white'
                          : completed
                            ? 'bg-[#2563EB] border-[#2563EB] text-white'
                            : 'bg-white border-slate-300 text-slate-400'
                      }`}
                    >
                      {completed ? (
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      ) : (
                        <span className="font-mono tabular-nums">{idx + 1}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold ${
                          isCurrent
                            ? 'text-[#EA580C]'
                            : completed
                              ? 'text-[#0F172A]'
                              : 'text-slate-400'
                        }`}
                      >
                        {stepLabel}
                      </div>
                      <div className="text-[11px] text-slate-500 hidden sm:block">
                        {isCurrent
                          ? 'Current Stage'
                          : completed
                            ? 'Completed'
                            : 'Pending'}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-5 p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-700">
              <span className="font-semibold text-[#0F172A]">Latest Checkpoint:</span>{' '}
              {selectedShipment.latestScan}
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              Booked {selectedShipment.date}
            </span>
          </div>
        </div>
      </section>
    );
  };

  const renderShipmentsTable = (title: string) => (
    <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#0F172A]">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select Track to view 5-step progress or download GST tax invoices
          </p>
        </div>

        {/* Status Filter Segmented Controls */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {STATUS_FILTERS.map((st) => {
            const count =
              st === 'All'
                ? shipments.length
                : shipments.filter((s) => s.status === st).length;
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {st} <span className="font-mono text-[11px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Tracking ID</th>
              <th className="py-3 px-4">Recipient Name</th>
              <th className="py-3 px-4">Destination</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs">
            {filteredShipments.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No shipments match your search or status filter.
                </td>
              </tr>
            ) : (
              filteredShipments.map((shipment) => {
                const isTracked = shipment.trackingId === selectedTrackingId;
                return (
                  <tr
                    key={shipment.trackingId}
                    className={`transition-colors ${
                      isTracked ? 'bg-blue-50/45' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-[#0F172A]">
                        {shipment.trackingId}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {shipment.deliveryType} · {shipment.weightKg} kg · ₹
                        {shipment.costInr.toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#0F172A]">
                      {shipment.recipientName}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#0F172A]">
                        {shipment.destinationCity}
                      </div>
                      <div className="text-[11px] text-slate-500 max-w-[240px] truncate">
                        {shipment.dropoffAddress}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                      {shipment.date}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <ShipmentStatusBadge status={shipment.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTrackRowClick(shipment)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-md transition-colors cursor-pointer"
                        >
                          Track
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            downloadCustomerInvoice(shipment, displayName);
                            showToast(`Invoice ${shipment.invoiceNumber} downloaded.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Invoice</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/55 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Deep Navy Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen w-64 bg-[#0F172A] text-slate-200 flex flex-col border-r border-slate-800 transition-transform duration-200 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Logo */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#EA580C] flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <path d="M5 19L12.5 8.5H21.5L14 19H5Z" fill="#FFFFFF" />
                <path d="M15.5 19L19 14H23L19.5 19H15.5Z" fill="#FED7AA" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-extrabold text-white truncate">
                Suryajeet Logistics
              </div>
              <div className="text-[11px] text-slate-400 truncate">Customer Portal</div>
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
        <nav aria-label="Customer portal navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id !== 'book' && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  if (item.id === 'book') {
                    setBookModalOpen(true);
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB] text-white'
                    : item.id === 'book'
                      ? 'text-orange-300 hover:bg-orange-500/15 hover:text-orange-200'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-white'
                        : item.id === 'book'
                          ? 'text-orange-400'
                          : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'shipments' && (
                  <span
                    className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {shipments.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Storefront + Logout */}
        <div className="p-3 border-t border-slate-800 space-y-1.5">
          <button
            type="button"
            onClick={onReturnToWebsite}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Public Website</span>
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

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header Bar */}
        <header
          ref={headerRef}
          className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-4"
        >
          {/* Left: Hamburger + Search Input */}
          <div className="flex items-center gap-3 flex-1 max-w-md min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Tracking ID, recipient, or city..."
                className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#2563EB] transition-colors"
              />
            </div>
          </div>

          {/* Right: + Book New Shipment CTA, Notification Bell, User Profile Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setBookModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Book New Shipment</span>
              <span className="sm:hidden">Book</span>
            </button>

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
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EA580C] text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-[#0F172A]">
                      Shipment Alerts ({unreadNotifsCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                      }
                      className="text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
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
                          if (n.trackingId) {
                            setSelectedTrackingId(n.trackingId);
                            setActiveTab('tracking');
                          }
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left p-3.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                          n.read ? 'bg-white' : 'bg-blue-50/45'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#0F172A]">{n.title}</div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                          {n.message}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-md bg-[#2563EB] text-white text-xs font-display font-bold flex items-center justify-center shrink-0">
                  {userInitials || 'US'}
                </span>
                <span className="hidden md:block text-left leading-tight">
                  <span className="block text-xs font-semibold text-[#0F172A] max-w-[110px] truncate">
                    {displayName}
                  </span>
                  <span className="block text-[10px] text-slate-500">Customer</span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <div className="text-xs font-bold text-[#0F172A] truncate">{displayName}</div>
                    <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                  </div>
                  <div className="p-1.5 space-y-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setSettingsModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Profile Settings</span>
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
                      <span>Public Website</span>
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

        {/* Scrollable Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {toastMessage && (
            <div className="px-4 py-2.5 bg-blue-50 border border-blue-200 text-blue-900 rounded-lg text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {cloudNotice && (
            <div className="px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs font-medium flex items-center justify-between gap-3">
              <span>{cloudNotice}</span>
              <button
                type="button"
                onClick={() => setCloudNotice('')}
                className="text-amber-700 hover:text-amber-950 font-semibold shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* VIEW: DASHBOARD OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
                  Welcome back, {displayName.split(' ')[0]}
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  Track your live parcels, book doorstep pickups, and download GST invoices.
                </p>
              </div>

              {/* 4-Column Responsive Summary KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Active Shipments</p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] tabular-nums">
                      {activeShipmentsCount}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Currently in network</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Out for Delivery</p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] tabular-nums">
                      {outForDeliveryCount}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Arriving at doorstep today</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Delivered This Month</p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] tabular-nums">
                      {deliveredThisMonthCount}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Verified OTP deliveries</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Total Spent</p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] tabular-nums">
                      ₹{totalSpentInr.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Across {shipments.length} shipments</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 text-[#EA580C] flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Live Shipment Tracker Panel */}
              {renderTrackerPanel()}

              {/* Recent Shipments Table */}
              {renderShipmentsTable('Recent Shipments')}
            </>
          )}

          {/* VIEW: MY SHIPMENTS */}
          {activeTab === 'shipments' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
                    My Shipments
                  </h1>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Complete order history, live tracking shortcuts, and GST invoices.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Book New Shipment</span>
                </button>
              </div>
              {renderShipmentsTable('All Shipments')}
            </>
          )}

          {/* VIEW: LIVE TRACKING */}
          {activeTab === 'tracking' && (
            <>
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
                  Live Shipment Tracking
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  Select any parcel below to inspect its 5-step milestone progress bar.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {shipments.map((s) => (
                  <button
                    key={s.trackingId}
                    type="button"
                    onClick={() => setSelectedTrackingId(s.trackingId)}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      s.trackingId === selectedTrackingId
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-mono">{s.trackingId}</span> · {s.destinationCity}
                  </button>
                ))}
              </div>

              {renderTrackerPanel()}
            </>
          )}

          {/* VIEW: SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
                  Saved Addresses
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  Save frequent pickup hubs and recipient locations for one-click shipment booking.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-3">
                  {savedAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" />
                          <span className="font-display text-sm font-bold text-[#0F172A]">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[11px] font-semibold text-[#2563EB]">
                              · Default Pickup
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-700">
                          {addr.addressLine}, {addr.city} —{' '}
                          <span className="font-mono">{addr.pincode}</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {addr.contactName} · <span className="font-mono">{addr.phone}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddress(addr.id)}
                            className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label={`Delete ${addr.label}`}
                          className="w-8 h-8 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 self-start">
                  <h2 className="font-display text-base font-bold text-[#0F172A] mb-4">
                    Add New Address
                  </h2>
                  <form onSubmit={handleAddAddress} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Address Label
                      </label>
                      <input
                        type="text"
                        required
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        placeholder="Mumbai Branch Office"
                        className="w-full h-9 px-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                          Contact Name
                        </label>
                        <input
                          type="text"
                          value={addrContact}
                          onChange={(e) => setAddrContact(e.target.value)}
                          placeholder="Aarav Mehta"
                          className="w-full h-9 px-3 text-xs rounded-lg border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value)}
                          placeholder="+91 98200 11223"
                          className="w-full h-9 px-3 text-xs font-mono rounded-lg border border-slate-300"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Street / Building
                      </label>
                      <input
                        type="text"
                        required
                        value={addrLine}
                        onChange={(e) => setAddrLine(e.target.value)}
                        placeholder="Unit 12, Lower Parel Business Park"
                        className="w-full h-9 px-3 text-xs rounded-lg border border-slate-300"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                          City & State
                        </label>
                        <input
                          type="text"
                          required
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          placeholder="Mumbai, MH"
                          className="w-full h-9 px-3 text-xs rounded-lg border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                          Pincode
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          value={addrPin}
                          onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="400013"
                          className="w-full h-9 px-3 text-xs font-mono rounded-lg border border-slate-300"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full h-10 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Save Address
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: INVOICES */}
          {activeTab === 'invoices' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
                  Invoices & Billing History
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  Download GST-compliant tax invoices for all your booked shipments.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Invoice #</th>
                        <th className="py-3 px-4">Tracking ID</th>
                        <th className="py-3 px-4">Recipient & Route</th>
                        <th className="py-3 px-4">Issue Date</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {shipments.map((s) => (
                        <tr key={s.invoiceNumber} className="hover:bg-slate-50/80">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#0F172A]">
                            {s.invoiceNumber}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-600">{s.trackingId}</td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-[#0F172A]">{s.recipientName}</div>
                            <div className="text-[11px] text-slate-500">
                              {s.originCity} → {s.destinationCity}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                            {s.date}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0F172A] tabular-nums">
                            ₹{s.costInr.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                downloadCustomerInvoice(s, displayName);
                                showToast(`Downloaded ${s.invoiceNumber}.`);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: HELP & SUPPORT */}
          {activeTab === 'support' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
                  Help & Support
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  Raise a shipment escalation or reach our 24/7 desk at 1800-209-7482.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 self-start">
                  <h2 className="font-display text-base font-bold text-[#0F172A] mb-4">
                    Raise Support Ticket
                  </h2>
                  <form onSubmit={handleCreateSupportTicket} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Shipment Tracking ID
                      </label>
                      <select
                        value={ticketTracking}
                        onChange={(e) => setTicketTracking(e.target.value)}
                        className="w-full h-9 px-3 text-xs font-mono rounded-lg border border-slate-300 bg-white"
                      >
                        {shipments.map((s) => (
                          <option key={s.trackingId} value={s.trackingId}>
                            {s.trackingId} — {s.recipientName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        required
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        placeholder="Delivery timing or address update"
                        className="w-full h-9 px-3 text-xs rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Message
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={ticketMessage}
                        onChange={(e) => setTicketMessage(e.target.value)}
                        placeholder="Describe how we can assist with this parcel..."
                        className="w-full p-3 text-xs rounded-lg border border-slate-300"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full h-10 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Submit Ticket
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden self-start">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h2 className="font-display text-base font-bold text-[#0F172A]">
                      Recent Support Tickets ({tickets.length})
                    </h2>
                  </div>
                  <div className="divide-y divide-slate-200 text-xs">
                    {tickets.map((t) => (
                      <div key={t.id} className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-[#0F172A]">
                            {t.id} · {t.trackingId}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${
                              t.status === 'Resolved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>
                        <div className="font-semibold text-[#0F172A]">{t.subject}</div>
                        <p className="text-slate-600">{t.message}</p>
                        <div className="text-[11px] text-slate-400">Opened {t.createdAt}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Interactive Book New Shipment Modal */}
      <BookShipmentModal
        open={bookModalOpen}
        savedAddresses={savedAddresses}
        onClose={() => setBookModalOpen(false)}
        onBookSuccess={handleBookSuccess}
      />

      {/* Profile Settings Modal */}
      {settingsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
          onClick={() => setSettingsModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Profile Settings</h2>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Account Email
                </label>
                <input
                  type="email"
                  readOnly
                  value={user.email}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Mobile Number for Delivery OTPs
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full h-10 px-3 text-xs font-mono rounded-lg border border-slate-300"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB]"
                />
                <span>Receive live SMS & email updates for Out for Delivery events</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
