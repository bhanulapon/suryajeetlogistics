export type ShipmentStatus = 'Pending' | 'In Transit' | 'Delivered' | 'Delayed';

export interface TrackingMilestone {
  id: string;
  label: string;
  location: string;
  timestamp: string;
  completed: boolean;
  current?: boolean;
}

export interface ShipmentOrder {
  id: string;
  trackingNumber: string;
  customer: string;
  customerEmail: string;
  customerPhone: string;
  origin: string;
  destination: string;
  route: string;
  assignedDriver: string;
  carrier: string;
  vehicleNumber: string;
  pickupSlot: string;
  eta: string;
  weightKg: number;
  valueInr: number;
  status: ShipmentStatus;
  createdAt: string;
  milestones: TrackingMilestone[];
}

export type ExceptionType = 'Delay' | 'Damaged Goods' | 'Customs / Hold' | 'Address Issue';
export type ExceptionStatus = 'Open' | 'Investigating' | 'Resolved';

export interface ShipmentException {
  id: string;
  orderId: string;
  trackingNumber: string;
  customer: string;
  type: ExceptionType;
  severity: 'High' | 'Medium' | 'Low';
  description: string;
  reportedAt: string;
  status: ExceptionStatus;
  revisedEta?: string;
  lastCustomerUpdate?: string;
}

export type DocumentCategory =
  | 'Shipping Invoice'
  | 'Packing List'
  | 'Bill of Lading'
  | 'E-Way Bill';

export interface ComplianceDocument {
  id: string;
  orderId: string;
  trackingNumber: string;
  customer: string;
  type: DocumentCategory;
  documentNumber: string;
  status: 'Verified' | 'Generated' | 'Pending Upload';
  updatedAt: string;
  fileSize: string;
  origin: string;
  destination: string;
  amountInr: number;
}

export interface InventoryItem {
  sku: string;
  name: string;
  category: string;
  warehouse: string;
  onHand: number;
  reorderLevel: number;
  inboundToday: number;
  outboundToday: number;
  lastAudit: string;
}

export interface DockScheduleItem {
  id: string;
  type: 'Inbound' | 'Outbound';
  dockBay: string;
  warehouse: string;
  carrier: string;
  units: number;
  window: string;
  status: 'Scheduled' | 'At Dock' | 'Completed';
}

export interface StockDiscrepancy {
  id: string;
  sku: string;
  itemName: string;
  warehouse: string;
  expectedQty: number;
  actualQty: number;
  variance: number;
  reason: string;
  loggedBy: string;
  loggedAt: string;
}

export interface CarrierVendor {
  id: string;
  name: string;
  category: 'Air Express' | 'Part Truckload (PTL)' | 'Full Truckload (FTL)' | 'Last-Mile Fleet';
  activeLanes: number;
  onTimeRate: number;
  contactName: string;
  contactEmail: string;
  status: 'Active' | 'Under Review';
}

export interface FreightRateQuote {
  corridor: string;
  carrier: string;
  mode: 'Air Express' | 'Surface PTL' | 'Dedicated FTL';
  baseRateInr: number;
  perKgInr: number;
  transitDays: string;
  onTimeSla: string;
}

export type InvoiceAuditStatus = 'Pending Review' | 'Approved' | 'Paid';

export interface VendorInvoice {
  id: string;
  vendorName: string;
  billingPeriod: string;
  shipmentsCount: number;
  billedAmountInr: number;
  varianceInr: number;
  dueDate: string;
  status: InvoiceAuditStatus;
}

export interface AdminNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: 'alert' | 'warning' | 'info';
  read: boolean;
  targetTab: 'overview' | 'orders' | 'tracking' | 'documents' | 'inventory' | 'vendors';
  orderId?: string;
}

