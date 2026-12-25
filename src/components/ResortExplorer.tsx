import React, { useState, useEffect } from 'react';
import { Resort } from '../types';
import { AFFILIATED_BRANDS } from '../data/mockData';
import {
  Search,
  MapPin,
  Star,
  ArrowRight,
  LayoutGrid,
  List,
  Building2,
  Ticket,
  X
} from 'lucide-react';

interface ResortExplorerProps {
  resorts: Resort[];
  onSelectResort: (resort: Resort) => void;
  onRequestStay: (resort: Resort) => void;
  onDemoBook?: (resort: Resort) => void;
  initialFilter?: { destination: string; category: string };
  selectedBrandFilter?: string;
  onClearBrandFilter?: () => void;
}

export const ResortExplorer: React.FC<ResortExplorerProps> = ({
  resorts,
  onSelectResort,
  onRequestStay,
  onDemoBook,
  initialFilter,
  selectedBrandFilter = '',
  onClearBrandFilter
}) => {
  const [activeCategory, setActiveCategory] = useState<string>(initialFilter?.category || 'All');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'domestic' | 'international'>('all');
  const [searchQuery, setSearchQuery] = useState<string>(initialFilter?.destination || '');
  const [brandFilter, setBrandFilter] = useState<string>(selectedBrandFilter || '');
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');
  const [showAll, setShowAll] = useState<boolean>(false);

  useEffect(() => {
    if (initialFilter) {
      if (initialFilter.destination !== undefined) {
        setSearchQuery(initialFilter.destination);
      }
      if (initialFilter.category !== undefined) {
        setActiveCategory(initialFilter.category || 'All');
      }
    }
  }, [initialFilter]);

  useEffect(() => {
    setBrandFilter(selectedBrandFilter || '');
    setShowAll(false);
  }, [selectedBrandFilter]);

  const categories = ['All', 'Mountain & Hills', 'Beach', 'Heritage & Palace', 'Tropical Island', 'Spa & Wellness'];
  const quickDestinations = [
    'Coorg', 'Munnar', 'Wayanad', 'Ooty', 'Kodaikanal', 'Goa', 'Udaipur', 'Jaipur',
    'Rishikesh', 'Jim Corbett', 'Darjeeling', 'Ayodhya', 'Varanasi', 'Bali', 'Maldives', 'Dubai'
  ];

  const filteredResorts = resorts.filter((r) => {
    if (scopeFilter === 'domestic' && r.isInternational) return false;
    if (scopeFilter === 'international' && !r.isInternational) return false;
    if (activeCategory !== 'All' && r.category !== activeCategory) return false;
    if (brandFilter && r.affiliatedBrand !== brandFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        r.name.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        (r.affiliatedBrand && r.affiliatedBrand.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });

  const initialLimit = viewMode === 'cards' ? 12 : 20;
  const displayedResorts = showAll ? filteredResorts : filteredResorts.slice(0, initialLimit);

  const clearAllFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setScopeFilter('all');
    setBrandFilter('');
    setShowAll(false);
    onClearBrandFilter?.();
  };

  return (
    <section id="resorts-explorer-section" className="py-20 bg-[#F8FAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-neutral-200">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-[#15803D] rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-200">
              <span>Verified Resort Network & Property Directory</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight mt-1">
              Explore Over 1,000+ Partner Properties Across 195 Countries
            </h2>
            <p className="text-sm text-neutral-600 font-light mt-1 max-w-2xl">
              Search by destination, state, country, or affiliated hospitality brand, and switch between visual cards or our full property directory list.
            </p>
          </div>

          {/* Scope switch + View Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex p-1 bg-white border border-neutral-200 rounded-lg text-xs font-bold shadow-xs">
              <button
                onClick={() => setScopeFilter('all')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  scopeFilter === 'all' ? 'bg-[#15803D] text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                All ({resorts.length})
              </button>
              <button
                onClick={() => setScopeFilter('domestic')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  scopeFilter === 'domestic' ? 'bg-[#15803D] text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                India
              </button>
              <button
                onClick={() => setScopeFilter('international')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  scopeFilter === 'international' ? 'bg-[#15803D] text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                International
              </button>
            </div>

            {/* Cards vs List of Properties toggle */}
            <div className="inline-flex p-1 bg-white border border-neutral-200 rounded-lg text-xs font-bold shadow-xs">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'cards' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'list' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List of Properties</span>
              </button>
            </div>
          </div>
        </div>

        {/* Destination Search, Brand Filter & Quick Destination Chips */}
        <div className="mt-6 bg-white p-4 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Destination / Property Search Input */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destination, city, country or property (e.g. Coorg, Goa, Dubai, Bali)..."
                className="w-full pl-10 pr-8 py-2.5 text-xs bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#15803D]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Affiliated Brand Filter */}
            <div className="md:col-span-4 relative">
              <Building2 className="w-4 h-4 text-[#15803D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-800 font-medium focus:outline-none focus:ring-1 focus:ring-[#15803D]"
              >
                <option value="">All Affiliated Brands ({AFFILIATED_BRANDS.length})</option>
                {AFFILIATED_BRANDS.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Results Counter / Reset */}
            <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
              <span className="text-xs font-bold text-neutral-700">
                {filteredResorts.length} {filteredResorts.length === 1 ? 'Property' : 'Properties'}
              </span>
              {(searchQuery || activeCategory !== 'All' || scopeFilter !== 'all' || brandFilter) && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Quick Destination Search Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mr-1 whitespace-nowrap">
              Popular Destinations:
            </span>
            {quickDestinations.map((dest) => (
              <button
                key={dest}
                onClick={() => setSearchQuery(searchQuery.toLowerCase() === dest.toLowerCase() ? '' : dest)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  searchQuery.toLowerCase() === dest.toLowerCase()
                    ? 'bg-[#15803D] text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-emerald-50 hover:text-[#15803D]'
                }`}
              >
                {dest}
              </button>
            ))}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-neutral-100 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#15803D] text-white shadow-xs'
                    : 'bg-neutral-50 text-neutral-600 hover:bg-emerald-50 hover:text-[#15803D] border border-neutral-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {filteredResorts.length === 0 ? (
          <div className="mt-8 bg-white rounded-2xl border border-neutral-200 p-12 text-center space-y-3">
            <div className="text-base font-bold text-neutral-900">
              No properties matched "{searchQuery || brandFilter}"
            </div>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Try clearing your filters or searching another destination like Coorg, Munnar, Goa, Jaipur, Bali, or Dubai.
            </p>
            <button
              onClick={clearAllFilters}
              className="px-4 py-2 bg-[#15803D] text-white text-xs font-bold rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              Show All Properties
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          /* CARDS VIEW */
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayedResorts.map((resort) => (
              <div
                key={resort.id}
                className="group bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Image Container */}
                  <div className="relative h-56 w-full overflow-hidden bg-neutral-100">
                    <img
                      src={resort.coverImage}
                      alt={resort.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-90" />

                    {/* Category Pill */}
                    <div className="absolute top-3 left-3 bg-[#15803D] text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-xs">
                      {resort.category}
                    </div>

                    {/* Star Rating */}
                    <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/55 backdrop-blur-xs text-amber-300 px-2 py-0.5 rounded text-xs">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span className="font-bold">{resort.starRating}.0</span>
                    </div>

                    {/* Location badge */}
                    <div className="absolute bottom-3 left-3 right-3 text-white text-xs flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#4ade80] shrink-0" />
                      <span className="truncate">{resort.location}, {resort.country}</span>
                    </div>
                  </div>

                  {/* Content Area */}
                  <div className="p-5">
                    {resort.affiliatedBrand && (
                      <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 mb-2">
                        <Building2 className="w-3 h-3 text-[#15803D]" />
                        <span>{resort.affiliatedBrand}</span>
                      </div>
                    )}

                    <h3 className="text-lg font-bold text-neutral-900 group-hover:text-[#15803D] transition-colors leading-snug">
                      {resort.name}
                    </h3>

                    <p className="mt-2 text-xs text-neutral-600 font-light line-clamp-2 leading-relaxed">
                      {resort.description}
                    </p>

                    {/* Amenities */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {resort.amenities.slice(0, 3).map((amenity, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100"
                        >
                          {amenity}
                        </span>
                      ))}
                      {resort.amenities.length > 3 && (
                        <span className="text-[11px] text-neutral-400 self-center">
                          +{resort.amenities.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Card Actions */}
                <div className="p-5 pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectResort(resort)}
                    className="px-3 py-1.5 text-xs font-bold text-neutral-700 hover:text-[#15803D] hover:bg-emerald-50 border border-neutral-300 rounded-lg transition-colors cursor-pointer"
                  >
                    Details
                  </button>

                  <div className="flex items-center gap-1.5">
                    {onDemoBook && (
                      <button
                        onClick={() => onDemoBook(resort)}
                        className="px-3 py-1.5 text-xs font-bold text-amber-950 bg-amber-300 hover:bg-amber-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        title="Try Interactive Demo Booking"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>Demo Book</span>
                      </button>
                    )}
                    <button
                      onClick={() => onRequestStay(resort)}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* LIST OF PROPERTIES VIEW */
          <div className="mt-8 bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0F172A] text-white uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4 font-bold">Property Name</th>
                    <th className="py-3.5 px-4 font-bold">Destination</th>
                    <th className="py-3.5 px-4 font-bold">Affiliated Brand</th>
                    <th className="py-3.5 px-4 font-bold">Category</th>
                    <th className="py-3.5 px-4 font-bold">Rating</th>
                    <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {displayedResorts.map((resort) => (
                    <tr key={resort.id} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={resort.coverImage}
                            alt={resort.name}
                            className="w-12 h-10 rounded-lg object-cover shrink-0 border border-neutral-200"
                          />
                          <div>
                            <div className="font-bold text-neutral-900">{resort.name}</div>
                            <div className="text-[11px] text-neutral-500">
                              {resort.isInternational ? 'International' : 'Domestic India'} · {resort.roomTypes.length} Room Types
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700 font-medium">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                          <span>{resort.location}, {resort.country}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[11px]">
                          {resort.affiliatedBrand || 'MyHoliday Alliance'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700">{resort.category}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {resort.starRating}.0
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => onSelectResort(resort)}
                            className="px-2.5 py-1.5 text-[11px] font-bold text-neutral-700 hover:text-[#15803D] border border-neutral-300 rounded-md cursor-pointer"
                          >
                            Details
                          </button>
                          {onDemoBook && (
                            <button
                              onClick={() => onDemoBook(resort)}
                              className="px-2.5 py-1.5 text-[11px] font-bold text-amber-950 bg-amber-300 hover:bg-amber-200 rounded-md flex items-center gap-1 cursor-pointer"
                            >
                              <Ticket className="w-3 h-3" />
                              <span>Demo Book</span>
                            </button>
                          )}
                          <button
                            onClick={() => onRequestStay(resort)}
                            className="px-2.5 py-1.5 text-[11px] font-bold text-white bg-[#15803D] hover:bg-[#166534] rounded-md cursor-pointer"
                          >
                            Enquire
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Show All / Show Fewer Toggle */}
        {filteredResorts.length > initialLimit && (
          <div className="mt-8 text-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className="px-6 py-2.5 bg-white hover:bg-emerald-50 text-[#15803D] border border-emerald-300 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              {showAll
                ? `Show Fewer Properties`
                : `Show All ${filteredResorts.length} Properties (Showing ${displayedResorts.length})`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
