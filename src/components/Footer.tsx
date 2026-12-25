import React from 'react';
import { Link } from 'react-router-dom';
import { COMPANY_CONTACT } from '../data/mockData';
import { Phone, Mail, MapPin, Clock, MessageCircle, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onSelectMode?: (mode: any) => void;
  onOpenEnquiry?: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return (
    <footer className="bg-[#0F172A] text-neutral-300 text-xs border-t border-emerald-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Exact Contact Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="bg-white p-2.5 rounded-lg inline-block">
              <img
                src={COMPANY_CONTACT.logoPath}
                alt="My Holidayz Logo"
                className="h-9 w-auto object-contain"
              />
            </Link>

            <p className="text-neutral-300 font-light max-w-sm leading-relaxed">
              My Holidayz (myholidayz.in) is India's curated holiday membership and travel concierge network, offering annual 7-night vacation entitlements across 1,000+ affiliated 3-star and 4-star partner resorts in 195 countries worldwide.
            </p>

            <div className="space-y-2 pt-2 text-neutral-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#4ade80] shrink-0 mt-0.5" />
                <span className="leading-snug">{COMPANY_CONTACT.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#4ade80] shrink-0" />
                <a href={`tel:${COMPANY_CONTACT.phone}`} className="hover:text-white font-medium text-emerald-300 font-tabular">
                  {COMPANY_CONTACT.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#4ade80] shrink-0" />
                <a href={`mailto:${COMPANY_CONTACT.email}`} className="hover:text-white">
                  {COMPANY_CONTACT.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#4ade80] shrink-0" />
                <span>{COMPANY_CONTACT.hours}</span>
              </div>
            </div>
          </div>

          {/* Memberships Navigation */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">
              Membership Plans
            </div>
            <ul className="space-y-2 text-neutral-400">
              <li>
                <Link to="/membership" className="hover:text-white transition-colors">
                  Red Membership (5 Yrs - India & Asia)
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-white transition-colors">
                  Red Membership (10 Yrs - India & Asia)
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-white transition-colors">
                  Purple Membership (5 Yrs - Worldwide)
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-white transition-colors">
                  Purple Membership (10 Yrs - Worldwide)
                </Link>
              </li>
              <li>
                <Link to="/benefits" className="hover:text-white transition-colors text-emerald-400 font-medium">
                  Annual Rollover & AMC Benefits
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Pages Navigation */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">
              Explore Pages
            </div>
            <ul className="space-y-2 text-neutral-400">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home Overview
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-white transition-colors">
                  Membership Plans & Pricing
                </Link>
              </li>
              <li>
                <Link to="/resorts" className="hover:text-white transition-colors">
                  Resorts & Affiliated Brands
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-white transition-colors">
                  Destinations & Catalogues
                </Link>
              </li>
              <li>
                <Link to="/benefits" className="hover:text-white transition-colors">
                  How Membership Works
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Bengaluru Office
                </Link>
              </li>
            </ul>
          </div>

          {/* Holiday Experiences & Concierge */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">
              Holiday Experiences
            </div>
            <ul className="space-y-2 text-neutral-400">
              <li>
                <Link to="/destinations" className="hover:text-white transition-colors text-left block">
                  Wildlife Tourism (60 Parks)
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-white transition-colors text-left block">
                  Heritage Wonders (50 Sites)
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-white transition-colors text-left block">
                  Kids Dream Parks (38 Parks)
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors text-left block">
                  Request Free Travel Brochure
                </Link>
              </li>
              <li>
                <a
                  href={COMPANY_CONTACT.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1.5 pt-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp: {COMPANY_CONTACT.phoneDisplay}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with Mandatory Legal & Policy Links */}
        <div className="mt-12 pt-8 border-t border-neutral-800 flex flex-col lg:flex-row items-center justify-between gap-4 text-[11px] text-neutral-400">
          <div>
            © 2026 My Holidayz (myholidayz.in). All rights reserved. Shivaji Nagar, Bengaluru, Karnataka – 560001.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              15-Day Look-in Guarantee
            </span>
            <span className="text-neutral-700 hidden sm:inline">|</span>
            <Link to="/about" className="hover:text-white">
              About Us
            </Link>
            <span>·</span>
            <Link to="/terms" className="hover:text-white">
              Terms & Conditions
            </Link>
            <span>·</span>
            <Link to="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <span>·</span>
            <Link to="/refund-policy" className="hover:text-white">
              Cancellation & Refund
            </Link>
            <span>·</span>
            <Link to="/delivery-policy" className="hover:text-white">
              Service Delivery
            </Link>
            <span>·</span>
            <Link to="/contact" className="hover:text-white">
              Contact Desk
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