export const DRIVERS_AND_CARRIERS = [
  { driver: 'Vikram Singh', carrier: 'Suryajeet Express Fleet', vehicle: 'HR-26-DL-4821' },
  { driver: 'Rajesh Nair', carrier: 'Suryajeet Air Linehaul', vehicle: 'MH-04-GJ-9130' },
  { driver: 'Arjun Deshmukh', carrier: 'BlueArrow Freightways', vehicle: 'KA-01-AF-7742' },
  { driver: 'Suresh Yadav', carrier: 'Suryajeet Heavy FTL', vehicle: 'DL-1G-C-6095' },
  { driver: 'Manoj Kulkarni', carrier: 'Deccan Cargo Carriers', vehicle: 'TN-09-BT-3318' },
  { driver: 'Deepak Verma', carrier: 'Suryajeet Last-Mile EV', vehicle: 'UP-16-EV-2094' },
];

export const WEEKLY_DELIVERY_METRICS = [
  { day: 'Mon', delivered: 184, delayed: 9 },
  { day: 'Tue', delivered: 212, delayed: 7 },
  { day: 'Wed', delivered: 196, delayed: 11 },
  { day: 'Thu', delivered: 238, delayed: 6 },
  { day: 'Fri', delivered: 254, delayed: 8 },
  { day: 'Sat', delivered: 221, delayed: 5 },
  { day: 'Sun', delivered: 179, delayed: 4 },
];

