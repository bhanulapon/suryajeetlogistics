import sunriseLogisticsFleet from '../assets/images/sunrise_logistics_fleet_1796898489815.jpg';

export type TrackingQueryType = 'tracking_id' | 'order_id' | 'mobile';

export interface TrackingStep {
  id: number;
  label: string;
  location: string;
  timestamp: string;
  detail: string;
  completed: boolean;
  current: boolean;
}

export interface TrackingResult {
  queryValue: string;
  queryType: TrackingQueryType;
  awbNumber: string;
  orderNumber: string;
  statusLabel: string;
  currentStepIndex: number; // 0 to 3
  origin: string;
  destination: string;
  serviceType: string;
  weightKg: string;
  estimatedDelivery: string;
  lastUpdated: string;
  steps: TrackingStep[];
  scans: {
    timestamp: string;
    hub: string;
    activity: string;
  }[];
}

export interface RateEstimate {
  pickupPincode: string;
  deliveryPincode: string;
  pickupCity: string;
  deliveryCity: string;
  weightKg: number;
  zoneLabel: string;
  options: {
    id: 'express' | 'surface';
    name: string;
    transitTime: string;
    priceInr: number;
    features: string;
  }[];
}

export interface SolutionItem {
  id: string;
  title: string;
  kicker: string;
  shortDesc: string;
  image: string;
  metricsLine: string;
  overview: string;
  highlights: string[];
  ctaLabel: string;
  ctaMode: 'personal' | 'business';
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  specLine: string;
  overview: string;
  capabilities: string[];
  slaNote: string;
  iconName: 'package' | 'warehouse' | 'truck' | 'container' | 'globe' | 'cpu';
}

export const HERO_IMAGE = sunriseLogisticsFleet;

export const TRUST_METRICS = [
  {
    value: '10M+',
    label: 'Parcels Delivered',
    context: 'Verified deliveries across urban & rural India',
  },
  {
    value: '99%',
    label: 'Pin Codes Covered',
    context: '18,700+ serviceable pin codes nationwide',
  },
  {
    value: '25K+',
    label: 'Business Partners',
    context: 'D2C brands, marketplaces & B2B enterprises',
  },
  {
    value: '24/7',
    label: 'Live Support',
    context: 'Dedicated operations & claims resolution desk',
  },
];

