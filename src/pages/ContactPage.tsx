import React from 'react';
import { CustomHolidayForm } from '../components/CustomHolidayForm';
import { COMPANY_CONTACT } from '../data/mockData';
import { Lead } from '../types';
import { Phone, Mail, MapPin, Clock, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ContactPageProps {
  onAddLead: (lead: Lead) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onAddLead }) => {
  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Page Header Banner */}
      <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white py-16 sm:py-20 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              <Link to="/" className="hover:underline text-neutral-400">Home</Link>
              <span>/</span>
              <span className="text-emerald-400">Contact Us</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <Phone className="w-3.5 h-3.5" />
              <span>Bengaluru Holiday Desk</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Get in Touch with Our Membership Advisory Team
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 font-light leading-relaxed">
              Have questions about Red or Purple memberships, room entitlements, or resort availability? Our advisors at Chetana Tower, Shivaji Nagar are here to help.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs text-neutral-300">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span>Mon–Sat: 10:00 AM – 7:00 PM</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Instant WhatsApp Support</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Direct Verification Desk</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Form Section */}
      <CustomHolidayForm
        onAddLead={onAddLead}
        prefilledPlan="Purple Membership (5 Years)"
      />
    </div>
  );
};

