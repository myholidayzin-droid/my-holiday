export interface ExpoMembershipPlan {
  id: string;
  name: string;
  tierColor: 'red' | 'purple';
  tenure: string;
  coverage: string;
  price: string;
  amc: string;
  highlights: string[];
}

export interface ExpoSightseeingSpot {
  id: string;
  name: string;
  distanceKm: string;
  openTime: string;
  closeTime: string;
  highlights: string;
}

export interface ExpoItineraryGuide {
  id: string;
  destination: string;
  region: string;
  bestTime: string;
  bachelorSeason: string;
  familySeason: string;
  activities: string[];
  zones: {
    title: string;
    spots: ExpoSightseeingSpot[];
  }[];
}

export const EXPO_PLANS: ExpoMembershipPlan[] = [
  {
    id: 'red-5',
    name: 'Red Membership (5 Years)',
    tierColor: 'red',
    tenure: '5 Years · 7 Nights/Year',
    coverage: 'India & Asia',
    price: '₹4,99,999',
    amc: 'AMC: ₹24,999 + GST',
    highlights: ['35 Total Nights', '2 Adults + 2 Kids', 'Complimentary Breakfast', 'Unutilized Nights Rollover']
  },
  {
    id: 'red-10',
    name: 'Red Membership (10 Years)',
    tierColor: 'red',
    tenure: '10 Years · 7 Nights/Year',
    coverage: 'India & Asia',
    price: '₹8,99,999',
    amc: 'AMC: ₹24,999 + GST',
    highlights: ['70 Total Nights', 'Tariff Lock for 10 Years', 'Complimentary Breakfast', 'Authorized Guest Gifting']
  },
  {
    id: 'purple-5',
    name: 'Purple Membership (5 Years)',
    tierColor: 'purple',
    tenure: '5 Years · 7 Nights/Year',
    coverage: 'India & International (195 Countries)',
    price: '₹7,99,999',
    amc: 'AMC: ₹24,999 + GST',
    highlights: ['35 Total Nights Worldwide', '1,000+ Partner Resorts', 'Priority Reservation Desk', 'Complimentary Breakfast']
  },
  {
    id: 'purple-10',
    name: 'Purple Membership (10 Years)',
    tierColor: 'purple',
    tenure: '10 Years · 7 Nights/Year',
    coverage: 'India & International (195 Countries)',
    price: '₹13,99,999',
    amc: 'AMC: ₹39,999 + GST',
    highlights: ['70 Total Nights Worldwide', 'Flagship Global Access', 'VIP Concierge Support', 'Family Gifting Rights']
  }
];

export const EXPO_AFFILIATED_BRANDS = [
  { name: 'Partner Club Escapes', tier: '3 & 4-Star', count: '86+ Resorts', places: 'Coorg, Munnar, Ooty, Wayanad, Goa' },
  { name: 'ITC & WelcomHeritage', tier: '4-Star Heritage', count: '95+ Properties', places: 'Jaipur, Jim Corbett, Shimla' },
  { name: 'Radisson & Country Inn', tier: '4-Star Resort', count: '140+ Properties', places: 'Manali, Udaipur, Phuket' },
  { name: 'Wyndham & Ramada Worldwide', tier: '4-Star Plus', count: '220+ Properties', places: 'Dubai, Bali, Singapore, Goa' },
  { name: 'Accor, Novotel & Mercure', tier: '4-Star Resort', count: '130+ Properties', places: 'Maldives, Bali, Kerala, Goa' },
  { name: 'Lemon Tree & Aurika Hotels', tier: '3 & 4-Star', count: '90+ Properties', places: 'Andaman, Udaipur, Coorg' }
];

