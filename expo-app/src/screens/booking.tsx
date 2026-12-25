import React, { useMemo, useState } from 'react';
import { Alert, Image, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { Badge, Bullet, Button, Card, Checkbox, ChipRow, Empty, Field, KV, Notice, Screen, Stepper, ICONS } from '../components/ui';
import { RangeCalendar } from '../components/Calendar';
import { C, S } from '../theme';
import { DESTINATIONS, OFFERS, destinationById, resortById, resortsFor } from '../data/catalog';
import { BookingDraft, cardStatus, estimateCharges, fmtDate, inr, isValidISO, nightsBetween, sendTransactionalEmail, submitBookingRequest, todayISO, validateBooking } from '../lib/api';
import { uid } from '../lib/store';

const STEPS = ['Destination', 'Resort', 'Dates', 'Guests', 'Validation', 'Summary', 'Submit'];
const FOR_OPTIONS = ['Myself', 'Family member', 'Guest'];
const forKey = (v: string): BookingDraft['bookingFor'] => (v === 'Guest' ? 'Guest' : v === 'Family member' ? 'Family' : 'Self');
const forLabel = (v?: string) => (v === 'Guest' ? 'Guest' : v === 'Family' ? 'Family member' : 'Myself');

export function BookingScreen({ params }: { params?: any }) {
  const p = params || {};
  const { member, profile, ent, family, refresh, notify, setBookingCharge, savePayment, replace, navigate, destinations, resorts, offers } = useApp();

  const initResort = resorts.find((r) => r.id === p.resortId) || resortById(p.resortId);
  const initDest = destinations.find((d) => d.id === (p.destinationId || initResort?.destinationId)) || destinationById(p.destinationId || initResort?.destinationId);
  const [step, setStep] = useState(initResort ? 2 : initDest ? 1 : 0);
  const [country, setCountry] = useState(initDest?.country || 'India');
  const [destinationId, setDestinationId] = useState(initDest?.id || '');
  const [resortId, setResortId] = useState(initResort?.id || '');
  const [roomId, setRoomId] = useState<string>(p.roomId || initResort?.rooms[0]?.id || '');
  const [checkIn, setCheckIn] = useState<string>(p.checkIn || '');
  const [checkOut, setCheckOut] = useState<string>(p.checkOut || '');
  const [altDates, setAltDates] = useState('');
  const [bookingFor, setBookingFor] = useState(forLabel(p.bookingFor));
  const [familyId, setFamilyId] = useState('');
  const [adults, setAdults] = useState<number>(p.adults ?? 2);
  const [children, setChildren] = useState<number>(p.children ?? 0);
  const [guestNames, setGuestNames] = useState('');
  const [contactName, setContactName] = useState(profile?.name || member?.name || '');
  const [contactPhone, setContactPhone] = useState(profile?.phone ? `${profile.countryCode || '+91'} ${profile.phone}` : member?.phone || '');
  const [contactEmail, setContactEmail] = useState(profile?.email || member?.email || '');
  const [special, setSpecial] = useState('');
  const [offerId, setOfferId] = useState<string>(p.offerId || '');
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const countries = useMemo(() => Array.from(new Set(destinations.map((d) => d.country))), [destinations]);
  const dest = destinations.find((d) => d.id === destinationId) || destinationById(destinationId);
  const resort = resorts.find((r) => r.id === resortId) || resortById(resortId);
  const room = resort?.rooms.find((r) => r.id === roomId) || resort?.rooms[0];
  const datesOk = isValidISO(checkIn) && isValidISO(checkOut) && checkOut > checkIn;
  const nights = datesOk ? nightsBetween(checkIn, checkOut) : 0;
  const destOffers = offers.filter((o) => (!o.destinationId || o.destinationId === destinationId) && o.validTo >= todayISO());
  const status = member ? cardStatus(member) : null;
  const membershipOk = !!member && status === 'Active';

  const checks = validateBooking(member, ent, {
    checkIn,
    checkOut,
    adults,
    children,
    maxAdults: room?.maxAdults ?? 2,
    maxChildren: room?.maxChildren ?? 2,
    international: dest?.scope === 'International',
  });
  const charges = estimateCharges({
    nights,
    available: ent?.available ?? 0,
    adults,
    children,
    maxAdults: room?.maxAdults ?? 2,
    maxChildren: room?.maxChildren ?? 2,
    upgradeFeePerNight: room?.upgradeFeePerNight ?? 0,
    checkIn,
    bookingFor: forKey(bookingFor),
  });

  const canNext = (): string | null => {
    switch (step) {
      case 0:
        return destinationId ? null : 'Please choose a destination.';
      case 1:
        return resortId && room ? null : 'Please choose a resort and room preference.';
      case 2:
        return datesOk ? null : 'Please select check-in and check-out dates.';
      case 3:
        if (adults < 1) return 'At least one adult is required.';
        if (!contactName.trim() || contactPhone.replace(/\D/g, '').length < 10) return 'Please enter the primary contact name and mobile number.';
        if (bookingFor === 'Family member' && !familyId) return 'Please choose the family member travelling.';
        if (bookingFor === 'Guest' && !guestNames.trim()) return 'Please enter the guest names.';
        return null;
      case 4:
        if (!membershipOk) return 'An active membership is required to submit a booking request.';
        if (dest?.scope === 'International' && member?.tier_color !== 'purple') return 'International resorts are available on Purple memberships. Choose an India destination or ask us about upgrading.';
        return null;
      default:
        return null;
    }
  };

  const next = () => {
    const err = canNext();
    if (err) return Alert.alert('Almost there', err);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const submit = async () => {
    if (!member || !resort || !room) return;
    if (!agree) return Alert.alert('Please confirm', 'Please accept the booking terms and cancellation policy.');
    setSubmitting(true);
    const fam = family.find((f) => f.id === familyId);
    const draft: BookingDraft = {
      destinationId,
      resortId: resort.id,
      resortName: resort.name,
      roomType: room.type,
      checkIn,
      checkOut,
      altDates: altDates.trim(),
      adults,
      children,
      guestNames: [fam ? `${fam.name} (${fam.relation})` : '', guestNames.trim()].filter(Boolean).join(', '),
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      contactEmail: contactEmail.trim(),
      specialRequests: special.trim(),
      bookingFor: forKey(bookingFor),
      offerId: offerId || undefined,
    };
    try {
      const res = await submitBookingRequest(member, draft);
      if (res.error) {
        Alert.alert('Could not submit', `${res.error}\n\nYour details are kept – please try again.`);
        return;
      }
      setBookingCharge(res.reference, charges.total);
      if (charges.total > 0) {
        savePayment({
          id: uid(),
          title: `Booking charges – ${resort.name}`,
          kind: 'Booking Charges',
          amount: charges.total,
          status: 'Pending',
          dueDate: checkIn,
          bookingRef: res.reference,
          reference: res.reference,
        });
      }
      notify({
        category: 'Booking',
        title: 'Booking request received',
        body: `${res.reference} · ${resort.name}, ${fmtDate(checkIn)} – ${fmtDate(checkOut)}. Our desk will confirm availability.`,
      });
      void sendTransactionalEmail({
        to: member.email,
        kind: 'booking-submitted',
        data: {
          reference: res.reference,
          memberName: member.name,
          memberId: member.membership_id,
          resortName: resort.name,
          checkIn,
          checkOut,
          nights,
          guests: `${adults} adult(s), ${children} child(ren)`,
        },
      });
      refresh();
      replace('BookingSuccess', { reference: res.reference, resortName: resort.name, checkIn, checkOut, nights });
    } catch (e: any) {
      Alert.alert('Could not submit', `${e?.message || 'Network error'}\n\nYour details are kept – please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!member) {
    return (
      <Screen title="Book a Holiday">
        <Empty
          icon={ICONS.card}
          title="Link your membership to book"
          body="Holiday booking requests are available to My Holidayz members. Link your existing membership or talk to our team about plans."
          action="Link membership"
          onAction={() => navigate('LinkMembership')}
        />
        <Button title="Contact support" variant="outline" onPress={() => navigate('Support')} />
      </Screen>
    );
  }

  return (
    <Screen
      title="Book a Holiday"
      subtitle={`Step ${step + 1} of ${STEPS.length} · ${STEPS[step]}`}
      footer={
        <View style={S.row}>
          {step > 0 ? <Button title="Back" variant="outline" onPress={() => setStep(step - 1)} style={{ flex: 1 }} /> : null}
          {step < STEPS.length - 1 ? (
            <Button title="Next" onPress={next} style={{ flex: 2 }} />
          ) : (
            <Button title="Submit booking request" onPress={submit} loading={submitting} disabled={!agree} style={{ flex: 2 }} />
          )}
        </View>
      }
    >
      <StepIndicator step={step} onJump={(i) => i < step && setStep(i)} />

      {step === 0 && (
        <>
          <Text style={S.h2}>Select destination</Text>
          <Text style={S.label}>COUNTRY</Text>
          <ChipRow
            options={countries}
            value={country}
            onChange={(c) => {
              setCountry(c);
              setDestinationId('');
              setResortId('');
            }}
          />
          <Text style={S.label}>DESTINATION</Text>
          {destinations.filter((d) => d.country === country).map((d) => {
            const active = d.id === destinationId;
            return (
              <Card
                key={d.id}
                onPress={() => {
                  setDestinationId(d.id);
                  if (resort?.destinationId !== d.id) {
                    setResortId('');
                    setRoomId('');
                  }
                }}
                style={[{ flexDirection: 'row', gap: 12, alignItems: 'center' }, active && { borderColor: C.primary, borderWidth: 2 }]}
              >
                <Image source={d.image} style={{ width: 64, height: 64, borderRadius: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={S.h3}>{d.name}</Text>
                  <Text style={S.small}>
                    {d.state}, {d.country} · {resorts.filter((r) => r.destinationId === d.id).length} resort(s)
                  </Text>
                  <Text style={S.small} numberOfLines={1}>
                    {d.short}
                  </Text>
                </View>
                {active ? <Text style={{ color: C.primary, fontWeight: '900', fontSize: 18 }}>✓</Text> : null}
              </Card>
            );
          })}
        </>
      )}

      {step === 1 && dest && (
        <>
          <Text style={S.h2}>Select resort in {dest.name}</Text>
          {dest.scope === 'International' ? <Notice tone="purple" text="International resorts are available on Purple memberships (international access)." /> : null}
          {resorts.filter((r) => r.destinationId === dest.id).map((r) => {
            const active = r.id === resortId;
            return (
              <Card key={r.id} style={active ? { borderColor: C.primary, borderWidth: 2 } : undefined}>
                <TouchableOpacity
                  onPress={() => {
                    setResortId(r.id);
                    setRoomId(r.rooms[0]?.id || '');
                  }}
                  style={{ flexDirection: 'row', gap: 12 }}
                >
                  <Image source={r.image} style={{ width: 74, height: 74, borderRadius: 12 }} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={S.h3}>{r.name}</Text>
                    <Text style={S.small}>
                      {r.location} · {'★'.repeat(r.stars)}
                    </Text>
                    <Text style={S.small} numberOfLines={2}>
                      {r.short}
                    </Text>
                    <Text style={[S.small, { color: C.purple }]}>{r.eligiblePlans}</Text>
                  </View>
                </TouchableOpacity>
                <Button title="View property details" variant="ghost" small onPress={() => navigate('ResortDetail', { id: r.id })} />
                {active && (
                  <View style={{ gap: 8 }}>
                    <Text style={S.label}>ROOM PREFERENCE</Text>
                    {r.rooms.map((rm) => (
                      <TouchableOpacity
                        key={rm.id}
                        onPress={() => setRoomId(rm.id)}
                        style={{ padding: 12, borderRadius: 12, borderWidth: rm.id === roomId ? 2 : 1, borderColor: rm.id === roomId ? C.primary : C.border, backgroundColor: rm.id === roomId ? C.primarySoft : C.white }}
                      >
                        <Text style={S.h3}>{rm.type}</Text>
                        <Text style={S.small}>
                          {rm.occupancy} · {rm.beds} · {rm.meals}
                        </Text>
                        <Text style={S.small}>{rm.upgradeFeePerNight > 0 ? `Upgrade ${inr(rm.upgradeFeePerNight)}/night` : 'No upgrade fee'}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </Card>
            );
          })}
        </>
      )}

      {step === 2 && (
        <>
          <Text style={S.h2}>Select dates</Text>
          <Card>
            <RangeCalendar
              start={checkIn}
              end={checkOut}
              onChange={(a, b) => {
                setCheckIn(a);
                setCheckOut(b);
              }}
            />
          </Card>
          <Card>
            <KV k="Check-in" v={fmtDate(checkIn)} />
            <KV k="Check-out" v={checkOut ? fmtDate(checkOut) : 'Select check-out'} />
            <KV k="Number of nights" v={nights || '—'} bold />
          </Card>
          <Field label="ALTERNATIVE PREFERRED DATES (OPTIONAL)" value={altDates} onChangeText={setAltDates} placeholder="e.g. 10–13 Jan or any weekend in Feb" />
        </>
      )}

      {step === 3 && (
        <>
          <Text style={S.h2}>Guest information</Text>
          <Text style={S.label}>BOOKING FOR</Text>
          <ChipRow options={FOR_OPTIONS} value={bookingFor} onChange={setBookingFor} scroll={false} />
          {bookingFor === 'Family member' && (
            <Card>
              {family.filter((f) => f.kind !== 'Primary').length === 0 ? (
                <View style={{ gap: 6 }}>
                  <Text style={S.body}>No family members registered yet.</Text>
                  <Button title="Add family member" small variant="secondary" onPress={() => navigate('AddFamily')} />
                </View>
              ) : (
                family
                  .filter((f) => f.kind !== 'Primary')
                  .map((f) => (
                    <Checkbox key={f.id} checked={familyId === f.id} onChange={() => setFamilyId(f.id)} label={`${f.name} · ${f.relation}${f.status !== 'Approved' ? ` (${f.status})` : ''}`} />
                  ))
              )}
            </Card>
          )}
          {bookingFor === 'Guest' && <Notice tone="amber" text="Authorised guest bookings attract a guest fee and are subject to guest eligibility verification by our desk." />}
          <Card style={{ gap: 12 }}>
            <Stepper label="Adults" value={adults} onChange={setAdults} min={1} max={8} />
            <Stepper label="Children" value={children} onChange={setChildren} min={0} max={6} />
            {room ? <Text style={S.small}>Room allows {room.occupancy}. Extra guests need an extra bed (chargeable).</Text> : null}
          </Card>
          <Field label={bookingFor === 'Guest' ? 'GUEST NAMES *' : 'GUEST NAMES'} value={guestNames} onChangeText={setGuestNames} placeholder="Names of all travellers" multiline />
          <Field label="PRIMARY CONTACT NAME *" value={contactName} onChangeText={setContactName} />
          <Field label="CONTACT MOBILE *" value={contactPhone} onChangeText={setContactPhone} keyboardType="phone-pad" />
          <Field label="CONTACT EMAIL" value={contactEmail} onChangeText={setContactEmail} keyboardType="email-address" autoCapitalize="none" />
          <Field label="SPECIAL REQUESTS" value={special} onChangeText={setSpecial} placeholder="Early check-in, celebration, dietary needs…" multiline />
          {destOffers.length > 0 && (
            <>
              <Text style={S.label}>APPLY AN OFFER (OPTIONAL)</Text>
              <ChipRow
                options={['No offer', ...destOffers.map((o) => o.title)]}
                value={destOffers.find((o) => o.id === offerId)?.title || 'No offer'}
                onChange={(v) => setOfferId(destOffers.find((o) => o.title === v)?.id || '')}
              />
            </>
          )}
        </>
      )}

      {step === 4 && (
        <>
          <Text style={S.h2}>Membership validation</Text>
          <Card style={{ gap: 10 }}>
            {checks.map((c) => {
              const icon = c.ok ? '✓' : c.warn ? '⚠' : '✕';
              const color = c.ok ? C.primary : c.warn ? C.amber : C.accent;
              return (
                <View key={c.label} style={{ flexDirection: 'row', gap: 10 }}>
                  <Text style={{ color, fontWeight: '900', fontSize: 16, width: 18 }}>{icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={S.h3}>{c.label}</Text>
                    <Text style={S.small}>{c.detail}</Text>
                  </View>
                </View>
              );
            })}
          </Card>
          {membershipOk ? (
            <Notice text="Warnings do not block your request. Our reservation desk reviews every request against your membership agreement and will contact you if anything needs to change." />
          ) : (
            <>
              <Notice tone="red" text={`Your membership is ${status || 'not linked'}. An active membership is required to submit booking requests.`} />
              <Button title="Contact support" variant="outline" onPress={() => navigate('Support')} />
            </>
          )}
        </>
      )}

      {step === 5 && resort && room && dest && (
        <>
          <Text style={S.h2}>Booking summary</Text>
          <Card>
            <KV k="Destination" v={`${dest.name}, ${dest.country}`} />
            <KV k="Resort" v={resort.name} />
            <KV k="Room" v={room.type} />
            <KV k="Check-in" v={fmtDate(checkIn)} />
            <KV k="Check-out" v={fmtDate(checkOut)} />
            <KV k="Nights" v={nights} />
            <KV k="Guests" v={`${adults} adult(s), ${children} child(ren)`} />
            <KV k="Booking for" v={bookingFor} />
            {offerId ? <KV k="Offer" v={OFFERS.find((o) => o.id === offerId)?.title} /> : null}
          </Card>
          <Card>
            <Text style={S.h3}>Entitlement & charges</Text>
            <KV k="Entitlement deduction" v={`${charges.nightsDeducted} night(s)`} bold />
            <KV k="Available after pending requests" v={`${ent?.available ?? 0} night(s)`} />
            <View style={S.divider} />
            {charges.lines.length === 0 ? <Text style={S.body}>No additional charges expected.</Text> : charges.lines.map((l) => <KV key={l.label} k={l.label} v={inr(l.amount)} />)}
            <View style={S.divider} />
            <KV k="Estimated total payable" v={inr(charges.total)} bold />
          </Card>
          <Notice tone="amber" text="Charges are estimates. Final entitlement deduction and charges are confirmed by the reservation desk as per your membership agreement." />
        </>
      )}

      {step === 6 && resort && (
        <>
          <Text style={S.h2}>Submit request</Text>
          <Card>
            <Text style={S.h3}>{resort.name}</Text>
            <Text style={S.body}>
              {fmtDate(checkIn)} – {fmtDate(checkOut)} · {nights} night(s) · {adults + children} guest(s)
            </Text>
            <Text style={S.body}>Estimated payable: {inr(charges.total)}</Text>
          </Card>
          <Card style={{ gap: 8 }}>
            <Text style={S.h3}>What happens next</Text>
            <Bullet text="Your request is submitted with status “Submitted” and a booking reference." />
            <Bullet text="Our reservation desk checks availability and your entitlement." />
            <Bullet text="You will be notified in the app and by SMS/email when the status changes." />
            <Bullet text="Your booking is confirmed only when the status shows “Confirmed”." />
          </Card>
          <Checkbox checked={agree} onChange={setAgree} label="I confirm the details are correct and accept the booking terms and cancellation policy." />
        </>
      )}
    </Screen>
  );
}

function StepIndicator({ step, onJump }: { step: number; onJump: (i: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {STEPS.map((s, i) => (
        <TouchableOpacity key={s} onPress={() => onJump(i)} style={{ flex: 1, gap: 4, alignItems: 'center' }}>
          <View style={{ height: 5, alignSelf: 'stretch', borderRadius: 3, backgroundColor: i <= step ? C.primary : C.border }} />
          <Text style={{ fontSize: 9, fontWeight: '800', color: i === step ? C.primary : C.muted }} numberOfLines={1}>
            {s}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function BookingSuccessScreen({ params }: { params?: any }) {
  const { popToRoot, setTab } = useApp();
  const p = params || {};
  return (
    <Screen title="Request submitted" back={() => popToRoot()}>
      <Card style={{ alignItems: 'center', paddingVertical: 26, gap: 10 }}>
        <Text style={{ fontSize: 46 }}>📨</Text>
        <Text style={[S.h1, { textAlign: 'center' }]}>Booking request received</Text>
        <Badge text="Submitted" tone="purple" />
        <Text style={S.label}>BOOKING REFERENCE</Text>
        <Text style={{ fontSize: 22, fontWeight: '900', color: C.primary, letterSpacing: 1 }}>{p.reference}</Text>
        {p.resortName ? (
          <Text style={[S.body, { textAlign: 'center' }]}>
            {p.resortName}
            {p.checkIn ? ` · ${fmtDate(p.checkIn)} – ${fmtDate(p.checkOut)}` : ''}
          </Text>
        ) : null}
      </Card>
      <Notice
        tone="amber"
        text="Your booking is not confirmed yet. Our reservation desk will check availability and confirm your booking. You will receive an SMS/email and an in-app notification when the status changes."
      />
      <Card style={{ gap: 6 }}>
        <Bullet text="An in-app notification has been added to your notification centre." />
        <Bullet text="Track the status anytime in My Holidays." />
      </Card>
      <Button
        title="View My Holidays"
        onPress={() => {
          popToRoot();
          setTab('holidays');
        }}
      />
      <Button
        title="Back to Home"
        variant="outline"
        onPress={() => {
          popToRoot();
          setTab('home');
        }}
      />
    </Screen>
  );
}