export const INITIAL_ORDERS: ShipmentOrder[] = [
  {
    id: 'ORD-88412',
    trackingNumber: 'SJD84920144',
    customer: 'Verve Electronics Pvt. Ltd.',
    customerEmail: 'logistics@verveelectronics.in',
    customerPhone: '+91 98110 44210',
    origin: 'Gurugram, HR',
    destination: 'Mumbai, MH',
    route: 'NH-48 West Express Corridor',
    assignedDriver: 'Vikram Singh',
    carrier: 'Suryajeet Express Fleet',
    vehicleNumber: 'HR-26-DL-4821',
    pickupSlot: 'Today, 09:30 AM',
    eta: '03 Dec, 04:00 PM',
    weightKg: 42.5,
    valueInr: 184500,
    status: 'In Transit',
    createdAt: '01 Dec, 08:15 AM',
    milestones: [
      { id: 'm1', label: 'Order Confirmed', location: 'Gurugram Hub, HR', timestamp: '01 Dec, 08:15 AM', completed: true },
      { id: 'm2', label: 'Picked Up', location: 'Manesar Industrial Park', timestamp: '01 Dec, 11:20 AM', completed: true },
      { id: 'm3', label: 'Hub Sortation', location: 'Jaipur Automated Gateway', timestamp: '01 Dec, 08:40 PM', completed: true, current: true },
      { id: 'm4', label: 'Out for Delivery', location: 'Mumbai Bhiwandi Hub', timestamp: 'Est. 03 Dec, 09:00 AM', completed: false },
      { id: 'm5', label: 'Delivered', location: 'Andheri East, Mumbai', timestamp: 'Est. 03 Dec, 04:00 PM', completed: false },
    ],
  },
  {
    id: 'ORD-88419',
    trackingNumber: 'SJD84920519',
    customer: 'Kaya Botanicals D2C',
    customerEmail: 'ops@kayabotanicals.com',
    customerPhone: '+91 98204 71290',
    origin: 'Bengaluru, KA',
    destination: 'New Delhi, DL',
    route: 'South-North Air Express',
    assignedDriver: 'Rajesh Nair',
    carrier: 'Suryajeet Air Linehaul',
    vehicleNumber: 'MH-04-GJ-9130',
    pickupSlot: 'Today, 11:00 AM',
    eta: '02 Dec, 06:30 PM',
    weightKg: 18.0,
    valueInr: 64200,
    status: 'Delayed',
    createdAt: '30 Nov, 04:45 PM',
    milestones: [
      { id: 'm1', label: 'Order Confirmed', location: 'Bengaluru FC-2, KA', timestamp: '30 Nov, 04:45 PM', completed: true },
      { id: 'm2', label: 'Picked Up', location: 'Peenya Industrial Area', timestamp: '30 Nov, 07:10 PM', completed: true },
      { id: 'm3', label: 'Hub Sortation', location: 'Hyderabad Air Cargo Hub', timestamp: '01 Dec, 05:30 AM', completed: true, current: true },
      { id: 'm4', label: 'Out for Delivery', location: 'Delhi IGI Gateway', timestamp: 'Weather hold — Revised ETA', completed: false },
      { id: 'm5', label: 'Delivered', location: 'Okhla Phase III, New Delhi', timestamp: 'Est. 02 Dec, 06:30 PM', completed: false },
    ],
  },
  {
    id: 'ORD-88425',
    trackingNumber: 'SJD84920882',
    customer: 'Apex Auto Components',
    customerEmail: 'dispatch@apexauto.co.in',
    customerPhone: '+91 98401 33981',
    origin: 'Pune, MH',
    destination: 'Chennai, TN',
    route: 'Pune-Chennai Industrial PTL',
    assignedDriver: 'Unassigned',
    carrier: 'Pending Assignment',
    vehicleNumber: '—',
    pickupSlot: 'Tomorrow, 10:00 AM',
    eta: '05 Dec, 02:00 PM',
    weightKg: 310.0,
    valueInr: 412000,
    status: 'Pending',
    createdAt: '01 Dec, 09:50 AM',
    milestones: [
      { id: 'm1', label: 'Order Confirmed', location: 'Chakan Auto Belt, Pune', timestamp: '01 Dec, 09:50 AM', completed: true, current: true },
      { id: 'm2', label: 'Picked Up', location: 'Scheduled tomorrow', timestamp: 'Pending dispatch', completed: false },
      { id: 'm3', label: 'Hub Sortation', location: 'Bengaluru Cross-Dock', timestamp: 'Pending', completed: false },
      { id: 'm4', label: 'Out for Delivery', location: 'Sriperumbudur Hub, TN', timestamp: 'Pending', completed: false },
      { id: 'm5', label: 'Delivered', location: 'Chennai Plant 4, TN', timestamp: 'Est. 05 Dec, 02:00 PM', completed: false },
    ],
  },
  {
    id: 'ORD-88431',
    trackingNumber: 'SJD84921004',
    customer: 'NorthStar Medical Supplies',
    customerEmail: 'supply@northstarmed.in',
    customerPhone: '+91 98712 66402',
    origin: 'Hyderabad, TS',
    destination: 'Kolkata, WB',
    route: 'East Coast Priority Air',
    assignedDriver: 'Arjun Deshmukh',
    carrier: 'BlueArrow Freightways',
    vehicleNumber: 'KA-01-AF-7742',
    pickupSlot: '29 Nov, 02:00 PM',
    eta: 'Delivered 01 Dec',
    weightKg: 26.4,
    valueInr: 235000,
    status: 'Delivered',
    createdAt: '29 Nov, 11:05 AM',
    milestones: [
      { id: 'm1', label: 'Order Confirmed', location: 'Hyderabad Pharma Hub', timestamp: '29 Nov, 11:05 AM', completed: true },
      { id: 'm2', label: 'Picked Up', location: 'Genome Valley, TS', timestamp: '29 Nov, 02:18 PM', completed: true },
      { id: 'm3', label: 'Hub Sortation', location: 'Visakhapatnam Gateway', timestamp: '30 Nov, 04:12 AM', completed: true },
      { id: 'm4', label: 'Out for Delivery', location: 'Salt Lake Center, Kolkata', timestamp: '01 Dec, 08:35 AM', completed: true },
      { id: 'm5', label: 'Delivered', location: 'Park Street Clinic, Kolkata', timestamp: '01 Dec, 01:12 PM', completed: true, current: true },
    ],
  },
  {
    id: 'ORD-88438',
    trackingNumber: 'SJD84921490',
    customer: 'Loom & Craft Textiles',
    customerEmail: 'orders@loomandcraft.in',
    customerPhone: '+91 98982 11540',
    origin: 'Ahmedabad, GJ',
    destination: 'Jaipur, RJ',
    route: 'West Surface Shuttle',
    assignedDriver: 'Unassigned',
    carrier: 'Pending Assignment',
    vehicleNumber: '—',
    pickupSlot: 'Today, 05:00 PM',
    eta: '04 Dec, 11:00 AM',
    weightKg: 145.0,
    valueInr: 128000,
    status: 'Pending',
    createdAt: '01 Dec, 10:40 AM',
    milestones: [
      { id: 'm1', label: 'Order Confirmed', location: 'Naroda Textile Park, GJ', timestamp: '01 Dec, 10:40 AM', completed: true, current: true },
      { id: 'm2', label: 'Picked Up', location: 'Awaiting vehicle assignment', timestamp: 'Pending dispatch', completed: false },
      { id: 'm3', label: 'Hub Sortation', location: 'Udaipur Transit Hub', timestamp: 'Pending', completed: false },
      { id: 'm4', label: 'Out for Delivery', location: 'Jaipur Sitapura Hub', timestamp: 'Pending', completed: false },
      { id: 'm5', label: 'Delivered', location: 'MI Road Showroom, Jaipur', timestamp: 'Est. 04 Dec, 11:00 AM', completed: false },
    ],
  },
  {
    id: 'ORD-88444',
    trackingNumber: 'SJD84921912',
    customer: 'Zenith Home Appliances',
    customerEmail: 'freight@zenithhome.in',
    customerPhone: '+91 98103 99214',
    origin: 'Noida, UP',
    destination: 'Lucknow, UP',
    route: 'Yamuna-Agra FTL Express',
    assignedDriver: 'Suresh Yadav',
    carrier: 'Suryajeet Heavy FTL',
    vehicleNumber: 'DL-1G-C-6095',
    pickupSlot: '01 Dec, 06:00 AM',
    eta: '02 Dec, 10:30 AM',
    weightKg: 860.0,
    valueInr: 745000,
    status: 'In Transit',
    createdAt: '30 Nov, 06:20 PM',
    milestones: [
      { id: 'm1', label: 'Order Confirmed', location: 'Noida Sector 63 Hub', timestamp: '30 Nov, 06:20 PM', completed: true },
      { id: 'm2', label: 'Picked Up', location: 'Greater Noida Plant', timestamp: '01 Dec, 06:15 AM', completed: true },
      { id: 'm3', label: 'Hub Sortation', location: 'Agra Expressway Checkpoint', timestamp: '01 Dec, 02:50 PM', completed: true, current: true },
      { id: 'm4', label: 'Out for Delivery', location: 'Lucknow Amausi Hub', timestamp: 'Est. 02 Dec, 07:00 AM', completed: false },
      { id: 'm5', label: 'Delivered', location: 'Gomti Nagar Depot, Lucknow', timestamp: 'Est. 02 Dec, 10:30 AM', completed: false },
    ],
  },
  {
    id: 'ORD-88450',
    trackingNumber: 'SJD84922276',
    customer: 'Solis Solar Systems',
    customerEmail: 'scm@solissolar.in',
    customerPhone: '+91 99002 54819',
    origin: 'Mumbai, MH',
    destination: 'Kochi, KL',
    route: 'West Coast Heavy Freight',
    assignedDriver: 'Manoj Kulkarni',
    carrier: 'Deccan Cargo Carriers',
    vehicleNumber: 'TN-09-BT-3318',
    pickupSlot: '29 Nov, 04:30 PM',
    eta: '03 Dec, 05:00 PM',
    weightKg: 520.0,
    valueInr: 590000,
    status: 'Delayed',
    createdAt: '29 Nov, 01:15 PM',
    milestones: [
      { id: 'm1', label: 'Order Confirmed', location: 'Bhiwandi Hub, MH', timestamp: '29 Nov, 01:15 PM', completed: true },
      { id: 'm2', label: 'Picked Up', location: 'Navi Mumbai Depot', timestamp: '29 Nov, 04:45 PM', completed: true },
      { id: 'm3', label: 'Hub Sortation', location: 'Mangaluru Border Checkpost', timestamp: '01 Dec, 09:10 AM', completed: true, current: true },
      { id: 'm4', label: 'Out for Delivery', location: 'Kochi Edappally Hub', timestamp: 'Awaiting E-Way verification', completed: false },
      { id: 'm5', label: 'Delivered', location: 'Kalamassery Site, Kochi', timestamp: 'Est. 03 Dec, 05:00 PM', completed: false },
    ],
  },
  {
    id: 'ORD-88456',
    trackingNumber: 'SJD84922601',
    customer: 'UrbanFit Athleisure',
    customerEmail: 'fulfillment@urbanfit.co',
    customerPhone: '+91 98188 73012',
    origin: 'Gurugram, HR',
    destination: 'Chandigarh, CH',
    route: 'North Metro Same-Day',
    assignedDriver: 'Deepak Verma',
    carrier: 'Suryajeet Last-Mile EV',
    vehicleNumber: 'UP-16-EV-2094',
    pickupSlot: '30 Nov, 09:00 AM',
    eta: 'Delivered 30 Nov',
    weightKg: 12.2,
    valueInr: 38900,
    status: 'Delivered',
    createdAt: '30 Nov, 07:30 AM',
    milestones: [
      { id: 'm1', label: 'Order Confirmed', location: 'Gurugram FC-1, HR', timestamp: '30 Nov, 07:30 AM', completed: true },
      { id: 'm2', label: 'Picked Up', location: 'Udyog Vihar Phase IV', timestamp: '30 Nov, 09:05 AM', completed: true },
      { id: 'm3', label: 'Hub Sortation', location: 'Ambala Transit Point', timestamp: '30 Nov, 01:40 PM', completed: true },
      { id: 'm4', label: 'Out for Delivery', location: 'Chandigarh Sector 17 Hub', timestamp: '30 Nov, 04:10 PM', completed: true },
      { id: 'm5', label: 'Delivered', location: 'Elante Mall Store, CH', timestamp: '30 Nov, 05:45 PM', completed: true, current: true },
    ],
  },
];

