import {
  Package,
  Warehouse,
  Truck,
  Container,
  Globe,
  Cpu,
  ArrowUpRight,
} from 'lucide-react';
import { CORE_SERVICES, ServiceItem } from '../data/logisticsData';

interface ServicesSectionProps {
  onSelectService: (service: ServiceItem) => void;
}

function ServiceIcon({ name }: { name: ServiceItem['iconName'] }) {
  const iconClass =
    'w-5 h-5 text-[#111111] group-hover:text-white transition-colors duration-150';
  switch (name) {
    case 'package':
      return <Package className={iconClass} />;
    case 'warehouse':
      return <Warehouse className={iconClass} />;
    case 'truck':
      return <Truck className={iconClass} />;
    case 'container':
      return <Container className={iconClass} />;
    case 'globe':
      return <Globe className={iconClass} />;
    case 'cpu':
      return <Cpu className={iconClass} />;
  }
}

export default function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="bg-[#F7F7F7] border-y border-neutral-200 py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#E31E24]">Core Logistics Capabilities</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight text-balance">
              Six Modular Services on One Unified Network
            </h2>
          </div>
          <p className="text-sm sm:text-base text-neutral-600 max-w-md leading-relaxed">
            Combine express parcel delivery, regional warehousing, heavy freight, and API-driven
            routing under a single SLA and billing ledger.
          </p>
        </div>

        {/* 2x3 Services Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CORE_SERVICES.map((service) => (
            <button
              key={service.id}
              type="button"
              onClick={() => onSelectService(service)}
              className="group text-left bg-white border border-neutral-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[#111111]/30 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E31E24]"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="w-11 h-11 rounded-lg bg-[#F7F7F7] border border-neutral-200 group-hover:bg-[#E31E24] group-hover:border-[#E31E24] flex items-center justify-center transition-colors duration-150 shrink-0">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <span className="font-mono text-xs font-medium text-neutral-400 tabular-nums">
                    {service.number}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg font-bold text-[#111111] group-hover:text-[#E31E24] transition-colors duration-150">
                  {service.title}
                </h3>

                <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                  {service.shortDesc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                <span className="text-xs text-neutral-500 truncate">
                  {service.specLine}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] group-hover:text-[#E31E24] shrink-0 transition-colors">
                  <span>Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
