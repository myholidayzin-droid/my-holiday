import { ImageSourcePropType } from 'react-native';
import { EXPO_ITINERARIES } from './appData';

export const IMG = {
  hero: require('../../assets/images/hero_luxury_resort.jpg'),
  andaman: require('../../assets/images/resort_andaman_beach.jpg'),
  bali: require('../../assets/images/resort_bali_jungle.jpg'),
  beach: require('../../assets/images/resort_beachfront_villa.jpg'),
  coorg: require('../../assets/images/resort_coorg_plantation.jpg'),
  heritage: require('../../assets/images/resort_heritage_palace.jpg'),
  overwater: require('../../assets/images/resort_island_overwater.jpg'),
  mountain: require('../../assets/images/resort_mountain_retreat.jpg'),
  munnar: require('../../assets/images/resort_munnar_tea.jpg'),
};

export const LOGO = require('../../assets/myholiday-logo.png');
export const LOGO_WHITE = require('../../assets/images/myholiday-logo-white.png');
export const CARD_BG = require('../../assets/images/membership-card-bg.jpg');
export const CARD_BACK_PURPLE = require('../../assets/images/card-back-purple.jpg');
export const CARD_BACK_RED = require('../../assets/images/card-back-red.jpg');

export const SUPPORT = {
  phone: '+917353333701',
  phoneLabel: '+91 73533 33701',
  whatsapp: '917353333701',
  email: 'enquiry@myholidayz.in',
  address: 'No. 19/1, Chetana Towers, Opp. to Gulistan Shadi Mahal, Infantry Road Cross, Shivajinagar, Bengaluru – 560001',
  hours: 'Mon–Sat, 9:30 AM – 7:00 PM IST',
};

export type DestinationCategory =
  | 'Beach'
  | 'Hill Station'
  | 'Adventure'
  | 'Family'
  | 'Romantic'
  | 'Nature & Wildlife'
  | 'Weekend Getaway'
  | 'Heritage';

export const DESTINATION_CATEGORIES: DestinationCategory[] = [
  'Beach',
  'Hill Station',
  'Adventure',
  'Family',
  'Romantic',
  'Nature & Wildlife',
  'Weekend Getaway',
  'Heritage',
];

export interface Destination {
  id: string;
  name: string;
  country: string;
  state: string;
  scope: 'Domestic' | 'International';
  categories: DestinationCategory[];
  image: ImageSourcePropType;
  gallery: ImageSourcePropType[];
  short: string;
  overview: string;
  bestTime: string;
  attractions: string[];
  travelInfo: string[];
  popularity: number;
  lat: number;
  lon: number;
  memberOffer?: string;
}

export interface Room {
  id: string;
  type: string;
  occupancy: string;
  maxAdults: number;
  maxChildren: number;
  beds: string;
  amenities: string[];
  meals: string;
  extraCharges: string;
  upgradeFeePerNight: number;
}

