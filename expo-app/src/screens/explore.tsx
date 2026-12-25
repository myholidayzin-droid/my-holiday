import React, { useEffect, useMemo, useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { Badge, Bullet, Button, Card, ChipRow, Empty, Field, ICONS, KV, Notice, Screen, Section, Stepper } from '../components/ui';
import { C, S } from '../theme';
import {
  DESTINATIONS,
  DESTINATION_CATEGORIES,
  Destination,
  FACILITIES,
  RESORTS,
  Resort,
  TRAVEL_TIPS,
  destinationById,
  itineraryFor,
  resortById,
  resortsFor,
} from '../data/catalog';
import { addDays, fetchWeather, isValidISO, nightsBetween, todayISO, weatherLabel } from '../lib/api';

const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const open = (url: string) => Linking.openURL(url).catch(() => undefined);

function HeartButton({ active, onPress }: { active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={st.heart} hitSlop={8} accessibilityLabel={active ? 'Remove from wishlist' : 'Add to wishlist'}>
      <Text style={{ fontSize: 20, color: active ? C.accent : C.ink }}>{active ? ICONS.heart : ICONS.heartOutline}</Text>
    </TouchableOpacity>
  );
}

export function DestinationCard({ d }: { d: Destination }) {
  const { navigate, wish, toggleWish, resorts } = useApp();
  const count = resorts.filter((r) => r.destinationId === d.id).length;
  return (
    <Card onPress={() => navigate('DestinationDetail', { id: d.id })} style={{ padding: 0, overflow: 'hidden' }}>
      <View>
        <Image source={d.image} style={st.listImg} />
        <HeartButton active={wish.destinations.includes(d.id)} onPress={() => toggleWish('destinations', d.id)} />
        <View style={st.scopeTag}>
          <Badge text={d.scope} tone={d.scope === 'International' ? 'purple' : 'green'} />
        </View>
      </View>
      <View style={{ padding: 12, gap: 4 }}>
        <Text style={S.h3}>{d.name}</Text>
        <Text style={S.small}>
          {ICONS.pin} {d.state === d.country ? d.country : `${d.state}, ${d.country}`}
        </Text>
        <Text style={S.body} numberOfLines={2}>
          {d.short}
        </Text>
        <Text style={S.small}>
          {count} resort(s) · {d.categories.slice(0, 3).join(' · ')}
        </Text>
        {d.memberOffer ? <Text style={{ fontSize: 11.5, fontWeight: '800', color: C.amber }}>{ICONS.offer} {d.memberOffer}</Text> : null}
      </View>
    </Card>
  );
}

export function ResortCard({ r }: { r: Resort }) {
  const { navigate, wish, toggleWish } = useApp();
  return (
    <Card onPress={() => navigate('ResortDetail', { id: r.id })} style={{ padding: 0, overflow: 'hidden' }}>
      <View>
        <Image source={r.image} style={st.listImg} />
        <HeartButton active={wish.resorts.includes(r.id)} onPress={() => toggleWish('resorts', r.id)} />
      </View>
      <View style={{ padding: 12, gap: 4 }}>
        <View style={S.between}>
          <Text style={[S.h3, { flex: 1 }]} numberOfLines={1}>
            {r.name}
          </Text>
          <Text style={{ color: '#F59E0B', fontSize: 12 }}>{'★'.repeat(r.stars)}</Text>
        </View>
        <Text style={S.small}>
          {ICONS.pin} {r.location} · {r.category}
        </Text>
        <Text style={S.body} numberOfLines={2}>
          {r.short}
        </Text>
        <View style={S.wrap}>
          {r.facilities.slice(0, 5).map((f) => (
            <Badge key={f} text={f} tone="gray" />
          ))}
        </View>
      </View>
    </Card>
  );
}

export function ExploreScreen(_: { params?: any }) {
  const { navigate, t, destinations: allDestinations, resorts: allResorts } = useApp();
  const [q, setQ] = useState('');
  const [mode, setMode] = useState('Destinations');
  const [scope, setScope] = useState('All');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('Popularity');
  const [facility, setFacility] = useState('All');

  const needle = q.trim().toLowerCase();
  const destinations = useMemo(() => {
    const list = allDestinations.filter(
      (d) =>
        (scope === 'All' || d.scope === scope) &&
        (cat === 'All' || d.categories.includes(cat as Destination['categories'][number])) &&
        (!needle || [d.name, d.country, d.state].some((x) => x.toLowerCase().includes(needle)))
    );
    return list.sort((a, b) => (sort === 'A–Z' ? a.name.localeCompare(b.name) : b.popularity - a.popularity));
  }, [allDestinations, needle, scope, cat, sort]);

  const resorts = useMemo(() => {
    const list = allResorts.filter((r) => {
      const d = allDestinations.find((x) => x.id === r.destinationId) || destinationById(r.destinationId);
      return (
        (facility === 'All' || r.facilities.includes(facility)) &&
        (scope === 'All' || d?.scope === scope) &&
        (!needle || [r.name, r.location, d?.name || '', d?.country || '', d?.state || ''].some((x) => x.toLowerCase().includes(needle)))
      );
    });
    return list.sort((a, b) =>
      sort === 'A–Z'
        ? a.name.localeCompare(b.name)
        : (allDestinations.find((x) => x.id === b.destinationId)?.popularity || 0) - (allDestinations.find((x) => x.id === a.destinationId)?.popularity || 0)
    );
  }, [allResorts, allDestinations, needle, facility, scope, sort]);

  const shortcuts = [
    { icon: ICONS.heart, label: 'Wishlist', go: () => navigate('Wishlist') },
    { icon: ICONS.history, label: 'Recently viewed', go: () => navigate('RecentlyViewed') },
    { icon: ICONS.tips, label: 'Travel guide', go: () => navigate('TravelGuide') },
    { icon: ICONS.offer, label: 'Offers', go: () => navigate('Offers') },
  ];

  const catalogueLinks = [
    { icon: '📚', label: 'All Catalogues', go: () => navigate('Catalogues') },
    { icon: '🏛️', label: 'Historical (50)', go: () => navigate('HistoricalCatalogue') },
    { icon: '🎢', label: 'Kids (38)', go: () => navigate('KidsCatalogue') },
    { icon: '🐅', label: 'Wildlife', go: () => navigate('WildlifeCatalogue') },
    { icon: '🏨', label: 'Brands', go: () => navigate('AffiliatedBrands') },
  ];

  return (
    <Screen title={t('explore')} subtitle="Destinations & partner resorts" back={null}>
      <Field value={q} onChangeText={setQ} placeholder={`${ICONS.search}  ${t('search')}`} returnKeyType="search" />
      <View style={st.segment}>
        {['Destinations', 'Resorts'].map((m) => (
          <TouchableOpacity key={m} onPress={() => setMode(m)} style={[st.segBtn, mode === m && st.segActive]}>
            <Text style={[st.segText, mode === m && { color: C.white }]}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={S.row}>
        {shortcuts.map((s) => (
          <TouchableOpacity key={s.label} onPress={s.go} style={st.shortcut}>
            <Text style={{ fontSize: 16 }}>{s.icon}</Text>
            <Text style={st.shortcutText} numberOfLines={1}>
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {catalogueLinks.map((c) => (
          <TouchableOpacity
            key={c.label}
            onPress={c.go}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
              backgroundColor: C.primarySoft,
              borderWidth: 1,
              borderColor: C.primaryBorder,
            }}
          >
            <Text style={{ fontSize: 13 }}>{c.icon}</Text>
            <Text style={{ fontSize: 12, fontWeight: '800', color: C.primaryDark }}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ChipRow options={['All', 'Domestic', 'International']} value={scope} onChange={setScope} />
      {mode === 'Destinations' ? (
        <ChipRow options={['All', ...DESTINATION_CATEGORIES]} value={cat} onChange={setCat} />
      ) : (
        <ChipRow options={['All', ...FACILITIES]} value={facility} onChange={setFacility} />
      )}
      <View style={S.between}>
        <Text style={S.small}>{mode === 'Destinations' ? `${destinations.length} destination(s)` : `${resorts.length} resort(s)`}</Text>
        <View style={S.row}>
          <Text style={S.small}>Sort:</Text>
          {['Popularity', 'A–Z'].map((s) => (
            <TouchableOpacity key={s} onPress={() => setSort(s)}>
              <Text style={[S.small, { fontWeight: '800', color: sort === s ? C.primary : C.muted }]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      {mode === 'Destinations' ? (
        destinations.length ? (
          destinations.map((d) => <DestinationCard key={d.id} d={d} />)
        ) : (
          <Empty icon={ICONS.search} title="No destinations found" body="Try a different search or clear the filters." />
        )
      ) : resorts.length ? (
        resorts.map((r) => <ResortCard key={r.id} r={r} />)
      ) : (
        <Empty icon={ICONS.search} title="No resorts found" body="Try a different search or facility filter." />
      )}
    </Screen>
  );
}

export function DestinationDetailScreen({ params }: { params?: any }) {
  const { addRecent, wish, toggleWish, navigate, destinations, resorts: allResorts } = useApp();
  const d = destinations.find((x) => x.id === params?.id) || destinationById(params?.id);
  const [weather, setWeather] = useState<{ temp: number; code: number; max: number; min: number } | null | 'loading'>('loading');

  useEffect(() => {
    if (!d) return;
    addRecent('destinations', d.id);
    let alive = true;
    fetchWeather(d.lat, d.lon).then((w) => alive && setWeather(w));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d?.id]);

  if (!d)
    return (
      <Screen title="Destination">
        <Empty title="Destination not found" />
      </Screen>
    );

  const resorts = allResorts.filter((r) => r.destinationId === d.id);
  const itin = itineraryFor(d.id);
  const loc = d.state === d.country ? d.country : `${d.state}, ${d.country}`;

  return (
    <Screen
      title={d.name}
      subtitle={loc}
      right={<HeartButton active={wish.destinations.includes(d.id)} onPress={() => toggleWish('destinations', d.id)} />}
      footer={
        <View style={S.row}>
          <Button title="Explore resorts" variant="secondary" onPress={() => navigate('ResortList', { destinationId: d.id })} style={{ flex: 1 }} />
          <Button title="Book a holiday here" onPress={() => navigate('Booking', { destinationId: d.id })} style={{ flex: 1 }} />
        </View>
      }
    >
      <Image source={d.image} style={st.hero} />
      <View style={S.wrap}>
        <Badge text={d.scope} tone={d.scope === 'International' ? 'purple' : 'green'} />
        {d.categories.map((c) => (
          <Badge key={c} text={c} tone="gray" />
        ))}
      </View>
      {d.memberOffer ? <Notice tone="amber" text={`${ICONS.offer} Member offer: ${d.memberOffer}`} /> : null}

      <Section title="Overview">
        <Text style={S.body}>{d.overview}</Text>
      </Section>

      <Section title="Gallery">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {d.gallery.map((g, i) => (
            <Image key={i} source={g} style={st.galleryImg} />
          ))}
        </ScrollView>
        <Button title={`Watch ${d.name} travel videos`} icon={ICONS.video} variant="outline" small onPress={() => open(`https://www.youtube.com/results?search_query=${encodeURIComponent(`${d.name} ${d.country} travel guide`)}`)} />
      </Section>

      <Card>
        <View style={S.between}>
          <Text style={S.h3}>{ICONS.sun} Weather now</Text>
          <Text style={S.small}>via Open-Meteo</Text>
        </View>
        {weather === 'loading' ? (
          <Text style={S.body}>Loading live weather…</Text>
        ) : weather ? (
          <Text style={S.body}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: C.ink }}>{Math.round(weather.temp)}°C </Text>
            {weatherLabel(weather.code)} · High {Math.round(weather.max)}° / Low {Math.round(weather.min)}°
          </Text>
        ) : (
          <Text style={S.body}>Weather is unavailable right now (check your internet connection).</Text>
        )}
        <KV k="Best time to visit" v={d.bestTime} />
      </Card>

      <Section title="Tourist attractions">
        <Card>
          {d.attractions.map((a) => (
            <Bullet key={a} text={a} icon={ICONS.pin} />
          ))}
        </Card>
      </Section>

      {itin ? (
        <Section title="Nearby attractions & timings">
          {itin.zones.map((z) => (
            <Card key={z.title}>
              <Text style={S.h3}>{z.title}</Text>
              {z.spots.map((s) => (
                <View key={s.id} style={st.spot}>
                  <Text style={[S.h3, { fontSize: 13.5 }]}>{s.name}</Text>
                  <Text style={{ fontSize: 11, color: C.primary, fontWeight: '700' }}>
                    {s.distanceKm} · {s.openTime} – {s.closeTime}
                  </Text>
                  <Text style={S.small}>{s.highlights}</Text>
                </View>
              ))}
            </Card>
          ))}
          <Card>
            <KV k="Families" v={itin.familySeason} />
            <KV k="Friends & groups" v={itin.bachelorSeason} />
          </Card>
        </Section>
      ) : null}

      <Section title="Travel information">
        <Card>
          {d.travelInfo.map((x) => (
            <Bullet key={x} text={x} icon={ICONS.info} />
          ))}
          <Button title="Open in Google Maps" icon={ICONS.map} variant="secondary" small onPress={() => open(mapsUrl(`${d.name}, ${d.country}`))} style={{ marginTop: 8 }} />
        </Card>
      </Section>

      <Section title={`Available resorts (${resorts.length})`}>
        {resorts.length ? resorts.map((r) => <ResortCard key={r.id} r={r} />) : <Empty title="No partner resorts listed yet" body="Submit an enquiry and our desk will suggest options." />}
      </Section>
    </Screen>
  );
}

export function ResortListScreen({ params }: { params?: any }) {
  const { destinations, resorts } = useApp();
  const dest = destinations.find((d) => d.id === params?.destinationId) || destinationById(params?.destinationId);
  const [facility, setFacility] = useState('All');
  const list = resorts.filter((r) => (!dest || r.destinationId === dest.id) && (facility === 'All' || r.facilities.includes(facility)));
  return (
    <Screen title={dest ? `Resorts in ${dest.name}` : 'Resort directory'} subtitle={`${list.length} partner propert${list.length === 1 ? 'y' : 'ies'}`}>
      <ChipRow options={['All', ...FACILITIES]} value={facility} onChange={setFacility} />
      {list.length ? list.map((r) => <ResortCard key={r.id} r={r} />) : <Empty icon={ICONS.search} title="No resorts match this filter" />}
    </Screen>
  );
}

export function ResortDetailScreen({ params }: { params?: any }) {
  const { addRecent, wish, toggleWish, navigate, resorts, destinations } = useApp();
  const r = resorts.find((x) => x.id === params?.id) || resortById(params?.id);
  const [roomId, setRoomId] = useState(r?.rooms[0]?.id || '');
  const [checkIn, setCheckIn] = useState(addDays(todayISO(), 30));
  const [checkOut, setCheckOut] = useState(addDays(todayISO(), 33));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  useEffect(() => {
    if (r) addRecent('resorts', r.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r?.id]);

  if (!r)
    return (
      <Screen title="Resort">
        <Empty title="Resort not found" />
      </Screen>
    );

  const dest = destinations.find((d) => d.id === r.destinationId) || destinationById(r.destinationId);
  const datesOk = isValidISO(checkIn) && isValidISO(checkOut) && nightsBetween(checkIn, checkOut) > 0 && checkIn >= todayISO();
  const room = r.rooms.find((x) => x.id === roomId) || r.rooms[0];

  return (
    <Screen title={r.name} subtitle={r.location} right={<HeartButton active={wish.resorts.includes(r.id)} onPress={() => toggleWish('resorts', r.id)} />}>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {r.gallery.map((g, i) => (
          <Image key={i} source={g} style={st.resortGallery} />
        ))}
      </ScrollView>
      <View style={S.wrap}>
        <Badge text={r.category} tone="green" />
        <Badge text={`${r.stars}★`} tone="amber" />
        {dest ? <Badge text={dest.name} tone="gray" /> : null}
      </View>

      <Section title="Overview">
        <Text style={S.body}>{r.overview}</Text>
      </Section>

      <Section title="Amenities & facilities">
        <Card>
          <View style={S.wrap}>
            {r.amenities.map((a) => (
              <Badge key={a} text={`✓ ${a}`} tone="green" />
            ))}
          </View>
        </Card>
      </Section>

      <Section title="Room categories">
        {r.rooms.map((rm) => (
          <Card key={rm.id} onPress={() => setRoomId(rm.id)} style={rm.id === roomId ? { borderColor: C.primary, borderWidth: 1.5 } : undefined}>
            <View style={S.between}>
              <Text style={S.h3}>{rm.type}</Text>
              {rm.id === roomId ? <Badge text="Selected" tone="green" /> : null}
            </View>
            <KV k="Occupancy" v={rm.occupancy} />
            <KV k="Beds" v={rm.beds} />
            <KV k="Meals" v={rm.meals} />
            <KV k="Additional charges" v={rm.extraCharges} />
            <Text style={S.small}>{rm.amenities.join(' · ')}</Text>
          </Card>
        ))}
      </Section>

      <Section title="Nearby attractions">
        <Card>
          {r.nearby.map((n) => (
            <Bullet key={n} text={n} icon={ICONS.pin} />
          ))}
        </Card>
      </Section>

      <Section title="Location & contact">
        <Card>
          <KV k="Address" v={r.location} />
          <KV k="Reservations" v={r.contact} />
          <KV k="Member eligibility" v={r.eligiblePlans} />
          <View style={[S.row, { marginTop: 6 }]}>
            <Button title="Map" icon={ICONS.map} variant="secondary" small onPress={() => open(mapsUrl(`${r.name}, ${r.location}`))} style={{ flex: 1 }} />
            <Button title="Call" icon={ICONS.phone} variant="outline" small onPress={() => open(`tel:${r.contact.replace(/\s/g, '')}`)} style={{ flex: 1 }} />
          </View>
        </Card>
      </Section>

      <Section title="Check availability">
        <Card>
          {!r.liveInventory ? (
            <Notice
              tone="amber"
              text="Live room inventory is not connected for this resort yet. Your dates are sent to our reservation desk as a booking request — availability is confirmed by our team, never shown automatically."
            />
          ) : null}
          <View style={S.row}>
            <View style={{ flex: 1 }}>
              <Field label="CHECK-IN" value={checkIn} onChangeText={setCheckIn} placeholder="YYYY-MM-DD" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="CHECK-OUT" value={checkOut} onChangeText={setCheckOut} placeholder="YYYY-MM-DD" />
            </View>
          </View>
          {!datesOk ? <Text style={{ color: C.accent, fontSize: 11, fontWeight: '600' }}>Enter valid future dates (YYYY-MM-DD) with check-out after check-in.</Text> : <Text style={S.small}>{nightsBetween(checkIn, checkOut)} night(s) · {room?.type}</Text>}
          <Stepper label="Adults" value={adults} onChange={setAdults} min={1} max={8} />
          <Stepper label="Children" value={children} onChange={setChildren} min={0} max={6} />
          <Button
            title={r.liveInventory ? 'Check availability' : 'Submit booking enquiry'}
            disabled={!datesOk}
            onPress={() => navigate('Booking', { destinationId: r.destinationId, resortId: r.id, roomId: room?.id, checkIn, checkOut, adults, children })}
            style={{ marginTop: 6 }}
          />
        </Card>
      </Section>
    </Screen>
  );
}

export function WishlistScreen(_: { params?: any }) {
  const { wish, toggleWish, navigate, setTab } = useApp();
  const dests = wish.destinations.map((id) => destinationById(id)).filter((x): x is Destination => !!x);
  const resorts = wish.resorts.map((id) => resortById(id)).filter((x): x is Resort => !!x);
  return (
    <Screen title="My wishlist" subtitle={`${dests.length + resorts.length} saved`}>
      {dests.length + resorts.length === 0 ? (
        <Empty icon={ICONS.heartOutline} title="Your wishlist is empty" body="Tap the heart on any destination or resort to save it here." action="Explore destinations" onAction={() => setTab('explore')} />
      ) : null}
      {dests.length ? (
        <Section title="Saved destinations">
          {dests.map((d) => (
            <SavedRow key={d.id} image={d.image} title={d.name} sub={`${d.state}, ${d.country}`} onPress={() => navigate('DestinationDetail', { id: d.id })} onRemove={() => toggleWish('destinations', d.id)} />
          ))}
        </Section>
      ) : null}
      {resorts.length ? (
        <Section title="Saved resorts">
          {resorts.map((r) => (
            <SavedRow key={r.id} image={r.image} title={r.name} sub={r.location} onPress={() => navigate('ResortDetail', { id: r.id })} onRemove={() => toggleWish('resorts', r.id)} />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}

function SavedRow({ image, title, sub, onPress, onRemove }: { image: any; title: string; sub: string; onPress: () => void; onRemove?: () => void }) {
  return (
    <Card onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 }}>
      <Image source={image} style={{ width: 64, height: 64, borderRadius: 12 }} />
      <View style={{ flex: 1 }}>
        <Text style={S.h3} numberOfLines={1}>
          {title}
        </Text>
        <Text style={S.small}>{sub}</Text>
      </View>
      {onRemove ? (
        <TouchableOpacity onPress={onRemove} hitSlop={10} accessibilityLabel="Remove">
          <Text style={{ color: C.accent, fontWeight: '800', fontSize: 12 }}>Remove</Text>
        </TouchableOpacity>
      ) : (
        <Text style={{ fontSize: 22, color: '#9CA3AF' }}>{ICONS.chevron}</Text>
      )}
    </Card>
  );
}

export function RecentlyViewedScreen(_: { params?: any }) {
  const { recent, navigate } = useApp();
  const dests = recent.destinations.map((id) => destinationById(id)).filter((x): x is Destination => !!x);
  const resorts = recent.resorts.map((id) => resortById(id)).filter((x): x is Resort => !!x);
  return (
    <Screen title="Recently viewed">
      {dests.length + resorts.length === 0 ? <Empty icon={ICONS.history} title="Nothing viewed yet" body="Destinations and resorts you open will appear here." /> : null}
      {dests.length ? (
        <Section title="Destinations">
          {dests.map((d) => (
            <SavedRow key={d.id} image={d.image} title={d.name} sub={`${d.state}, ${d.country}`} onPress={() => navigate('DestinationDetail', { id: d.id })} />
          ))}
        </Section>
      ) : null}
      {resorts.length ? (
        <Section title="Resorts">
          {resorts.map((r) => (
            <SavedRow key={r.id} image={r.image} title={r.name} sub={r.location} onPress={() => navigate('ResortDetail', { id: r.id })} />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}

export function TravelGuideScreen(_: { params?: any }) {
  const { navigate } = useApp();
  return (
    <Screen title="Travel guide" subtitle="Tips, guides & recommendations">
      <Section title="Travel tips">
        {TRAVEL_TIPS.map((tip) => (
          <Card key={tip.title} style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ fontSize: 18 }}>{ICONS.tips}</Text>
            <View style={{ flex: 1 }}>
              <Text style={S.h3}>{tip.title}</Text>
              <Text style={S.body}>{tip.body}</Text>
            </View>
          </Card>
        ))}
      </Section>
      <Section title="Destination guides">
        {DESTINATIONS.map((d) => (
          <Card key={d.id} onPress={() => navigate('DestinationDetail', { id: d.id })} style={{ flexDirection: 'row', gap: 12, padding: 10 }}>
            <Image source={d.image} style={{ width: 64, height: 64, borderRadius: 12 }} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={S.h3}>{d.name}</Text>
              <Text style={S.small}>Best time: {d.bestTime}</Text>
              <Text style={S.small} numberOfLines={1}>
                Must see: {d.attractions.slice(0, 3).join(', ')}
              </Text>
            </View>
          </Card>
        ))}
      </Section>
    </Screen>
  );
}

const st = StyleSheet.create({
  listImg: { width: '100%', height: 150 },
  heart: { position: 'absolute', top: 10, right: 10, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  scopeTag: { position: 'absolute', top: 12, left: 12 },
  segment: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 12, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  segActive: { backgroundColor: C.primary },
  segText: { fontSize: 13, fontWeight: '800', color: C.sub },
  shortcut: { flex: 1, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingVertical: 8, alignItems: 'center', gap: 2 },
  shortcutText: { fontSize: 10.5, fontWeight: '800', color: C.text },
  hero: { width: '100%', height: 200, borderRadius: 18 },
  galleryImg: { width: 180, height: 120, borderRadius: 14 },
  resortGallery: { width: 300, height: 190, borderRadius: 16 },
  spot: { backgroundColor: '#F9FAFB', padding: 10, borderRadius: 12, borderWidth: 1, borderColor: C.border, gap: 2, marginTop: 6 },
});