export const INITIAL_EXCEPTIONS: ShipmentException[] = [
  {
    id: 'EXC-401',
    orderId: 'ORD-88419',
    trackingNumber: 'SJD84920519',
    customer: 'Kaya Botanicals D2C',
    type: 'Delay',
    severity: 'High',
    description:
      'Dense fog at Delhi IGI Cargo Terminal delayed overnight air uplift by 6 hours. Priority re-routing assigned to afternoon flight.',
    reportedAt: '01 Dec, 06:15 AM',
    status: 'Investigating',
    revisedEta: '02 Dec, 06:30 PM',
  },
  {
    id: 'EXC-402',
    orderId: 'ORD-88450',
    trackingNumber: 'SJD84922276',
    customer: 'Solis Solar Systems',
    type: 'Customs / Hold',
    severity: 'High',
    description:
      'Inter-state E-Way Bill Part-B vehicle number mismatch flagged at Mangaluru checkpost. Updated invoice upload required.',
    reportedAt: '01 Dec, 09:20 AM',
    status: 'Open',
    revisedEta: '03 Dec, 05:00 PM',
  },
  {
    id: 'EXC-403',
    orderId: 'ORD-88412',
    trackingNumber: 'SJD84920144',
    customer: 'Verve Electronics Pvt. Ltd.',
    type: 'Damaged Goods',
    severity: 'Medium',
    description:
      'Outer carton #3 of 6 showed corner crush during cross-belt sortation. Re-packed and inspected with zero internal damage.',
    reportedAt: '01 Dec, 09:05 PM',
    status: 'Resolved',
    lastCustomerUpdate: '01 Dec, 09:30 PM — Photo inspection shared with client',
  },
];

