import { TRUST_METRICS } from '../data/logisticsData';

export default function MetricsBar() {
  return (
    <section
      id="metrics"
      aria-label="Suryajeet Logistics scale and network reach"
      className="bg-[#FFEDD5] border-b border-orange-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-orange-200">
          {TRUST_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 first:lg:pl-0 last:lg:pr-0"
            >
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight tabular-nums">
                {metric.value}
              </div>
              <div className="mt-1.5 text-sm font-bold text-[#C2410C]">
                {metric.label}
              </div>
              <p className="mt-1 text-xs text-stone-700 leading-relaxed">
                {metric.context}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
