import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, Lock, RefreshCw, Truck, Building2, Mail, Phone, MapPin, Clock } from 'lucide-react';
import { COMPANY_CONTACT, MEMBERSHIP_PLANS } from '../data/mockData';

interface LegalLayoutProps {
  breadcrumb: string;
  badge: string;
  title: string;
  subtitle: string;
  updatedAt?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const LegalLayout: React.FC<LegalLayoutProps> = ({
  breadcrumb,
  badge,
  title,
  subtitle,
  updatedAt = 'December 2026',
  icon,
  children,
}) => (
  <div className="bg-neutral-50 min-h-screen">
    <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white py-14 sm:py-16 border-b border-slate-700">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
          <Link to="/" className="hover:underline text-neutral-400">Home</Link>
          <span>/</span>
          <span className="text-emerald-400">{breadcrumb}</span>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
          {icon}
          <span>{badge}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">{title}</h1>
        <p className="text-sm text-neutral-300 font-light leading-relaxed max-w-2xl">{subtitle}</p>
        <p className="text-[11px] text-neutral-400">Last updated: {updatedAt}</p>
      </div>
    </div>

    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-10 shadow-sm space-y-8 text-sm text-neutral-700 leading-relaxed">
        {children}
      </div>

      <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-neutral-700">
        <div className="space-y-1">
          <div className="font-bold text-neutral-900">Questions about this policy?</div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a href={`mailto:${COMPANY_CONTACT.email}`} className="text-[#15803D] font-semibold hover:underline inline-flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" /> {COMPANY_CONTACT.email}
            </a>
            <a href={`tel:${COMPANY_CONTACT.phone}`} className="text-[#15803D] font-semibold hover:underline inline-flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" /> {COMPANY_CONTACT.phoneDisplay}
            </a>
          </div>
        </div>
        <Link
          to="/contact"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#15803D] text-white font-semibold hover:bg-[#166534] transition-colors shrink-0"
        >
          Contact Support Desk
        </Link>
      </div>
    </div>
  </div>
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="text-lg font-bold text-neutral-900 border-b border-neutral-100 pb-2">{title}</h2>
    <div className="space-y-2.5">{children}</div>
  </section>
);

export const AboutPage: React.FC = () => (
  <LegalLayout
    breadcrumb="About Us"
    badge="Company Overview"
    title="About My Holidayz"
    subtitle="Curated multi-year holiday memberships connecting families to 1,000+ affiliated 3-star and 4-star resorts across India and 195 countries."
    icon={<Building2 className="w-3.5 h-3.5" />}
  >
    <Section title="Who We Are">
      <p>
        <strong>My Holidayz</strong> (<strong>myholidayz.in</strong>) is a Bengaluru-based holiday membership and travel concierge platform built for families who want predictable annual vacations without year-on-year hotel tariff inflation.
      </p>
      <p>
        Our members receive an annual holiday night entitlement (7 nights per year) along with digital membership access, destination catalogues, itinerary guidance, and dedicated reservation desk assistance through both our website and mobile application.
      </p>
    </Section>

    <Section title="Our Membership Plans (INR)">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {MEMBERSHIP_PLANS.map((p) => (
          <div key={p.id} className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
            <div className="font-bold text-neutral-900">{p.name}</div>
            <div className="text-xs text-neutral-600">{p.coverage} · {p.annualNights} Nights/Year ({p.totalNights} Total)</div>
            <div className="text-sm font-extrabold text-[#15803D]">₹{p.priceINR.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-neutral-500">AMC: {p.amcLabel} (applicable from Year 2)</div>
          </div>
        ))}
      </div>
    </Section>

    <Section title="Registered Office & Support Hours">
      <div className="space-y-2 text-neutral-700">
        <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" /> <span>{COMPANY_CONTACT.address}</span></p>
        <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#15803D] shrink-0" /> <a href={`tel:${COMPANY_CONTACT.phone}`} className="hover:underline font-medium">{COMPANY_CONTACT.phoneDisplay}</a></p>
        <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#15803D] shrink-0" /> <a href={`mailto:${COMPANY_CONTACT.email}`} className="hover:underline font-medium">{COMPANY_CONTACT.email}</a></p>
        <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-[#15803D] shrink-0" /> <span>{COMPANY_CONTACT.hours}</span></p>
      </div>
    </Section>
  </LegalLayout>
);

export const TermsPage: React.FC = () => (
  <LegalLayout
    breadcrumb="Terms & Conditions"
    badge="Legal Agreement"
    title="Terms & Conditions"
    subtitle="Rules and terms governing the use of myholidayz.in, the My Holidayz mobile application, and all membership services."
    icon={<FileText className="w-3.5 h-3.5" />}
  >
    <Section title="1. Acceptance of Terms">
      <p>
        By accessing <strong>myholidayz.in</strong>, installing the My Holidayz mobile application, submitting an enquiry, or purchasing a membership plan, you agree to be bound by these Terms & Conditions, our <Link to="/privacy" className="text-[#15803D] font-semibold hover:underline">Privacy Policy</Link>, and our <Link to="/refund-policy" className="text-[#15803D] font-semibold hover:underline">Cancellation & Refund Policy</Link>.
      </p>
    </Section>

    <Section title="2. Membership Eligibility & Pricing">
      <ul className="list-disc pl-5 space-y-1.5">
        <li>Applicants must be at least 18 years of age and provide accurate contact and identification details.</li>
        <li>All membership prices, Annual Maintenance Charges (AMC), and applicable add-on fees are quoted in Indian Rupees (INR). Taxes such as GST are charged as applicable under Indian law.</li>
        <li>Memberships are issued in the name of the registered primary applicant (and approved co-applicant, if added) and are non-transferable except under authorized family gifting or approved transfer requests.</li>
      </ul>
    </Section>

    <Section title="3. Holiday Entitlements & Reservations">
      <ul className="list-disc pl-5 space-y-1.5">
        <li>Each active membership provides 7 holiday nights per year for the selected tenure (5 or 10 years), subject to timely payment of membership fees and applicable AMC from Year 2 onwards.</li>
        <li>All resort reservations are subject to availability, advance booking windows, seasonal rules, and partner resort policies. A booking is treated as confirmed only after My Holidayz issues an official booking voucher.</li>
        <li>Members and accompanying guests must present a valid government-issued photo ID along with their digital membership card/voucher at resort check-in.</li>
      </ul>
    </Section>

    <Section title="4. Payments & Security">
      <p>
        Online payments are processed through authorized, PCI-DSS compliant payment gateways (such as Razorpay) or verified bank transfers (NEFT/RTGS). My Holidayz does not store your full debit/credit card number, CVV, or banking passwords.
      </p>
    </Section>

    <Section title="5. Misuse & Account Suspension">
      <p>
        My Holidayz reserves the right to suspend or cancel access in case of fraudulent activity, unauthorized commercial resale of member nights, chargeback abuse, or breach of partner resort conduct guidelines.
      </p>
    </Section>

    <Section title="6. Governing Law & Jurisdiction">
      <p>
        These terms are governed by the laws of India. Any disputes arising in connection with these terms or membership services shall be subject to the exclusive jurisdiction of the courts in Bengaluru, Karnataka.
      </p>
    </Section>
  </LegalLayout>
);

export const PrivacyPage: React.FC = () => (
  <LegalLayout
    breadcrumb="Privacy Policy"
    badge="Data Protection"
    title="Privacy Policy"
    subtitle="How My Holidayz collects, uses, secures, and protects your personal information across our website and mobile app."
    icon={<Lock className="w-3.5 h-3.5" />}
  >
    <Section title="1. Information We Collect">
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Identity & Contact Data:</strong> Name, email address, mobile number, date of birth, postal address, and optional profile photo.</li>
        <li><strong>Membership & Booking Data:</strong> Membership ID, plan tier, family/co-applicant details, stay requests, preferences, and support tickets.</li>
        <li><strong>Payment Metadata:</strong> Transaction IDs, payment status, order references, and receipts (never full card numbers or UPI PINs).</li>
        <li><strong>Optional Documents:</strong> Identification documents uploaded voluntarily for family member verification or resort check-in compliance.</li>
      </ul>
    </Section>

    <Section title="2. How We Use Your Information">
      <ul className="list-disc pl-5 space-y-1.5">
        <li>To activate and manage your My Holidayz membership, digital card, and annual holiday night ledger.</li>
        <li>To coordinate holiday reservation requests and issue booking confirmations and vouchers with affiliated partner resorts.</li>
        <li>To process payments, refunds, and official receipts, and to send OTP verifications, service alerts, and support responses.</li>
        <li>To comply with legal, accounting, and tax obligations under Indian law.</li>
      </ul>
    </Section>

    <Section title="3. Data Sharing">
      <p>
        We do not sell your personal information. We share only the minimum required data with trusted partners strictly to deliver our services: affiliated partner resorts (for confirmed bookings), authorized payment gateways, cloud hosting/database providers, and email/communication providers.
      </p>
    </Section>

    <Section title="4. Data Security & Retention">
      <p>
        All website and mobile app traffic is encrypted over HTTPS/TLS. Data is retained for the duration of your active membership and as required for statutory accounting, tax, or dispute-resolution purposes.
      </p>
    </Section>

    <Section title="5. Your Rights & Account Deletion">
      <p>
        You may request access to, correction of, or deletion of your personal data at any time from the mobile app (<em>Profile › Security & devices</em>) or by emailing <a href={`mailto:${COMPANY_CONTACT.email}`} className="text-[#15803D] font-semibold hover:underline">{COMPANY_CONTACT.email}</a>. Certain financial/booking records may be retained as required by law.
      </p>
    </Section>
  </LegalLayout>
);

export const RefundPolicyPage: React.FC = () => (
  <LegalLayout
    breadcrumb="Cancellation & Refund Policy"
    badge="15-Day Look-in Guarantee"
    title="Cancellation & Refund Policy"
    subtitle="Clear, transparent cancellation and refund rules for My Holidayz memberships, AMC fees, and resort booking requests."
    icon={<RefreshCw className="w-3.5 h-3.5" />}
  >
    <Section title="1. 15-Day Free Look-in Period (New Memberships)">
      <p>
        Every new My Holidayz membership includes a <strong>15-Day Free Look-in Period</strong> from the date of membership activation/purchase. If you are not completely satisfied with your membership kit and inclusions and have not utilized any holiday nights during this window, you may submit a written cancellation request within 15 calendar days for a <strong>100% refund</strong> of the membership fee paid.
      </p>
    </Section>

    <Section title="2. Cancellation After 15 Days">
      <p>
        Once the 15-day look-in period expires, membership fees are generally non-refundable as annual inventory and tariff locks are allocated for the full tenure. Special hardship or exceptional requests are reviewed on a case-by-case basis under the terms of your signed membership agreement.
      </p>
    </Section>

    <Section title="3. Refund Processing Timeline & Mode">
      <ul className="list-disc pl-5 space-y-1.5">
        <li>Approved refunds are initiated within <strong>5–7 business days</strong> of cancellation approval.</li>
        <li>Refunds are credited back to the <strong>original payment source</strong> (credit/debit card, net banking, UPI, or bank account used for NEFT/RTGS) and typically reflect within <strong>7–14 business days</strong> depending on your bank or card issuer.</li>
        <li>You will receive a confirmation email with your refund reference ID once processed.</li>
      </ul>
    </Section>

    <Section title="4. Resort Booking Modifications & Cancellations">
      <ul className="list-disc pl-5 space-y-1.5">
        <li>Booking requests cancelled <strong>15 or more days before check-in</strong> are eligible for full night restoration to your annual entitlement ledger (subject to partner resort peak-season rules).</li>
        <li>Cancellations within 14 days of check-in or no-shows may attract partner resort retention charges or forfeiture of the reserved nights, as communicated on your confirmation voucher.</li>
        <li>If a confirmed booking is cancelled by the resort or cannot be fulfilled by My Holidayz, all deducted nights and any additional charges paid for that stay will be restored or refunded in full.</li>
      </ul>
    </Section>

    <Section title="5. How to Request a Cancellation or Refund">
      <p>
        Email <a href={`mailto:${COMPANY_CONTACT.email}`} className="text-[#15803D] font-semibold hover:underline">{COMPANY_CONTACT.email}</a> or call <a href={`tel:${COMPANY_CONTACT.phone}`} className="text-[#15803D] font-semibold hover:underline">{COMPANY_CONTACT.phoneDisplay}</a> with your <strong>Membership ID</strong>, registered email/mobile number, and payment or booking reference number.
      </p>
    </Section>
  </LegalLayout>
);

export const DeliveryPolicyPage: React.FC = () => (
  <LegalLayout
    breadcrumb="Service Delivery Policy"
    badge="Digital Fulfillment"
    title="Service Delivery & Fulfillment Policy"
    subtitle="How My Holidayz delivers your digital membership kit, credentials, and holiday booking vouchers — no physical shipping required."
    icon={<Truck className="w-3.5 h-3.5" />}
  >
    <Section title="1. Nature of Services">
      <p>
        My Holidayz provides <strong>digital holiday memberships and travel reservation services</strong>. There is no physical product shipping charge or courier wait time required to activate or use your membership.
      </p>
    </Section>

    <Section title="2. Membership Activation Timeline">
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Instant Online Activation:</strong> Upon successful payment verification via our online payment gateway, your Membership ID, Digital Membership Card, annual night balance, and PDF documents (Welcome Letter, Certificate, Agreement, and Receipt) are generated immediately inside the app and sent to your registered email.</li>
        <li><strong>NEFT / RTGS / Assisted Enrollments:</strong> Membership activation is completed within <strong>24–48 business hours</strong> after bank settlement confirmation.</li>
      </ul>
    </Section>

    <Section title="3. Holiday Booking Voucher Delivery">
      <p>
        When you submit a stay request via the app or reservation desk, our team verifies room availability with the affiliated partner resort and delivers your final <strong>Booking Confirmation & Holiday Voucher PDF</strong> within <strong>24–72 business hours</strong> via the mobile app and registered email address.
      </p>
    </Section>

    <Section title="4. Delayed or Missing Delivery">
      <p>
        If you have completed a payment and have not received your membership activation or voucher email within the timeline above, please contact our Bengaluru support desk at <a href={`mailto:${COMPANY_CONTACT.email}`} className="text-[#15803D] font-semibold hover:underline">{COMPANY_CONTACT.email}</a> or <a href={`tel:${COMPANY_CONTACT.phone}`} className="text-[#15803D] font-semibold hover:underline">{COMPANY_CONTACT.phoneDisplay}</a> with your transaction reference number.
      </p>
    </Section>
  </LegalLayout>
);
