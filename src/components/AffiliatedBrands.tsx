import React, { useState } from 'react';
import { AFFILIATED_BRANDS } from '../data/mockData';
import { AffiliatedBrand } from '../types';
import { Building2, Star, MapPin, ShieldCheck, ArrowRight, Globe2 } from 'lucide-react';

interface AffiliatedBrandsProps {
  onSelectBrand?: (brandName: string) => void;
}

export const AffiliatedBrands: React.FC<AffiliatedBrandsProps> = ({ onSelectBrand }) => {
  const [regionFilter, setRegionFilter] = useState<string>('All');

  const regions = ['All', 'India & Asia', 'Global Alliance', 'Luxury Heritage', 'Beach & Island'];

  const visibleBrands = AFFILIATED_BRANDS.filter(
    (b) => regionFilter === 'All' || b.region === regionFilter
  );

  return (
    <section id="affiliated-brands-section" className="py-16 bg-white border-y border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-neutral-100">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-[#15803D] rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-200">
              <Building2 className="w-3.5 h-3.5" />
              <span>Affiliated Hospitality Brands & Alliances</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
              Trusted Hospitality Brands Across 1,000+ Partner Properties
            </h2>

            <p className="text-xs sm:text-sm text-neutral-600 font-light leading-relaxed">
              Your MyHoliday membership unlocks room entitlements across premier domestic and international hospitality chains, heritage palaces, and coastal resort alliances.
            </p>
          </div>

          {/* Region Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {regions.map((region) => (
              <button
                key={region}
                onClick={() => setRegionFilter(region)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  regionFilter === region
                    ? 'bg-[#15803D] text-white shadow-xs'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-emerald-50 hover:text-[#15803D]'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* Brands Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleBrands.map((brand: AffiliatedBrand) => (
            <div
              key={brand.id}
              onClick={() => onSelectBrand?.(brand.name)}
              className="group bg-[#F8FAF8] hover:bg-white rounded-2xl border border-neutral-200 hover:border-emerald-300 p-5 transition-all duration-200 hover:shadow-lg flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  {/* Brand Monogram Badge */}
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${brand.accentColor} text-white flex items-center justify-center font-black text-sm tracking-wider shadow-sm shrink-0 group-hover:scale-105 transition-transform`}
                  >
                    {brand.shortCode}
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-[#15803D]">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      {brand.starTier}
                    </span>
                    <div className="text-[11px] font-bold text-neutral-700 mt-1">
                      {brand.propertyCount}
                    </div>
                  </div>
                </div>

                <h3 className="text-base font-extrabold text-neutral-900 mt-4 group-hover:text-[#15803D] transition-colors">
                  {brand.name}
                </h3>

                <p className="text-xs text-neutral-600 mt-1 font-light leading-relaxed">
                  {brand.tagline}
                </p>

                {/* Sample Destinations */}
                <div className="mt-3 flex flex-wrap gap-1">
                  {brand.sampleDestinations.map((dest, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-neutral-700 bg-white px-2 py-0.5 rounded border border-neutral-200"
                    >
                      <MapPin className="w-2.5 h-2.5 text-[#15803D]" />
                      {dest}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-200/70 flex items-center justify-between text-[11px] font-bold text-[#15803D]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Partner
                </span>
                <span className="flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  View Properties
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Alliance Strip */}
        <div className="mt-8 p-4 rounded-xl bg-gradient-to-r from-[#0F172A] to-[#14532D] text-white flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <Globe2 className="w-5 h-5 text-[#4ade80] shrink-0" />
            <span>
              <strong className="text-white">Global Exchange & Resort Tie-Ups:</strong>{' '}
              <span className="text-emerald-100">
                Over 1,000+ affiliated hotels, heritage palaces, and vacation resorts across 195 countries included in Red & Purple memberships.
              </span>
            </span>
          </div>
          <span className="px-3 py-1 bg-white/15 rounded-full font-bold text-[11px] whitespace-nowrap border border-white/20">
            Zero Retail Markup
          </span>
        </div>
      </div>
    </section>
  );
};
