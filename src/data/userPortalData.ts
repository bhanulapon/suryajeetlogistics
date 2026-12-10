export type CustomerShipmentStatus =
  | 'In Transit'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Delayed'
  | 'Cancelled';

export type DeliverySpeed = 'Standard' | 'Express';

export interface CustomerShipment {
  trackingId: string;
  invoiceNumber: string;
  recipientName: string;
  pickupAddress: string;
  originCity: string;
  dropoffAddress: string;
  destinationCity: string;
  date: string;
  estimatedDelivery: string;
  weightKg: number;
  deliveryType: DeliverySpeed;
  costInr: number;
  status: CustomerShipmentStatus;
  /** 0: Order Placed, 1: Picked Up, 2: In Transit, 3: Out for Delivery, 4: Delivered */
  currentStepIndex: number;
  latestScan: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  contactName: string;
  phone: string;
  addressLine: string;
  city: string;
  pincode: string;
  isDefault: boolean;
}

export interface CustomerNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  trackingId?: string;
}

export interface SupportTicket {
  id: string;
  trackingId: string;
  subject: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
  message: string;
}

export const TRACKING_STEPS = [
  'Order Placed',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
] as const;

export function estimateCustomerPrice(weightKg: number, deliveryType: DeliverySpeed): number {
  const safeWeight = Math.max(0.5, Number.isFinite(weightKg) ? weightKg : 0.5);
  const billedHalfKgs = Math.ceil(safeWeight * 2);
  if (deliveryType === 'Express') {
    return Math.round((140 + (billedHalfKgs - 1) * 45) / 5) * 5;
  }
  return Math.round((85 + (billedHalfKgs - 1) * 28) / 5) * 5;
}

