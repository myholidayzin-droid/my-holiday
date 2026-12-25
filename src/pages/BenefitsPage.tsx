import React from 'react';
import { HowMembershipWorks } from '../components/HowMembershipWorks';
import { TestimonialsFAQ } from '../components/TestimonialsFAQ';
import { ShieldCheck, Sparkles, Award, RefreshCw, Users, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const BenefitsPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Page Header Banner */}
      <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white py-16 sm:py-20 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              <Link to="/" className="hover:underline text-neutral-400">Home</Link>
              <span>/</span>
              <span className="text-emerald-400">Membership Benefits</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Privilege & Security Guide</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Transparent, Flexible & Guaranteed Holiday Benefits
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 font-light leading-relaxed">
              Every detail of your MyHoliday membership is designed for complete peace of mind — from our 15-day look-in refund window to rollover rights and dedicated concierge support.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs text-neutral-300">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>15-Day Look-in Guarantee</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-emerald-400" />
                <span>Rollover Unused Nights</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Authorized Guest Bookings</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Core Component */}
      <HowMembershipWorks
        onExplorePlans={() => {
          navigate('/membership');
        }}
      />

      {/* In-depth privilege cards */}
      <section className="py-16 bg-white border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#15803D] flex items-center justify-center font-bold">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-neutral-900">15-Day Free Look-in</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Review your membership kit and all inclusions. If not completely satisfied within 15 days, receive a 100% refund without hassle.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#15803D] flex items-center justify-center font-bold">
                <RefreshCw className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-neutral-900">Rollover Protection</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Could not travel this year? Your vacation nights roll over into the following year, ensuring your investment is never wasted.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#15803D] flex items-center justify-center font-bold">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-neutral-900">Family Gifting</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Authorize stays for parents, adult children, or relatives. Vouchers are issued directly in guest names without transfer charges.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#15803D] flex items-center justify-center font-bold">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-neutral-900">Concierge Desk</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Dedicated holiday managers at our Bengaluru office coordinate booking confirmations, itinerary customizations, and room preferences.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <TestimonialsFAQ />
    </div>
  );
};