export interface Resort {
  id: string;
  name: string;
  destinationId: string;
  location: string;
  category: string;
  stars: number;
  image: ImageSourcePropType;
  gallery: ImageSourcePropType[];
  short: string;
  overview: string;
  amenities: string[];
  facilities: string[];
  nearby: string[];
  rooms: Room[];
  contact: string;
  eligiblePlans: string;
  liveInventory: boolean;
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'goa',
    name: 'Goa',
    country: 'India',
    state: 'Goa',
    scope: 'Domestic',
    categories: ['Beach', 'Romantic', 'Weekend Getaway', 'Family'],
    image: IMG.beach,
    gallery: [IMG.beach, IMG.hero, IMG.andaman],
    short: 'Sun-kissed beaches, Portuguese forts and lively shacks.',
    overview:
      'Goa blends golden beaches, colonial heritage and a relaxed coastal lifestyle. North Goa is lively with water sports and nightlife, while South Goa offers quiet beaches and luxury resorts ideal for families.',
    bestTime: 'November to February (22°C – 32°C)',
    attractions: ['Fort Aguada', 'Calangute & Baga Beach', 'Basilica of Bom Jesus', 'Dudhsagar Falls', 'Palolem Beach'],
    travelInfo: ['Nearest airports: Dabolim (GOI) & Mopa (GOX)', 'Rent a scooter or hire a cab for local travel', 'Monsoon (Jun–Sep) brings lush green landscapes and off-season rates'],
    popularity: 98,
    lat: 15.4909,
    lon: 73.8278,
    memberOffer: 'Complimentary sunset cruise on 3+ night stays',
  },
  {
    id: 'coorg',
    name: 'Coorg',
    country: 'India',
    state: 'Karnataka',
    scope: 'Domestic',
    categories: ['Hill Station', 'Nature & Wildlife', 'Family', 'Weekend Getaway'],
    image: IMG.coorg,
    gallery: [IMG.coorg, IMG.mountain, IMG.munnar],
    short: 'Misty coffee estates, waterfalls and elephant camps.',
    overview:
      'Known as the Scotland of India, Coorg is famous for its coffee plantations, rolling hills and waterfalls. It is a perfect weekend escape from Bengaluru for families and nature lovers.',
    bestTime: 'October to March (15°C – 25°C)',
    attractions: ['Abbey Falls', 'Dubare Elephant Camp', 'Raja’s Seat', 'Namdroling Golden Temple', 'Mandalpatti Viewpoint'],
    travelInfo: ['Nearest airport: Mangaluru (IXE) or Bengaluru (BLR)', '5–6 hour drive from Bengaluru', 'Carry light woollens in winter'],
    popularity: 92,
    lat: 12.4244,
    lon: 75.7382,
  },
  {
    id: 'munnar',
    name: 'Munnar',
    country: 'India',
    state: 'Kerala',
    scope: 'Domestic',
    categories: ['Hill Station', 'Romantic', 'Nature & Wildlife'],
    image: IMG.munnar,
    gallery: [IMG.munnar, IMG.mountain, IMG.coorg],
    short: 'Emerald tea gardens and cool mountain air.',
    overview:
      'Munnar’s sprawling tea estates, winding roads and misty peaks make it one of South India’s most romantic hill stations, home to the endangered Nilgiri Tahr.',
    bestTime: 'September to March (10°C – 22°C)',
    attractions: ['Eravikulam National Park', 'KDHP Tea Museum', 'Mattupetty Dam', 'Top Station', 'Kolukkumalai'],
    travelInfo: ['Nearest airport: Kochi (COK), 4 hours away', 'Book jeep safaris for Kolukkumalai in advance', 'Neelakurinji blooms once every 12 years'],
    popularity: 88,
    lat: 10.0889,
    lon: 77.0595,
  },
  {
    id: 'andaman',
    name: 'Andaman Islands',
    country: 'India',
    state: 'Andaman & Nicobar',
    scope: 'Domestic',
    categories: ['Beach', 'Adventure', 'Romantic'],
    image: IMG.andaman,
    gallery: [IMG.andaman, IMG.overwater, IMG.beach],
    short: 'Turquoise water, coral reefs and white-sand beaches.',
    overview:
      'The Andaman Islands offer some of Asia’s finest beaches, world-class scuba diving and rich history at the Cellular Jail in Port Blair.',
    bestTime: 'October to May (23°C – 30°C)',
    attractions: ['Radhanagar Beach', 'Cellular Jail', 'Elephant Beach', 'Ross Island', 'Neil Island'],
    travelInfo: ['Fly into Port Blair (IXZ)', 'Inter-island ferries must be booked in advance', 'Carry cash for remote islands'],
    popularity: 90,
    lat: 11.6234,
    lon: 92.7265,
    memberOffer: 'Free introductory scuba session for members',
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    country: 'India',
    state: 'Rajasthan',
    scope: 'Domestic',
    categories: ['Heritage', 'Romantic', 'Family'],
    image: IMG.heritage,
    gallery: [IMG.heritage, IMG.hero],
    short: 'The City of Lakes with royal palaces and sunsets.',
    overview:
      'Udaipur enchants with its lakes, marble palaces and vibrant bazaars. A favourite for romantic getaways and royal heritage experiences.',
    bestTime: 'September to March (12°C – 28°C)',
    attractions: ['City Palace', 'Lake Pichola', 'Jag Mandir', 'Saheliyon Ki Bari', 'Sajjangarh Monsoon Palace'],
    travelInfo: ['Nearest airport: Maharana Pratap (UDR)', 'Evening boat ride on Lake Pichola is a must', 'Dress modestly at temples'],
    popularity: 85,
    lat: 24.5854,
    lon: 73.7125,
  },
  {
    id: 'manali',
    name: 'Manali',
    country: 'India',
    state: 'Himachal Pradesh',
    scope: 'Domestic',
    categories: ['Hill Station', 'Adventure', 'Family'],
    image: IMG.mountain,
    gallery: [IMG.mountain, IMG.coorg],
    short: 'Snow peaks, river rafting and apple orchards.',
    overview:
      'Manali is a Himalayan resort town loved for snow activities, adventure sports in Solang Valley and the scenic drive to Rohtang Pass.',
    bestTime: 'March to June & December to February',
    attractions: ['Solang Valley', 'Hadimba Temple', 'Rohtang Pass', 'Old Manali', 'Jogini Falls'],
    travelInfo: ['Nearest airport: Bhuntar (KUU)', 'Rohtang permits are required', 'Roads may close during heavy snowfall'],
    popularity: 87,
    lat: 32.2432,
    lon: 77.1892,
  },
  {
    id: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    state: 'Bali',
    scope: 'International',
    categories: ['Beach', 'Romantic', 'Nature & Wildlife', 'Adventure'],
    image: IMG.bali,
    gallery: [IMG.bali, IMG.overwater, IMG.beach],
    short: 'Jungle villas, temples and rice terraces.',
    overview:
      'Bali combines lush jungles, iconic temples and beach clubs. Ubud is the cultural heart while Seminyak and Nusa Dua offer beachfront luxury.',
    bestTime: 'April to October (dry season)',
    attractions: ['Tegallalang Rice Terraces', 'Uluwatu Temple', 'Ubud Monkey Forest', 'Mount Batur', 'Nusa Penida'],
    travelInfo: ['Visa on arrival for Indian passport holders', 'Fly into Denpasar (DPS)', 'Carry a sarong for temple visits'],
    popularity: 95,
    lat: -8.3405,
    lon: 115.092,
    memberOffer: '10% off spa treatments at partner villas',
  },
  {
    id: 'maldives',
    name: 'Maldives',
    country: 'Maldives',
    state: 'Malé Atoll',
    scope: 'International',
    categories: ['Beach', 'Romantic'],
    image: IMG.overwater,
    gallery: [IMG.overwater, IMG.andaman, IMG.beach],
    short: 'Overwater villas on crystal-clear lagoons.',
    overview:
      'The Maldives is the ultimate island escape with private overwater villas, vibrant reefs and world-class hospitality.',
    bestTime: 'November to April',
    attractions: ['Snorkelling house reefs', 'Sandbank picnics', 'Malé Fish Market', 'Dolphin cruises', 'Underwater restaurants'],
    travelInfo: ['Free visa on arrival', 'Seaplane or speedboat transfers from Malé (MLE)', 'Resorts are usually full-board or half-board'],
    popularity: 93,
    lat: 4.1755,
    lon: 73.5093,
  },
  {
    id: 'phuket',
    name: 'Phuket',
    country: 'Thailand',
    state: 'Phuket',
    scope: 'International',
    categories: ['Beach', 'Family', 'Adventure'],
    image: IMG.hero,
    gallery: [IMG.hero, IMG.beach, IMG.andaman],
    short: 'Island hopping, night markets and beach resorts.',
    overview:
      'Phuket is Thailand’s largest island with beautiful beaches, island-hopping tours to Phi Phi and James Bond Island, and vibrant night markets.',
    bestTime: 'November to April',
    attractions: ['Phi Phi Islands', 'Big Buddha', 'Old Phuket Town', 'Patong Beach', 'Phang Nga Bay'],
    travelInfo: ['Visa-free entry for Indian travellers (check current rules)', 'Fly into Phuket (HKT)', 'Use Grab or tuk-tuks locally'],
    popularity: 89,
    lat: 7.8804,
    lon: 98.3923,
  },
];

