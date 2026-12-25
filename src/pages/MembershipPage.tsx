import React from 'react';
import { MembershipPlans } from '../components/MembershipPlans';
import { CustomHolidayForm } from '../components/CustomHolidayForm';
import { TestimonialsFAQ } from '../components/TestimonialsFAQ';
import { MembershipPlan, Lead } from '../types';
import { Sparkles, CheckCircle2, ShieldCheck, Crown, Calendar, Globe2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MembershipPageProps {
  plans: MembershipPlan[];
  onSelectPlan: (plan: MembershipPlan) => void;
  onOpenComparison: () => void;
  onAddLead: (lead: Lead) => void;
}

export const MembershipPage: React.FC<MembershipPageProps> = ({
  plans,
  onSelectPlan,
  onOpenComparison,
  onAddLead
}) => {
  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Page Header Banner */}
      <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white py-16 sm:py-20 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              <Link to="/" className="hover:underline text-neutral-400">Home</Link>
              <span>/</span>
              <span className="text-emerald-400">Membership Plans</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>Red & Purple Series</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Curated Holiday Memberships for a Lifetime of Journeys
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 font-light leading-relaxed">
              Lock in premium tariffs, enjoy guaranteed 7 nights annually, and explore 1,000+ verified 3-star and 4-star partner resorts across 195 countries with your family.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs text-neutral-300">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>2 Adults + 2 Kids Room Entitlement</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>15-Day Look-in Guarantee</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Unutilized Nights Rollover</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Plans Display */}
      <div className="py-4">
        <MembershipPlans
          plans={plans}
          onSelectPlan={onSelectPlan}
          onOpenComparison={onOpenComparison}
        />
      </div>

      {/* Membership Value Proposition Highlights */}
      <section className="py-16 bg-white border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
              Why 15,000+ Families Choose MyHoliday
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600">
              A smarter financial alternative to booking retail holiday rooms year after year.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center font-bold">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-neutral-900">
                Tariff Inflation Immunity
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Hotel tariffs increase by 10–15% every year. Your MyHoliday membership locks in room rates at today's cost for the next 5 or 10 years.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <Globe2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-neutral-900">
                195 Countries Global Reach
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                From plantation chalets in Coorg and backwater pool villas in Kerala to luxury lagoon resorts in Bali, Maldives, and Europe.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-neutral-900">
                Authorized Family Gifting
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Gift your holiday nights to parents, adult children, siblings, or friends without paying booking transfer penalties.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation & Brochure Form */}
      <CustomHolidayForm
        onAddLead={onAddLead}
        prefilledPlan="Purple Membership (5 Years)"
      />

      {/* FAQ */}
      <TestimonialsFAQ />
    </div>
  );
};