export const INITIAL_DOCUMENTS: ComplianceDocument[] = [
  {
    id: 'DOC-901',
    orderId: 'ORD-88412',
    trackingNumber: 'SJD84920144',
    customer: 'Verve Electronics Pvt. Ltd.',
    type: 'Shipping Invoice',
    documentNumber: 'INV-2026-88412',
    status: 'Verified',
    updatedAt: '01 Dec, 08:20 AM',
    fileSize: '214 KB',
    origin: 'Gurugram, HR',
    destination: 'Mumbai, MH',
    amountInr: 184500,
  },
  {
    id: 'DOC-902',
    orderId: 'ORD-88412',
    trackingNumber: 'SJD84920144',
    customer: 'Verve Electronics Pvt. Ltd.',
    type: 'E-Way Bill',
    documentNumber: 'EWB-341099284122',
    status: 'Verified',
    updatedAt: '01 Dec, 08:25 AM',
    fileSize: '148 KB',
    origin: 'Gurugram, HR',
    destination: 'Mumbai, MH',
    amountInr: 184500,
  },
  {
    id: 'DOC-903',
    orderId: 'ORD-88412',
    trackingNumber: 'SJD84920144',
    customer: 'Verve Electronics Pvt. Ltd.',
    type: 'Packing List',
    documentNumber: 'PKL-88412-01',
    status: 'Generated',
    updatedAt: '01 Dec, 08:28 AM',
    fileSize: '96 KB',
    origin: 'Gurugram, HR',
    destination: 'Mumbai, MH',
    amountInr: 184500,
  },
  {
    id: 'DOC-904',
    orderId: 'ORD-88419',
    trackingNumber: 'SJD84920519',
    customer: 'Kaya Botanicals D2C',
    type: 'Shipping Invoice',
    documentNumber: 'INV-2026-88419',
    status: 'Verified',
    updatedAt: '30 Nov, 05:00 PM',
    fileSize: '188 KB',
    origin: 'Bengaluru, KA',
    destination: 'New Delhi, DL',
    amountInr: 64200,
  },
  {
    id: 'DOC-905',
    orderId: 'ORD-88419',
    trackingNumber: 'SJD84920519',
    customer: 'Kaya Botanicals D2C',
    type: 'Bill of Lading',
    documentNumber: 'BOL-AIR-55912',
    status: 'Generated',
    updatedAt: '30 Nov, 05:15 PM',
    fileSize: '310 KB',
    origin: 'Bengaluru, KA',
    destination: 'New Delhi, DL',
    amountInr: 64200,
  },
  {
    id: 'DOC-906',
    orderId: 'ORD-88450',
    trackingNumber: 'SJD84922276',
    customer: 'Solis Solar Systems',
    type: 'E-Way Bill',
    documentNumber: 'EWB-778201948100',
    status: 'Pending Upload',
    updatedAt: '01 Dec, 09:25 AM',
    fileSize: '—',
    origin: 'Mumbai, MH',
    destination: 'Kochi, KL',
    amountInr: 590000,
  },
  {
    id: 'DOC-907',
    orderId: 'ORD-88444',
    trackingNumber: 'SJD84921912',
    customer: 'Zenith Home Appliances',
    type: 'Bill of Lading',
    documentNumber: 'BOL-FTL-88444',
    status: 'Verified',
    updatedAt: '30 Nov, 07:10 PM',
    fileSize: '275 KB',
    origin: 'Noida, UP',
    destination: 'Lucknow, UP',
    amountInr: 745000,
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    sku: 'SKU-PKG-01',
    name: 'Corrugated 5-Ply Master Cartons (18x14x12)',
    category: 'Packaging Materials',
    warehouse: 'Gurugram FC-1',
    onHand: 4280,
    reorderLevel: 1500,
    inboundToday: 1200,
    outboundToday: 640,
    lastAudit: '01 Dec, 07:00 AM',
  },
  {
    sku: 'SKU-ELC-44',
    name: 'Verve Smart Inverter Modules (Palletized)',
    category: 'Client Inventory (3PL)',
    warehouse: 'Bhiwandi Hub, MH',
    onHand: 312,
    reorderLevel: 250,
    inboundToday: 0,
    outboundToday: 88,
    lastAudit: '30 Nov, 06:30 PM',
  },
  {
    sku: 'SKU-D2C-19',
    name: 'Kaya Botanicals Cold-Pack Serum Cases',
    category: 'Temperature Controlled',
    warehouse: 'Bengaluru FC-2',
    onHand: 145,
    reorderLevel: 200,
    inboundToday: 300,
    outboundToday: 110,
    lastAudit: '01 Dec, 08:15 AM',
  },
  {
    sku: 'SKU-SEC-08',
    name: 'Tamper-Evident Security Seals (1000/box)',
    category: 'Hub Consumables',
    warehouse: 'Gurugram FC-1',
    onHand: 64,
    reorderLevel: 100,
    inboundToday: 150,
    outboundToday: 28,
    lastAudit: '30 Nov, 09:00 PM',
  },
  {
    sku: 'SKU-AUT-72',
    name: 'Apex Precision Brake Caliper Crates',
    category: 'Industrial B2B',
    warehouse: 'Chennai Sriperumbudur',
    onHand: 890,
    reorderLevel: 300,
    inboundToday: 240,
    outboundToday: 195,
    lastAudit: '01 Dec, 06:45 AM',
  },
];

