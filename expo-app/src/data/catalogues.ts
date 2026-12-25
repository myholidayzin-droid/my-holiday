// Official My Holidayz Catalogues & Discovery Data
// Sources:
// - My_Holidays_Historical_Destinations_Catalogue.pdf (25 India + 25 Intl + 4 itineraries)
// - MY_HOLIDAYS_Kids_Dream_Destinations_Catalogue.pdf (18 India + 20 Intl + 5 itineraries)
// - Strategy & Regional Reference Sheets (165 India targets, 195 Countries, 10 Categories, Wildlife Catalogue)

export interface HistoricalEntry {
  id: string;
  name: string;
  location: string;
  summary: string;
  season: string;
}

export interface KidsEntry {
  id: string;
  name: string;
  location: string;
  summary: string;
  age: string;
  stay: string;
  budget: string;
}

export interface CatalogueItinerary {
  id: string;
  scope: 'India' | 'International';
  title: string;
  duration: string;
  days: string[];
}

export interface WildlifeCountry {
  country: string;
  parks: string;
}

export const HISTORICAL_INDIA: HistoricalEntry[] = [
  { id: 'hi-1', name: 'Taj Mahal', location: 'Agra, Uttar Pradesh', summary: 'A celebrated Mughal mausoleum built by Emperor Shah Jahan; a UNESCO World Heritage Site.', season: 'October–March' },
  { id: 'hi-2', name: 'Agra Fort', location: 'Agra, Uttar Pradesh', summary: 'A major Mughal fortress-palace with monumental gates, halls and views towards the Taj Mahal.', season: 'October–March' },
  { id: 'hi-3', name: 'Fatehpur Sikri', location: 'Uttar Pradesh', summary: "Akbar's 16th-century imperial city, known for Buland Darwaza and its palace complex.", season: 'October–March' },
  { id: 'hi-4', name: 'Qutub Minar', location: 'Delhi', summary: 'A 12th-century victory tower and landmark of the early Delhi Sultanate.', season: 'October–March' },
  { id: 'hi-5', name: 'Red Fort', location: 'Delhi', summary: "A red-sandstone Mughal citadel associated with Shah Jahan and India's modern national celebrations.", season: 'October–March' },
  { id: 'hi-6', name: "Humayun's Tomb", location: 'Delhi', summary: 'A landmark Mughal garden-tomb whose design influenced later architecture, including the Taj Mahal.', season: 'October–March' },
  { id: 'hi-7', name: 'Hampi', location: 'Karnataka', summary: 'The spectacular ruins of Vijayanagara, with temples, royal structures and boulder-strewn landscapes.', season: 'October–February' },
  { id: 'hi-8', name: 'Mysore Palace', location: 'Mysuru, Karnataka', summary: 'An ornate royal residence of the Wadiyar dynasty, especially striking when illuminated.', season: 'October–February' },
  { id: 'hi-9', name: 'Ajanta Caves', location: 'Maharashtra', summary: 'Buddhist rock-cut caves renowned for ancient murals and sculpture.', season: 'November–March' },
  { id: 'hi-10', name: 'Ellora Caves', location: 'Maharashtra', summary: 'A remarkable complex of Buddhist, Hindu and Jain monuments, including the Kailasa Temple.', season: 'November–March' },
  { id: 'hi-11', name: 'Elephanta Caves', location: 'Maharashtra', summary: 'Island cave temples near Mumbai, celebrated for monumental rock-cut Shaiva sculpture.', season: 'November–February' },
  { id: 'hi-12', name: 'Konark Sun Temple', location: 'Odisha', summary: 'A 13th-century temple conceived as the stone chariot of the Sun God.', season: 'October–February' },
  { id: 'hi-13', name: 'Khajuraho Group of Monuments', location: 'Madhya Pradesh', summary: 'Temples famous for intricate stone carving and exceptional medieval architecture.', season: 'October–March' },
  { id: 'hi-14', name: 'Sanchi Stupa', location: 'Madhya Pradesh', summary: "One of India's oldest surviving Buddhist monuments, with richly carved gateways.", season: 'October–March' },
  { id: 'hi-15', name: 'Gwalior Fort', location: 'Madhya Pradesh', summary: 'A dramatic hilltop fort with palaces, temples and a long history of regional kingdoms.', season: 'October–March' },
  { id: 'hi-16', name: 'Rani ki Vav', location: 'Patan, Gujarat', summary: 'An intricately decorated 11th-century stepwell and UNESCO World Heritage Site.', season: 'October–March' },
  { id: 'hi-17', name: 'Dholavira', location: 'Gujarat', summary: 'A major Harappan city showcasing the planning and water-management skills of the Indus civilisation.', season: 'November–February' },
  { id: 'hi-18', name: 'Chittorgarh Fort', location: 'Rajasthan', summary: "A vast hill fort associated with Mewar's history, palaces, towers and stories of resistance.", season: 'October–March' },
  { id: 'hi-19', name: 'Jaisalmer Fort', location: 'Rajasthan', summary: 'A living desert fort of golden sandstone, with lanes, havelis and Jain temples.', season: 'November–February' },
  { id: 'hi-20', name: 'Amer Fort', location: 'Jaipur, Rajasthan', summary: 'A hilltop Rajput palace-fort known for courtyards, gateways and mirror-work interiors.', season: 'October–March' },
  { id: 'hi-21', name: 'Mehrangarh Fort', location: 'Jodhpur, Rajasthan', summary: 'A commanding fort overlooking the Blue City, with palaces and a museum collection.', season: 'October–March' },
  { id: 'hi-22', name: 'Hawa Mahal', location: 'Jaipur, Rajasthan', summary: 'The iconic Palace of Winds, built with a distinctive honeycomb façade.', season: 'October–March' },
  { id: 'hi-23', name: 'Rashtrapati Bhavan / India Gate heritage area', location: 'Delhi', summary: "Landmarks of New Delhi's colonial-era urban planning and modern national history.", season: 'October–March' },
  { id: 'hi-24', name: 'Charminar', location: 'Hyderabad, Telangana', summary: "A 16th-century monument at the historic heart of Hyderabad's old city.", season: 'October–February' },
  { id: 'hi-25', name: 'Mahabalipuram', location: 'Tamil Nadu', summary: 'Pallava-era shore temples, rock-cut caves and monolithic monuments along the Coromandel Coast.', season: 'November–February' },
];

