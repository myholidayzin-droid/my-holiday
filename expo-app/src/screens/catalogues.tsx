import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { Badge, Bullet, Card, ChipRow, Empty, Field, ICONS, KV, ListRow, Notice, Screen, Section, Stat } from '../components/ui';
import { C, S } from '../theme';
import { EXPO_AFFILIATED_BRANDS } from '../data/appData';
import {
  BROCHURE_CATEGORIES,
  CatalogueItinerary,
  FAMILY_GUIDE_NOTES,
  FAMILY_ITINERARIES,
  GLOBAL_COVERAGE,
  HERITAGE_ITINERARIES,
  HERITAGE_NOTES,
  HISTORICAL_INDIA,
  HISTORICAL_INTL,
  INDIA_REGION_TARGETS,
  KIDS_INDIA,
  KIDS_INTL,
  WILDLIFE_CATEGORIES,
  WILDLIFE_INDIA,
  WILDLIFE_INTL,
  WILDLIFE_STATS,
} from '../data/catalogues';

function ItineraryCard({ it }: { it: CatalogueItinerary }) {
  return (
    <Card style={{ gap: 6 }}>
      <View style={S.between}>
        <Text style={[S.h3, { flex: 1 }]}>{it.title}</Text>
        <Badge text={it.scope} tone={it.scope === 'India' ? 'green' : 'blue'} />
      </View>
      <Text style={{ color: C.primary, fontSize: 12, fontWeight: '800' }}>{it.duration}</Text>
      <View style={{ gap: 4, marginTop: 2 }}>
        {it.days.map((d) => (
          <Bullet key={d} icon="•" text={d} />
        ))}
      </View>
    </Card>
  );
}

// ---------- Hub ----------
export function CataloguesHubScreen(_: { params?: any }) {
  const { navigate } = useApp();
  return (
    <Screen title="Travel catalogues" subtitle="Heritage, kids, wildlife & global guides">
      <Notice text="Explore My Holidayz's curated starter catalogues across 195 countries. Contact our reservation desk to tailor any route to your membership." />
      <Card>
        <ListRow
          icon="🏛️"
          title="Historical Destinations (50)"
          subtitle="25 India · 25 International · 4 Heritage Itineraries"
          onPress={() => navigate('HistoricalCatalogue')}
        />
        <ListRow
          icon="🎢"
          title="Kids Dream Destinations (38)"
          subtitle="18 India · 20 International · 5 Family Itineraries"
          onPress={() => navigate('KidsCatalogue')}
        />
        <ListRow
          icon="🐅"
          title="Wildlife Tourism Hub"
          subtitle="12 Indian Parks · 16 Countries · 8 Safari Categories"
          onPress={() => navigate('WildlifeCatalogue')}
        />
        <ListRow
          icon="🌍"
          title="Global & India Regions"
          subtitle="10 Holiday Categories · 165 India Plan · 195 Countries"
          onPress={() => navigate('GlobalRegions')}
        />
        <ListRow
          icon="🏨"
          title="Affiliated Hospitality Brands"
          subtitle="6 partner groups · 1,000+ 3★ & 4★ resorts"
          onPress={() => navigate('AffiliatedBrands')}
        />
      </Card>
    </Screen>
  );
}

