import React from 'react';
import { DestinationCatalogues } from '../components/DestinationCatalogues';
import { DestinationItineraryPlanner } from '../components/DestinationItineraryPlanner';
import { CustomHolidayForm } from '../components/CustomHolidayForm';
import { Lead } from '../types';
import { Compass, Globe2, TreePine, Landmark, Baby, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DestinationsPageProps {
  onOpenEnquiry: (targetName?: string) => void;
  onAddLead: (lead: Lead) => void;
}

export const DestinationsPage: React.FC<DestinationsPageProps> = ({
  onOpenEnquiry,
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
              <span className="text-emerald-400">Destinations & Themes</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <Compass className="w-3.5 h-3.5" />
              <span>Official Destination Directory</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              195 Countries & 1,000+ Curated Travel Inspirations
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 font-light leading-relaxed">
              Explore official wildlife tourism reserves, 50 world heritage ancient civilisations, and 38 kids dream theme parks with day-wise itineraries and best visiting seasons.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs text-neutral-300">
              <div className="flex items-center gap-1.5">
                <TreePine className="w-4 h-4 text-emerald-400" />
                <span>60 Wildlife Sanctuaries & Parks</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-amber-400" />
                <span>50 UNESCO World Heritage Sites</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Baby className="w-4 h-4 text-purple-400" />
                <span>38 Family & Kids Theme Parks</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Globe2 className="w-4 h-4 text-cyan-400" />
                <span>10 Global Holiday Themes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Destination Itinerary & Sightseeing Planner */}
      <DestinationItineraryPlanner onAddLead={onAddLead} />

      {/* Main Catalogues Component */}
      <DestinationCatalogues onOpenEnquiry={onOpenEnquiry} />

      {/* Callback / Custom Itinerary Inquiry */}
      <CustomHolidayForm
        onAddLead={onAddLead}
        prefilledPlan="Purple Membership (5 Years)"
      />
    </div>
  );
};