export const HISTORICAL_INTL: HistoricalEntry[] = [
  { id: 'hw-1', name: 'Pyramids of Giza', location: 'Egypt', summary: 'The monumental Old Kingdom pyramids and Great Sphinx on the Giza Plateau.', season: 'October–April' },
  { id: 'hw-2', name: 'Petra', location: 'Jordan', summary: 'A Nabataean city carved into rose-coloured rock, famed for the Treasury and ancient trails.', season: 'March–May; September–November' },
  { id: 'hw-3', name: 'Colosseum', location: 'Rome, Italy', summary: 'The iconic Roman amphitheatre that reflects the scale and spectacle of imperial Rome.', season: 'April–June; September–October' },
  { id: 'hw-4', name: 'Acropolis', location: 'Athens, Greece', summary: 'A hilltop complex crowned by the Parthenon, central to ancient Greek history.', season: 'April–June; September–October' },
  { id: 'hw-5', name: 'Machu Picchu', location: 'Peru', summary: 'An Inca citadel high in the Andes, set amid dramatic mountain scenery.', season: 'May–September' },
  { id: 'hw-6', name: 'Chichén Itzá', location: 'Mexico', summary: 'A major Maya archaeological city, recognised for El Castillo and its astronomical associations.', season: 'November–April' },
  { id: 'hw-7', name: 'Angkor Wat', location: 'Cambodia', summary: 'A vast temple complex and masterpiece of Khmer architecture near Siem Reap.', season: 'November–February' },
  { id: 'hw-8', name: 'Great Wall of China', location: 'China', summary: 'A vast network of fortifications built and rebuilt across successive dynasties.', season: 'April–May; September–October' },
  { id: 'hw-9', name: 'Forbidden City', location: 'Beijing, China', summary: "The former imperial palace complex of China's Ming and Qing dynasties.", season: 'April–May; September–October' },
  { id: 'hw-10', name: 'Terracotta Army', location: "Xi'an, China", summary: "Thousands of life-sized figures guarding the tomb complex of China's first emperor.", season: 'March–May; September–November' },
  { id: 'hw-11', name: 'Borobudur', location: 'Indonesia', summary: 'A monumental 9th-century Buddhist temple with carved reliefs and stupas.', season: 'April–October' },
  { id: 'hw-12', name: 'Kyoto Historic Monuments', location: 'Japan', summary: "A collection of temples, shrines, gardens and historic districts reflecting Japan's imperial heritage.", season: 'March–May; October–November' },
  { id: 'hw-13', name: 'Himeji Castle', location: 'Japan', summary: 'A remarkably preserved feudal-era castle known as the White Heron Castle.', season: 'March–May; October–November' },
  { id: 'hw-14', name: 'Ephesus', location: 'Türkiye', summary: 'A major ancient Greco-Roman city with a celebrated library façade and theatre.', season: 'April–June; September–October' },
  { id: 'hw-15', name: 'Hagia Sophia', location: 'Istanbul, Türkiye', summary: 'A landmark monument shaped by Byzantine and Ottoman history.', season: 'April–May; September–October' },
  { id: 'hw-16', name: 'Stonehenge', location: 'United Kingdom', summary: "A prehistoric stone circle and one of the world's best-known ancient monuments.", season: 'May–September' },
  { id: 'hw-17', name: 'Tower of London', location: 'United Kingdom', summary: 'A historic royal fortress, palace and former prison on the River Thames.', season: 'May–September' },
  { id: 'hw-18', name: 'Palace of Versailles', location: 'France', summary: 'The grand royal palace and gardens associated with the French monarchy.', season: 'April–June; September–October' },
  { id: 'hw-19', name: 'Pompeii', location: 'Italy', summary: 'A Roman city preserved by the eruption of Mount Vesuvius in AD 79.', season: 'April–June; September–October' },
  { id: 'hw-20', name: 'Alhambra', location: 'Granada, Spain', summary: 'A palace-fortress celebrated for Nasrid architecture, courtyards and gardens.', season: 'April–June; September–October' },
  { id: 'hw-21', name: 'Wadi Rum', location: 'Jordan', summary: 'Desert landscapes with ancient rock inscriptions and long-standing Bedouin heritage.', season: 'March–May; September–November' },
  { id: 'hw-22', name: 'Baalbek', location: 'Lebanon', summary: 'Monumental Roman temples, among the most impressive surviving examples of Roman architecture.', season: 'April–June; September–October' },
  { id: 'hw-23', name: 'Meteora', location: 'Greece', summary: 'Historic monasteries perched on towering rock pillars, combining cultural and natural heritage.', season: 'April–June; September–October' },
  { id: 'hw-24', name: 'Robben Island', location: 'South Africa', summary: 'A significant site in the history of apartheid and the struggle for democracy.', season: 'November–March' },
  { id: 'hw-25', name: 'National Mall heritage sites', location: 'Washington, D.C., USA', summary: 'A concentration of national monuments and museums tracing United States history.', season: 'March–May; September–November' },
];