export const EXPO_ITINERARIES: ExpoItineraryGuide[] = [
  {
    id: 'bangalore',
    destination: 'Bangalore',
    region: 'Karnataka, India',
    bestTime: 'October to February (16°C–28°C)',
    bachelorSeason: 'Sep – Feb: Nandi Hills sunrise rides, Skandagiri night trek & Indiranagar.',
    familySeason: 'Oct – Mar: Lalbagh Garden, Bannerghatta Safari, Bangalore Palace & Wonderla.',
    activities: ['Jungle Safari', 'Botanical Walks', 'Nandi Hills Sunrise', 'Planetarium', 'Wonderla Rides'],
    zones: [
      {
        title: 'Central Heritage, Safari & Nandi Hills',
        spots: [
          {
            id: 'blr-1',
            name: 'Lalbagh Botanical Garden',
            distanceKm: '4 km from City Centre',
            openTime: '06:00 AM',
            closeTime: '07:00 PM',
            highlights: 'Victorian Glass House, 1,800+ tropical plant species & Lalbagh Lake.'
          },
          {
            id: 'blr-2',
            name: 'Bangalore Palace',
            distanceKm: '5.5 km from City Centre',
            openTime: '10:00 AM',
            closeTime: '05:30 PM',
            highlights: '1887 Tudor-style Wadiyar palace & royal museum grounds.'
          },
          {
            id: 'blr-3',
            name: 'Bannerghatta Biological Park & Safari',
            distanceKm: '23 km from City Centre',
            openTime: '09:30 AM',
            closeTime: '05:00 PM (Closed Tue)',
            highlights: 'Lion, Tiger & Bear Safari + Butterfly Conservatory.'
          },
          {
            id: 'blr-4',
            name: 'Nandi Hills Sunrise Point',
            distanceKm: '61 km from City Centre',
            openTime: '06:00 AM',
            closeTime: '10:00 PM',
            highlights: 'Sunrise above cloud cover, Tipu’s Drop & hilltop cycling.'
          }
        ]
      }
    ]
  },
  {
    id: 'goa',
    destination: 'Goa',
    region: 'Goa, India',
    bestTime: 'November to February (22°C–32°C)',
    bachelorSeason: 'Nov – Feb: North Goa (Baga, Anjuna, Vagator), water sports & sunset forts.',
    familySeason: 'Oct – Mar: South Goa (Varca, Palolem), dolphin cruises, Old Goa & Dudhsagar.',
    activities: ['Parasailing & Jet Ski', 'Scuba Diving', 'Mandovi Cruise', 'Dudhsagar Jeep Safari', 'Spice Farm'],
    zones: [
      {
        title: 'North Goa: Forts & Beaches',
        spots: [
          {
            id: 'goa-1',
            name: 'Fort Aguada & Lighthouse',
            distanceKm: '15 km from Panaji',
            openTime: '09:30 AM',
            closeTime: '06:00 PM',
            highlights: '17th-century Portuguese sea fort overlooking Arabian Sea.'
          },
          {
            id: 'goa-2',
            name: 'Calangute & Baga Beach',
            distanceKm: '16 km from Panaji',
            openTime: '06:00 AM',
            closeTime: '11:00 PM',
            highlights: 'Water sports (9 AM – 5:30 PM), beach shacks & boardwalk.'
          }
        ]
      },
      {
        title: 'South Goa: Serenity & Heritage',
        spots: [
          {
            id: 'goa-3',
            name: 'Basilica of Bom Jesus (Old Goa)',
            distanceKm: '10 km from Panaji',
            openTime: '09:00 AM',
            closeTime: '06:30 PM',
            highlights: 'UNESCO World Heritage 16th-century baroque basilica.'
          },
          {
            id: 'goa-4',
            name: 'Dudhsagar Waterfalls & Spice Farm',
            distanceKm: '60 km from Panaji',
            openTime: '07:00 AM',
            closeTime: '04:00 PM',
            highlights: '310m four-tiered waterfall jeep expedition & spice plantation.'
          }
        ]
      }
    ]
  },
  {
    id: 'coorg',
    destination: 'Coorg',
    region: 'Karnataka, India',
    bestTime: 'October to March (15°C–25°C)',
    bachelorSeason: 'Jun – Feb: Mandalpatti 4x4 jeep, Tadiandamol trek & Barapole rafting.',
    familySeason: 'Oct – May: Dubare Elephant Camp, Golden Temple, Abbey Falls & coffee estates.',
    activities: ['Coffee Estate Walks', 'Dubare Elephant Camp', 'Mandalpatti Jeep', 'Waterfall Viewing'],
    zones: [
      {
        title: 'Madikeri & Kushalnagar Highlights',
        spots: [
          {
            id: 'crg-1',
            name: 'Abbey Falls',
            distanceKm: '8 km from Madikeri',
            openTime: '09:00 AM',
            closeTime: '05:00 PM',
            highlights: '70-ft cascade surrounded by coffee and cardamom estates.'
          },
          {
            id: 'crg-2',
            name: 'Dubare Elephant Camp',
            distanceKm: '29 km from Madikeri',
            openTime: '09:00 AM',
            closeTime: '05:30 PM',
            highlights: 'Cauvery riverboat crossing & elephant feeding sessions.'
          }
        ]
      }
    ]
  },
  {
    id: 'munnar',
    destination: 'Munnar',
    region: 'Kerala, India',
    bestTime: 'September to March (10°C–22°C)',
    bachelorSeason: 'Aug – Feb: Kolukkumalai sunrise jeep safari & Meesapulimala trek.',
    familySeason: 'Oct – May: Eravikulam National Park, Mattupetty boating & Tea Museum.',
    activities: ['Tea Factory Tour', 'Mattupetty Boating', 'Nilgiri Tahr Safari', 'Kolukkumalai Jeep'],
    zones: [
      {
        title: 'Tea Estates & National Park',
        spots: [
          {
            id: 'mnr-1',
            name: 'KDHP Tea Museum',
            distanceKm: '2 km from Munnar',
            openTime: '09:00 AM',
            closeTime: '04:00 PM (Closed Mon)',
            highlights: 'Heritage tea machinery & fresh Nilgiri/Munnar tea tasting.'
          },
          {
            id: 'mnr-2',
            name: 'Eravikulam National Park',
            distanceKm: '13 km from Munnar',
            openTime: '07:30 AM',
            closeTime: '04:00 PM',
            highlights: 'Endangered Nilgiri Tahr habitat & Anamudi Peak views.'
          }
        ]
      }
    ]
  }
];
