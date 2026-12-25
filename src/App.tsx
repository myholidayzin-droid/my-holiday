import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, NavLink } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { Sparkles, MessageCircle, Home, Compass, Building2, CreditCard } from 'lucide-react';
import {
  MembershipPlan,
  Resort,
  MemberUser,
  Lead,
  SearchCriteria
} from './types';
import {
  COMPANY_CONTACT,
  MEMBERSHIP_PLANS,
  INITIAL_RESORTS,
  INITIAL_MEMBER,
  INITIAL_LEADS
} from './data/mockData';

import { ScrollToTop } from './components/ScrollToTop';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MembershipComparisonModal } from './components/MembershipComparisonModal';
import { ResortDetailModal } from './components/ResortDetailModal';
import { EnquiryModal } from './components/EnquiryModal';
import { DemoBookingModal } from './components/DemoBookingModal';

import { HomePage } from './pages/HomePage';
import { MembershipPage } from './pages/MembershipPage';
import { ResortsPage } from './pages/ResortsPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { BenefitsPage } from './pages/BenefitsPage';
import { ContactPage } from './pages/ContactPage';
import { AIPlannerPage } from './pages/AIPlannerPage';
import { MemberAppPage } from './pages/MemberAppPage';
import {
  AboutPage,
  TermsPage,
  PrivacyPage,
  RefundPolicyPage,
  DeliveryPolicyPage,
} from './pages/LegalPages';