export const HERITAGE_ITINERARIES: CatalogueItinerary[] = [
  {
    id: 'hit-1',
    scope: 'India',
    title: 'Golden Triangle',
    duration: '6 days / 5 nights',
    days: [
      'Day 1: Arrive Delhi; visit India Gate and selected heritage sites.',
      'Day 2: Explore Old Delhi and Qutub Minar.',
      'Day 3: Drive to Agra; visit Agra Fort.',
      'Day 4: Sunrise visit to the Taj Mahal; continue to Jaipur.',
      'Day 5: Visit Amer Fort, City Palace and Hawa Mahal.',
      'Day 6: Departure from Jaipur or return to Delhi.',
    ],
  },
  {
    id: 'hit-2',
    scope: 'India',
    title: 'Karnataka Heritage',
    duration: '5 days / 4 nights',
    days: [
      'Day 1: Arrive Bengaluru and travel to Mysuru.',
      'Day 2: Mysore Palace and local heritage sights.',
      'Day 3: Travel to Hampi.',
      'Day 4: Explore the Vijayanagara ruins.',
      'Day 5: Departure via Hubballi or Bengaluru, depending on transport.',
    ],
  },
  {
    id: 'hit-3',
    scope: 'International',
    title: 'Rome & Florence',
    duration: '6 days / 5 nights',
    days: [
      'Day 1: Arrive Rome.',
      'Day 2: Colosseum and Roman Forum.',
      'Day 3: Vatican area and historic centre.',
      'Day 4: Travel to Florence.',
      "Day 5: Explore Florence's historic centre and museums.",
      'Day 6: Departure.',
    ],
  },
  {
    id: 'hit-4',
    scope: 'International',
    title: 'Cairo & Giza',
    duration: '4 days / 3 nights',
    days: [
      'Day 1: Arrive Cairo and explore the historic city.',
      'Day 2: Giza Pyramids and Great Sphinx.',
      'Day 3: Visit major museums and historic districts.',
      'Day 4: Departure.',
    ],
  },
];