export const INITIAL_DOCK_SCHEDULES: DockScheduleItem[] = [
  {
    id: 'DCK-101',
    type: 'Inbound',
    dockBay: 'Bay A-04',
    warehouse: 'Gurugram FC-1',
    carrier: 'Suryajeet Heavy FTL',
    units: 1200,
    window: '10:30 AM – 12:00 PM',
    status: 'At Dock',
  },
  {
    id: 'DCK-102',
    type: 'Outbound',
    dockBay: 'Bay B-02',
    warehouse: 'Bhiwandi Hub, MH',
    carrier: 'BlueArrow Freightways',
    units: 420,
    window: '01:00 PM – 02:30 PM',
    status: 'Scheduled',
  },
  {
    id: 'DCK-103',
    type: 'Inbound',
    dockBay: 'Bay C-01',
    warehouse: 'Bengaluru FC-2',
    carrier: 'Deccan Cargo Carriers',
    units: 300,
    window: '08:00 AM – 09:30 AM',
    status: 'Completed',
  },
  {
    id: 'DCK-104',
    type: 'Outbound',
    dockBay: 'Bay A-07',
    warehouse: 'Chennai Sriperumbudur',
    carrier: 'Suryajeet Express Fleet',
    units: 515,
    window: '03:30 PM – 05:00 PM',
    status: 'Scheduled',
  },
];

