import { Alert, Platform } from 'react-native';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Booking, MemberRow, Payment } from './types';
import { fmtDate, inr } from './api';
import { getLocal, setLocal } from './store';
import { SUPPORT } from '../data/catalog';
import { ExpoMembershipPlan } from '../data/appData';

export type BookingPdfKind = 'Booking confirmation' | 'Holiday voucher';
export type MembershipDocKind = 'agreement' | 'welcome' | 'certificate';

const SAF_DIR_KEY = 'pdf:safDirUri';

const esc = (v: string | number | null | undefined) =>
  String(v ?? '—')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const baseStyles = `
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111827; margin: 0; padding: 28px; background: #fff; }
  .header { background: #15803D; color: #fff; padding: 22px 24px; border-radius: 14px; }
  .brand { font-size: 20px; font-weight: 800; letter-spacing: 0.4px; }
  .sub { font-size: 12px; color: #DCFCE7; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; }
  .badge { display: inline-block; margin-top: 12px; padding: 4px 10px; border-radius: 999px; background: #DCFCE7; color: #14532D; font-size: 11px; font-weight: 800; }
  table { width: 100%; border-collapse: collapse; margin-top: 18px; border: 1px solid #E5E7EB; border-radius: 10px; }
  td { padding: 10px 14px; border-bottom: 1px solid #F3F4F6; font-size: 13px; vertical-align: top; }
  tr:last-child td { border-bottom: none; }
  .k { color: #6B7280; width: 40%; font-weight: 600; }
  .v { color: #111827; font-weight: 700; }
  .notes { margin-top: 14px; padding: 12px 14px; background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 10px; font-size: 12px; color: #374151; }
  .footer { margin-top: 22px; padding-top: 14px; border-top: 1px solid #E5E7EB; font-size: 11px; color: #6B7280; line-height: 1.5; }
`;

async function savePdfToAndroidFolder(baseName: string, base64: string): Promise<string | null> {
  const { StorageAccessFramework } = FileSystem;
  const cachedDir = await getLocal<string | null>(SAF_DIR_KEY, null);
  if (cachedDir) {
    try {
      const fileUri = await StorageAccessFramework.createFileAsync(cachedDir, baseName, 'application/pdf');
      await StorageAccessFramework.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
      return fileUri;
    } catch {
      // Permission revoked or folder moved; ask again below.
    }
  }

  const initialUri = StorageAccessFramework.getUriForDirectoryInRoot('Download');
  const perms = await StorageAccessFramework.requestDirectoryPermissionsAsync(initialUri);
  if (!perms.granted) return null;

  await setLocal(SAF_DIR_KEY, perms.directoryUri);
  const fileUri = await StorageAccessFramework.createFileAsync(perms.directoryUri, baseName, 'application/pdf');
  await StorageAccessFramework.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
  return fileUri;
}

async function saveAndSharePdf(html: string, baseName: string, dialogTitle: string): Promise<void> {
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return;
  }

  const { uri, base64 } = await Print.printToFileAsync({ html, base64: true });
  const namedUri = FileSystem.documentDirectory ? `${FileSystem.documentDirectory}${baseName}.pdf` : uri;
  if (namedUri !== uri) {
    await FileSystem.copyAsync({ from: uri, to: namedUri });
  }

  const sharePdf = async () => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(namedUri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle,
      });
    }
  };

  if (Platform.OS === 'android' && base64) {
    const savedUri = await savePdfToAndroidFolder(baseName, base64);
    if (savedUri) {
      Alert.alert('PDF saved', `${baseName}.pdf has been saved to your selected folder.`, [
        { text: 'Open / Share PDF', onPress: () => void sharePdf() },
        { text: 'OK' },
      ]);
      return;
    }
  }

  await sharePdf();
}