export const HERITAGE_NOTES = [
  'Opening hours, ticket prices, permit rules and access arrangements can change. Verify with official tourism or monument authorities before confirming a package.',
  'Some religious and archaeological sites have dress codes, photography restrictions or visitor limits. Follow local guidance and protect heritage structures.',
  'Suggested seasons are broad climate-based recommendations, not guarantees of weather or operating conditions.',
  'Package pricing depends on departure city, dates, transport, accommodation category, group size and inclusions.',
];

export const KIDS_INDIA: KidsEntry[] = [
  { id: 'ki-1', name: 'Wonderla', location: 'Bengaluru, Kochi & Hyderabad', summary: 'Theme-park rides, water attractions and family entertainment; choose rides according to height and age rules.', age: 'All ages; especially 6–15', stay: '1 day', budget: 'Mid-range' },
  { id: 'ki-2', name: 'Imagicaa', location: 'Khopoli, Maharashtra', summary: 'Theme park, water park and themed attractions near Mumbai and Pune. Plan a full day or an overnight stay.', age: 'All ages; height rules apply', stay: '1–2 days', budget: 'Mid-range' },
  { id: 'ki-3', name: 'Ramoji Film City', location: 'Hyderabad, Telangana', summary: 'Film sets, gardens, live shows and themed experiences blending entertainment and behind-the-scenes learning.', age: 'All ages', stay: '1–2 days', budget: 'Mid-range' },
  { id: 'ki-4', name: 'Science City', location: 'Kolkata, West Bengal', summary: 'Interactive science exhibits, space theatre and learning activities that make science fun.', age: 'Best for 5–16', stay: 'Half–1 day', budget: 'Budget–Mid-range' },
  { id: 'ki-5', name: 'National Science Centre', location: 'New Delhi', summary: 'Hands-on galleries and science demonstrations ideal for curious school-age children.', age: 'Best for 6–16', stay: 'Half–1 day', budget: 'Budget' },
  { id: 'ki-6', name: 'Nehru Science Centre', location: 'Mumbai, Maharashtra', summary: 'Interactive exhibits and science learning for families and school groups.', age: 'Best for 6–16', stay: 'Half–1 day', budget: 'Budget' },
  { id: 'ki-7', name: 'Bannerghatta Biological Park & Safari', location: 'Bengaluru', summary: 'Zoo, safari and butterfly park experiences. Follow park rules and use authorised viewing areas.', age: 'All ages (with supervision)', stay: '1 day', budget: 'Budget–Mid-range' },
  { id: 'ki-8', name: 'Mysuru Zoo', location: 'Mysuru, Karnataka', summary: 'A well-known zoological garden where children learn about wildlife and conservation.', age: 'All ages', stay: 'Half–1 day', budget: 'Budget' },
  { id: 'ki-9', name: 'National Zoological Park', location: 'New Delhi', summary: 'A large city zoo with opportunities to observe wildlife and discuss conservation.', age: 'All ages', stay: 'Half–1 day', budget: 'Budget' },
  { id: 'ki-10', name: 'Dinosaur & fossil museum experiences', location: 'Major Indian Museums', summary: 'Explore natural-history collections and fossil exhibits; check current galleries before visiting.', age: 'Best for 5–16', stay: 'Half day', budget: 'Budget' },
  { id: 'ki-11', name: 'Pench National Park', location: 'Madhya Pradesh / Maharashtra', summary: 'Guided forest safaris and nature learning. Follow age and vehicle rules; sightings vary.', age: 'Best for 6+', stay: '2–3 days', budget: 'Mid-range–Luxury' },
  { id: 'ki-12', name: 'Ranthambore National Park', location: 'Rajasthan', summary: 'Memorable tiger-reserve safari combined with fort and nature experiences. Book permits ahead.', age: 'Best for 6+', stay: '2–3 days', budget: 'Mid-range–Luxury' },
  { id: 'ki-13', name: 'Kaziranga National Park', location: 'Assam', summary: 'Famous for the one-horned rhinoceros, grasslands and guided wildlife experiences.', age: 'Best for 6+', stay: '2–3 days', budget: 'Mid-range–Luxury' },
  { id: 'ki-14', name: 'Goa family beach holiday', location: 'Goa', summary: 'Beach time, boat trips and family-friendly resorts with lifeguarded swimming areas.', age: 'All ages', stay: '3–5 days', budget: 'Budget–Luxury' },
  { id: 'ki-15', name: 'Andaman Islands', location: 'Andaman & Nicobar', summary: 'Calm-water activities, glass-bottom boat rides and marine-life learning with licensed operators.', age: 'All ages', stay: '4–6 days', budget: 'Mid-range–Luxury' },
  { id: 'ki-16', name: 'Ooty and Coonoor', location: 'Tamil Nadu', summary: 'Toy-train journeys, gardens, viewpoints and gentle nature outings in the Nilgiris.', age: 'All ages', stay: '3–4 days', budget: 'Budget–Mid-range' },
  { id: 'ki-17', name: 'Kashmir family holiday', location: 'Jammu & Kashmir', summary: 'Mountain scenery, gardens, lake experiences and seasonal snow activities.', age: 'All ages', stay: '5–7 days', budget: 'Mid-range–Luxury' },
  { id: 'ki-18', name: 'Rishikesh nature and adventure', location: 'Uttarakhand', summary: 'Riverfront nature, short walks and selected family activities (rafting has age/seasonal rules).', age: 'Best for 8+', stay: '3–4 days', budget: 'Budget–Mid-range' },
];