export const SOLUTIONS: SolutionItem[] = [
  {
    id: 'personal-courier',
    title: 'Personal Courier',
    kicker: 'Individual Shippers',
    shortDesc:
      'Doorstep pickup, transparent flat pricing, and real-time tracking for documents, gifts, and household boxes.',
    image: '/src/assets/images/solution_personal_courier_1795773028629.jpg',
    metricsLine: 'Doorstep pickup · Free packaging check · SMS & live alerts',
    overview:
      'Send parcels anywhere in the country without visiting a drop-off counter. Book a pickup slot online, hand over your package to a verified Suryajeet Logistics executive, and follow every checkpoint to delivery.',
    highlights: [
      'Same-day or next-day doorstep pickup across all serviceable metro and tier-2 cities',
      'Instant digital receipts with automated SMS and email milestone updates',
      'Optional transit protection up to ₹50,000 for electronics and fragile goods',
      'Zero minimum shipment commitment with instant online rate calculation',
    ],
    ctaLabel: 'Schedule Personal Pickup',
    ctaMode: 'personal',
  },
  {
    id: 'ecommerce-d2c',
    title: 'E-Commerce & D2C Brands',
    kicker: 'Direct-to-Consumer Growth',
    shortDesc:
      'Fast multi-node fulfillment, automated address intelligence, and proactive RTO reduction for online sellers.',
    image: '/src/assets/images/solution_ecommerce_d2c_1795773033206.jpg',
    metricsLine: 'Up to 28% lower RTO · Next-day metro delivery · COD remittance in 48h',
    overview:
      'Built for high-velocity online storefronts and marketplace sellers. Connect your store via native plugins or REST APIs to automate manifest generation, non-delivery reattempts, and rapid cash-on-delivery reconciliation.',
    highlights: [
      'Pre-dispatch address verification and buyer confirmation workflows to reduce RTO losses',
      'Same-day and next-day express lanes connecting major metropolitan consumption hubs',
      'Automated reverse pickup and doorstep quality inspection for seamless returns',
      'Guaranteed 48-hour COD remittance cycles with item-level settlement dashboards',
    ],
    ctaLabel: 'Open D2C Business Account',
    ctaMode: 'business',
  },
  {
    id: 'b2b-enterprises',
    title: 'B2B Enterprises',
    kicker: 'Industrial & Bulk Supply Chain',
    shortDesc:
      'End-to-end supply chain orchestration, palletized freight, and scheduled multi-stop linehaul for enterprise networks.',
    image: '/src/assets/images/solution_b2b_enterprise_1795773029047.jpg',
    metricsLine: '98.4% on-time linehaul · Dedicated account SLA · e-POD & GST billing',
    overview:
      'Consolidate regional warehousing, part-truckload consolidation, and full-truckload freight under one unified network. Engineered for manufacturers, distributors, and retail chains operating on tight replenishment windows.',
    highlights: [
      'Appointment-based mall, modern trade, and warehouse dock deliveries with digital e-POD',
      'Multi-modal surface and air cargo options with real-time GPS fleet visibility',
      'Automated ERP integration for purchase order reconciliation and GST-compliant invoicing',
      'Dedicated enterprise key account desk with 24/7 exception management',
    ],
    ctaLabel: 'Request Enterprise Consultation',
    ctaMode: 'business',
  },
];

