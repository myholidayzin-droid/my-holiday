import React, { useState, useEffect } from 'react';
import { DESTINATION_ITINERARIES, DestinationItineraryGuide } from '../data/itineraryData';
import { Lead } from '../types';
import {
  sendEnquiryEmail,
  PRIMARY_ENQUIRY_EMAIL,
  CC_ENQUIRY_EMAIL
} from '../services/enquiryMailService';
import {
  MapPin,
  Clock,
  Calendar,
  Compass,
  Users,
  Sparkles,
  CheckCircle2,
  Lock,
  Send,
  Sun,
  Navigation,
  CheckSquare,
  Square,
  ShieldCheck,
  MessageCircle
} from 'lucide-react';

interface DestinationItineraryPlannerProps {
  selectedDestinationFromHero?: string;
  onAddLead: (lead: Lead) => void;
}

export const DestinationItineraryPlanner: React.FC<DestinationItineraryPlannerProps> = ({
  selectedDestinationFromHero,
  onAddLead
}) => {
  const [selectedDestId, setSelectedDestId] = useState<string>('dest-goa');
  const [travelerType, setTravelerType] = useState<'Family' | 'Bachelor / Friends' | 'Couple'>('Family');
  const [checkInDate, setCheckInDate] = useState<string>('2026-12-20');
  const [checkOutDate, setCheckOutDate] = useState<string>('2026-12-24');
  const [selectedSpotIds, setSelectedSpotIds] = useState<string[]>([]);

  // Client contact fields for sharing dates & itinerary
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Sync with Hero destination search
  useEffect(() => {
    if (selectedDestinationFromHero && selectedDestinationFromHero.trim()) {
      const q = selectedDestinationFromHero.toLowerCase();
      const matched = DESTINATION_ITINERARIES.find(
        (d) =>
          d.destination.toLowerCase().includes(q) ||
          q.includes(d.destination.toLowerCase()) ||
          d.stateOrCountry.toLowerCase().includes(q)
      );
      if (matched) {
        setSelectedDestId(matched.id);
      }
    }
  }, [selectedDestinationFromHero]);

  const activeGuide: DestinationItineraryGuide =
    DESTINATION_ITINERARIES.find((d) => d.id === selectedDestId) || DESTINATION_ITINERARIES[0];

  // Pre-select all sightseeing spots when destination changes
  useEffect(() => {
    const allSpots = activeGuide.zones.flatMap((z) => z.spots.map((s) => s.id));
    setSelectedSpotIds(allSpots);
    setSubmittedRef(null);
  }, [activeGuide.id]);

  const toggleSpot = (spotId: string) => {
    setSelectedSpotIds((prev) =>
      prev.includes(spotId) ? prev.filter((id) => id !== spotId) : [...prev, spotId]
    );
  };

  const handleShareDatesAndItinerary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !email) {
      alert('Please enter your name, mobile number, and email so we can share the property list for your dates.');
      return;
    }

    setIsSubmitting(true);
    const refId = `MYH-ITN-${Math.floor(1000 + Math.random() * 9000)}`;

    const selectedSpotNames = activeGuide.zones
      .flatMap((z) => z.spots)
      .filter((s) => selectedSpotIds.includes(s.id))
      .map((s) => s.name);

    const summaryText = `Destination: ${activeGuide.destination} | Dates: ${checkInDate} to ${checkOutDate} | Traveler: ${travelerType} | Selected Sightseeing (${selectedSpotNames.length}): ${selectedSpotNames.join(', ')}`;

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      enquiryNumber: refId,
      name: fullName,
      phone,
      email,
      city: activeGuide.destination,
      interestedPlan: 'Destination Itinerary & Date Request',
      preferredDestination: activeGuide.destination,
      budgetRange: 'Curated Property List Request',
      source: 'Website Form',
      status: 'New enquiry',
      priority: 'High',
      assignedTo: 'Bengaluru Head Office',
      createdDate: new Date().toISOString().split('T')[0],
      followUpDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      notes: [
        `Auto-emailed to ${PRIMARY_ENQUIRY_EMAIL} (cc: ${CC_ENQUIRY_EMAIL})`,
        summaryText
      ]
    };

    await sendEnquiryEmail({
      enquiryNumber: refId,
      fullName,
      phone,
      email,
      city: activeGuide.destination,
      interestedPlan: `Property List Request (${travelerType})`,
      preferredDestination: activeGuide.destination,
      travelDate: `${checkInDate} to ${checkOutDate}`,
      specialRequests: summaryText,
      source: 'Destination Itinerary & Date Selector'
    });

    onAddLead(newLead);
    setSubmittedRef(refId);
    setIsSubmitting(false);
  };

  return (
    <section id="destination-itinerary-section" className="py-16 sm:py-20 bg-white border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-[#15803D] rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-200">
            <Compass className="w-3.5 h-3.5" />
            <span>Step 1: Explore Destination Itinerary & Sightseeing</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
            Select Your Destination, Sightseeing & Travel Dates
          </h2>

          <p className="text-sm sm:text-base text-neutral-600 font-light">
            View complete sightseeing locations with exact <strong className="font-semibold text-neutral-800">distance (Kms)</strong>, <strong className="font-semibold text-neutral-800">opening & closing times</strong>, best visiting season for <strong className="font-semibold text-neutral-800">Bachelors vs. Families</strong>, and share your dates to receive our curated property list.
          </p>
        </div>

        {/* Destination Quick Selector Pills */}
        <div className="mt-8 flex items-center justify-center flex-wrap gap-2">
          {DESTINATION_ITINERARIES.map((guide) => (
            <button
              key={guide.id}
              type="button"
              onClick={() => setSelectedDestId(guide.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedDestId === guide.id
                  ? 'bg-[#15803D] text-white shadow-md scale-105'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-emerald-50 hover:text-[#15803D] border border-neutral-200'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{guide.destination}</span>
            </button>
          ))}
        </div>

        {/* Main Two-Column Planner Layout */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT 8 COLS: Itinerary, Best Season (Bachelor vs Family), Activities & Sightseeing (Kms + Open/Close) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Destination Overview & Season Guide */}
            <div className="bg-[#F8FAF8] rounded-2xl border border-emerald-200 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-emerald-200/70">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                    {activeGuide.stateOrCountry}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-0.5">
                    {activeGuide.destination} Travel & Sightseeing Guide
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-600 mt-1">{activeGuide.tagline}</p>
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs shrink-0">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-600" />
                    Best Time to Visit
                  </div>
                  <div className="text-amber-800 mt-0.5 font-medium">{activeGuide.bestTimeOverall}</div>
                </div>
              </div>

              {/* Bachelor vs Family Season Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-4 border border-neutral-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200">
                      For Bachelors / Friends
                    </span>
                    <span className="text-[11px] font-semibold text-neutral-500">Adventure & Vibe</span>
                  </div>
                  <div className="text-xs font-bold text-neutral-900">
                    Best Season: {activeGuide.forBachelors.bestSeason}
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {activeGuide.forBachelors.vibe}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {activeGuide.forBachelors.topPicks.map((pick, idx) => (
                      <span key={idx} className="text-[10px] font-semibold bg-indigo-50/70 text-indigo-800 px-2 py-0.5 rounded border border-indigo-100">
                        {pick}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-neutral-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#15803D] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      For Families & Kids
                    </span>
                    <span className="text-[11px] font-semibold text-neutral-500">Comfort & Sightseeing</span>
                  </div>
                  <div className="text-xs font-bold text-neutral-900">
                    Best Season: {activeGuide.forFamilies.bestSeason}
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {activeGuide.forFamilies.vibe}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {activeGuide.forFamilies.topPicks.map((pick, idx) => (
                      <span key={idx} className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-100">
                        {pick}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Activities Available */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#15803D]" />
                  Activities You Can Enjoy in {activeGuide.destination}
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeGuide.activities.map((act, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-medium text-neutral-800"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                      {act}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Sightseeing Locations & Zone-Wise Itinerary (with Kms, Opening & Closing Times) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-lg font-extrabold text-neutral-900">
                  Sightseeing Locations, Distance (Kms) & Timings
                </h4>
                <span className="text-xs font-semibold text-[#15803D] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  {selectedSpotIds.length} Places Selected for Your Itinerary
                </span>
              </div>

              {activeGuide.zones.map((zone) => (
                <div
                  key={zone.id}
                  className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs"
                >
                  <div className="p-4 sm:p-5 bg-neutral-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h5 className="text-sm sm:text-base font-bold text-white">{zone.title}</h5>
                      <p className="text-xs text-neutral-300 mt-0.5">{zone.summary}</p>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-emerald-500/20 text-[#4ade80] border border-emerald-500/30 whitespace-nowrap self-start sm:self-center">
                      {zone.duration}
                    </span>
                  </div>

                  <div className="divide-y divide-neutral-200">
                    {zone.spots.map((spot) => {
                      const isChecked = selectedSpotIds.includes(spot.id);
                      return (
                        <div
                          key={spot.id}
                          onClick={() => toggleSpot(spot.id)}
                          className={`p-4 flex items-start gap-3.5 transition-colors cursor-pointer ${
                            isChecked ? 'bg-emerald-50/40 hover:bg-emerald-50/70' : 'hover:bg-neutral-50'
                          }`}
                        >
                          <button
                            type="button"
                            className="mt-0.5 text-[#15803D] shrink-0 focus:outline-none"
                            aria-label={`Select ${spot.name}`}
                          >
                            {isChecked ? (
                              <CheckSquare className="w-5 h-5 text-[#15803D]" />
                            ) : (
                              <Square className="w-5 h-5 text-neutral-400" />
                            )}
                          </button>

                          <div className="flex-1 space-y-1.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                              <h6 className="text-sm font-bold text-neutral-900">{spot.name}</h6>
                              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-semibold border border-blue-200">
                                  <Navigation className="w-3 h-3" />
                                  {spot.distanceKm}
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-900 font-semibold border border-amber-200">
                                  <Clock className="w-3 h-3" />
                                  Open: {spot.openTime} · Close: {spot.closeTime}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs text-neutral-600 leading-relaxed">
                              {spot.highlights}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT 4 COLS: Date Selection & Gated Requirement Submission (No public property list for dates) */}
          <div className="lg:col-span-4 sticky top-24">
            <div className="bg-[#0F172A] text-white rounded-2xl p-6 shadow-xl border border-slate-700 space-y-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-bold uppercase tracking-wider border border-amber-400/30">
                  <Lock className="w-3 h-3" />
                  <span>Date-Based Property Concierge</span>
                </div>
                <h3 className="text-xl font-extrabold text-white">
                  Select Dates & Share Requirement
                </h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Select your travel dates and preferred {activeGuide.destination} itinerary. Live property lists for specific dates are not opened publicly — our desk will share matching resorts directly with you.
                </p>
              </div>

              {submittedRef ? (
                <div className="p-5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#15803D] text-white flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-bold text-[#4ade80] uppercase tracking-wider">
                    Dates & Itinerary Shared!
                  </div>
                  <div className="text-lg font-extrabold text-white font-mono">
                    Ref: {submittedRef}
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Your <strong>{activeGuide.destination}</strong> itinerary ({selectedSpotIds.length} sightseeing spots) for <strong>{checkInDate} to {checkOutDate}</strong> has been sent to <strong className="text-white">{PRIMARY_ENQUIRY_EMAIL}</strong>. We will share available partner properties on WhatsApp & Email shortly!
                  </p>
                  <div className="pt-2 flex flex-col gap-2">
                    <a
                      href={`https://wa.me/917353333701?text=${encodeURIComponent(
                        `Hello MyHoliday, I shared my ${activeGuide.destination} itinerary & dates (${checkInDate} to ${checkOutDate}, Ref: ${submittedRef}). Please share the available property list.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Receive Property List on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="text-xs text-emerald-300 hover:underline font-semibold cursor-pointer"
                    >
                      Modify Dates or Itinerary
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleShareDatesAndItinerary} className="space-y-3.5 text-xs">
                  {/* Traveler Profile */}
                  <div>
                    <label className="block text-[11px] font-bold text-neutral-300 uppercase mb-1 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#4ade80]" />
                      Traveler Type
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['Family', 'Bachelor / Friends', 'Couple'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setTravelerType(type)}
                          className={`py-2 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer border ${
                            travelerType === type
                              ? 'bg-[#15803D] text-white border-emerald-400'
                              : 'bg-slate-800 text-neutral-300 border-slate-700 hover:bg-slate-700'
                          }`}
                        >
                          {type === 'Bachelor / Friends' ? 'Bachelors' : type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Travel Dates */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-300 uppercase mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#4ade80]" />
                        Check-In Date
                      </label>
                      <input
                        type="date"
                        required
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-[#4ade80]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-300 uppercase mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#4ade80]" />
                        Check-Out Date
                      </label>
                      <input
                        type="date"
                        required
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-[#4ade80]"
                      />
                    </div>
                  </div>

                  {/* Selected Itinerary Summary */}
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400 font-semibold">Destination:</span>
                      <span className="text-[#4ade80] font-bold">{activeGuide.destination}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400 font-semibold">Itinerary Spots Selected:</span>
                      <span className="text-white font-bold">{selectedSpotIds.length} Locations</span>
                    </div>
                  </div>

                  {/* Contact Inputs */}
                  <div>
                    <label className="block text-[11px] font-bold text-neutral-300 uppercase mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ramesh Patel"
                      className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#4ade80]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-300 uppercase mb-1">
                        Mobile (WhatsApp) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98200 12345"
                        className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#4ade80]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-300 uppercase mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ramesh@example.com"
                        className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#4ade80]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 bg-[#DC2626] hover:bg-[#b91c1c] disabled:opacity-75 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Sharing Dates & Itinerary...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Share Dates & Get Property List</span>
                      </>
                    )}
                  </button>

                  <div className="text-[10px] text-neutral-400 text-center flex items-center justify-center gap-1 pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#4ade80]" />
                    <span>Property list is shared privately for your selected dates</span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