export const KIDS_INTL: KidsEntry[] = [
  { id: 'kw-1', name: 'Walt Disney World', location: 'Orlando, USA', summary: 'Multi-park resort with classic Disney characters, parades, themed lands and family attractions.', age: 'All ages', stay: '4–6 days', budget: 'Luxury' },
  { id: 'kw-2', name: 'Disneyland Resort', location: 'California, USA', summary: 'The original Disneyland experience plus Disney California Adventure.', age: 'All ages', stay: '2–3 days', budget: 'Luxury' },
  { id: 'kw-3', name: 'Disneyland Paris', location: 'France', summary: 'Disney-themed lands, shows, parades and rides with Paris sightseeing extension.', age: 'All ages', stay: '2–3 days', budget: 'Mid-range–Luxury' },
  { id: 'kw-4', name: 'Tokyo Disney Resort', location: 'Japan', summary: 'Tokyo Disneyland and Tokyo DisneySea offering immersive themed experiences.', age: 'All ages', stay: '2–3 days', budget: 'Mid-range–Luxury' },
  { id: 'kw-5', name: 'Universal Studios Singapore', location: 'Singapore', summary: 'Movie-inspired rides and themed zones on Sentosa Island, easy to combine with city sights.', age: 'All ages', stay: '1–2 days', budget: 'Mid-range' },
  { id: 'kw-6', name: 'LEGOLAND Malaysia', location: 'Johor, Malaysia', summary: 'LEGO-themed rides, building activities and a water park popular with younger children.', age: 'Best for 2–12', stay: '1–2 days', budget: 'Budget–Mid-range' },
  { id: 'kw-7', name: 'Universal Orlando Resort', location: 'Florida, USA', summary: 'Large-scale film and adventure theme parks for different ages and thrill levels.', age: 'All ages', stay: '3–4 days', budget: 'Luxury' },
  { id: 'kw-8', name: 'Warner Bros. World', location: 'Abu Dhabi, UAE', summary: 'Indoor themed lands inspired by animation and superhero characters; ideal in hot weather.', age: 'All ages', stay: '1 day', budget: 'Mid-range–Luxury' },
  { id: 'kw-9', name: 'Ferrari World', location: 'Abu Dhabi, UAE', summary: 'Motorsport-themed rides and experiences for different thrill levels.', age: 'All ages', stay: '1 day', budget: 'Mid-range–Luxury' },
  { id: 'kw-10', name: 'SeaWorld Abu Dhabi', location: 'UAE', summary: 'Marine-life themed attractions and educational programmes.', age: 'All ages', stay: '1 day', budget: 'Mid-range–Luxury' },
  { id: 'kw-11', name: 'Singapore Oceanarium', location: 'Singapore', summary: 'Large marine-life exhibits and underwater learning experiences.', age: 'All ages', stay: 'Half–1 day', budget: 'Mid-range' },
  { id: 'kw-12', name: 'Major world aquariums', location: 'Worldwide', summary: 'Close-up learning about ocean habitats at reputable conservation-focused facilities.', age: 'All ages', stay: 'Half–1 day', budget: 'Varies' },
  { id: 'kw-13', name: 'Kennedy Space Center Visitor Complex', location: 'Florida, USA', summary: 'Rocket displays, space exhibits and astronaut-themed learning for budding explorers.', age: 'Best for 6+', stay: '1 day', budget: 'Mid-range–Luxury' },
  { id: 'kw-14', name: "Cité des Sciences et de l'Industrie", location: 'Paris, France', summary: 'Interactive science exhibits and learning spaces for children and teenagers.', age: 'Best for 5–16', stay: 'Half–1 day', budget: 'Mid-range' },
  { id: 'kw-15', name: 'Lapland', location: 'Finland', summary: 'Winter activities, reindeer experiences and Santa Claus Village seasonal family trip.', age: 'All ages', stay: '3–5 days', budget: 'Luxury' },
  { id: 'kw-16', name: 'Gold Coast', location: 'Australia', summary: 'Theme parks, beaches and family attractions including Movie World and Sea World.', age: 'All ages', stay: '4–6 days', budget: 'Mid-range–Luxury' },
  { id: 'kw-17', name: 'South Africa family safari', location: 'South Africa', summary: 'Guided wildlife viewing in suitable reserves with conservation learning.', age: 'Best for 6+', stay: '3–5 days', budget: 'Luxury' },
  { id: 'kw-18', name: 'Kenya — Maasai Mara', location: 'Kenya', summary: 'Classic safari landscape with seasonal wildlife movements and guided nature learning.', age: 'Best for 6+', stay: '3–5 days', budget: 'Luxury' },
  { id: 'kw-19', name: 'Swiss Alps', location: 'Switzerland', summary: 'Scenic trains, mountain viewpoints, snow play and outdoor family activities.', age: 'All ages', stay: '4–6 days', budget: 'Mid-range–Luxury' },
  { id: 'kw-20', name: 'New Zealand family adventure', location: 'New Zealand', summary: 'Nature trails, geothermal landscapes, wildlife experiences and outdoor adventures.', age: 'All ages', stay: '7–10 days', budget: 'Mid-range–Luxury' },
];