export function downloadCustomerInvoice(shipment: CustomerShipment, customerName: string) {
  const gstAmount = Math.round(shipment.costInr * 0.18);
  const subtotal = shipment.costInr - gstAmount;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${shipment.invoiceNumber} — Suryajeet Logistics</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 40px; line-height: 1.5; }
    .top { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 14px; margin-bottom: 24px; }
    .brand { font-size: 20px; font-weight: 800; }
    .meta { text-align: right; font-size: 12px; color: #475569; }
    table { width: 100%; border-collapse: collapse; margin-top: 18px; }
    th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; font-size: 13px; }
    th { background: #f8fafc; }
    .right { text-align: right; font-family: monospace; }
    .total { font-weight: 800; background: #f1f5f9; }
    .foot { margin-top: 32px; font-size: 11px; color: #64748b; }
  </style>
</head>
<body>
  <div class="top">
    <div>
      <div class="brand">SURYAJEET LOGISTICS PVT. LTD.</div>
      <div style="font-size:12px;color:#475569;">Plot 14, Logistics Park Sector 18, Gurugram, HR 122015</div>
    </div>
    <div class="meta">
      <div style="font-size:14px;font-weight:700;color:#2563eb;">TAX INVOICE</div>
      <div style="font-family:monospace;">${shipment.invoiceNumber}</div>
      <div>Date: ${shipment.date}</div>
    </div>
  </div>
  <table>
    <tr><th>Sender Account</th><td>${customerName}</td><th>Tracking ID</th><td style="font-family:monospace;">${shipment.trackingId}</td></tr>
    <tr><th>Recipient</th><td>${shipment.recipientName}</td><th>Service Type</th><td>${shipment.deliveryType} (${shipment.weightKg} kg)</td></tr>
    <tr><th>Pickup Address</th><td>${shipment.pickupAddress}</td><th>Drop-off Address</th><td>${shipment.dropoffAddress}</td></tr>
  </table>
  <table>
    <thead>
      <tr><th>Charge Description</th><th class="right">Amount (INR)</th></tr>
    </thead>
    <tbody>
      <tr><td>Freight & Doorstep Pickup (${shipment.originCity} → ${shipment.destinationCity})</td><td class="right">₹${subtotal.toLocaleString('en-IN')}</td></tr>
      <tr><td>Integrated GST (18%)</td><td class="right">₹${gstAmount.toLocaleString('en-IN')}</td></tr>
      <tr class="total"><td>Total Paid</td><td class="right">₹${shipment.costInr.toLocaleString('en-IN')}</td></tr>
    </tbody>
  </table>
  <div class="foot">Computer-generated tax invoice from Suryajeet Logistics Customer Portal.</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${shipment.invoiceNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const INITIAL_CUSTOMER_SHIPMENTS: CustomerShipment[] = [
  {
    trackingId: 'SJD84920144',
    invoiceNumber: 'INV-SJ-4401',
    recipientName: 'Priya Menon',
    pickupAddress: 'Tower B, Cyber Greens, DLF Phase 3, Gurugram, HR 122002',
    originCity: 'Gurugram, HR',
    dropoffAddress: 'Flat 602, Sea Breeze Residency, Bandra West, Mumbai, MH 400050',
    destinationCity: 'Mumbai, MH',
    date: '01 Dec 2026',
    estimatedDelivery: '03 Dec 2026, by 5:00 PM',
    weightKg: 3.5,
    deliveryType: 'Express',
    costInr: 410,
    status: 'In Transit',
    currentStepIndex: 2,
    latestScan: 'Departed Jaipur Automated Sortation Center on Mumbai Express Linehaul',
  },
  {
    trackingId: 'SJD84920388',
    invoiceNumber: 'INV-SJ-4402',
    recipientName: 'Siddharth Kulkarni',
    pickupAddress: 'Tower B, Cyber Greens, DLF Phase 3, Gurugram, HR 122002',
    originCity: 'Gurugram, HR',
    dropoffAddress: '14/2 Indiranagar 100 Feet Road, Bengaluru, KA 560038',
    destinationCity: 'Bengaluru, KA',
    date: '30 Nov 2026',
    estimatedDelivery: 'Today, by 6:30 PM',
    weightKg: 2.0,
    deliveryType: 'Express',
    costInr: 275,
    status: 'Out for Delivery',
    currentStepIndex: 3,
    latestScan: 'Out for delivery with Suryajeet executive (Indiranagar Hub)',
  },
  {
    trackingId: 'SJD84919820',
    invoiceNumber: 'INV-SJ-4389',
    recipientName: 'Ananya Chatterjee',
    pickupAddress: 'Plot 28, Okhla Industrial Area Phase II, New Delhi, DL 110020',
    originCity: 'New Delhi, DL',
    dropoffAddress: '44 Park Mansion, Park Street, Kolkata, WB 700016',
    destinationCity: 'Kolkata, WB',
    date: '26 Nov 2026',
    estimatedDelivery: 'Delivered 29 Nov 2026',
    weightKg: 5.0,
    deliveryType: 'Standard',
    costInr: 335,
    status: 'Delivered',
    currentStepIndex: 4,
    latestScan: 'Delivered at doorstep — OTP verified by recipient',
  },
  {
    trackingId: 'SJD84919512',
    invoiceNumber: 'INV-SJ-4374',
    recipientName: 'Karthik Subramanian',
    pickupAddress: 'Tower B, Cyber Greens, DLF Phase 3, Gurugram, HR 122002',
    originCity: 'Gurugram, HR',
    dropoffAddress: '21 Boat Club Road, RA Puram, Chennai, TN 600028',
    destinationCity: 'Chennai, TN',
    date: '22 Nov 2026',
    estimatedDelivery: 'Delivered 25 Nov 2026',
    weightKg: 1.5,
    deliveryType: 'Express',
    costInr: 230,
    status: 'Delivered',
    currentStepIndex: 4,
    latestScan: 'Delivered at security desk with digital e-POD signature',
  },
  {
    trackingId: 'SJD84920605',
    invoiceNumber: 'INV-SJ-4409',
    recipientName: 'Meera Joshi',
    pickupAddress: 'Plot 28, Okhla Industrial Area Phase II, New Delhi, DL 110020',
    originCity: 'New Delhi, DL',
    dropoffAddress: '904 Skyline Enclave, Koregaon Park, Pune, MH 411001',
    destinationCity: 'Pune, MH',
    date: '29 Nov 2026',
    estimatedDelivery: '04 Dec 2026 (Revised ETA)',
    weightKg: 8.0,
    deliveryType: 'Standard',
    costInr: 505,
    status: 'Delayed',
    currentStepIndex: 2,
    latestScan: 'Delayed due to overnight fog clearance at Indore regional hub',
  },
  {
    trackingId: 'SJD84919104',
    invoiceNumber: 'INV-SJ-4351',
    recipientName: 'Devansh Patel',
    pickupAddress: 'Tower B, Cyber Greens, DLF Phase 3, Gurugram, HR 122002',
    originCity: 'Gurugram, HR',
    dropoffAddress: '1102 Prahlad Nagar Commercial Hub, Ahmedabad, GJ 380015',
    destinationCity: 'Ahmedabad, GJ',
    date: '14 Nov 2026',
    estimatedDelivery: 'Delivered 16 Nov 2026',
    weightKg: 4.0,
    deliveryType: 'Express',
    costInr: 455,
    status: 'Delivered',
    currentStepIndex: 4,
    latestScan: 'Delivered to recipient — OTP verified',
  },
];

export const INITIAL_SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: 'ADDR-1',
    label: 'Primary Office (Gurugram)',
    contactName: 'Dispatch Desk',
    phone: '+91 98110 22340',
    addressLine: 'Tower B, Cyber Greens, DLF Phase 3',
    city: 'Gurugram, HR',
    pincode: '122002',
    isDefault: true,
  },
  {
    id: 'ADDR-2',
    label: 'Warehouse Studio (New Delhi)',
    contactName: 'Operations Lead',
    phone: '+91 98104 77812',
    addressLine: 'Plot 28, Okhla Industrial Area Phase II',
    city: 'New Delhi, DL',
    pincode: '110020',
    isDefault: false,
  },
  {
    id: 'ADDR-3',
    label: 'Home Residence (Noida)',
    contactName: 'Personal Pickup',
    phone: '+91 98711 50923',
    addressLine: 'B-402, Lotus Boulevard, Sector 100',
    city: 'Noida, UP',
    pincode: '201304',
    isDefault: false,
  },
];

export const INITIAL_CUSTOMER_NOTIFICATIONS: CustomerNotification[] = [
  {
    id: 'cntf-1',
    title: 'Out for Delivery — SJD84920388',
    message: 'Your Express parcel to Siddharth Kulkarni in Bengaluru is out for delivery.',
    time: '18 min ago',
    read: false,
    trackingId: 'SJD84920388',
  },
  {
    id: 'cntf-2',
    title: 'Hub Departure — SJD84920144',
    message: 'Parcel cleared Jaipur Automated Sortation Center heading to Mumbai.',
    time: '2 hours ago',
    read: false,
    trackingId: 'SJD84920144',
  },
  {
    id: 'cntf-3',
    title: 'Weather Delay Notice — SJD84920605',
    message: 'Revised ETA set to 04 Dec 2026 due to dense fog on the Indore corridor.',
    time: '5 hours ago',
    read: true,
    trackingId: 'SJD84920605',
  },
];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'SUP-7102',
    trackingId: 'SJD84920605',
    subject: 'Request priority clearance after fog delay',
    status: 'Open',
    createdAt: '01 Dec 2026, 09:40 AM',
    message: 'Please notify the recipient 2 hours prior to final delivery in Koregaon Park.',
  },
];