function buildBookingHtml(
  kind: BookingPdfKind,
  b: Booking,
  opts: { location?: string; destination?: string; estimatedCharges?: number }
): string {
  const isVoucher = kind === 'Holiday voucher';
  const rows: [string, string][] = [
    ['Booking Reference', b.reference_number],
    ...(b.voucher_number ? [['Voucher Number', b.voucher_number] as [string, string]] : []),
    ['Booking Status', b.status],
    ['Member Name', b.member_name],
    ['Membership ID', b.member_id],
    ['Resort', `${b.resort_name}${opts.location ? `, ${opts.location}` : ''}`],
    ...(opts.destination ? [['Destination', opts.destination] as [string, string]] : []),
    ['Room Category', b.room_category],
    ['Check-in Date', fmtDate(b.check_in)],
    ['Check-out Date', fmtDate(b.check_out)],
    ['Duration', `${b.nights} night(s)`],
    ['Guests', `${b.adults} adult(s), ${b.children} child(ren)`],
    ['Entitlement Deduction', `${b.nights} night(s)`],
    ...(opts.estimatedCharges !== undefined ? [['Estimated Charges', inr(opts.estimatedCharges)] as [string, string]] : []),
    ['Request Date', fmtDate(b.created_at)],
  ];

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>${baseStyles}</style></head>
<body>
  <div class="header">
    <div class="brand">My Holidayz</div>
    <div class="sub">${esc(isVoucher ? 'Official Holiday Voucher' : 'Booking Confirmation')}</div>
    <div class="badge">${esc(b.reference_number)} · ${esc(b.status)}</div>
  </div>
  <table>
    ${rows.map(([k, v]) => `<tr><td class="k">${esc(k)}</td><td class="v">${esc(v)}</td></tr>`).join('')}
  </table>
  ${b.special_requests ? `<div class="notes"><strong>Special Requests / Notes:</strong><br/>${esc(b.special_requests)}</div>` : ''}
  <div class="footer">
    <strong>My Holidayz Member Support</strong><br/>
    Helpline: ${esc(SUPPORT.phoneLabel)} · Email: ${esc(SUPPORT.email)}<br/>
    ${esc(SUPPORT.address)}
  </div>
</body>
</html>`;
}

/**
 * Generates a styled PDF for a booking confirmation or holiday voucher, saves it to the device on Android,
 * and opens the native PDF viewer/share sheet on request or on iOS.
 */
export async function downloadBookingPdf(
  kind: BookingPdfKind,
  b: Booking,
  opts: { location?: string; destination?: string; estimatedCharges?: number }
): Promise<void> {
  const safeRef = (b.reference_number || 'booking').replace(/[^A-Za-z0-9_-]/g, '');
  const baseName = `MyHolidayz-${kind === 'Holiday voucher' ? 'Voucher' : 'Confirmation'}-${safeRef}`;
  await saveAndSharePdf(buildBookingHtml(kind, b, opts), baseName, `${kind} (${b.reference_number})`);
}

/** Generates and saves a styled PDF copy of the member's digital membership card. */
export async function downloadMembershipCardPdf(
  m: MemberRow,
  opts: { status: string; tierLabel: string; highlights: string[] }
): Promise<void> {
  const cardBg = m.tier_color === 'red' ? '#991B1B' : '#4C1D95';
  const safeId = (m.membership_id || 'member').replace(/[^A-Za-z0-9_-]/g, '');
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>${baseStyles}
  .card { background: ${cardBg}; color: #fff; padding: 24px; border-radius: 16px; }
  .tier { font-size: 11px; font-weight: 800; letter-spacing: 1px; color: #FDE68A; text-transform: uppercase; }
  .mid { font-size: 24px; font-weight: 900; letter-spacing: 1.5px; margin: 12px 0 6px 0; }
  .holder { font-size: 17px; font-weight: 700; }
  .meta { display: flex; justify-content: space-between; margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.22); font-size: 12px; }
</style>
</head>
<body>
  <div class="card">
    <div class="tier">My Holidayz · ${esc(opts.tierLabel)}</div>
    <div class="mid">${esc(m.membership_id)}</div>
    <div class="holder">${esc(m.name)}</div>
    <div style="font-size:12px;opacity:0.9;margin-top:4px;">${esc(m.plan_name)}</div>
    <div class="meta">
      <div><strong>Issued:</strong> ${esc(fmtDate(m.start_date))}</div>
      <div><strong>Valid Thru:</strong> ${esc(fmtDate(m.end_date))}</div>
      <div><strong>Status:</strong> ${esc(opts.status)}</div>
    </div>
  </div>
  <table>
    <tr><td class="k">Annual Entitlement</td><td class="v">${esc(`${m.annual_nights} nights / year (${m.remaining_nights} remaining)`)}</td></tr>
    <tr><td class="k">Registered Email</td><td class="v">${esc(m.email)}</td></tr>
    <tr><td class="k">Registered Mobile</td><td class="v">${esc(m.phone)}</td></tr>
    <tr><td class="k">Included Benefits</td><td class="v">${opts.highlights.map((h) => `• ${esc(h)}`).join('<br/>')}</td></tr>
  </table>
  <div class="footer">
    <strong>My Holidayz Digital Membership Card</strong><br/>
    This membership card is non-transferable and subject to your membership agreement.<br/>
    Helpline: ${esc(SUPPORT.phoneLabel)} · Email: ${esc(SUPPORT.email)}
  </div>
</body>
</html>`;

  await saveAndSharePdf(html, `MyHolidayz-Card-${safeId}`, `Membership Card (${m.membership_id})`);
}

