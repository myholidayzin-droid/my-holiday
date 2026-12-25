import React, { useState } from 'react';
import { Image, Share, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { Badge, Bullet, Button, Card, ChipRow, Empty, ICONS, KV, Notice, Screen, Section } from '../components/ui';
import { C, S } from '../theme';
import { Offer } from '../data/catalog';
import { fmtDate, todayISO } from '../lib/api';

const TYPES: Offer['type'][] = ['Featured', 'Seasonal', 'Resort Discount', 'Member Exclusive', 'Partner', 'Limited Period', 'Special Occasion', 'Referral'];

const offerState = (o: Offer) => {
  const today = todayISO();
  if (o.validTo < today) return { text: 'Expired', tone: 'red' as const };
  if (o.validFrom > today) return { text: `Starts ${fmtDate(o.validFrom)}`, tone: 'blue' as const };
  return { text: 'Active', tone: 'green' as const };
};

export function OffersScreen(_: { params?: any }) {
  const { navigate, offers } = useApp();
  const [type, setType] = useState('All');
  const available = TYPES.filter((ty) => offers.some((o) => o.type === ty));
  const list = offers.filter((o) => type === 'All' || o.type === type);
  return (
    <Screen title="Offers & promotions" subtitle="Exclusive member privileges">
      <ChipRow options={['All', ...available]} value={type} onChange={setType} />
      {list.length === 0 ? (
        <Empty icon={ICONS.offer} title="No offers in this category" />
      ) : (
        list.map((o) => {
          const s = offerState(o);
          return (
            <Card key={o.id} onPress={() => navigate('OfferDetail', { id: o.id })} style={{ padding: 0, overflow: 'hidden' }}>
              <Image source={o.image} style={st.banner} />
              <View style={{ padding: 12, gap: 4 }}>
                <View style={S.row}>
                  <Badge text={o.type} tone="amber" />
                  <Badge text={s.text} tone={s.tone} />
                </View>
                <Text style={S.h3}>{o.title}</Text>
                <Text style={S.body} numberOfLines={2}>
                  {o.description}
                </Text>
                <Text style={S.small}>
                  For: {o.categories} · Valid {fmtDate(o.validFrom)} – {fmtDate(o.validTo)}
                </Text>
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

export function OfferDetailScreen({ params }: { params?: any }) {
  const { navigate, offers, destinations } = useApp();
  const o = offers.find((x) => x.id === params?.id);
  if (!o)
    return (
      <Screen title="Offer">
        <Empty title="Offer not found" />
      </Screen>
    );
  const s = offerState(o);
  const dest = o.destinationId ? destinations.find((d) => d.id === o.destinationId) : undefined;
  const share = () =>
    Share.share({
      message: `${o.title}\n\n${o.description}\n\nValid ${fmtDate(o.validFrom)} – ${fmtDate(o.validTo)}. Exclusive to My Holidayz members · myholidayz.in`,
    }).catch(() => undefined);

  return (
    <Screen
      title="Offer details"
      right={<Button title="Share" icon={ICONS.share} variant="ghost" small onPress={share} />}
      footer={
        <Button
          title={s.text === 'Expired' ? 'Offer expired' : 'Book with this offer'}
          disabled={s.text === 'Expired'}
          onPress={() => navigate('Booking', { destinationId: o.destinationId, offerId: o.id })}
        />
      }
    >
      <Image source={o.image} style={st.hero} />
      <View style={S.row}>
        <Badge text={o.type} tone="amber" />
        <Badge text={s.text} tone={s.tone} />
      </View>
      <Text style={S.h1}>{o.title}</Text>
      <Text style={S.body}>{o.description}</Text>
      <Card>
        <KV k="Applicable to" v={o.categories} />
        <KV k="Valid from" v={fmtDate(o.validFrom)} />
        <KV k="Valid until" v={fmtDate(o.validTo)} />
        {dest ? <KV k="Destination" v={`${dest.name}, ${dest.country}`} /> : null}
      </Card>
      <Section title="How to redeem">
        <Notice text={o.redeem} tone="green" />
      </Section>
      <Section title="Terms & conditions">
        <Card>
          {o.terms.map((tc) => (
            <Bullet key={tc} text={tc} />
          ))}
          <Bullet text="Offers are subject to availability and confirmation by the My Holidayz reservation desk." />
        </Card>
      </Section>
      {dest ? <Button title={`Explore ${dest.name}`} variant="secondary" onPress={() => navigate('DestinationDetail', { id: dest.id })} /> : null}
    </Screen>
  );
}

const st = StyleSheet.create({
  banner: { width: '100%', height: 140 },
  hero: { width: '100%', height: 190, borderRadius: 18, backgroundColor: C.border },
});
