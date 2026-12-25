import React, { useState, useEffect } from 'react';
import { Resort } from '../types';
import { COMPANY_CONTACT } from '../data/mockData';
import {
  X,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Sparkles,
  Building2,
  ShieldCheck,
  BedDouble,
  Ticket,
  ArrowRight
} from 'lucide-react';

interface DemoBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  resorts: Resort[];
  preselectedResort?: Resort | null;
  onProceedToEnquiry?: (planOrResortName: string) => void;
}

export const DemoBookingModal: React.FC<DemoBookingModalProps> = ({
  isOpen,
  onClose,
  resorts,
  preselectedResort,
  onProceedToEnquiry
}) => {
  const [selectedResortId, setSelectedResortId] = useState<string>(
    preselectedResort?.id || resorts[0]?.id || ''
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [membershipTier, setMembershipTier] = useState<string>('Purple Membership (5 Years)');
  const [checkInDate, setCheckInDate] = useState<string>('2026-12-20');
  const [checkOutDate, setCheckOutDate] = useState<string>('2026-12-23');
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(1);
  const [guestName, setGuestName] = useState<string>('Ramesh Patel (Demo Guest)');
  const [demoVoucherCode, setDemoVoucherCode] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedResort) {
      setSelectedResortId(preselectedResort.id);
      setSelectedRoomId(preselectedResort.roomTypes[0]?.id || '');
      setDemoVoucherCode(null);
    } else if (resorts.length > 0 && !selectedResortId) {
      setSelectedResortId(resorts[0].id);
      setSelectedRoomId(resorts[0].roomTypes[0]?.id || '');
    }
  }, [preselectedResort, resorts, isOpen]);

  if (!isOpen) return null;

  const activeResort = resorts.find((r) => r.id === selectedResortId) || resorts[0];
  const activeRoom =
    activeResort?.roomTypes.find((rt) => rt.id === selectedRoomId) ||
    activeResort?.roomTypes[0];

  const calculateNights = () => {
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? Math.min(diff, 7) : 1;
  };

  const nights = calculateNights();
  const annualQuota = 7;
  const remainingQuota = Math.max(0, annualQuota - nights);
  const upgradeFeeTotal = (activeRoom?.upgradeFeePerNightINR || 0) * nights;

  const handleGenerateDemoBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const randomNum = Math.floor(10000 + Math.random() * 89999);
    setDemoVoucherCode(`MYH-DEMO-${randomNum}`);
  };

  const handleClose = () => {
    setDemoVoucherCode(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden my-4 sm:my-6">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-[#0F172A] via-[#14532D] to-[#15803D] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Ticket className="w-5 h-5 text-[#4ade80]" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Interactive Member Experience</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                Demo Holiday Booking Simulator
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close Demo Booking"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 max-h-[82vh] overflow-y-auto">
          {demoVoucherCode ? (
            <div className="space-y-5">
              {/* Demo Confirmation Banner */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                    Sample Reservation Voucher Generated
                  </div>
                  <h4 className="text-lg font-extrabold text-neutral-900 mt-0.5">
                    Demo Ref: <span className="font-mono text-[#15803D]">{demoVoucherCode}</span>
                  </h4>
                  <p className="text-xs text-neutral-600 mt-1">
                    This simulates how MyHoliday members book verified resorts in seconds with zero retail room tariffs.
                  </p>
                </div>
              </div>

              {/* Sample E-Voucher Card */}
              <div className="rounded-2xl border-2 border-dashed border-emerald-300 bg-[#F8FAF8] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-200/70">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={COMPANY_CONTACT.logoPath}
                      alt="MyHoliday"
                      className="h-7 w-auto object-contain"
                    />
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      DEMO E-VOUCHER
                    </span>
                  </div>
                  <span className="text-xs font-bold text-neutral-700 font-mono">
                    {membershipTier}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-[10px] font-bold text-neutral-500 uppercase">Property & Brand</div>
                    <div className="font-bold text-neutral-900 text-sm mt-0.5">{activeResort?.name}</div>
                    <div className="text-neutral-600 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#15803D]" />
                      {activeResort?.location}, {activeResort?.country}
                    </div>
                    {activeResort?.affiliatedBrand && (
                      <div className="text-[11px] font-semibold text-emerald-700 mt-1">
                        Affiliated: {activeResort.affiliatedBrand}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div>
                      <span className="text-[10px] font-bold text-neutral-500 uppercase block">Guest Name</span>
                      <span className="font-bold text-neutral-900">{guestName}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-neutral-500 uppercase block">Check-in</span>
                        <span className="font-semibold text-neutral-800">{checkInDate} ({activeResort?.checkInTime})</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-neutral-500 uppercase block">Check-out</span>
                        <span className="font-semibold text-neutral-800">{checkOutDate} ({activeResort?.checkOutTime})</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quota & Tariff Summary */}
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-emerald-200/70 text-center">
                  <div className="bg-white p-2.5 rounded-xl border border-neutral-200">
                    <div className="text-[10px] font-bold text-neutral-500 uppercase">Stay Duration</div>
                    <div className="text-sm font-extrabold text-neutral-900 mt-0.5">{nights} Night{nights > 1 ? 's' : ''}</div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-neutral-200">
                    <div className="text-[10px] font-bold text-neutral-500 uppercase">Quota Balance</div>
                    <div className="text-sm font-extrabold text-[#15803D] mt-0.5">{remainingQuota} / {annualQuota} Left</div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-neutral-200">
                    <div className="text-[10px] font-bold text-neutral-500 uppercase">Room Tariff</div>
                    <div className="text-sm font-extrabold text-[#15803D] mt-0.5">
                      {upgradeFeeTotal === 0 ? '₹0 (Included)' : `₹${upgradeFeeTotal.toLocaleString('en-IN')}`}
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-emerald-800 bg-emerald-100/70 px-3 py-2 rounded-lg flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-[#15803D]" />
                  <span>
                    Includes <strong>{activeRoom?.name}</strong> for {adults} Adults & {children} Children + Complimentary Buffet Breakfast.
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDemoVoucherCode(null)}
                  className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors cursor-pointer"
                >
                  Try Another Property / Date
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const resortLabel = activeResort ? `Demo Booking Inquiry: ${activeResort.name}` : membershipTier;
                    handleClose();
                    onProceedToEnquiry?.(resortLabel);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-white bg-[#DC2626] hover:bg-[#b91c1c] rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <span>Enquire for Real Membership</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleGenerateDemoBooking} className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900 flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>
                  Test our instant member booking flow! No login or payment required — select any property and dates to preview your voucher.
                </span>
              </div>

              {/* Property & Tier */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-[#15803D]" />
                    Select Partner Property
                  </label>
                  <select
                    value={selectedResortId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedResortId(nextId);
                      const nextResort = resorts.find((r) => r.id === nextId);
                      setSelectedRoomId(nextResort?.roomTypes[0]?.id || '');
                    }}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2.5 text-neutral-800 font-medium focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  >
                    {resorts.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.city}, {r.country})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">
                    Simulated Membership Plan
                  </label>
                  <select
                    value={membershipTier}
                    onChange={(e) => setMembershipTier(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2.5 text-neutral-800 font-medium focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  >
                    <option value="Red Membership (5 Years)">Red Membership (5 Years - India & Asia)</option>
                    <option value="Red Membership (10 Years)">Red Membership (10 Years - India & Asia)</option>
                    <option value="Purple Membership (5 Years)">Purple Membership (5 Years - India & Intl)</option>
                    <option value="Purple Membership (10 Years)">Purple Membership (10 Years - India & Intl)</option>
                  </select>
                </div>
              </div>

              {/* Room Category & Guest Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <BedDouble className="w-3.5 h-3.5 text-[#15803D]" />
                    Room Category
                  </label>
                  <select
                    value={activeRoom?.id || ''}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2.5 text-neutral-800 font-medium focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  >
                    {activeResort?.roomTypes.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        {rt.name} ({rt.upgradeFeePerNightINR === 0 ? '₹0 Included' : `+₹${rt.upgradeFeePerNightINR}/nt`})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">
                    Demo Guest Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2.5 text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              {/* Dates & Occupancy */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#15803D]" />
                    Check-In
                  </label>
                  <input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2 text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#15803D]" />
                    Check-Out
                  </label>
                  <input
                    type="date"
                    required
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2 text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#15803D]" />
                    Adults
                  </label>
                  <select
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2 text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  >
                    <option value={1}>1 Adult</option>
                    <option value={2}>2 Adults</option>
                    <option value={3}>3 Adults</option>
                    <option value={4}>4 Adults</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">
                    Children
                  </label>
                  <select
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2 text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                  >
                    <option value={0}>0 Kids</option>
                    <option value={1}>1 Kid</option>
                    <option value={2}>2 Kids</option>
                  </select>
                </div>
              </div>

              {/* Live Calculation Preview */}
              <div className="p-3.5 rounded-xl bg-neutral-100 border border-neutral-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-neutral-600">Estimated Stay: </span>
                  <strong className="text-neutral-900">{nights} Night{nights > 1 ? 's' : ''}</strong>
                  <span className="text-neutral-400 mx-2">|</span>
                  <span className="text-neutral-600">Annual Quota Used: </span>
                  <strong className="text-[#15803D]">{nights} / 7 Nights</strong>
                </div>
                <div className="font-bold text-[#15803D]">
                  Room Cost: {upgradeFeeTotal === 0 ? '₹0 (Member Benefit)' : `+₹${upgradeFeeTotal.toLocaleString('en-IN')}`}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-5 bg-[#15803D] hover:bg-[#166534] text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Ticket className="w-4 h-4" />
                <span>Generate Instant Demo Booking Voucher</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