/** Generates and saves an official PDF payment receipt. */
export async function downloadPaymentReceiptPdf(
  p: Payment,
  opts: { memberId?: string; memberName?: string }
): Promise<void> {
  const safeRef = (p.reference || p.razorpayPaymentId || p.id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
  const rows: [string, string][] = [
    ['Payment For', p.title],
    ['Category', p.kind],
    ['Amount Paid', p.amount > 0 ? inr(p.amount) : 'To be confirmed'],
    ['Status', p.status],
    ['Paid Date', fmtDate(p.paidAt?.slice(0, 10))],
    ['Reference', p.reference || '—'],
    ...(p.bookingRef ? [['Booking Reference', p.bookingRef] as [string, string]] : []),
    ...(p.razorpayPaymentId ? [['Razorpay Payment ID', p.razorpayPaymentId] as [string, string]] : []),
    ...(p.razorpayOrderId ? [['Razorpay Order ID', p.razorpayOrderId] as [string, string]] : []),
    ...(opts.memberName ? [['Member Name', opts.memberName] as [string, string]] : []),
    ...(opts.memberId ? [['Membership ID', opts.memberId] as [string, string]] : []),
  ];

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>${baseStyles}</style></head>
<body>
  <div class="header">
    <div class="brand">My Holidayz</div>
    <div class="sub">Official Payment Receipt</div>
    <div class="badge">${esc(p.status)} · ${esc(p.amount > 0 ? inr(p.amount) : '—')}</div>
  </div>
  <table>
    ${rows.map(([k, v]) => `<tr><td class="k">${esc(k)}</td><td class="v">${esc(v)}</td></tr>`).join('')}
  </table>
  <div class="footer">
    <strong>My Holidayz Accounts &amp; Member Support</strong><br/>
    Helpline: ${esc(SUPPORT.phoneLabel)} · Email: ${esc(SUPPORT.email)}<br/>
    ${esc(SUPPORT.address)}
  </div>
</body>
</html>`;

  await saveAndSharePdf(html, `MyHolidayz-Receipt-${safeRef}`, `Payment Receipt (${safeRef})`);
}

/** Generates and saves an official PDF for Membership Agreement, Welcome Letter, or Membership Certificate. */
export async function downloadMembershipDocumentPdf(
  kind: MembershipDocKind,
  m: MemberRow,
  opts: { plan?: ExpoMembershipPlan | null; coApplicants?: string[]; address?: string }
): Promise<void> {
  const safeId = (m.membership_id || 'member').replace(/[^A-Za-z0-9_-]/g, '');
  const tierColorHex = m.tier_color === 'red' ? '#991B1B' : '#4C1D95';
  const categoryName = m.tier_color === 'red' ? 'Red Membership' : 'Purple Membership';
  const coAppLabel = opts.coApplicants?.length ? opts.coApplicants.join(', ') : 'None registered';

  if (kind === 'welcome') {
    const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>${baseStyles}</style></head>
<body>
  <div class="header">
    <div class="brand">My Holidayz</div>
    <div class="sub">Official Welcome Letter</div>
    <div class="badge">${esc(m.membership_id)} · ${esc(m.plan_name)}</div>
  </div>
  <p style="margin-top:20px;font-size:14px;line-height:1.6;">Dear <strong>${esc(m.name)}</strong>,</p>
  <p style="font-size:13px;line-height:1.65;color:#374151;">
    Warm welcome to the <strong>My Holidayz</strong> family! We are delighted to confirm that your
    <strong>${esc(m.plan_name)}</strong> (${esc(categoryName)}) is active and ready for planning memorable holidays across
    ${esc(opts.plan?.coverage || 'our affiliated resorts')}.
  </p>
  <table>
    <tr><td class="k">Membership ID</td><td class="v">${esc(m.membership_id)}</td></tr>
    <tr><td class="k">Plan Category</td><td class="v">${esc(m.plan_name)}</td></tr>
    <tr><td class="k">Active Term</td><td class="v">${esc(fmtDate(m.start_date))} to ${esc(fmtDate(m.end_date))}</td></tr>
    <tr><td class="k">Annual Holiday Quota</td><td class="v">${esc(m.annual_nights)} nights / year</td></tr>
    <tr><td class="k">Annual Maintenance (AMC)</td><td class="v">${esc(opts.plan?.amc || 'As per plan schedule')}</td></tr>
    <tr><td class="k">Co-Applicant(s)</td><td class="v">${esc(coAppLabel)}</td></tr>
  </table>
  <div class="notes">
    <strong>Getting Started:</strong><br/>
    1. Access your Digital Membership Card &amp; QR code anytime inside the My Holidayz app.<br/>
    2. Book holidays 15 days ahead in regular seasons (30 days ahead in peak seasons).<br/>
    3. Reach our reservation desk at ${esc(SUPPORT.phoneLabel)} or ${esc(SUPPORT.email)}.
  </div>
  <div class="footer">
    Warm regards,<br/>
    <strong>Member Relations Team · My Holidayz</strong><br/>
    ${esc(SUPPORT.address)}
  </div>
</body>
</html>`;
    await saveAndSharePdf(html, `MyHolidayz-Welcome-${safeId}`, `Welcome Letter (${m.membership_id})`);
    return;
  }

  if (kind === 'certificate') {
    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>${baseStyles}
  .cert { border: 4px double ${tierColorHex}; border-radius: 16px; padding: 28px; text-align: center; background: #FAFAFA; }
  .cert-tag { font-size: 11px; letter-spacing: 2px; font-weight: 800; color: ${tierColorHex}; text-transform: uppercase; }
  .cert-title { font-size: 24px; font-weight: 900; color: #111827; margin: 10px 0 4px 0; }
  .cert-holder { font-size: 22px; font-weight: 800; color: ${tierColorHex}; margin: 14px 0; }
  .sig { display: flex; justify-content: space-between; margin-top: 28px; padding-top: 14px; border-top: 1px solid #D1D5DB; text-align: left; font-size: 12px; color: #374151; }
</style>
</head>
<body>
  <div class="cert">
    <div class="cert-tag">My Holidayz Vacation Ownership</div>
    <div class="cert-title">Certificate of Membership</div>
    <div style="font-size:13px;color:#4B5563;">This is to certify that</div>
    <div class="cert-holder">${esc(m.name)}</div>
    <div style="font-size:13px;color:#374151;line-height:1.6;">
      is an officially enrolled holder of <strong>${esc(m.plan_name)}</strong> (${esc(categoryName)}),
      entitled to <strong>${esc(m.annual_nights)} holiday nights per membership year</strong> across
      <strong>${esc(opts.plan?.coverage || 'partner resorts')}</strong>.
    </div>
    <table style="text-align:left;margin-top:20px;background:#fff;">
      <tr><td class="k">Membership Number</td><td class="v">${esc(m.membership_id)}</td></tr>
      <tr><td class="k">Registered Email</td><td class="v">${esc(m.email)}</td></tr>
      <tr><td class="k">Registered Mobile</td><td class="v">${esc(m.phone)}</td></tr>
      <tr><td class="k">Co-Applicant(s)</td><td class="v">${esc(coAppLabel)}</td></tr>
      <tr><td class="k">Issued Date</td><td class="v">${esc(fmtDate(m.start_date))}</td></tr>
      <tr><td class="k">Valid Through</td><td class="v">${esc(fmtDate(m.end_date))}</td></tr>
      <tr><td class="k">Membership Status</td><td class="v">${esc(m.status)}</td></tr>
    </table>
    <div class="sig">
      <div><strong>Issued By:</strong><br/>My Holidayz Membership Desk</div>
      <div style="text-align:right;"><strong>Authorized Signatory</strong><br/>Digital Electronic Seal · ${esc(m.membership_id)}</div>
    </div>
  </div>
  <div class="footer">
    Verify this certificate by scanning the member’s rotating QR code or contacting ${esc(SUPPORT.email)}.
  </div>
</body>
</html>`;
    await saveAndSharePdf(html, `MyHolidayz-Certificate-${safeId}`, `Membership Certificate (${m.membership_id})`);
    return;
  }

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>${baseStyles}
  h3 { font-size: 13px; color: #14532D; margin: 16px 0 6px 0; text-transform: uppercase; letter-spacing: 0.4px; }
  p, li { font-size: 12px; color: #374151; line-height: 1.55; }
</style></head>
<body>
  <div class="header">
    <div class="brand">My Holidayz</div>
    <div class="sub">Membership &amp; Vacation Ownership Agreement</div>
    <div class="badge">${esc(m.membership_id)} · Accepted &amp; Active</div>
  </div>
  <table>
    <tr><td class="k">Primary Member</td><td class="v">${esc(m.name)}</td></tr>
    <tr><td class="k">Membership ID</td><td class="v">${esc(m.membership_id)}</td></tr>
    <tr><td class="k">Email / Mobile</td><td class="v">${esc(m.email)} · ${esc(m.phone)}</td></tr>
    <tr><td class="k">Address</td><td class="v">${esc(opts.address || 'As registered in member profile')}</td></tr>
    <tr><td class="k">Co-Applicant(s)</td><td class="v">${esc(coAppLabel)}</td></tr>
    <tr><td class="k">Membership Plan</td><td class="v">${esc(m.plan_name)} (${esc(categoryName)})</td></tr>
    <tr><td class="k">Tenure &amp; Validity</td><td class="v">${esc(fmtDate(m.start_date))} to ${esc(fmtDate(m.end_date))}</td></tr>
    <tr><td class="k">Annual Nights Quota</td><td class="v">${esc(m.annual_nights)} nights per membership year</td></tr>
    <tr><td class="k">Annual Maintenance (AMC)</td><td class="v">${esc(opts.plan?.amc || 'As per plan schedule')}</td></tr>
  </table>
  <h3>1. Entitlement &amp; Booking Window</h3>
  <p>The Member is entitled to ${esc(m.annual_nights)} holiday nights per anniversary year across affiliated resorts covered under ${esc(opts.plan?.coverage || categoryName)}. Stays range from a minimum of 2 nights to a maximum of 7 consecutive nights per reservation and are subject to resort availability.</p>
  <h3>2. Advance Notice &amp; Peak Seasons</h3>
  <p>Reservation requests must be placed at least 15 days prior to check-in in regular seasons and at least 30 days prior during peak/festive dates (including 20 Dec – 5 Jan). Night deduction is processed strictly upon booking confirmation.</p>
  <h3>3. Occupancy, Extra Guests &amp; Annual Maintenance</h3>
  <p>Standard entitlement covers up to 2 Adults and 2 Children in base room categories as defined by the resort. Room upgrades, extra guests, Authorised Guest fees, and applicable Annual Maintenance Charges (AMC) are payable separately via approved payment channels.</p>
  <h3>4. Non-Transferability &amp; Governance</h3>
  <p>The Digital Membership Card is issued exclusively to the named Member and approved Co-applicant and must be presented at check-in alongside valid government photo ID. Disputes or queries may be raised with My Holidayz Member Support at ${esc(SUPPORT.email)}.</p>
  <div class="footer">
    <strong>Electronic Agreement Record</strong> · Issued on ${esc(fmtDate(m.start_date))} · Ref ${esc(m.membership_id)}<br/>
    ${esc(SUPPORT.address)} · Helpline: ${esc(SUPPORT.phoneLabel)}
  </div>
</body>
</html>`;

  await saveAndSharePdf(html, `MyHolidayz-Agreement-${safeId}`, `Membership Agreement (${m.membership_id})`);
}

/** Generates and saves an Admin summary PDF report (Members, Bookings, or Revenue). */
export async function downloadAdminReportPdf(
  title: string,
  headers: string[],
  rows: Array<Array<string | number>>,
  summaryLines: string[]
): Promise<void> {
  const safeName = title.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-|-$/g, '');
  const thHtml = headers.map((h) => `<th style="text-align:left;padding:8px 10px;background:#F3F4F6;font-size:11px;color:#374151;border-bottom:1px solid #E5E7EB;">${esc(h)}</th>`).join('');
  const bodyHtml = rows
    .map(
      (r) =>
        `<tr>${r
          .map((cell) => `<td style="padding:7px 10px;font-size:11px;border-bottom:1px solid #F3F4F6;">${esc(cell)}</td>`)
          .join('')}</tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>${baseStyles}</style></head>
<body>
  <div class="header">
    <div class="brand">My Holidayz · Admin Report</div>
    <div class="sub">${esc(title)}</div>
    <div class="badge">Generated ${esc(new Date().toLocaleDateString('en-IN'))} · ${rows.length} record(s)</div>
  </div>
  ${
    summaryLines.length
      ? `<div class="notes">${summaryLines.map((l) => `<div>• ${esc(l)}</div>`).join('')}</div>`
      : ''
  }
  <table>
    <thead><tr>${thHtml}</tr></thead>
    <tbody>${bodyHtml}</tbody>
  </table>
  <div class="footer">
    <strong>My Holidayz Internal Operations Report</strong> · Confidential
  </div>
</body>
</html>`;

  await saveAndSharePdf(html, `MyHolidayz-Report-${safeName}`, title);
}
