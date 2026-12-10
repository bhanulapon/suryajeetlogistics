import { useState } from 'react';
import { ArrowRight, UserCheck, ShoppingBag, Building2 } from 'lucide-react';
import { SOLUTIONS, SolutionItem } from '../data/logisticsData';

interface SolutionsSectionProps {
  onSelectSolution: (solution: SolutionItem) => void;
}

function SolutionIcon({ id }: { id: string }) {
  if (id === 'personal-courier') {
    return <UserCheck className="w-5 h-5 text-[#C2410C]" />;
  }
  if (id === 'ecommerce-d2c') {
    return <ShoppingBag className="w-5 h-5 text-[#C2410C]" />;
  }
  return <Building2 className="w-5 h-5 text-[#C2410C]" />;
}

export default function SolutionsSection({ onSelectSolution }: SolutionsSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="solutions" className="bg-[#FFF7ED] py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#C2410C]">Solutions by Audience</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight text-balance">
            Built for Individual Senders, D2C Brands, and Enterprise Fleets
          </h2>
          <p className="mt-3 text-base text-stone-600 leading-relaxed">
            Whether shipping a single parcel from home or orchestrating multi-warehouse regional
            distribution, our infrastructure scales to match your workflow.
          </p>
        </div>

        {/* 3-Column Audience Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-7">
          {SOLUTIONS.map((solution) => {
            const imgFailed = failedImages[solution.id];
            return (
              <article
                key={solution.id}
                className="group bg-white border border-orange-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-orange-300 hover:shadow-lg"
              >
                {/* 4:3 Editorial Photo with Zero-Broken-Image Fallback */}
                <div className="relative aspect-[4/3] w-full bg-[#292524] overflow-hidden">
                  {!imgFailed ? (
                    <img
                      src={solution.image}
                      alt={`${solution.title} operations by Suryajeet Logistics`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [solution.id]: true }))
                      }
                      className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#292524] to-[#7C2D12] flex flex-col items-center justify-center p-6 text-center text-white">
                      <SolutionIcon id={solution.id} />
                      <span className="mt-2 font-display text-sm font-bold">
                        {solution.title}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col">
                  <div className="flex items-center gap-2.5 text-xs font-medium text-stone-500">
                    <SolutionIcon id={solution.id} />
                    <span>{solution.kicker}</span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-[#1C1917] tracking-tight">
                    {solution.title}
                  </h3>

                  <p className="mt-2.5 text-sm text-stone-600 leading-relaxed flex-1">
                    {solution.shortDesc}
                  </p>

                  <p className="mt-4 pt-4 border-t border-orange-100 text-xs text-stone-500 leading-relaxed">
                    {solution.metricsLine}
                  </p>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => onSelectSolution(solution)}
                      className="inline-flex items-center gap-2 text-sm font-display font-bold text-[#1C1917] group-hover:text-[#C2410C] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2410C]"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