export const INITIAL_DISCREPANCIES: StockDiscrepancy[] = [
  {
    id: 'DSC-201',
    sku: 'SKU-D2C-19',
    itemName: 'Kaya Botanicals Cold-Pack Serum Cases',
    warehouse: 'Bengaluru FC-2',
    expectedQty: 152,
    actualQty: 145,
    variance: -7,
    reason: '7 cases quarantined due to breached thermal indicator during inbound transit.',
    loggedBy: 'Operations Desk',
    loggedAt: '01 Dec, 08:25 AM',
  },
];

export const INITIAL_VENDORS: CarrierVendor[] = [
  {
    id: 'VND-01',
    name: 'Suryajeet Express Fleet (Internal)',
    category: 'Air Express',
    activeLanes: 142,
    onTimeRate: 98.4,
    contactName: 'Rakesh Tiwari',
    contactEmail: 'fleet@suryajeetlogistics.com',
    status: 'Active',
  },
  {
    id: 'VND-02',
    name: 'BlueArrow Freightways',
    category: 'Part Truckload (PTL)',
    activeLanes: 86,
    onTimeRate: 96.1,
    contactName: 'Meera Krishnan',
    contactEmail: 'dispatch@bluearrowfreight.in',
    status: 'Active',
  },
  {
    id: 'VND-03',
    name: 'Deccan Cargo Carriers',
    category: 'Full Truckload (FTL)',
    activeLanes: 54,
    onTimeRate: 93.8,
    contactName: 'Prakash Rao',
    contactEmail: 'ops@deccancargo.in',
    status: 'Under Review',
  },
  {
    id: 'VND-04',
    name: 'SwiftSky Air Cargo Partners',
    category: 'Air Express',
    activeLanes: 38,
    onTimeRate: 97.6,
    contactName: 'Ananya Sen',
    contactEmail: 'cargo@swiftskyair.in',
    status: 'Active',
  },
];