const room = (id: string, type: string, adults: number, children: number, beds: string, fee = 0, meals = 'Breakfast included'): Room => ({
  id,
  type,
  occupancy: `${adults} Adults + ${children} Children`,
  maxAdults: adults,
  maxChildren: children,
  beds,
  amenities: ['Air conditioning', 'Free Wi-Fi', 'Smart TV', 'Tea/Coffee maker', 'Private bathroom'],
  meals,
  extraCharges: fee > 0 ? `Upgrade fee ₹${fee.toLocaleString('en-IN')}/night · extra bed ₹1,500/night` : 'Extra bed ₹1,500/night',
  upgradeFeePerNight: fee,
});

export const RESORTS: Resort[] = [
  {
    id: 'goa-varca',
    name: 'Varca Sands Beach Resort',
    destinationId: 'goa',
    location: 'Varca Beach, South Goa',
    category: 'Beach Resort',
    stars: 4,
    image: IMG.beach,
    gallery: [IMG.beach, IMG.hero, IMG.andaman],
    short: 'Beachfront resort with lagoon pools on quiet Varca beach.',
    overview: 'A serene South Goa resort with direct beach access, lagoon-style pools, a kids club and a seafood restaurant overlooking the Arabian Sea.',
    amenities: ['Swimming pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Kids club', 'Spa'],
    facilities: ['Pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Spa', 'Kids Club'],
    nearby: ['Colva Beach (6 km)', 'Benaulim Church (4 km)', 'Cabo de Rama Fort (25 km)'],
    rooms: [room('goa-varca-dlx', 'Deluxe Garden View', 2, 2, '1 King or 2 Twin'), room('goa-varca-ste', 'Sea View Suite', 3, 2, '1 King + Sofa bed', 2500)],
    contact: '+91 73533 33701',
    eligiblePlans: 'All Red & Purple memberships',
    liveInventory: false,
  },
  {
    id: 'goa-candolim',
    name: 'Candolim Palms Retreat',
    destinationId: 'goa',
    location: 'Candolim, North Goa',
    category: 'Resort',
    stars: 3,
    image: IMG.hero,
    gallery: [IMG.hero, IMG.beach],
    short: 'Palm-fringed retreat close to Fort Aguada and Baga.',
    overview: 'A relaxed North Goa retreat within walking distance of Candolim beach, ideal for couples and groups who want to explore forts, shacks and nightlife.',
    amenities: ['Swimming pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Bar'],
    facilities: ['Pool', 'Restaurant', 'Wi-Fi', 'Parking'],
    nearby: ['Candolim Beach (0.5 km)', 'Fort Aguada (4 km)', 'Baga Beach (7 km)'],
    rooms: [room('goa-cand-std', 'Superior Room', 2, 1, '1 Queen'), room('goa-cand-fam', 'Family Room', 4, 2, '2 Queen', 1800)],
    contact: '+91 73533 33701',
    eligiblePlans: 'All Red & Purple memberships',
    liveInventory: false,
  },
  {
    id: 'coorg-greenhaven',
    name: 'The Green Haven Plantation Resort & Spa',
    destinationId: 'coorg',
    location: 'Madikeri, Coorg',
    category: 'Plantation Resort',
    stars: 4,
    image: IMG.coorg,
    gallery: [IMG.coorg, IMG.mountain, IMG.munnar],
    short: 'Wooden cottages inside a 200-acre coffee estate.',
    overview: 'Wake up to birdsong in plantation-view cottages, take guided coffee walks and unwind at the Ayurvedic spa.',
    amenities: ['Swimming pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Spa', 'Plantation walks'],
    facilities: ['Pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Spa'],
    nearby: ['Abbey Falls (8 km)', 'Raja’s Seat (5 km)', 'Dubare Elephant Camp (29 km)'],
    rooms: [room('coorg-gh-cot', 'Plantation View Wooden Cottage', 2, 2, '1 King'), room('coorg-gh-villa', 'Pool Villa', 4, 2, '2 King', 3500)],
    contact: '+91 73533 33701',
    eligiblePlans: 'All Red & Purple memberships',
    liveInventory: false,
  },
  {
    id: 'munnar-teavalley',
    name: 'Tea Valley Hill Resort',
    destinationId: 'munnar',
    location: 'Chithirapuram, Munnar',
    category: 'Hill Resort',
    stars: 4,
    image: IMG.munnar,
    gallery: [IMG.munnar, IMG.mountain],
    short: 'Valley-view rooms overlooking tea estates.',
    overview: 'Perched on a hillside with sweeping views of tea gardens, with campfire evenings, an indoor games room and a multi-cuisine restaurant.',
    amenities: ['Restaurant', 'Wi-Fi', 'Parking', 'Games room', 'Campfire'],
    facilities: ['Restaurant', 'Wi-Fi', 'Parking'],
    nearby: ['Attukad Waterfalls (3 km)', 'Tea Museum (9 km)', 'Mattupetty Dam (18 km)'],
    rooms: [room('munnar-tv-dlx', 'Valley View Deluxe', 2, 2, '1 King'), room('munnar-tv-ste', 'Premium Suite', 3, 2, '1 King + Sofa bed', 2200)],
    contact: '+91 73533 33701',
    eligiblePlans: 'All Red & Purple memberships',
    liveInventory: false,
  },
  {
    id: 'andaman-havelock',
    name: 'Havelock Coral Bay Resort',
    destinationId: 'andaman',
    location: 'Swaraj Dweep (Havelock)',
    category: 'Beach Resort',
    stars: 4,
    image: IMG.andaman,
    gallery: [IMG.andaman, IMG.overwater, IMG.beach],
    short: 'Beach cottages steps from Radhanagar beach.',
    overview: 'Eco-friendly cottages set in tropical gardens close to Radhanagar beach, with a dive centre and a beachfront seafood grill.',
    amenities: ['Restaurant', 'Wi-Fi', 'Dive centre', 'Beach access'],
    facilities: ['Restaurant', 'Wi-Fi'],
    nearby: ['Radhanagar Beach (1 km)', 'Elephant Beach (8 km)', 'Kalapathar Beach (12 km)'],
    rooms: [room('and-hv-cot', 'Garden Cottage', 2, 1, '1 Queen'), room('and-hv-sea', 'Sea Facing Villa', 3, 2, '1 King', 3000)],
    contact: '+91 73533 33701',
    eligiblePlans: 'All Red & Purple memberships',
    liveInventory: false,
  },
  {
    id: 'udaipur-lakepalace',
    name: 'Pichola Heritage Haveli',
    destinationId: 'udaipur',
    location: 'Lake Pichola, Udaipur',
    category: 'Heritage Hotel',
    stars: 4,
    image: IMG.heritage,
    gallery: [IMG.heritage, IMG.hero],
    short: 'Restored haveli with lake-view rooftop dining.',
    overview: 'A restored 18th-century haveli with Rajasthani interiors, rooftop restaurant and sunset views over Lake Pichola and City Palace.',
    amenities: ['Swimming pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Rooftop dining'],
    facilities: ['Pool', 'Restaurant', 'Wi-Fi', 'Parking'],
    nearby: ['City Palace (1 km)', 'Jagdish Temple (1.2 km)', 'Fateh Sagar Lake (4 km)'],
    rooms: [room('udr-ph-dlx', 'Heritage Deluxe', 2, 1, '1 King'), room('udr-ph-ste', 'Lake View Royal Suite', 3, 2, '1 King + Daybed', 4000)],
    contact: '+91 73533 33701',
    eligiblePlans: 'All Red & Purple memberships',
    liveInventory: false,
  },
  {
    id: 'manali-snowpeak',
    name: 'Snow Peak Mountain Retreat',
    destinationId: 'manali',
    location: 'Aleo, Manali',
    category: 'Mountain Resort',
    stars: 4,
    image: IMG.mountain,
    gallery: [IMG.mountain, IMG.coorg],
    short: 'Himalayan views, heated rooms and apple orchards.',
    overview: 'A mountain retreat with heated rooms, Himalayan views from every balcony, an indoor heated pool and guided adventure activities.',
    amenities: ['Indoor heated pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Adventure desk'],
    facilities: ['Pool', 'Restaurant', 'Wi-Fi', 'Parking'],
    nearby: ['Mall Road (2 km)', 'Hadimba Temple (3 km)', 'Solang Valley (13 km)'],
    rooms: [room('man-sp-dlx', 'Mountain View Deluxe', 2, 2, '1 King'), room('man-sp-fam', 'Family Suite', 4, 2, '2 Queen', 2800)],
    contact: '+91 73533 33701',
    eligiblePlans: 'All Red & Purple memberships',
    liveInventory: false,
  },
  {
    id: 'bali-ubud',
    name: 'Ubud Jungle Villas',
    destinationId: 'bali',
    location: 'Ubud, Bali',
    category: 'Villa Resort',
    stars: 4,
    image: IMG.bali,
    gallery: [IMG.bali, IMG.overwater],
    short: 'Private pool villas surrounded by rainforest.',
    overview: 'Secluded villas with private plunge pools overlooking the Ayung river valley, daily yoga and Balinese spa rituals.',
    amenities: ['Private pool', 'Restaurant', 'Wi-Fi', 'Spa', 'Yoga'],
    facilities: ['Pool', 'Restaurant', 'Wi-Fi', 'Spa'],
    nearby: ['Ubud Monkey Forest (3 km)', 'Tegallalang Rice Terraces (10 km)', 'Ubud Palace (2 km)'],
    rooms: [room('bali-uj-villa', 'One Bedroom Pool Villa', 2, 1, '1 King'), room('bali-uj-2br', 'Two Bedroom Pool Villa', 4, 2, '2 King', 5500)],
    contact: '+91 73533 33701',
    eligiblePlans: 'Purple memberships (international access)',
    liveInventory: false,
  },
  {
    id: 'maldives-lagoon',
    name: 'Azure Lagoon Island Resort',
    destinationId: 'maldives',
    location: 'South Malé Atoll',
    category: 'Island Resort',
    stars: 5,
    image: IMG.overwater,
    gallery: [IMG.overwater, IMG.andaman, IMG.beach],
    short: 'Overwater and beach villas on a private island.',
    overview: 'A private-island resort with overwater villas, a vibrant house reef and multiple dining venues, reached by a 30-minute speedboat from Malé.',
    amenities: ['Swimming pool', 'Restaurant', 'Wi-Fi', 'Spa', 'Water sports'],
    facilities: ['Pool', 'Restaurant', 'Wi-Fi', 'Spa'],
    nearby: ['House reef snorkelling', 'Sandbank excursions', 'Malé city (30 min by boat)'],
    rooms: [room('mdv-al-beach', 'Beach Villa', 2, 1, '1 King', 0, 'Half board'), room('mdv-al-water', 'Overwater Villa', 2, 1, '1 King', 9000, 'Half board')],
    contact: '+91 73533 33701',
    eligiblePlans: 'Purple memberships (international access)',
    liveInventory: false,
  },
  {
    id: 'phuket-kata',
    name: 'Kata Bay Family Resort',
    destinationId: 'phuket',
    location: 'Kata Beach, Phuket',
    category: 'Beach Resort',
    stars: 4,
    image: IMG.hero,
    gallery: [IMG.hero, IMG.beach],
    short: 'Family resort with water park across from Kata beach.',
    overview: 'A family-friendly resort with a mini water park, kids club and easy access to Kata beach and island-hopping piers.',
    amenities: ['Swimming pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Kids club', 'Water park'],
    facilities: ['Pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Kids Club'],
    nearby: ['Kata Beach (0.2 km)', 'Big Buddha (9 km)', 'Old Phuket Town (17 km)'],
    rooms: [room('phk-kb-dlx', 'Deluxe Pool View', 2, 2, '1 King'), room('phk-kb-fam', 'Family Suite', 4, 2, '1 King + Bunk beds', 3200)],
    contact: '+91 73533 33701',
    eligiblePlans: 'Purple memberships (international access)',
    liveInventory: false,
  },
];