// ---------- Historical ----------
export function HistoricalCatalogueScreen(_: { params?: any }) {
  const { navigate } = useApp();
  const [tab, setTab] = useState('India (25)');
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();

  const india = useMemo(
    () => HISTORICAL_INDIA.filter((x) => !needle || `${x.name} ${x.location} ${x.summary}`.toLowerCase().includes(needle)),
    [needle]
  );
  const intl = useMemo(
    () => HISTORICAL_INTL.filter((x) => !needle || `${x.name} ${x.location} ${x.summary}`.toLowerCase().includes(needle)),
    [needle]
  );

  return (
    <Screen title="Historical destinations" subtitle="India & international heritage catalogue">
      <ChipRow options={['India (25)', 'International (25)', 'Itineraries (4)']} value={tab} onChange={setTab} scroll={false} />
      {tab !== 'Itineraries (4)' ? (
        <Field value={q} onChangeText={setQ} placeholder={`${ICONS.search} Search heritage places…`} />
      ) : null}

      {tab === 'Itineraries (4)' ? (
        <>
          {HERITAGE_ITINERARIES.map((it) => (
            <ItineraryCard key={it.id} it={it} />
          ))}
          <Section title="Important travel notes">
            <Card>
              {HERITAGE_NOTES.map((n) => (
                <Bullet key={n} icon="•" text={n} />
              ))}
            </Card>
          </Section>
        </>
      ) : (
        (tab === 'India (25)' ? india : intl).length ? (
          (tab === 'India (25)' ? india : intl).map((item, i) => (
            <Card key={item.id} style={{ gap: 4 }}>
              <View style={S.between}>
                <Text style={[S.h3, { flex: 1 }]}>
                  {i + 1}. {item.name}
                </Text>
                <Badge text={tab.startsWith('India') ? 'India' : 'Intl'} tone={tab.startsWith('India') ? 'green' : 'blue'} />
              </View>
              <Text style={{ color: C.primaryDark, fontSize: 12, fontWeight: '700' }}>📍 {item.location}</Text>
              <Text style={S.body}>{item.summary}</Text>
              <Text style={S.small}>Best season: {item.season}</Text>
            </Card>
          ))
        ) : (
          <Empty icon={ICONS.search} title="No matching heritage places" />
        )
      )}

      <Card style={{ gap: 8 }}>
        <Text style={S.small}>Want a custom heritage package built from these routes?</Text>
        <ListRow icon={ICONS.support} title="Ask reservation desk" onPress={() => navigate('Support')} />
      </Card>
    </Screen>
  );
}

// ---------- Kids Dream ----------
export function KidsCatalogueScreen(_: { params?: any }) {
  const { navigate } = useApp();
  const [tab, setTab] = useState('India (18)');
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();

  const india = useMemo(
    () => KIDS_INDIA.filter((x) => !needle || `${x.name} ${x.location} ${x.summary}`.toLowerCase().includes(needle)),
    [needle]
  );
  const intl = useMemo(
    () => KIDS_INTL.filter((x) => !needle || `${x.name} ${x.location} ${x.summary}`.toLowerCase().includes(needle)),
    [needle]
  );

  return (
    <Screen title="Kids dream destinations" subtitle="India & international family catalogue">
      <ChipRow options={['India (18)', 'International (20)', 'Itineraries (5)']} value={tab} onChange={setTab} scroll={false} />
      {tab !== 'Itineraries (5)' ? (
        <Field value={q} onChangeText={setQ} placeholder={`${ICONS.search} Search family destinations…`} />
      ) : null}

      {tab === 'Itineraries (5)' ? (
        <>
          {FAMILY_ITINERARIES.map((it) => (
            <ItineraryCard key={it.id} it={it} />
          ))}
          <Section title="Budget & safety guide">
            <Card>
              {FAMILY_GUIDE_NOTES.map((n) => (
                <Bullet key={n} icon="•" text={n} />
              ))}
            </Card>
          </Section>
        </>
      ) : (
        (tab === 'India (18)' ? india : intl).length ? (
          (tab === 'India (18)' ? india : intl).map((item, i) => (
            <Card key={item.id} style={{ gap: 5 }}>
              <View style={S.between}>
                <Text style={[S.h3, { flex: 1 }]}>
                  {i + 1}. {item.name}
                </Text>
                <Badge text={item.budget} tone="amber" />
              </View>
              <Text style={{ color: C.primaryDark, fontSize: 12, fontWeight: '700' }}>📍 {item.location}</Text>
              <Text style={S.body}>{item.summary}</Text>
              <View style={S.wrap}>
                <Badge text={`Age: ${item.age}`} tone="blue" />
                <Badge text={`Stay: ${item.stay}`} tone="green" />
              </View>
            </Card>
          ))
        ) : (
          <Empty icon={ICONS.search} title="No matching family places" />
        )
      )}

      <Card style={{ gap: 8 }}>
        <Text style={S.small}>Confirm age/height rules and child policies with our desk before booking.</Text>
        <ListRow icon={ICONS.support} title="Plan a family holiday" onPress={() => navigate('Support')} />
      </Card>
    </Screen>
  );
}