export const FAMILY_ITINERARIES: CatalogueItinerary[] = [
  {
    id: 'fit-1',
    scope: 'International',
    title: 'Singapore Family Fun',
    duration: '5 days / 4 nights',
    days: [
      'Day 1: Arrive and explore Marina Bay.',
      'Day 2: Universal Studios Singapore.',
      'Day 3: Oceanarium and Sentosa attractions.',
      'Day 4: Gardens by the Bay and family leisure.',
      'Day 5: Departure.',
    ],
  },
  {
    id: 'fit-2',
    scope: 'International',
    title: 'Abu Dhabi Family Adventure',
    duration: '4 days / 3 nights',
    days: [
      'Day 1: Arrive and relax.',
      'Day 2: Warner Bros. World.',
      'Day 3: Choose Ferrari World or SeaWorld Abu Dhabi.',
      'Day 4: Departure.',
    ],
  },
  {
    id: 'fit-3',
    scope: 'International',
    title: 'Malaysia Family Holiday',
    duration: '5 days / 4 nights',
    days: [
      'Day 1: Arrive Johor Bahru.',
      'Day 2: LEGOLAND Malaysia.',
      'Day 3: Water Park or leisure.',
      'Day 4: Transfer to Singapore or local sightseeing.',
      'Day 5: Departure.',
    ],
  },
  {
    id: 'fit-4',
    scope: 'India',
    title: 'India Theme Park Break',
    duration: '3 days / 2 nights',
    days: [
      'Day 1: Arrive near the selected park and check in.',
      'Day 2: Full day at the theme park or water park.',
      'Day 3: Breakfast, optional local sightseeing and departure.',
    ],
  },
  {
    id: 'fit-5',
    scope: 'India',
    title: 'Wildlife & Nature Family Break',
    duration: '4 days / 3 nights',
    days: [
      'Day 1: Arrive at a suitable wildlife destination.',
      'Day 2: Guided nature activity or permitted safari.',
      'Day 3: Local nature interpretation and leisure.',
      'Day 4: Departure. Safari sightings are not guaranteed.',
    ],
  },
];

