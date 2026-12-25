import React, { useState } from 'react';
import { Hero } from '../components/Hero';
import { DestinationItineraryPlanner } from '../components/DestinationItineraryPlanner';
import { MembershipPlans } from '../components/MembershipPlans';
import { HowMembershipWorks } from '../components/HowMembershipWorks';
import { AffiliatedBrands } from '../components/AffiliatedBrands';
import { ResortExplorer } from '../components/ResortExplorer';
import { DestinationCatalogues } from '../components/DestinationCatalogues';
import { CustomHolidayForm } from '../components/CustomHolidayForm';
import { TestimonialsFAQ } from '../components/TestimonialsFAQ';
import { AwardsRecognition } from '../components/AwardsRecognition';
import { MembershipPlan, Resort, Lead, SearchCriteria } from '../types';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface HomePageProps {
  plans: MembershipPlan[];
  resorts: Resort[];
  onSelectPlan: (plan: MembershipPlan) => void;
  onOpenComparison: () => void;
  onSelectResort: (resort: Resort) => void;
  onRequestStay: (resort: Resort) => void;
  onDemoBook: (resort?: Resort) => void;
  onAddLead: (lead: Lead) => void;
  heroSearchCriteria: SearchCriteria;
  setHeroSearchCriteria: (criteria: SearchCriteria) => void;
  onOpenEnquiry: (planName?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  plans,
  resorts,
  onSelectPlan,
  onOpenComparison,
  onSelectResort,
  onRequestStay,
  onDemoBook,
  onAddLead,
  heroSearchCriteria,
  setHeroSearchCriteria,
  onOpenEnquiry
}) => {
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('');

  return (
    <div className="space-y-0">
      {/* 1. Hero with Photography, Searchable Destination Bar & Demo Booking CTA */}
      <Hero
        onExplorePlans={() => {
          const el = document.getElementById('membership-plans-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        onExploreResorts={() => {
          const el = document.getElementById('resorts-explorer-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        onSearch={(criteria) => {
          setHeroSearchCriteria({
            ...heroSearchCriteria,
            destination: criteria.destination,
            category: criteria.category
          });
        }}
        onOpenDemoBooking={() => onDemoBook(resorts[0])}
      />

      {/* 1.5 Destination Itinerary, Sightseeing (Kms & Timings) & Date Concierge */}
      <DestinationItineraryPlanner
        selectedDestinationFromHero={heroSearchCriteria.destination}
        onAddLead={onAddLead}
      />

      {/* 2. Featured Membership Plans */}
      <section className="relative">
        <MembershipPlans
          plans={plans}
          onSelectPlan={onSelectPlan}
          onOpenComparison={onOpenComparison}
        />
        <div className="bg-white pb-12 text-center">
          <Link
            to="/membership"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105"
          >
            <span>View Full Membership Comparison & Details</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 3. How Membership Works */}
      <section className="relative">
        <HowMembershipWorks
          onExplorePlans={() => {
            const el = document.getElementById('membership-plans-section');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
        <div className="bg-neutral-50 pb-12 text-center">
          <Link
            to="/benefits"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-neutral-800 font-bold text-xs transition-colors"
          >
            <span>Learn More About Member Privileges & Flexibility</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 4. Affiliated Hospitality Brands & Resort Alliances */}
      <AffiliatedBrands
        onSelectBrand={(brandName) => {
          setSelectedBrandFilter(brandName);
          const el = document.getElementById('resorts-explorer-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* 5. Resort Discovery Explorer & Property Directory */}
      <section className="relative">
        <ResortExplorer
          resorts={resorts}
          onSelectResort={onSelectResort}
          onRequestStay={onRequestStay}
          onDemoBook={(resort) => onDemoBook(resort)}
          initialFilter={heroSearchCriteria}
          selectedBrandFilter={selectedBrandFilter}
          onClearBrandFilter={() => setSelectedBrandFilter('')}
        />
        <div className="bg-white pb-12 text-center">
          <Link
            to="/resorts"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-900 hover:bg-black text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105"
          >
            <span>Explore All 1,000+ Resorts Across 195 Countries</span>
            <ArrowRight className="w-4 h-4 text-[#4ade80]" />
          </Link>
        </div>
      </section>

      {/* 6. Destination Catalogues & Master Themes */}
      <section className="relative">
        <DestinationCatalogues onOpenEnquiry={onOpenEnquiry} />
        <div className="bg-neutral-50 pb-12 text-center">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105"
          >
            <span>Browse Complete Destination Catalogues & Day-wise Itineraries</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 7. Active Callback & Free Brochure Form */}
      <CustomHolidayForm
        onAddLead={onAddLead}
        prefilledPlan="Purple Membership (5 Years)"
        prefilledDestination={heroSearchCriteria.destination || 'Coorg & Munnar Estates'}
      />

      {/* 8. FAQs & Testimonials */}
      <TestimonialsFAQ />

      {/* 9. National Excellence Award & Certificate (Right Above Footer) */}
      <AwardsRecognition />
    </div>
  );
};