export const FACILITIES = ['Pool', 'Restaurant', 'Wi-Fi', 'Parking', 'Spa', 'Kids Club'];

export const destinationById = (id?: string) => DESTINATIONS.find((d) => d.id === id);
/** Resort IDs used by bookings made in the earlier app/website, mapped to catalogue IDs. */
const LEGACY_RESORT_IDS: Record<string, string> = { 'resort-coorg-plantation': 'coorg-greenhaven' };
export const resortById = (id?: string) => {
  const key = id ? LEGACY_RESORT_IDS[id] || id : id;
  return RESORTS.find((r) => r.id === key);
};
export const resortsFor = (destinationId: string) => RESORTS.filter((r) => r.destinationId === destinationId);
export const itineraryFor = (destinationId: string) => EXPO_ITINERARIES.find((i) => i.id === destinationId);

export interface Offer {
  id: string;
  title: string;
  type: 'Featured' | 'Seasonal' | 'Resort Discount' | 'Member Exclusive' | 'Partner' | 'Limited Period' | 'Special Occasion' | 'Referral';
  image: ImageSourcePropType;
  description: string;
  categories: string;
  validFrom: string;
  validTo: string;
  terms: string[];
  redeem: string;
  destinationId?: string;
}

export const OFFERS: Offer[] = [
  {
    id: 'off-goa-winter',
    title: 'Goa Winter Escape – Extra Night Free',
    type: 'Seasonal',
    image: IMG.beach,
    description: 'Book 4 nights at any partner resort in Goa and get the 5th night free, without using an extra entitlement night.',
    categories: 'All Red & Purple members',
    validFrom: '2026-12-01',
    validTo: '2027-02-28',
    terms: ['Valid on stays between 5 Jan and 28 Feb 2027', 'Subject to availability', 'Not valid with other offers'],
    redeem: 'Select the offer while submitting a Goa booking request, or mention code GOAWINTER in special requests.',
    destinationId: 'goa',
  },
  {
    id: 'off-bali-spa',
    title: 'Bali Spa & Villa Privilege',
    type: 'Member Exclusive',
    image: IMG.bali,
    description: 'Members enjoy 10% off spa treatments and a complimentary floating breakfast at partner villas in Bali.',
    categories: 'Purple members',
    validFrom: '2026-10-01',
    validTo: '2027-03-31',
    terms: ['One floating breakfast per stay', 'Spa discount on à la carte treatments only'],
    redeem: 'Show your digital membership card at the villa reception.',
    destinationId: 'bali',
  },
  {
    id: 'off-anniv',
    title: 'Anniversary & Birthday Celebrations',
    type: 'Special Occasion',
    image: IMG.heritage,
    description: 'Celebrating something special? Get a complimentary cake, room decoration and late checkout on your occasion stay.',
    categories: 'All members',
    validFrom: '2026-01-01',
    validTo: '2027-12-31',
    terms: ['Inform the reservation desk at least 7 days before check-in', 'Late checkout until 2 PM, subject to availability'],
    redeem: 'Mention your occasion in the special requests field when booking.',
  },
  {
    id: 'off-coorg-weekend',
    title: 'Coorg Weekend Getaway – 15% off Upgrades',
    type: 'Resort Discount',
    image: IMG.coorg,
    description: 'Upgrade to a Pool Villa at The Green Haven Plantation Resort at 15% off the upgrade fee for weekend stays.',
    categories: 'All Red & Purple members',
    validFrom: '2026-11-15',
    validTo: '2027-01-31',
    terms: ['Friday & Saturday check-ins only', 'Upgrade fee payable at the resort'],
    redeem: 'Choose “Pool Villa” as your room preference while booking.',
    destinationId: 'coorg',
  },
  {
    id: 'off-refer',
    title: 'Refer a Friend, Earn 2 Bonus Nights',
    type: 'Referral',
    image: IMG.hero,
    description: 'When a friend you refer purchases a My Holidayz membership, you earn 2 bonus holiday nights.',
    categories: 'All active members',
    validFrom: '2026-01-01',
    validTo: '2027-12-31',
    terms: ['Bonus nights credited after the referred member’s 15-day look-in period', 'Maximum 10 bonus nights per year'],
    redeem: 'Share your referral code from Profile › Refer & Earn.',
  },
  {
    id: 'off-maldives-flash',
    title: 'Maldives Flash Sale – Overwater Upgrade',
    type: 'Limited Period',
    image: IMG.overwater,
    description: 'Upgrade from a Beach Villa to an Overwater Villa at 40% off the upgrade fee for bookings made this month.',
    categories: 'Purple members',
    validFrom: '2026-12-01',
    validTo: '2026-12-31',
    terms: ['Book by 31 Dec 2026 for travel until 30 Apr 2027', 'Limited inventory'],
    redeem: 'Select Overwater Villa while booking Azure Lagoon Island Resort.',
    destinationId: 'maldives',
  },
];

