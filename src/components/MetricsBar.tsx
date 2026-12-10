import { TRUST_METRICS } from '../data/logisticsData';

export default function MetricsBar() {
  return (
    <section
      id="metrics"
      aria-label="Suryajeet Logistics scale and network reach"
      className="bg-[#F7F7F7] border-b border-neutral-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-neutral-200">
          {TRUST_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 first:lg:pl-0 last:lg:pr-0"
            >
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight tabular-nums">
                {metric.value}
              </div>
              <div className="mt-1.5 text-sm font-bold text-[#E31E24]">
                {metric.label}
              </div>
              <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                {metric.context}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