export const CORE_SERVICES: ServiceItem[] = [
  {
    id: 'express-parcel',
    number: '01',
    title: 'Express Parcel',
    shortDesc:
      'High-speed air and surface parcel delivery up to 30 kg with automated sortation and real-time doorstep tracking.',
    specLine: '0.5 kg – 30 kg · Air & Surface · 18,700+ pin codes',
    overview:
      'Our flagship express network moves millions of parcels daily through automated cross-belt sortation hubs. Designed for speed, security, and predictable delivery windows across urban and remote destinations.',
    capabilities: [
      '24 to 48 hour air transit across all major Tier-1 metropolitan corridors',
      'OTP-verified doorstep handovers and photo proof-of-delivery',
      'Multi-piece shipment (MPS) support for bundled retail orders',
    ],
    slaNote: '99.1% hub-to-hub scan compliance across all express lanes.',
    iconName: 'package',
  },
  {
    id: 'warehousing',
    number: '02',
    title: 'Warehousing',
    shortDesc:
      'Grade-A fulfillment centers strategically positioned near demand clusters for rapid pick, pack, and same-day dispatch.',
    specLine: '32 Fulfillment Hubs · WMS Sync · Cold & Ambient Storage',
    overview:
      'Store inventory closer to your end customers to cut shipping zones and transit times. Our multi-client and dedicated warehouses run on barcode-driven WMS workflows with real-time SKU visibility.',
    capabilities: [
      'Real-time batch, expiry, and FIFO/FEFO inventory tracking',
      'Cut-off times as late as 6:00 PM for same-day courier handover',
      'Custom kitting, labeling, and marketplace compliance packaging',
    ],
    slaNote: '99.8% inventory accuracy audited via cycle counts.',
    iconName: 'warehouse',
  },
  {
    id: 'part-truckload',
    number: '03',
    title: 'Part Truckload (PTL)',
    shortDesc:
      'Cost-effective consolidated B2B freight for palletized boxes and heavy cartons between 30 kg and 4,000 kg.',
    specLine: '30 kg – 4 Tons · Hub-and-Spoke · Digital e-POD',
    overview:
      'Pay only for the deck space your shipment occupies while benefiting from scheduled daily departures. Ideal for distributor restocking, machinery parts, and seasonal retail allocations.',
    capabilities: [
      'Fixed daily linehaul schedules eliminating wait time for truck fill',
      'Forklift-assisted loading bays and barcoded carton-level tracking',
      'Instant digital Proof of Delivery (e-POD) synced to your billing portal',
    ],
    slaNote: 'Predictable transit schedules across 140+ industrial corridors.',
    iconName: 'truck',
  },
  {
    id: 'full-truckload',
    number: '04',
    title: 'Full Truckload (FTL)',
    shortDesc:
      'Dedicated container trucks and trailers on demand for high-volume factory-to-hub and inter-city bulk freight.',
    specLine: '14 ft to 32 ft Containers · GPS Fleet · Direct Point-to-Point',
    overview:
      'Direct, sealed container movement with zero intermediate transshipment. Access a vetted fleet ranging from 14-foot closed bodies to 32-foot multi-axle trailers with transparent contract and spot pricing.',
    capabilities: [
      'Tamper-evident electronic seals and live geofenced route monitoring',
      'Dedicated fleet placement within 4 hours across primary manufacturing belts',
      '24/7 central control tower tracking with proactive delay alerts',
    ],
    slaNote: 'Zero intermediate handling for fragile and high-value bulk loads.',
    iconName: 'container',
  },
  {
    id: 'international-shipping',
    number: '05',
    title: 'International Shipping',
    shortDesc:
      'Door-to-door cross-border express air and freight forwarding with simplified customs clearance across 220+ countries.',
    specLine: '220+ Countries · Air & Ocean · Customs Brokerage',
    overview:
      'Expand globally with unified export documentation, automated HS code validation, and customs brokerage at origin and destination gateways.',
    capabilities: [
      'Express international air courier with 3 to 5 business day transit to US, EU, and APAC',
      'Delivered Duty Paid (DDP) and Delivered Duty Unpaid (DDU) billing options',
      'Dedicated export compliance desk for D2C e-commerce and commercial samples',
    ],
    slaNote: 'Pre-cleared digital manifests to minimize customs hold times.',
    iconName: 'globe',
  },
  {
    id: 'api-smart-routing',
    number: '06',
    title: 'API & Smart Routing',
    shortDesc:
      'Developer-ready shipping APIs, webhooks, and dynamic route optimization that select the fastest lane automatically.',
    specLine: 'REST APIs · Webhooks · Shopify, WooCommerce & ERP Ready',
    overview:
      'Embed Suryajeet Logistics directly into your checkout, warehouse, and ERP stack. Our routing engine evaluates pincode serviceability, hub load, and weather conditions in real time.',
    capabilities: [
      'Sub-120ms serviceability, EDD prediction, and instant label generation APIs',
      'Push webhooks for every parcel scan, NDR event, and delivery confirmation',
      'Pre-built connectors for Shopify, Magento, WooCommerce, SAP, and Unicommerce',
    ],
    slaNote: '99.95% API availability backed by sandbox testing environments.',
    iconName: 'cpu',
  },
];