export const ANNOUNCEMENTS = [
  { id: 'ann-1', title: 'New in Bali: Ubud Jungle Villas', body: 'Purple members can now request stays at our newest partner villa resort in Ubud.' },
  { id: 'ann-2', title: 'Christmas & New Year peak season', body: 'Peak-season requests (20 Dec – 5 Jan) need at least 30 days’ notice and attract a peak surcharge.' },
  { id: 'ann-3', title: 'Reservation desk hours', body: `Our Bengaluru desk is available ${SUPPORT.hours}.` },
];

export const FAQS = [
  { q: 'How do I book a holiday?', a: 'Go to Book a Holiday, choose your destination, resort, dates and guests, and submit the request. Our reservation desk checks availability and confirms your booking. A booking is only confirmed once you see the “Confirmed” status.' },
  { q: 'How many holiday nights do I have?', a: 'Your Holiday Balance on the Home screen and the Holiday Entitlement page show allocated, used, pending and remaining nights. Balances are maintained by our team as per your membership agreement.' },
  { q: 'Can I carry forward unused nights?', a: 'Unutilised nights may be carried forward as per the rules of your membership plan. See Membership › Holiday Entitlement › Rules.' },
  { q: 'Can family members or friends use my membership?', a: 'Yes. Registered family members and authorised guests can travel on your membership. Guest bookings may attract additional charges.' },
  { q: 'How do I cancel or modify a booking?', a: 'Open the booking in My Holidays and tap Request Modification or Request Cancellation. Our team will process it according to the cancellation policy.' },
  { q: 'What is the 15-day look-in guarantee?', a: 'You can cancel a new membership within 15 days of purchase as per the terms in your membership agreement.' },
  { q: 'How do I renew or upgrade my membership?', a: 'Go to Membership › Renewal or Membership › Upgrade and submit a request. Our membership team will contact you with the details.' },
  { q: 'Is my digital membership card valid at resorts?', a: 'Yes. Resort staff can scan the QR code on your digital card to verify your membership securely.' },
];

