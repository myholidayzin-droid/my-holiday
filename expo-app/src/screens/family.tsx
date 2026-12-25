import React, { useState } from 'react';
import { Alert, Image, Linking, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../state/AppContext';
import { C, S } from '../theme';
import { Badge, Button, Card, ChipRow, Empty, Field, ICONS, Notice, Screen, Section, statusTone } from '../components/ui';
import { SUPPORT } from '../data/catalog';
import { fmtDate, isValidISO, uploadMemberImageBestEffort } from '../lib/api';
import { FamilyMember } from '../lib/types';
import { refNo, uid } from '../lib/store';

const KIND_ORDER: FamilyMember['kind'][] = ['Primary', 'Co-applicant', 'Family', 'Authorised Guest'];
const KIND_TITLES: Record<FamilyMember['kind'], string> = {
  Primary: 'Primary member',
  'Co-applicant': 'Co-applicant',
  Family: 'Family members',
  'Authorised Guest': 'Authorised guests',
};

export function FamilyScreen(_: { params?: any }) {
  const { family, bookings, member, navigate } = useApp();
  const names = family.filter((f) => f.kind !== 'Primary').map((f) => f.name.toLowerCase());
  const famBookings = bookings.filter((b) => {
    if (member && b.member_id !== member.membership_id) return false;
    const sr = (b.special_requests || '').toLowerCase();
    return sr.includes('booking for: family') || names.some((n) => n && sr.includes(n));
  });

  return (
    <Screen title="Family & co-applicants">
      <Notice tone="amber" text="Changes to official membership holders (primary member or co-applicant) require approval from My Holidayz." />
      {KIND_ORDER.map((kind) => {
        const list = family.filter((f) => f.kind === kind);
        if (!list.length && kind === 'Primary') return null;
        return (
          <Section key={kind} title={KIND_TITLES[kind]}>
            {list.length === 0 ? (
              <Text style={S.small}>None registered.</Text>
            ) : (
              list.map((f) => (
                <Card key={f.id} onPress={f.kind === 'Primary' ? undefined : () => navigate('AddFamily', { id: f.id })}>
                  <View style={S.between}>
                    <View style={{ flex: 1 }}>
                      <Text style={S.h3}>{f.name}</Text>
                      <Text style={S.small}>
                        {f.relation}
                        {f.dob ? ` · DOB ${fmtDate(f.dob)}` : ''}
                        {f.phone ? ` · ${f.phone}` : ''}
                      </Text>
                      {f.idDocument ? <Text style={S.small}>ID: {f.idDocument}</Text> : null}
                    </View>
                    <Badge text={f.status} tone={statusTone(f.status)} />
                  </View>
                  {f.kind !== 'Primary' ? <Text style={[S.small, { color: C.primary, fontWeight: '700' }]}>Tap to update</Text> : null}
                </Card>
              ))
            )}
          </Section>
        );
      })}
      <Button title="Add family member request" icon="+" onPress={() => navigate('AddFamily', { kind: 'Family' })} />

      <Section title="Guest booking">
        <Card>
          <Text style={S.body}>Friends and relatives can holiday on your membership as authorised guests.</Text>
          <Text style={S.small}>• Guest fee ₹2,500 per booking · maximum 7 guest nights per year</Text>
          <Text style={S.small}>• Guests must carry government photo ID; eligibility is verified by the reservation desk</Text>
          <View style={[S.row, { marginTop: 6 }]}>
            <Button title="Add guest" variant="outline" small style={{ flex: 1 }} onPress={() => navigate('AddFamily', { kind: 'Authorised Guest' })} />
            <Button title="Guest booking request" small style={{ flex: 1 }} disabled={!member} onPress={() => navigate('Booking', { bookingFor: 'Guest' })} />
          </View>
        </Card>
      </Section>

      <Section title="Family booking history">
        {famBookings.length === 0 ? (
          <Empty icon={ICONS.family} title="No family bookings yet" body="Bookings made for family members will appear here." />
        ) : (
          famBookings.map((b) => (
            <Card key={b.id} onPress={() => navigate('BookingDetail', { id: b.id })}>
              <View style={S.between}>
                <Text style={[S.h3, { flex: 1 }]}>{b.resort_name}</Text>
                <Badge text={b.status} tone={statusTone(b.status)} />
              </View>
              <Text style={S.small}>
                {fmtDate(b.check_in)} → {fmtDate(b.check_out)} · {b.reference_number}
              </Text>
            </Card>
          ))
        )}
      </Section>
    </Screen>
  );
}

const RELATIONS = ['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Sibling', 'Friend', 'Other'];
const KINDS: FamilyMember['kind'][] = ['Co-applicant', 'Family', 'Authorised Guest'];
const ID_DOCS = ['Aadhaar', 'Passport', 'Driving Licence', 'Voter ID'];

export function AddFamilyScreen({ params }: { params?: any }) {
  const { family, memberKey, saveFamily, saveRequest, notify, goBack } = useApp();
  const existing = params?.id ? family.find((f) => f.id === params.id) : undefined;
  const [name, setName] = useState(existing?.name || '');
  const [relation, setRelation] = useState(existing?.relation || 'Spouse');
  const [dob, setDob] = useState(existing?.dob || '');
  const [phone, setPhone] = useState(existing?.phone || '');
  const [kind, setKind] = useState<FamilyMember['kind']>(existing?.kind || params?.kind || 'Family');
  const [idDoc, setIdDoc] = useState(existing?.idDocument || 'Aadhaar');
  const [idDocumentUri, setIdDocumentUri] = useState(existing?.idDocumentUri || '');
  const [idDocumentName, setIdDocumentName] = useState(existing?.idDocumentName || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const attachIdImage = () => {
    Alert.alert('Attach ID document', 'Upload a clear photo of the family member ID.', [
      {
        text: 'Photo library',
        onPress: async () => {
          const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (perm.status !== 'granted') return Alert.alert('Permission needed', 'Allow photo library access to select an image.');
          const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.65 });
          if (!res.canceled && res.assets[0]) {
            setIdDocumentUri(res.assets[0].uri);
            setIdDocumentName(res.assets[0].fileName || `${idDoc}.jpg`);
          }
        },
      },
      {
        text: 'Take photo',
        onPress: async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (perm.status !== 'granted') return Alert.alert('Permission needed', 'Allow camera access to photograph the ID.');
          const res = await ImagePicker.launchCameraAsync({ quality: 0.65 });
          if (!res.canceled && res.assets[0]) {
            setIdDocumentUri(res.assets[0].uri);
            setIdDocumentName(res.assets[0].fileName || `${idDoc}.jpg`);
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const save = async () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Enter the full name';
    if (dob && !isValidISO(dob)) e.dob = 'Use YYYY-MM-DD';
    if (phone && phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a valid mobile number';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const cloudUri = idDocumentUri
        ? await uploadMemberImageBestEffort(idDocumentUri, 'family', memberKey || 'GUEST')
        : '';
      const item: FamilyMember = {
        id: existing?.id || uid(),
        name: name.trim(),
        relation,
        dob,
        phone: phone.trim(),
        kind,
        status: 'Pending Approval',
        idDocument: idDoc,
        idDocumentUri: cloudUri || undefined,
        idDocumentName: idDocumentName || undefined,
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
      const number = refNo('MYH-FAM');
      saveFamily(item);
      saveRequest({ id: uid(), number, kind: 'Family Change', details: `${existing ? 'Update' : 'Add'} ${kind}: ${item.name} (${relation})`, status: 'Submitted', createdAt: new Date().toISOString() });
      notify({ category: 'Membership', title: `${kind} request submitted`, body: `${item.name} is pending approval. Reference ${number}.`, route: { name: 'Family' } });
      Alert.alert('Request submitted', `${item.name} has been sent for approval (ref ${number}).`, [{ text: 'OK', onPress: () => goBack() }]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title={existing ? 'Update family member' : kind === 'Authorised Guest' ? 'Add authorised guest' : 'Add family member'}>
      {existing?.status === 'Approved' ? <Notice tone="amber" text="Editing an approved member sends the record back for company approval." /> : null}
      <Field label="FULL NAME *" value={name} onChangeText={setName} placeholder="As on government ID" error={errors.name} />
      <Text style={S.label}>RELATIONSHIP</Text>
      <ChipRow options={RELATIONS} value={relation} onChange={setRelation} scroll={false} />
      <Field label="DATE OF BIRTH" value={dob} onChangeText={setDob} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" error={errors.dob} />
      <Field label="MOBILE NUMBER" value={phone} onChangeText={setPhone} placeholder="10-digit mobile" keyboardType="phone-pad" error={errors.phone} />
      <Text style={S.label}>TYPE</Text>
      <ChipRow options={KINDS} value={kind} onChange={(v) => setKind(v as FamilyMember['kind'])} scroll={false} />
      <Text style={S.label}>ID DOCUMENT TYPE</Text>
      <ChipRow options={ID_DOCS} value={idDoc} onChange={setIdDoc} scroll={false} />
      {idDocumentUri ? (
        <Card style={{ gap: 8 }}>
          <View style={S.between}>
            <Text style={[S.small, { fontWeight: '800', flex: 1 }]}>Attached: {idDocumentName || idDoc}</Text>
            <Button
              title="Remove"
              variant="ghost"
              small
              onPress={() => {
                setIdDocumentUri('');
                setIdDocumentName('');
              }}
            />
          </View>
          <Image source={{ uri: idDocumentUri }} style={{ width: '100%', height: 150, borderRadius: 10 }} resizeMode="cover" />
        </Card>
      ) : null}
      <View style={S.row}>
        <Button title={idDocumentUri ? 'Replace ID image' : 'Upload ID image'} variant="outline" icon={ICONS.doc} onPress={attachIdImage} style={{ flex: 1 }} />
        <Button title="WhatsApp Desk" variant="secondary" icon={ICONS.whatsapp} onPress={() => Linking.openURL(`https://wa.me/${SUPPORT.whatsapp}?text=${encodeURIComponent(`ID document for family member ${name || ''}`)}`)} style={{ flex: 1 }} />
      </View>
      <Button title={existing ? 'Submit update for approval' : 'Submit for approval'} loading={saving} onPress={() => void save()} />
    </Screen>
  );
}
