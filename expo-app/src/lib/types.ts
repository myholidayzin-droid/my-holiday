export type { MemberRow } from './supabase';

export type BookingStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Awaiting Availability'
  | 'Additional Information Required'
  | 'Payment Pending'
  | 'Confirmed'
  | 'Rejected'
  | 'Cancelled'
  | 'Modification Requested'
  | 'Cancellation Requested'
  | 'Completed';

export const BOOKING_STATUSES: BookingStatus[] = [
  'Submitted',
  'Under Review',
  'Awaiting Availability',
  'Additional Information Required',
  'Payment Pending',
  'Confirmed',
  'Rejected',
  'Cancelled',
];

export const PENDING_STATUSES: BookingStatus[] = [
  'Submitted',
  'Under Review',
  'Awaiting Availability',
  'Additional Information Required',
  'Payment Pending',
  'Modification Requested',
  'Cancellation Requested',
];

export interface Booking {
  id: string;
  reference_number: string;
  member_id: string;
  member_name: string;
  member_email: string;
  member_phone: string;
  resort_id: string;
  resort_name: string;
  resort_image?: string | null;
  check_in: string;
  check_out: string;
  nights: number;
  room_category: string;
  adults: number;
  children: number;
  status: BookingStatus;
  voucher_number?: string | null;
  special_requests?: string | null;
  created_at: string;
}

export interface LedgerRow {
  id: string;
  member_id: string;
  date: string;
  type: string;
  nights: number;
  balance_after: number;
  reference_id: string;
  description: string;
  created_at: string;
}

export interface Profile {
  name: string;
  countryCode: string;
  phone: string; // digits only, without country code
  email: string;
  emailVerified: boolean;
  dob: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  photoUri?: string;
}

export type NotificationCategory = 'Booking' | 'Membership' | 'Payment' | 'Offer' | 'Destination' | 'Resort' | 'Announcement';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  route?: { name: string; params?: Record<string, unknown> };
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  dob: string;
  phone: string;
  kind: 'Primary' | 'Co-applicant' | 'Family' | 'Authorised Guest';
  status: 'Approved' | 'Pending Approval' | 'Rejected';
  idDocument?: string;
  idDocumentUri?: string;
  idDocumentName?: string;
  createdAt: string;
}

export type TicketStatus = 'Open' | 'In Progress' | 'Waiting for Customer' | 'Resolved' | 'Closed';

export interface TicketAttachment {
  name: string;
  uri: string;
}

export interface SupportTicket {
  id: string;
  number: string;
  category: string;
  bookingRef?: string;
  subject: string;
  description: string;
  status: TicketStatus;
  attachments?: TicketAttachment[];
  createdAt: string;
  updates: { at: string; by: string; text: string }[];
}

export interface Payment {
  id: string;
  title: string;
  kind: 'New Membership' | 'Booking Charges' | 'Guest Charges' | 'Resort Charges' | 'Renewal' | 'Upgrade' | 'AMC';
  amount: number;
  status: 'Pending' | 'Paid' | 'Failed' | 'Refund Initiated' | 'Refunded';
  dueDate?: string;
  paidAt?: string;
  reference?: string;
  bookingRef?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  method?: string;
  updatedAt?: string;
}

export interface Prefs {
  language: 'en' | 'hi' | 'gu';
  notif: Record<'Booking' | 'Membership' | 'Payment' | 'Offer' | 'Announcement', boolean>;
  marketingConsent: boolean;
  shareUsageData: boolean;
  showPhotoOnCard: boolean;
  biometricLock?: boolean;
}

export interface SessionInfo {
  id: string;
  device: string;
  platform: string;
  signedInAt: string;
  current: boolean;
}

export interface Feedback {
  id: string;
  kind: 'Holiday Rating' | 'Resort Feedback' | 'Experience' | 'Suggestion';
  bookingRef?: string;
  resortName?: string;
  rating?: number;
  text: string;
  createdAt: string;
}

export interface Referral {
  id: string;
  name: string;
  phone: string;
  status: 'Invited' | 'Contacted' | 'Purchased' | 'Reward Credited';
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  number: string;
  kind: 'Renewal' | 'Upgrade' | 'Family Change' | 'Mobile Change' | 'Profile Change' | 'Account Deactivation' | 'Account Deletion' | 'Document Request';
  details: string;
  status: 'Submitted' | 'In Progress' | 'Approved' | 'Rejected' | 'Completed';
  createdAt: string;
  changes?: Partial<Profile>;
  resolvedAt?: string;
}