export const TRAVEL_TIPS = [
  { title: 'Book peak seasons early', body: 'Christmas, New Year, Diwali and summer holidays fill up fast. Submit requests at least 30–45 days in advance.' },
  { title: 'Keep your card handy', body: 'Your digital membership card works offline once loaded. Open it before travelling to areas with weak signal.' },
  { title: 'Carry valid ID for all guests', body: 'Resorts require government photo ID for every adult guest at check-in.' },
  { title: 'Check weather before you pack', body: 'Use the live weather on each destination page to plan clothing and activities.' },
  { title: 'Mention special occasions', body: 'Birthdays and anniversaries can unlock complimentary celebrations — add them in special requests.' },
];

export const CANCELLATION_POLICY = [
  'Cancellations made 30 or more days before check-in: nights are restored to your balance.',
  'Cancellations made 15–29 days before check-in: 50% of the nights are forfeited.',
  'Cancellations made less than 15 days before check-in, or no-shows: all booked nights are forfeited.',
  'Monetary charges (upgrades, extra guests, peak surcharge) are refunded as per the resort’s policy.',
  'Peak season bookings (20 Dec – 5 Jan) are non-refundable once confirmed.',
];

export const ENTITLEMENT_RULES = [
  { title: 'Holiday seasons', body: 'Red (peak): 20 Dec – 5 Jan, Diwali week, 15 Apr – 15 Jun. White (regular): all other dates.' },
  { title: 'Minimum & maximum stay', body: 'Minimum 2 nights per booking, maximum 7 nights per booking.' },
  { title: 'Advance booking', body: 'Requests should be submitted at least 15 days before check-in (30 days for peak season).' },
  { title: 'Blackout dates', body: '31 Dec and 1 Jan at select beach resorts. Your reservation desk will advise alternatives.' },
  { title: 'Weekend restrictions', body: 'Friday & Saturday nights in peak season are counted as 1.5 nights at select resorts.' },
  { title: 'Carry-forward', body: 'Unused nights can be carried forward to the next membership year once, as per your plan.' },
  { title: 'Guest usage', body: 'Authorised guests may use up to 7 nights per year; a guest fee applies per booking.' },
  { title: 'Additional charges', body: 'Extra adults/children beyond room occupancy, room upgrades and peak surcharges are payable separately.' },
];