export const FREIGHT_RATE_QUOTES: FreightRateQuote[] = [
  {
    corridor: 'Delhi NCR → Mumbai',
    carrier: 'Suryajeet Express Fleet',
    mode: 'Air Express',
    baseRateInr: 450,
    perKgInr: 38,
    transitDays: '1 – 2 Days',
    onTimeSla: '98.6%',
  },
  {
    corridor: 'Delhi NCR → Mumbai',
    carrier: 'BlueArrow Freightways',
    mode: 'Surface PTL',
    baseRateInr: 280,
    perKgInr: 14,
    transitDays: '3 – 4 Days',
    onTimeSla: '96.2%',
  },
  {
    corridor: 'Delhi NCR → Mumbai',
    carrier: 'Deccan Cargo Carriers',
    mode: 'Dedicated FTL',
    baseRateInr: 38500,
    perKgInr: 6,
    transitDays: '3 Days',
    onTimeSla: '94.5%',
  },
  {
    corridor: 'Bengaluru → New Delhi',
    carrier: 'SwiftSky Air Cargo Partners',
    mode: 'Air Express',
    baseRateInr: 520,
    perKgInr: 44,
    transitDays: '1 – 2 Days',
    onTimeSla: '97.9%',
  },
  {
    corridor: 'Bengaluru → New Delhi',
    carrier: 'BlueArrow Freightways',
    mode: 'Surface PTL',
    baseRateInr: 320,
    perKgInr: 17,
    transitDays: '4 – 5 Days',
    onTimeSla: '95.8%',
  },
  {
    corridor: 'Pune → Chennai',
    carrier: 'Suryajeet Express Fleet',
    mode: 'Surface PTL',
    baseRateInr: 260,
    perKgInr: 12,
    transitDays: '2 – 3 Days',
    onTimeSla: '98.1%',
  },
  {
    corridor: 'Pune → Chennai',
    carrier: 'Deccan Cargo Carriers',
    mode: 'Dedicated FTL',
    baseRateInr: 32000,
    perKgInr: 5,
    transitDays: '2 Days',
    onTimeSla: '95.0%',
  },
];

export const INITIAL_VENDOR_INVOICES: VendorInvoice[] = [
  {
    id: 'VINV-2026-114',
    vendorName: 'BlueArrow Freightways',
    billingPeriod: '16 Nov – 30 Nov 2026',
    shipmentsCount: 418,
    billedAmountInr: 486200,
    varianceInr: 0,
    dueDate: '10 Dec 2026',
    status: 'Pending Review',
  },
  {
    id: 'VINV-2026-115',
    vendorName: 'Deccan Cargo Carriers',
    billingPeriod: '16 Nov – 30 Nov 2026',
    shipmentsCount: 62,
    billedAmountInr: 912500,
    varianceInr: 14800,
    dueDate: '08 Dec 2026',
    status: 'Pending Review',
  },
  {
    id: 'VINV-2026-109',
    vendorName: 'SwiftSky Air Cargo Partners',
    billingPeriod: '01 Nov – 15 Nov 2026',
    shipmentsCount: 295,
    billedAmountInr: 642900,
    varianceInr: 0,
    dueDate: '04 Dec 2026',
    status: 'Approved',
  },
  {
    id: 'VINV-2026-101',
    vendorName: 'BlueArrow Freightways',
    billingPeriod: '01 Nov – 15 Nov 2026',
    shipmentsCount: 389,
    billedAmountInr: 441800,
    varianceInr: 0,
    dueDate: '25 Nov 2026',
    status: 'Paid',
  },
];

export const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'ntf-1',
    title: 'Air Uplift Delay — ORD-88419',
    detail: 'Fog at Delhi IGI Cargo Terminal delayed Kaya Botanicals shipment by 6h.',
    time: '12 min ago',
    severity: 'alert',
    read: false,
    targetTab: 'tracking',
    orderId: 'ORD-88419',
  },
  {
    id: 'ntf-2',
    title: 'E-Way Bill Hold — ORD-88450',
    detail: 'Mangaluru checkpost flagged Part-B vehicle mismatch for Solis Solar.',
    time: '48 min ago',
    severity: 'alert',
    read: false,
    targetTab: 'documents',
    orderId: 'ORD-88450',
  },
  {
    id: 'ntf-3',
    title: 'Low Stock Alert — Bengaluru FC-2',
    detail: 'SKU-D2C-19 fell below reorder threshold (145 / 200 units).',
    time: '2 hours ago',
    severity: 'warning',
    read: false,
    targetTab: 'inventory',
  },
  {
    id: 'ntf-4',
    title: 'Invoice Audit Variance — VINV-2026-115',
    detail: 'Deccan Cargo Carriers invoice shows ₹14,800 rate variance.',
    time: '3 hours ago',
    severity: 'info',
    read: true,
    targetTab: 'vendors',
  },
];