export const LEGAL_DOCS: Record<string, { title: string; updated: string; paragraphs: string[] }> = {
  terms: {
    title: 'Terms of Service',
    updated: 'Updated January 2026',
    paragraphs: [
      'By booking a shipment or accessing the Suryajeet Logistics platform, shippers agree to declare accurate package dimensions, dead weight, and commodity descriptions prior to pickup.',
      'Transit timelines shown in our rate calculator represent standard lane schedules under normal operating conditions. Remote pin codes, statutory inspections, or severe weather events may extend delivery windows.',
      'Liability for uninsured standard parcels is capped at invoice value or ₹2,500, whichever is lower. Shippers transporting high-value electronics or commercial inventory may opt into comprehensive transit protection at booking.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Updated January 2026',
    paragraphs: [
      'Suryajeet Logistics collects sender and consignee contact details, pickup and delivery addresses, and shipment metadata strictly to execute pickups, hub routing, customs documentation, and delivery notifications.',
      'Phone numbers and delivery coordinates are encrypted in transit and masked on last-mile delivery executive devices to protect customer privacy.',
      'We never sell shipper or recipient records to third-party advertisers. Customers may request data export or deletion for closed accounts via our Privacy & Compliance Desk.',
    ],
  },
  prohibited: {
    title: 'Prohibited & Restricted Items',
    updated: 'Updated January 2026',
    paragraphs: [
      'For the safety of our operations teams, aircraft, and linehaul fleet, hazardous materials including flammable liquids, compressed gases, explosives, loose lithium-ion batteries, and corrosive chemicals are strictly prohibited across all parcel lanes.',
      'Currency notes, bullion, bearer negotiable instruments, live animals, perishable unprocessed foods, and items restricted by applicable law cannot be booked through Express Parcel or Personal Courier.',
      'Commercial B2B shipments requiring specialized handling must be declared in advance through our Enterprise Freight compliance team.',
    ],
  },
  claims: {
    title: 'Refund & Claims Policy',
    updated: 'Updated January 2026',
    paragraphs: [
      'Cancellations requested prior to executive pickup assignment are eligible for a full refund to the original payment method within 3 to 5 business days.',
      'Damage or shortage claims must be raised within 48 hours of delivery along with unboxing photos and the signed proof of delivery or discrepancy note.',
      'Approved claims for protected shipments are settled directly via bank transfer or business wallet credit within 7 working days of document verification.',
    ],
  },
};

const CITY_BY_PREFIX: Record<string, string> = {
  '11': 'New Delhi, DL',
  '12': 'Gurugram, HR',
  '14': 'Ludhiana, PB',
  '16': 'Chandigarh, CH',
  '20': 'Noida, UP',
  '22': 'Lucknow, UP',
  '30': 'Jaipur, RJ',
  '38': 'Ahmedabad, GJ',
  '39': 'Surat, GJ',
  '40': 'Mumbai, MH',
  '41': 'Pune, MH',
  '44': 'Nagpur, MH',
  '45': 'Indore, MP',
  '50': 'Hyderabad, TS',
  '56': 'Bengaluru, KA',
  '60': 'Chennai, TN',
  '64': 'Coimbatore, TN',
  '68': 'Kochi, KL',
  '70': 'Kolkata, WB',
  '75': 'Bhubaneswar, OD',
  '78': 'Guwahati, AS',
  '80': 'Patna, BR',
};

export function resolveCityFromPincode(pincode: string): string {
  const clean = pincode.trim();
  const prefix2 = clean.slice(0, 2);
  if (CITY_BY_PREFIX[prefix2]) {
    return CITY_BY_PREFIX[prefix2];
  }
  const firstDigit = clean[0];
  switch (firstDigit) {
    case '1':
      return 'Delhi NCR Region';
    case '2':
      return 'North India Hub (UP/UK)';
    case '3':
      return 'West Corridor (RJ/GJ)';
    case '4':
      return 'Mumbai / Pune Zone';
    case '5':
      return 'South Central Hub (KA/TS)';
    case '6':
      return 'Chennai / South Zone';
    case '7':
      return 'East Gateway (WB/OD)';
    case '8':
      return 'Eastern Industrial Belt';
    default:
      return 'National Hub Network';
  }
}

export function calculateShippingRate(
  pickupPincode: string,
  deliveryPincode: string,
  weightKg: number
): RateEstimate {
  const pickupCity = resolveCityFromPincode(pickupPincode);
  const deliveryCity = resolveCityFromPincode(deliveryPincode);
  const safeWeight = Math.max(0.5, Math.min(500, weightKg));
  const billedHalfKgs = Math.ceil(safeWeight * 2);

  const samePrefix = pickupPincode.slice(0, 2) === deliveryPincode.slice(0, 2);
  const sameZone = pickupPincode[0] === deliveryPincode[0];

  let zoneLabel = 'National Inter-Zone';
  let zoneMultiplier = 1.35;
  let expressDays = '2 – 3 Business Days';
  let surfaceDays = '4 – 6 Business Days';

  if (samePrefix) {
    zoneLabel = 'Intra-City / Local Metro';
    zoneMultiplier = 0.78;
    expressDays = 'Same Day – Next Day';
    surfaceDays = '1 – 2 Business Days';
  } else if (sameZone) {
    zoneLabel = 'Regional Zone';
    zoneMultiplier = 1.0;
    expressDays = '1 – 2 Business Days';
    surfaceDays = '2 – 4 Business Days';
  } else {
    const majorMetros = ['11', '12', '20', '40', '41', '50', '56', '60', '70'];
    if (
      majorMetros.includes(pickupPincode.slice(0, 2)) &&
      majorMetros.includes(deliveryPincode.slice(0, 2))
    ) {
      zoneLabel = 'Metro-to-Metro Direct';
      zoneMultiplier = 1.15;
      expressDays = '1 – 2 Business Days';
      surfaceDays = '3 – 4 Business Days';
    }
  }

  const surfaceBase = 55 + (billedHalfKgs - 1) * 24;
  const expressBase = 85 + (billedHalfKgs - 1) * 38;

  const surfacePrice = Math.round((surfaceBase * zoneMultiplier) / 5) * 5;
  const expressPrice = Math.round((expressBase * zoneMultiplier) / 5) * 5;

  return {
    pickupPincode,
    deliveryPincode,
    pickupCity,
    deliveryCity,
    weightKg: safeWeight,
    zoneLabel,
    options: [
      {
        id: 'express',
        name: 'Express Air Parcel',
        transitTime: expressDays,
        priceInr: expressPrice,
        features: 'Priority air linehaul · Live GPS milestones · Doorstep pickup included',
      },
      {
        id: 'surface',
        name: 'Standard Surface Cargo',
        transitTime: surfaceDays,
        priceInr: surfacePrice,
        features: 'Economical hub-to-hub surface · Ideal for heavy parcels · Doorstep pickup included',
      },
    ],
  };
}

function hashInput(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const SAMPLE_ROUTES = [
  { origin: 'Gurugram Hub, HR', hub: 'Jaipur Automated Sortation Center', destination: 'Mumbai, MH' },
  { origin: 'Bengaluru Fulfillment Center, KA', hub: 'Hyderabad Gateway Hub', destination: 'New Delhi, DL' },
  { origin: 'Mumbai Bhiwandi Hub, MH', hub: 'Nagpur Central Linehaul Hub', destination: 'Kolkata, WB' },
  { origin: 'Noida Sector 63 Hub, UP', hub: 'Indore Regional Gateway', destination: 'Pune, MH' },
  { origin: 'Chennai Sriperumbudur Hub, TN', hub: 'Bengaluru Air Cargo Hub', destination: 'Ahmedabad, GJ' },
];

export function lookupMockTracking(rawQuery: string, queryType: TrackingQueryType): TrackingResult {
  const cleaned = rawQuery.trim().toUpperCase();
  const seed = hashInput(cleaned || 'SJD84920144');
  const route = SAMPLE_ROUTES[seed % SAMPLE_ROUTES.length];

  // Make sample IDs deterministic and rich: SJD84920144 -> In Transit (step 2), SJD30291847 -> Delivered (step 3)
  let stageIndex = (seed % 3) + 1; // 1 (Picked Up), 2 (In Transit), or 3 (Delivered)
  if (cleaned === 'SJD84920144') stageIndex = 2;
  if (cleaned === 'SJD30291847') stageIndex = 3;
  if (cleaned === 'ORD-99241') stageIndex = 1;

  const awbNumber =
    queryType === 'tracking_id' && cleaned.length >= 4
      ? cleaned
      : `SJD${String(10000000 + (seed % 89999999))}`;
  const orderNumber =
    queryType === 'order_id' && cleaned.length >= 3
      ? cleaned
      : `ORD-${String(10000 + (seed % 89999))}`;

  const weightKg = `${(0.5 + ((seed % 14) * 0.5)).toFixed(1)} kg`;
  const serviceType = seed % 2 === 0 ? 'Express Air Parcel' : 'Standard Surface Parcel';

  const statusLabels = [
    'Order Confirmed',
    'Picked Up from Origin',
    'In Transit to Destination',
    'Delivered to Recipient',
  ];

  const steps: TrackingStep[] = [
    {
      id: 1,
      label: 'Order Confirmed',
      location: route.origin,
      timestamp: '25 Nov, 09:42 AM',
      detail: 'Shipping manifest created and pickup assigned to Suryajeet Logistics executive.',
      completed: stageIndex >= 0,
      current: stageIndex === 0,
    },
    {
      id: 2,
      label: 'Picked Up',
      location: route.origin,
      timestamp: stageIndex >= 1 ? '25 Nov, 02:18 PM' : 'Scheduled today',
      detail: 'Parcel collected, weight verified, and sealed at origin processing facility.',
      completed: stageIndex >= 1,
      current: stageIndex === 1,
    },
    {
      id: 3,
      label: 'In Transit',
      location: route.hub,
      timestamp: stageIndex >= 2 ? '26 Nov, 11:05 PM' : 'Pending dispatch',
      detail: `Sorted at ${route.hub} and loaded onto scheduled linehaul towards ${route.destination}.`,
      completed: stageIndex >= 2,
      current: stageIndex === 2,
    },
    {
      id: 4,
      label: 'Delivered',
      location: route.destination,
      timestamp: stageIndex >= 3 ? '27 Nov, 01:15 PM' : 'Est. 28 Nov, by 6:00 PM',
      detail:
        stageIndex >= 3
          ? 'Delivered at recipient doorstep with OTP verification completed.'
          : 'Final-mile hub will assign delivery executive upon arrival.',
      completed: stageIndex >= 3,
      current: stageIndex === 3,
    },
  ];

  const allScans = [
    {
      timestamp: '27 Nov, 01:15 PM',
      hub: `${route.destination} Delivery Center`,
      activity: 'Delivered to recipient — OTP verified and digital e-POD captured.',
    },
    {
      timestamp: '27 Nov, 08:20 AM',
      hub: `${route.destination} Delivery Center`,
      activity: 'Out for delivery with Suryajeet Logistics executive.',
    },
    {
      timestamp: '26 Nov, 11:05 PM',
      hub: route.hub,
      activity: `Departed automated sortation hub on express linehaul to ${route.destination}.`,
    },
    {
      timestamp: '26 Nov, 04:40 PM',
      hub: route.hub,
      activity: 'Arrived at regional gateway hub and scanned on cross-belt sorter.',
    },
    {
      timestamp: '25 Nov, 02:18 PM',
      hub: route.origin,
      activity: 'Shipment picked up from sender and dispatched to origin hub.',
    },
    {
      timestamp: '25 Nov, 09:42 AM',
      hub: route.origin,
      activity: 'Shipment manifest registered and AWB generated.',
    },
  ];

  const scans =
    stageIndex === 3
      ? allScans
      : stageIndex === 2
        ? allScans.slice(2)
        : stageIndex === 1
          ? allScans.slice(4)
          : allScans.slice(5);

  return {
    queryValue: rawQuery.trim(),
    queryType,
    awbNumber,
    orderNumber,
    statusLabel: statusLabels[stageIndex],
    currentStepIndex: stageIndex,
    origin: route.origin,
    destination: route.destination,
    serviceType,
    weightKg,
    estimatedDelivery: stageIndex === 3 ? 'Delivered on 27 Nov 2026' : 'Expected by 28 Nov 2026, 6:00 PM',
    lastUpdated: scans[0]?.timestamp || '27 Nov, 01:15 PM',
    steps,
    scans,
  };
}