export const FAMILY_GUIDE_NOTES = [
  'Budget-friendly: public transport where practical, value hotels and low-cost attractions.',
  'Mid-range: comfortable hotels, selected paid attractions and convenient transfers.',
  'Luxury: premium resorts, private transfers, priority experiences and customised services.',
  'Always verify age/height limits, supervision rules, life-jackets for water activities, insurance, passport/visa and vaccination requirements before travel.',
];

// ---- Master Strategy / Regional & Wildlife Sheets ----
export const INDIA_REGION_TARGETS = [
  { region: 'North India', count: 35 },
  { region: 'South India', count: 40 },
  { region: 'West India', count: 25 },
  { region: 'East India', count: 20 },
  { region: 'Northeast India', count: 20 },
  { region: 'Central India', count: 15 },
  { region: 'Islands', count: 10 },
];

export const GLOBAL_COVERAGE = [
  { continent: 'Asia', countries: 48 },
  { continent: 'Europe', countries: 44 },
  { continent: 'Africa', countries: 54 },
  { continent: 'North America', countries: 23 },
  { continent: 'South America', countries: 12 },
  { continent: 'Oceania', countries: 14 },
];

export const BROCHURE_CATEGORIES = [
  'India Holidays',
  'Asia Holidays',
  'Europe Holidays',
  'Middle East Holidays',
  'Africa Holidays',
  'North America Holidays',
  'South America Holidays',
  'Australia & New Zealand Holidays',
  'Island & Beach Holidays',
  'Honeymoon & Luxury Holidays',
];

export const WILDLIFE_STATS = [
  { label: 'National Parks', value: '106' },
  { label: 'Wildlife Sanctuaries', value: '573+' },
  { label: 'Tiger Reserves', value: '58' },
  { label: 'Elephant Reserves', value: '33' },
  { label: 'Biosphere Reserves', value: '18' },
];

export const WILDLIFE_INDIA = [
  { name: 'Jim Corbett', state: 'Uttarakhand' },
  { name: 'Ranthambore', state: 'Rajasthan' },
  { name: 'Kaziranga', state: 'Assam' },
  { name: 'Gir', state: 'Gujarat' },
  { name: 'Bandipur', state: 'Karnataka' },
  { name: 'Nagarhole', state: 'Karnataka' },
  { name: 'Periyar', state: 'Kerala' },
  { name: 'Kanha', state: 'Madhya Pradesh' },
  { name: 'Bandhavgarh', state: 'Madhya Pradesh' },
  { name: 'Sundarbans', state: 'West Bengal' },
  { name: 'Tadoba', state: 'Maharashtra' },
  { name: 'Pench', state: 'Madhya Pradesh & Maharashtra' },
];

export const WILDLIFE_INTL: WildlifeCountry[] = [
  { country: 'Kenya', parks: 'Maasai Mara, Amboseli, Tsavo' },
  { country: 'Tanzania', parks: 'Serengeti, Ngorongoro, Tarangire' },
  { country: 'South Africa', parks: 'Kruger, Addo Elephant Park' },
  { country: 'Uganda', parks: 'Bwindi, Queen Elizabeth' },
  { country: 'Rwanda', parks: 'Volcanoes National Park' },
  { country: 'Botswana', parks: 'Chobe, Okavango Delta' },
  { country: 'Namibia', parks: 'Etosha National Park' },
  { country: 'Zambia', parks: 'South Luangwa' },
  { country: 'Zimbabwe', parks: 'Hwange National Park' },
  { country: 'USA', parks: 'Yellowstone, Yosemite' },
  { country: 'Canada', parks: 'Banff, Jasper' },
  { country: 'Australia', parks: 'Kakadu, Daintree' },
  { country: 'Brazil', parks: 'Pantanal, Amazon' },
  { country: 'Indonesia', parks: 'Komodo National Park' },
  { country: 'Nepal', parks: 'Chitwan, Bardia' },
  { country: 'Sri Lanka', parks: 'Yala, Udawalawe' },
];

export const WILDLIFE_CATEGORIES = [
  'Tiger Safari Holidays',
  'African Big Five Safaris',
  'Elephant Tourism',
  'Birdwatching Holidays',
  'Jungle Adventure Packages',
  'Marine Wildlife & Dolphin Watching',
  'Gorilla & Chimpanzee Trekking',
  'Nature & Eco-Tourism',
];