// ---------- Wildlife ----------
export function WildlifeCatalogueScreen(_: { params?: any }) {
  const [tab, setTab] = useState('India (12)');
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();

  const india = useMemo(
    () => WILDLIFE_INDIA.filter((x) => !needle || `${x.name} ${x.state}`.toLowerCase().includes(needle)),
    [needle]
  );
  const intl = useMemo(
    () => WILDLIFE_INTL.filter((x) => !needle || `${x.country} ${x.parks}`.toLowerCase().includes(needle)),
    [needle]
  );

  return (
    <Screen title="Wildlife tourism" subtitle="India & global safari catalogue">
      <View style={S.wrap}>
        {WILDLIFE_STATS.slice(0, 3).map((st) => (
          <Stat key={st.label} label={st.label} value={st.value} color={C.primary} />
        ))}
      </View>
      <View style={S.row}>
        {WILDLIFE_STATS.slice(3).map((st) => (
          <Stat key={st.label} label={st.label} value={st.value} color={C.amber} />
        ))}
      </View>
      <Text style={S.small}>Note: Indian wildlife reserve categories overlap and are not added together as unique destinations.</Text>

      <ChipRow options={['India (12)', 'International (16)', 'Categories (8)']} value={tab} onChange={setTab} scroll={false} />
      {tab !== 'Categories (8)' ? (
        <Field value={q} onChangeText={setQ} placeholder={`${ICONS.search} Search parks or countries…`} />
      ) : null}

      {tab === 'India (12)' ? (
        india.length ? (
          <Card>
            {india.map((p, i) => (
              <ListRow key={p.name} icon="🐾" title={`${i + 1}. ${p.name}`} subtitle={p.state} />
            ))}
          </Card>
        ) : (
          <Empty icon={ICONS.search} title="No matching Indian parks" />
        )
      ) : tab === 'International (16)' ? (
        intl.length ? (
          <Card>
            {intl.map((c) => (
              <KV key={c.country} k={c.country} v={c.parks} bold />
            ))}
          </Card>
        ) : (
          <Empty icon={ICONS.search} title="No matching wildlife countries" />
        )
      ) : (
        <Card>
          {WILDLIFE_CATEGORIES.map((c) => (
            <Bullet key={c} icon="🌿" text={c} />
          ))}
        </Card>
      )}
    </Screen>
  );
}

// ---------- Global & India Regions ----------
export function GlobalRegionsScreen(_: { params?: any }) {
  const totalIndia = INDIA_REGION_TARGETS.reduce((sum, x) => sum + x.count, 0);
  const totalCountries = GLOBAL_COVERAGE.reduce((sum, x) => sum + x.countries, 0);
  return (
    <Screen title="Global & India regions" subtitle="Master holiday coverage guide">
      <View style={S.row}>
        <Stat label="Countries" value={totalCountries} color={C.primary} />
        <Stat label="Continents" value={7} color={C.blue} />
        <Stat label="India plan" value={totalIndia} color={C.amber} />
      </View>

      <Section title="10 brochure holiday categories">
        <Card>
          {BROCHURE_CATEGORIES.map((c, i) => (
            <Bullet key={c} icon={`${i + 1}.`} text={c} />
          ))}
        </Card>
      </Section>

      <Section title="India regional breakdown (165 destinations)">
        <Card>
          {INDIA_REGION_TARGETS.map((r) => (
            <KV key={r.region} k={r.region} v={`${r.count} destinations`} bold />
          ))}
          <View style={S.divider} />
          <KV k="Total planned" v={`${totalIndia} destinations`} bold />
        </Card>
      </Section>

      <Section title="Global coverage by continent">
        <Card>
          {GLOBAL_COVERAGE.map((g) => (
            <KV key={g.continent} k={g.continent} v={`${g.countries} countries (approx.)`} bold />
          ))}
          <View style={S.divider} />
          <KV k="Total UN countries" v="195 (193 member + 2 observer)" bold />
        </Card>
      </Section>
    </Screen>
  );
}

// ---------- Affiliated Hospitality Brands ----------
export function AffiliatedBrandsScreen(_: { params?: any }) {
  return (
    <Screen title="Affiliated hospitality brands" subtitle="3★ & 4★ partner hotel groups">
      <Notice text="1,000+ affiliated 3★ and 4★ resorts and hotels across 195 countries. Availability varies by membership tier and travel dates." />
      {EXPO_AFFILIATED_BRANDS.map((b) => (
        <Card key={b.name} style={{ gap: 4 }}>
          <View style={S.between}>
            <Text style={[S.h3, { flex: 1 }]}>{b.name}</Text>
            <Badge text={b.tier} tone="green" />
          </View>
          <Text style={S.body}>
            {b.count} · {b.places}
          </Text>
        </Card>
      ))}
    </Screen>
  );
}