export function App() {
  // Core Business Entities State
  const [plans] = useState<MembershipPlan[]>(MEMBERSHIP_PLANS);
  const [resorts] = useState<Resort[]>(INITIAL_RESORTS);
  const [member] = useState<MemberUser>(INITIAL_MEMBER);
  const [, setLeads] = useState<Lead[]>(INITIAL_LEADS);

  // Modals & Overlays State
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryModalPlan, setEnquiryModalPlan] = useState<string>('Purple Membership (5 Years)');
  const [selectedResortForDetail, setSelectedResortForDetail] = useState<Resort | null>(null);
  const [isDemoBookingOpen, setIsDemoBookingOpen] = useState(false);
  const [demoBookingResort, setDemoBookingResort] = useState<Resort | null>(null);

  // Search & Filter State
  const [heroSearchCriteria, setHeroSearchCriteria] = useState<SearchCriteria>({
    destination: '',
    category: '',
    guests: '2',
    style: ''
  });

  // UI Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isNativeAndroid = Capacitor.isNativePlatform();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Business Action Handlers
  const handleAddLead = (newLead: Lead) => {
    setLeads((prev) => [newLead, ...prev]);
    showToast(`Enquiry logged! Ref: ${newLead.enquiryNumber}`);
  };

  // Navigational & Modal Helpers
  const handleOpenPlanEnquiry = (plan?: MembershipPlan | string) => {
    if (typeof plan === 'string') {
      setEnquiryModalPlan(plan);
    } else if (plan && plan.name) {
      setEnquiryModalPlan(plan.name);
    } else {
      setEnquiryModalPlan('Purple Membership (5 Years)');
    }
    setIsEnquiryModalOpen(true);
  };

  const handleRequestStayDirect = (resort: Resort) => {
    setEnquiryModalPlan(`Resort Reservation Request: ${resort.name}`);
    setIsEnquiryModalOpen(true);
  };

  const handleOpenDemoBooking = (resort?: Resort) => {
    setDemoBookingResort(resort || resorts[0] || null);
    setIsDemoBookingOpen(true);
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen bg-[#F8FAF8] flex flex-col font-sans text-[#0F172A]">
        {/* Universal Top Header with Navigation */}
        <Header onOpenEnquiry={handleOpenPlanEnquiry} />

        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-5 left-5 z-50 bg-[#0F172A] text-white text-xs font-medium py-3 px-4 rounded-xl shadow-xl border border-emerald-500/30 flex items-center gap-2 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-[#15803D]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Multi-Page Routes */}
        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  plans={plans}
                  resorts={resorts}
                  onSelectPlan={handleOpenPlanEnquiry}
                  onOpenComparison={() => setIsComparisonModalOpen(true)}
                  onSelectResort={(resort) => setSelectedResortForDetail(resort)}
                  onRequestStay={handleRequestStayDirect}
                  onDemoBook={handleOpenDemoBooking}
                  onAddLead={handleAddLead}
                  heroSearchCriteria={heroSearchCriteria}
                  setHeroSearchCriteria={setHeroSearchCriteria}
                  onOpenEnquiry={handleOpenPlanEnquiry}
                />
              }
            />
            <Route
              path="/membership"
              element={
                <MembershipPage
                  plans={plans}
                  onSelectPlan={handleOpenPlanEnquiry}
                  onOpenComparison={() => setIsComparisonModalOpen(true)}
                  onAddLead={handleAddLead}
                />
              }
            />
            <Route
              path="/resorts"
              element={
                <ResortsPage
                  resorts={resorts}
                  onSelectResort={(resort) => setSelectedResortForDetail(resort)}
                  onRequestStay={handleRequestStayDirect}
                  onDemoBook={handleOpenDemoBooking}
                  initialFilter={heroSearchCriteria}
                />
              }
            />
            <Route
              path="/destinations"
              element={
                <DestinationsPage
                  onOpenEnquiry={handleOpenPlanEnquiry}
                  onAddLead={handleAddLead}
                />
              }
            />
            <Route path="/benefits" element={<BenefitsPage />} />
            <Route path="/contact" element={<ContactPage onAddLead={handleAddLead} />} />
            <Route
              path="/ai-planner"
              element={
                <AIPlannerPage
                  resorts={resorts}
                  plans={plans}
                  member={member}
                  onRequestResort={handleRequestStayDirect}
                  onSelectPlan={handleOpenPlanEnquiry}
                />
              }
            />
            <Route
              path="/member-app"
              element={<MemberAppPage resorts={resorts} />}
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/cancellation-policy" element={<RefundPolicyPage />} />
            <Route path="/delivery-policy" element={<DeliveryPolicyPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Global Modals */}
        <MembershipComparisonModal
          isOpen={isComparisonModalOpen}
          onClose={() => setIsComparisonModalOpen(false)}
          plans={plans}
          onSelectPlan={(p) => handleOpenPlanEnquiry(p)}
        />

        <ResortDetailModal
          resort={selectedResortForDetail}
          onClose={() => setSelectedResortForDetail(null)}
          onRequestStay={(r) => handleRequestStayDirect(r)}
          onDemoBook={(r) => handleOpenDemoBooking(r)}
          onEnquireResort={(r) => {
            setEnquiryModalPlan(`Resort Stay: ${r.name}`);
            setIsEnquiryModalOpen(true);
          }}
        />

        <DemoBookingModal
          isOpen={isDemoBookingOpen}
          onClose={() => setIsDemoBookingOpen(false)}
          resorts={resorts}
          preselectedResort={demoBookingResort}
          onProceedToEnquiry={(label) => handleOpenPlanEnquiry(label)}
        />

        <EnquiryModal
          isOpen={isEnquiryModalOpen}
          onClose={() => setIsEnquiryModalOpen(false)}
          onAddLead={handleAddLead}
          preselectedPlan={enquiryModalPlan}
        />

        {/* Floating Action Buttons: WhatsApp & AI Holiday Planner */}
        <div className="fixed bottom-5 right-4 sm:right-6 z-50 flex items-center gap-2.5 sm:gap-3">
          {/* Floating WhatsApp Action */}
          <a
            href={COMPANY_CONTACT.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all border-2 border-white group relative shrink-0"
            title="Chat with us on WhatsApp"
            aria-label="WhatsApp Chat"
          >
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="absolute bottom-14 right-0 bg-neutral-900 text-white text-[11px] font-semibold px-2.5 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
              Chat on WhatsApp
            </span>
          </a>

          {/* Floating AI Holiday Planner Button */}
          <Link
            to="/ai-planner"
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#15803D] via-[#166534] to-[#0F172A] text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all border-2 border-white/80 cursor-pointer group"
            aria-label="AI Holiday Planner"
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#4ade80] animate-pulse shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold tracking-wide whitespace-nowrap">
              AI Holiday Planner
            </span>
          </Link>
        </div>

        {/* Global Luxury Footer */}
        <Footer
          onOpenEnquiry={() => {
            setEnquiryModalPlan('Purple Membership (5 Years)');
            setIsEnquiryModalOpen(true);
          }}
        />

        {/* Native Android App Bottom Navigation Bar */}
        {isNativeAndroid && (
          <nav className="sticky bottom-0 z-50 bg-white border-t border-neutral-200 px-2 py-1.5 grid grid-cols-4 gap-1 shadow-lg">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-bold ${
                  isActive ? 'text-[#15803D] bg-emerald-50' : 'text-neutral-600'
                }`
              }
            >
              <Home className="w-4 h-4 mb-0.5" />
              <span>Home</span>
            </NavLink>
            <NavLink
              to="/destinations"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-bold ${
                  isActive ? 'text-[#15803D] bg-emerald-50' : 'text-neutral-600'
                }`
              }
            >
              <Compass className="w-4 h-4 mb-0.5" />
              <span>Itineraries</span>
            </NavLink>
            <NavLink
              to="/resorts"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-bold ${
                  isActive ? 'text-[#15803D] bg-emerald-50' : 'text-neutral-600'
                }`
              }
            >
              <Building2 className="w-4 h-4 mb-0.5" />
              <span>Resorts</span>
            </NavLink>
            <NavLink
              to="/member-app"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-bold ${
                  isActive ? 'text-[#15803D] bg-emerald-50' : 'text-neutral-600'
                }`
              }
            >
              <CreditCard className="w-4 h-4 mb-0.5" />
              <span>Member Card</span>
            </NavLink>
          </nav>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;
