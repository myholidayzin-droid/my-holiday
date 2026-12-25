import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AppMode } from '../types';
import { COMPANY_CONTACT } from '../data/mockData';
import {
  Compass,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Menu,
  X,
  ChevronRight,
  Crown,
  Building2,
  ShieldCheck
} from 'lucide-react';

interface HeaderProps {
  currentMode?: AppMode;
  onSelectMode?: (mode: AppMode) => void;
  onOpenEnquiry: (planName?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenEnquiry
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `transition-colors whitespace-nowrap shrink-0 py-1.5 px-2 rounded-md ${
      isActive
        ? 'text-[#15803D] font-bold bg-emerald-50/80 border-b-2 border-[#15803D]'
        : 'text-neutral-700 hover:text-[#15803D] hover:bg-neutral-50 font-semibold'
    }`;

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `w-full text-left py-2.5 px-3 text-sm rounded-lg transition-colors flex items-center justify-between ${
      isActive
        ? 'text-[#15803D] font-bold bg-emerald-50 border-l-4 border-[#15803D]'
        : 'text-neutral-800 hover:bg-emerald-50 hover:text-[#15803D] font-semibold'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-emerald-100 shadow-xs">
      {/* Top Announcement Bar */}
      <div className="bg-[#15803D] text-white px-3 sm:px-4 py-1.5 text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 sm:gap-4 text-[11px] text-emerald-100 overflow-x-auto no-scrollbar py-0.5">
            <a
              href={`tel:${COMPANY_CONTACT.phone}`}
              className="hover:text-white flex items-center gap-1.5 font-medium whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>{COMPANY_CONTACT.phoneDisplay}</span>
            </a>
            <span className="text-emerald-400/50 hidden sm:inline">|</span>
            <a
              href={`mailto:${COMPANY_CONTACT.email}`}
              className="hover:text-white hidden sm:flex items-center gap-1.5 font-medium whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>{COMPANY_CONTACT.email}</span>
            </a>
            <span className="text-emerald-400/50 hidden md:inline">|</span>
            <span className="text-emerald-100 hidden md:flex items-center gap-1 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-emerald-300" />
              <span>{COMPANY_CONTACT.hours}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-white font-semibold text-[10px] sm:text-[11px]">
              1,000+ Resorts · 195 Countries
            </span>
          </div>
        </div>
      </div>

      {/* Main Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Logo */}
        <Link
          to="/"
          onClick={() => setIsMobileMenuOpen(false)}
          className="text-left shrink-0 focus:outline-none flex items-center"
        >
          <img
            src={COMPANY_CONTACT.logoPath}
            alt="MyHoliday Logo"
            className="h-8 sm:h-11 w-auto object-contain"
          />
        </Link>

        {/* Zone 2: Desktop Multi-Page Nav Links */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-4 text-sm">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/membership" className={navLinkClass}>
            Membership Plans
          </NavLink>
          <NavLink to="/resorts" className={navLinkClass}>
            Resorts (1,000+)
          </NavLink>
          <NavLink to="/destinations" className={navLinkClass}>
            Destinations
          </NavLink>
          <NavLink to="/benefits" className={navLinkClass}>
            Benefits
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact Us
          </NavLink>
        </nav>

        {/* Zone 3: CTA Buttons + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => {
              onOpenEnquiry();
              setIsMobileMenuOpen(false);
            }}
            className="px-3.5 sm:px-4 py-2 text-xs font-bold text-white bg-[#DC2626] hover:bg-[#b91c1c] active:scale-[0.98] rounded-lg transition-all shadow-sm whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
          >
            <span>Enquire</span>
          </button>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-neutral-900" />
            ) : (
              <Menu className="w-5 h-5 text-neutral-900" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-neutral-200 px-4 pt-3 pb-6 shadow-xl space-y-4">
          <div className="space-y-1">
            <NavLink
              to="/"
              end
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <span>Home Overview</span>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
            </NavLink>

            <NavLink
              to="/membership"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <span>Membership Plans (Red & Purple)</span>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
            </NavLink>

            <NavLink
              to="/resorts"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#15803D]" />
                <span>Explore Resorts & Brands</span>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
            </NavLink>

            <NavLink
              to="/destinations"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#15803D]" />
                <span>Destinations & Catalogues</span>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
            </NavLink>

            <NavLink
              to="/benefits"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>How Membership Works & Benefits</span>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
            </NavLink>

            <NavLink
              to="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#15803D]" />
                <span>Contact Us & Bengaluru Office</span>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
            </NavLink>
          </div>

          {/* Direct Mobile Quick Contact Buttons */}
          <div className="pt-2 border-t border-neutral-100 flex items-center gap-2">
            <a
              href={`tel:${COMPANY_CONTACT.phone}`}
              className="flex-1 py-2.5 px-3 bg-[#15803D] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Us</span>
            </a>
            <a
              href={COMPANY_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-3 bg-[#25D366] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
