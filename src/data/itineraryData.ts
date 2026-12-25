export interface SightseeingSpot {
  id: string;
  name: string;
  distanceKm: string;
  openTime: string;
  closeTime: string;
  highlights: string;
}

export interface ItineraryZone {
  id: string;
  title: string;
  duration: string;
  summary: string;
  spots: SightseeingSpot[];
}

export interface DestinationItineraryGuide {
  id: string;
  destination: string;
  stateOrCountry: string;
  tagline: string;
  bestTimeOverall: string;
  forBachelors: {
    bestSeason: string;
    vibe: string;
    topPicks: string[];
  };
  forFamilies: {
    bestSeason: string;
    vibe: string;
    topPicks: string[];
  };
  activities: string[];
  zones: ItineraryZone[];
}

export const DESTINATION_ITINERARIES: DestinationItineraryGuide[] = [
  {
    id: 'dest-bangalore',
    destination: 'Bangalore',
    stateOrCountry: 'Karnataka, India',
    tagline: 'Garden City Heritage, Botanical Parks, Royal Palaces & Misty Hill Escapes',
    bestTimeOverall: 'October to February (16°C–28°C, crisp mornings & pleasant evenings)',
    forBachelors: {
      bestSeason: 'September to February (Weekend treks, craft breweries & Nandi sunrise rides)',
      vibe: 'Vibrant nightlife in Indiranagar/Koramangala, sunrise rides to Nandi Hills, and adventure parks.',
      topPicks: ['Nandi Hills Sunrise Ride', 'Wonderla Thrill Rides', 'MG Road & Church Street Walk', 'Skandagiri Night Trek']
    },
    forFamilies: {
      bestSeason: 'October to March (Comfortable daytime sightseeing for kids & elders)',
      vibe: 'Lush botanical gardens, royal palace tours, planetarium & safari parks.',
      topPicks: ['Lalbagh Botanical Garden', 'Bannerghatta Biological Park', 'Bangalore Palace', 'ISKCON Temple & Orion Mall']
    },
    activities: [
      'Botanical & Heritage Walks',
      'Bannerghatta Jungle Safari & Butterfly Park',
      'Sunrise Hilltop Viewing at Nandi Hills',
      'Planetarium & Science Museum Visits',
      'Wonderla Water & Amusement Rides',
      'Local Filter Coffee & Food Trails'
    ],
    zones: [
      {
        id: 'blr-central',
        title: 'Day 1: Central Bangalore, Royal Heritage & Gardens',
        duration: 'Full Day (8–9 hrs)',
        summary: 'Explore Tudor-style royal architecture, lush 240-acre botanical gardens, and iconic civic landmarks.',
        spots: [
          {
            id: 'blr-lalbagh',
            name: 'Lalbagh Botanical Garden & Glass House',
            distanceKm: '4 km from City Centre (Majestic)',
            openTime: '06:00 AM',
            closeTime: '07:00 PM',
            highlights: 'Century-old trees, 1,800+ tropical plant species, Lalbagh Lake & Victorian Glass House.'
          },
          {
            id: 'blr-cubbon',
            name: 'Cubbon Park & Vidhana Soudha View',
            distanceKm: '2 km from City Centre',
            openTime: '06:00 AM',
            closeTime: '08:00 PM',
            highlights: '300-acre green lung, Bamboo Grove, State Central Library & Neo-Dravidian Vidhana Soudha facade.'
          },
          {
            id: 'blr-palace',
            name: 'Bangalore Palace',
            distanceKm: '5.5 km from City Centre',
            openTime: '10:00 AM',
            closeTime: '05:30 PM',
            highlights: '1887 Tudor-style Wadiyar palace, carved wooden interiors, royal portraits & sprawling grounds.'
          },
          {
            id: 'blr-tipu',
            name: 'Tipu Sultan’s Summer Palace',
            distanceKm: '3.5 km from City Centre',
            openTime: '08:30 AM',
            closeTime: '05:30 PM',
            highlights: '18th-century Indo-Islamic teakwood palace with ornate arches and historical museum.'
          }
        ]
      },
      {
        id: 'blr-wildlife',
        title: 'Day 2: Wildlife Safari, Spiritual & Family Attractions',
        duration: 'Full Day (8 hrs)',
        summary: 'Morning safari in Bannerghatta followed by cultural & science landmarks.',
        spots: [
          {
            id: 'blr-bannerghatta',
            name: 'Bannerghatta Biological Park & Safari',
            distanceKm: '23 km from City Centre',
            openTime: '09:30 AM',
            closeTime: '05:00 PM (Closed Tuesdays)',
            highlights: 'Lion, Tiger & Bear Safari, India’s first Butterfly Conservatory & Zoo.'
          },
          {
            id: 'blr-iskcon',
            name: 'ISKCON Sri Radha Krishna Temple',
            distanceKm: '9 km from City Centre',
            openTime: '04:15 AM',
            closeTime: '08:20 PM',
            highlights: 'Hilltop cultural complex, gold-plated dhwaja stambha, Vedic art & serene evening aarti.'
          },
          {
            id: 'blr-planetarium',
            name: 'Jawaharlal Nehru Planetarium',
            distanceKm: '3 km from City Centre',
            openTime: '10:00 AM',
            closeTime: '05:30 PM (Closed Mondays)',
            highlights: 'Sky Theatre astronomy shows, Science Park interactive exhibits for kids.'
          }
        ]
      },
      {
        id: 'blr-outskirts',
        title: 'Day 3: Nandi Hills Sunrise & Adventure Outskirts',
        duration: 'Half / Full Day',
        summary: 'Early morning mist above the clouds at Nandi Hills or full-day theme park fun.',
        spots: [
          {
            id: 'blr-nandi',
            name: 'Nandi Hills Sunrise Point & Tipu’s Drop',
            distanceKm: '61 km from City Centre',
            openTime: '06:00 AM',
            closeTime: '10:00 PM',
            highlights: 'Panoramic sunrise above cloud cover, Bhoga Nandeeshwara Temple & hilltop cycling.'
          },
          {
            id: 'blr-wonderla',
            name: 'Wonderla Amusement & Water Park',
            distanceKm: '28 km from City Centre (Mysore Rd)',
            openTime: '11:00 AM',
            closeTime: '06:00 PM (07:00 PM Weekends)',
            highlights: '60+ high-thrill land & water rides, wave pool & family splash zones.'
          }
        ]
      }
    ]
  },
  {
    id: 'dest-goa',
    destination: 'Goa',
    stateOrCountry: 'Goa, India',
    tagline: 'North Goa Beaches & Forts · South Goa Serenity, Waterfalls & Heritage Churches',
    bestTimeOverall: 'November to February (Sunny 22°C–32°C, calm sea, peak beach weather)',
    forBachelors: {
      bestSeason: 'November to February (Peak beach clubs, festivals & water sports) & October/March (Value season)',
      vibe: 'North Goa energy — Baga, Calangute, Anjuna & Vagator beach shacks, sunset forts, parasailing & nightlife.',
      topPicks: ['Baga & Tito’s Lane Nightlife', 'Chapora Fort Sunset', 'Anjuna Flea Market & Cliff Cafes', 'Scuba & Jet Ski at Grand Island']
    },
    forFamilies: {
      bestSeason: 'October to March (Calm waters, pleasant evenings & safe beach resorts)',
      vibe: 'Relaxed South Goa beaches (Colva, Varca, Palolem), dolphin cruises, spice plantations & Old Goa heritage.',
      topPicks: ['Varca & Palolem Calm Beaches', 'Mandovi River Sunset Cruise', 'Dudhsagar Waterfall Jeep Safari', 'Old Goa Basilica & Spice Farm']
    },
    activities: [
      'Parasailing, Jet Ski & Banana Boat Rides',
      'Scuba Diving & Snorkelling at Grande Island',
      'Mandovi River Sunset & Dinner Cruise',
      'Dudhsagar Waterfall 4x4 Jeep Expedition',
      'Goan Spice Plantation & Heritage Walk',
      'Dolphin Spotting Boat Trips'
    ],
    zones: [
      {
        id: 'goa-north',
        title: 'North Goa: Forts, Vibrant Beaches & Sunset Shacks',
        duration: '1–2 Days',
        summary: 'Historic Portuguese sea forts, bustling golden beaches, flea markets, and water-sports hubs.',
        spots: [
          {
            id: 'goa-aguada',
            name: 'Fort Aguada & Lighthouse',
            distanceKm: '15 km from Panaji',
            openTime: '09:30 AM',
            closeTime: '06:00 PM',
            highlights: '17th-century Portuguese sea fort overlooking the Mandovi estuary & Arabian Sea.'
          },
          {
            id: 'goa-calangute-baga',
            name: 'Calangute & Baga Beach Water Sports Hub',
            distanceKm: '16 km from Panaji',
            openTime: '06:00 AM (Water sports 09:00 AM)',
            closeTime: '11:00 PM (Water sports 05:30 PM)',
            highlights: 'Parasailing, jet skiing, beachfront shacks & vibrant evening boardwalk.'
          },
          {
            id: 'goa-chapora',
            name: 'Chapora Fort & Vagator Cliff',
            distanceKm: '21 km from Panaji',
            openTime: '09:30 AM',
            closeTime: '05:30 PM',
            highlights: 'Iconic panoramic sunset views over Vagator Beach and Chapora River.'
          },
          {
            id: 'goa-anjuna',
            name: 'Anjuna Beach & Wednesday Flea Market',
            distanceKm: '19 km from Panaji',
            openTime: '08:00 AM (Market 09:00 AM)',
            closeTime: '07:00 PM',
            highlights: 'Rocky laterite coves, bohemian cafes, handicrafts & coastal sunset views.'
          }
        ]
      },
      {
        id: 'goa-south',
        title: 'South Goa: Serene Beaches, Old Goa Heritage & Waterfalls',
        duration: '1–2 Days',
        summary: 'Peaceful white-sand beaches ideal for families, UNESCO churches, spice plantations & Dudhsagar.',
        spots: [
          {
            id: 'goa-oldgoa',
            name: 'Basilica of Bom Jesus & Se Cathedral (Old Goa)',
            distanceKm: '10 km from Panaji',
            openTime: '09:00 AM',
            closeTime: '06:30 PM',
            highlights: 'UNESCO World Heritage baroque churches dating back to the 16th century.'
          },
          {
            id: 'goa-varca-colva',
            name: 'Varca & Colva Quiet Family Beaches',
            distanceKm: '36 km from Panaji (South Goa)',
            openTime: 'Open 24 Hours',
            closeTime: 'Shacks until 10:30 PM',
            highlights: 'Clean, uncrowded white sands, gentle waves & serene sunset strolls.'
          },
          {
            id: 'goa-palolem',
            name: 'Palolem Crescent Bay & Dolphin Point',
            distanceKm: '67 km from Panaji',
            openTime: '06:00 AM (Kayaking 08:00 AM)',
            closeTime: '09:00 PM',
            highlights: 'Calm crescent cove perfect for kayaking, butterfly beach boat trips & family swimming.'
          },
          {
            id: 'goa-dudhsagar',
            name: 'Dudhsagar Waterfalls & Spice Plantation',
            distanceKm: '60 km from Panaji (Mollem)',
            openTime: '07:00 AM',
            closeTime: '04:00 PM',
            highlights: 'India’s 310m four-tiered waterfall inside Bhagwan Mahaveer Sanctuary + spice farm lunch.'
          }
        ]
      }
    ]
  },
  {
    id: 'dest-coorg',
    destination: 'Coorg',
    stateOrCountry: 'Karnataka, India',
    tagline: 'Scotland of India · Coffee Plantations, Abbey Falls & Elephant Camps',
    bestTimeOverall: 'October to March (15°C–25°C, misty mornings & lush post-monsoon greens)',
    forBachelors: {
      bestSeason: 'June to September (Monsoon waterfalls & Tadiandamol treks) & Oct–Feb',
      vibe: 'Misty ridge treks, jeep trails to Mandalpatti, river rafting in Barapole & campfire nights.',
      topPicks: ['Mandalpatti 4x4 Jeep Sunrise', 'Tadiandamol Peak Trek', 'Barapole River Rafting', 'Abbey Falls']
    },
    forFamilies: {
      bestSeason: 'October to May (Safe road conditions, elephant bathing & coffee estate walks)',
      vibe: 'Peaceful coffee plantation stays, Dubare Elephant Camp, Golden Temple & sunset at Raja’s Seat.',
      topPicks: ['Dubare Elephant Camp', 'Namdroling Golden Temple', 'Raja’s Seat Sunset Garden', 'Coffee & Spice Estate Tour']
    },
    activities: [
      'Guided Coffee & Pepper Plantation Walks',
      'Elephant Interaction at Dubare Camp',
      '4x4 Off-Road Jeep Drive to Mandalpatti',
      'Waterfall Viewing at Abbey & Iruppu Falls',
      'Kodava Culinary Tasting'
    ],
    zones: [
      {
        id: 'coorg-madikeri',
        title: 'Day 1: Madikeri Highlights, Falls & Sunset Point',
        duration: 'Full Day',
        summary: 'Waterfalls, historic fort, and panoramic Western Ghats sunset views.',
        spots: [
          {
            id: 'coorg-abbey',
            name: 'Abbey Falls',
            distanceKm: '8 km from Madikeri',
            openTime: '09:00 AM',
            closeTime: '05:00 PM',
            highlights: '70-ft cascade surrounded by private coffee and cardamom estates.'
          },
          {
            id: 'coorg-rajaseat',
            name: 'Raja’s Seat Garden',
            distanceKm: '1 km from Madikeri',
            openTime: '05:30 AM',
            closeTime: '08:00 PM',
            highlights: 'Valley sunset pavilion, musical fountain & toy train for children.'
          },
          {
            id: 'coorg-mandalpatti',
            name: 'Mandalpatti Peak Viewpoint',
            distanceKm: '19 km from Madikeri',
            openTime: '06:00 AM',
            closeTime: '06:00 PM',
            highlights: 'Dramatic 1,600m mist-covered mountain ridge reachable by 4x4 jeep.'
          }
        ]
      },
      {
        id: 'coorg-kushalnagar',
        title: 'Day 2: Dubare Elephant Camp & Golden Temple',
        duration: 'Full Day',
        summary: 'Riverfront wildlife interaction and Tibetan monastery culture.',
        spots: [
          {
            id: 'coorg-dubare',
            name: 'Dubare Elephant Camp (Cauvery River)',
            distanceKm: '29 km from Madikeri',
            openTime: '09:00 AM (Morning session) / 04:30 PM',
            closeTime: '11:00 AM / 05:30 PM',
            highlights: 'River crossing by motorboat, elephant feeding & riverside nature walks.'
          },
          {
            id: 'coorg-golden-temple',
            name: 'Namdroling Monastery (Golden Temple), Bylakuppe',
            distanceKm: '34 km from Madikeri',
            openTime: '09:00 AM',
            closeTime: '06:00 PM',
            highlights: '40-ft golden Buddha statues, Tibetan prayer wheels & peaceful courtyards.'
          }
        ]
      }
    ]
  },
  {
    id: 'dest-munnar',
    destination: 'Munnar',
    stateOrCountry: 'Kerala, India',
    tagline: 'Rolling Tea Plantations, Eravikulam National Park & Misty Dams',
    bestTimeOverall: 'September to March (10°C–22°C, clear mountain views & emerald tea slopes)',
    forBachelors: {
      bestSeason: 'August to February (Misty jeep trails to Kolukkumalai & trekking)',
      vibe: 'World’s highest tea estate sunrise jeep safari at Kolukkumalai, waterfalls & mountain biking.',
      topPicks: ['Kolukkumalai Sunrise Jeep Safari', 'Meesapulimala Trek', 'Top Station Clouds View', 'Attukad Waterfalls']
    },
    forFamilies: {
      bestSeason: 'October to May (Comfortable weather for boating, tea museum & wildlife)',
      vibe: 'Pedal boating at Mattupetty Dam, Tata Tea Museum, Echo Point & gentle Nilgiri Tahr spotting.',
      topPicks: ['Eravikulam National Park', 'Mattupetty Dam Boating', 'KDHP Tea Museum', 'Rose Garden & Blossom Park']
    },
    activities: [
      'Tea Factory & Tasting Tours',
      'Speed & Pedal Boating at Mattupetty & Kundala Lakes',
      'Nilgiri Tahr Wildlife Viewing',
      'Sunrise Jeep Safari to Kolukkumalai',
      'Ayurvedic Spa & Kathakali Cultural Shows'
    ],
    zones: [
      {
        id: 'munnar-mattupetty',
        title: 'Day 1: Mattupetty Dam, Echo Point & Top Station',
        duration: 'Full Day',
        summary: 'Scenic reservoir drives through lush tea gardens up to the Tamil Nadu border.',
        spots: [
          {
            id: 'munnar-tea-museum',
            name: 'KDHP Tea Museum',
            distanceKm: '2 km from Munnar Town',
            openTime: '09:00 AM',
            closeTime: '04:00 PM (Closed Mondays)',
            highlights: '19th-century tea processing machinery, tea tasting & Munnar history.'
          },
          {
            id: 'munnar-mattupetty',
            name: 'Mattupetty Dam & Boating Lake',
            distanceKm: '13 km from Munnar Town',
            openTime: '09:30 AM',
            closeTime: '05:00 PM',
            highlights: 'Serene reservoir surrounded by shola forests with speed & pedal boats.'
          },
          {
            id: 'munnar-topstation',
            name: 'Top Station Viewpoint',
            distanceKm: '32 km from Munnar Town',
            openTime: '06:00 AM',
            closeTime: '06:00 PM',
            highlights: 'Highest point in Munnar (1,700m) offering panoramic Western Ghats cloud valleys.'
          }
        ]
      },
      {
        id: 'munnar-eravikulam',
        title: 'Day 2: Eravikulam National Park & Waterfalls',
        duration: 'Full Day',
        summary: 'Wildlife conservation trails and misty cascades.',
        spots: [
          {
            id: 'munnar-eravikulam',
            name: 'Eravikulam National Park (Rajamalai)',
            distanceKm: '13 km from Munnar Town',
            openTime: '07:30 AM',
            closeTime: '04:00 PM',
            highlights: 'Home to the endangered Nilgiri Tahr and views of Anamudi Peak.'
          },
          {
            id: 'munnar-attukad',
            name: 'Attukad Waterfalls',
            distanceKm: '9 km from Munnar Town',
            openTime: '08:00 AM',
            closeTime: '06:00 PM',
            highlights: 'Cascading waterfall tucked between Pallivasal hills & spice valleys.'
          }
        ]
      }
    ]
  },
  {
    id: 'dest-udaipur',
    destination: 'Udaipur',
    stateOrCountry: 'Rajasthan, India',
    tagline: 'City of Lakes · Royal Palaces, Pichola Boat Rides & Aravalli Sunsets',
    bestTimeOverall: 'October to March (12°C–26°C, royal courtyard evenings & pleasant lake breezes)',
    forBachelors: {
      bestSeason: 'October to February (Rooftop lakefront cafes, Bahubali Hills & Udaipur sunsets)',
      vibe: 'Sunset hikes at Bahubali Hills, rooftop lakeside dining overlooking Lake Pichola & vintage car museums.',
      topPicks: ['Bahubali Hills Sunset View', 'Ambrai Ghat Evening Walk', 'Sajjangarh Monsoon Palace', 'Rooftop Old City Cafes']
    },
    forFamilies: {
      bestSeason: 'October to March (Ideal daytime palace tours & cultural puppet shows)',
      vibe: 'City Palace heritage walk, Lake Pichola sunset boat cruise, Saheliyon-ki-Bari & Bagore Ki Haveli folk dance.',
      topPicks: ['City Palace & Crystal Gallery', 'Lake Pichola Boat Ride', 'Saheliyon-ki-Bari Gardens', 'Bagore Ki Haveli Folk Show']
    },
    activities: [
      'Lake Pichola & Fateh Sagar Boat Cruises',
      'Royal City Palace Heritage Walks',
      'Dharohar Rajasthani Folk Dance & Puppet Show',
      'Karni Mata Ropeway Sunset Ride',
      'Traditional Mewari Thali Dining'
    ],
    zones: [
      {
        id: 'udr-heritage',
        title: 'Day 1: City Palace, Lake Pichola & Folk Evening',
        duration: 'Full Day',
        summary: 'Mewar’s grandest lakeside palace complex followed by boat cruise and evening cultural show.',
        spots: [
          {
            id: 'udr-citypalace',
            name: 'City Palace Museum, Udaipur',
            distanceKm: '2 km from City Centre',
            openTime: '09:30 AM',
            closeTime: '05:30 PM',
            highlights: 'Rajasthan’s largest palace complex with Mor Chowk, Sheesh Mahal & lake balconies.'
          },
          {
            id: 'udr-pichola',
            name: 'Lake Pichola Sunset Boat Ride (Jagmandir)',
            distanceKm: '2.5 km from City Centre',
            openTime: '09:00 AM',
            closeTime: '06:00 PM',
            highlights: 'Cruise past Taj Lake Palace and stop at historic Jagmandir Island Palace.'
          },
          {
            id: 'udr-bagore',
            name: 'Bagore Ki Haveli (Dharohar Folk Show)',
            distanceKm: '2.5 km from City Centre',
            openTime: '09:30 AM (Show 07:00 PM)',
            closeTime: '05:30 PM (Show 08:00 PM)',
            highlights: '18th-century waterfront haveli hosting live Ghoomar, Bhavai & puppet performances.'
          }
        ]
      },
      {
        id: 'udr-lakes',
        title: 'Day 2: Fateh Sagar, Gardens & Monsoon Palace',
        duration: 'Full Day',
        summary: 'Fountain gardens, ropeway views, and hilltop sunset panoramas.',
        spots: [
          {
            id: 'udr-saheliyon',
            name: 'Saheliyon-ki-Bari (Garden of the Maidens)',
            distanceKm: '4 km from City Centre',
            openTime: '09:00 AM',
            closeTime: '07:00 PM',
            highlights: 'Marble pavilions, lotus pools & gravity-fed fountains built for royal ladies.'
          },
          {
            id: 'udr-sajjangarh',
            name: 'Sajjangarh Monsoon Palace',
            distanceKm: '9 km from City Centre',
            openTime: '09:00 AM',
            closeTime: '06:00 PM',
            highlights: 'Hilltop Aravalli palace overlooking all of Udaipur’s interconnected lakes.'
          }
        ]
      }
    ]
  },
  {
    id: 'dest-ooty',
    destination: 'Ooty',
    stateOrCountry: 'Tamil Nadu, India',
    tagline: 'Queen of Hill Stations · Nilgiri Toy Train, Botanical Gardens & Doddabetta',
    bestTimeOverall: 'October to June (Cool 12°C–22°C; peak flower show in May & crisp winter Oct–Feb)',
    forBachelors: {
      bestSeason: 'October to March (Misty Pine Forest rides, Avalanche Lake & Pykara falls)',
      vibe: 'Scenic winding hill drives, Avalanche Lake jeep trails, Pykara speedboating & homemade Nilgiri chocolate.',
      topPicks: ['Pykara Lake & Waterfalls', 'Avalanche Lake Forest Trail', 'Pine Forest & Shooting Point', 'Nilgiri Mountain Railway']
    },
    forFamilies: {
      bestSeason: 'March to June & October to February (Calm boating, flower gardens & toy train)',
      vibe: 'Toy Train ride, Ooty Lake boating, Government Botanical Gardens, Rose Garden & Tea Factory.',
      topPicks: ['Nilgiri Mountain Railway Toy Train', 'Ooty Botanical Gardens', 'Ooty Lake Pedal Boating', 'Doddabetta Peak Telescope']
    },
    activities: [
      'UNESCO Nilgiri Mountain Railway Toy Train Ride',
      'Boating at Ooty Lake & Pykara Lake',
      'Nilgiri Tea & Handmade Chocolate Factory Tours',
      'Botanical & Rose Garden Walks'
    ],
    zones: [
      {
        id: 'ooty-town',
        title: 'Day 1: Botanical Gardens, Ooty Lake & Doddabetta Peak',
        duration: 'Full Day',
        summary: 'Classic Nilgiri landmarks and highest peak vistas.',
        spots: [
          {
            id: 'ooty-botanical',
            name: 'Government Botanical Garden',
            distanceKm: '2 km from Ooty Bus Stand',
            openTime: '07:00 AM',
            closeTime: '06:30 PM',
            highlights: '55-acre terraced garden with 20-million-year-old fossilized tree trunk & fern house.'
          },
          {
            id: 'ooty-lake',
            name: 'Ooty Lake & Boat House',
            distanceKm: '1.5 km from City Centre',
            openTime: '09:00 AM',
            closeTime: '06:00 PM',
            highlights: 'Paddle boats, rowboats, mini-train & lakeside cycling for kids.'
          },
          {
            id: 'ooty-doddabetta',
            name: 'Doddabetta Peak & Telescope House',
            distanceKm: '9 km from Ooty Town',
            openTime: '07:00 AM',
            closeTime: '06:30 PM',
            highlights: 'Highest peak in the Nilgiris (2,637m) with panoramic views of Coimbatore plains.'
          }
        ]
      }
    ]
  },
  {
    id: 'dest-bali',
    destination: 'Bali',
    stateOrCountry: 'Indonesia (International)',
    tagline: 'Ubud Rice Terraces, Sea Temples, Nusa Penida & Seminyak Beach Clubs',
    bestTimeOverall: 'April to October (Dry sunny season 24°C–30°C, calm ocean & clear sunsets)',
    forBachelors: {
      bestSeason: 'May to September (Peak Canggu/Seminyak beach clubs, surf & Nusa Penida)',
      vibe: 'Cliffside beach clubs in Uluwatu, surf lessons in Kuta/Canggu, Mount Batur sunrise trek & island hopping.',
      topPicks: ['Uluwatu Cliff & Kecak Dance', 'Nusa Penida Kelingking Cliff', 'Mount Batur Sunrise Jeep', 'Seminyak Beach Clubs']
    },
    forFamilies: {
      bestSeason: 'April to October (Dry weather ideal for Bali Safari, Waterbom & Ubud)',
      vibe: 'Ubud Sacred Monkey Forest, Bali Safari & Marine Park, Waterbom Waterpark & Tanah Lot sunset.',
      topPicks: ['Bali Safari & Marine Park', 'Waterbom Bali Waterpark', 'Tegalalang Rice Terraces', 'Tanah Lot Sea Temple']
    },
    activities: [
      'Ubud Jungle Swing & Tegalalang Rice Walk',
      'Nusa Penida Speedboat & Snorkelling',
      'Traditional Balinese Kecak Fire Dance',
      'Bali Safari & Waterbom Family Fun',
      'Balinese Spa & Flower Bath'
    ],
    zones: [
      {
        id: 'bali-ubud',
        title: 'Day 1: Ubud Cultural Heart, Rice Terraces & Kintamani',
        duration: 'Full Day',
        summary: 'Lush emerald rice paddies, sacred monkey forest, and volcano vistas.',
        spots: [
          {
            id: 'bali-tegalalang',
            name: 'Tegalalang Rice Terraces & Jungle Swing',
            distanceKm: '10 km from Ubud Centre',
            openTime: '07:00 AM',
            closeTime: '06:00 PM',
            highlights: 'UNESCO Subak terraced paddies, bamboo walkways & panoramic Bali swings.'
          },
          {
            id: 'bali-monkey',
            name: 'Sacred Monkey Forest Sanctuary',
            distanceKm: '1 km from Ubud Centre',
            openTime: '09:00 AM',
            closeTime: '06:00 PM',
            highlights: '14th-century moss-covered jungle temples inhabited by friendly long-tailed macaques.'
          },
          {
            id: 'bali-tanahlot',
            name: 'Tanah Lot Sea Temple',
            distanceKm: '20 km from Seminyak',
            openTime: '06:00 AM',
            closeTime: '07:00 PM',
            highlights: 'Iconic 16th-century offshore rock temple famed for golden Indian Ocean sunsets.'
          }
        ]
      }
    ]
  },
  {
    id: 'dest-dubai',
    destination: 'Dubai',
    stateOrCountry: 'United Arab Emirates (International)',
    tagline: 'Burj Khalifa, Desert Safari, Palm Jumeirah & Global Theme Parks',
    bestTimeOverall: 'November to March (Pleasant 18°C–28°C, ideal for outdoor desert & beach)',
    forBachelors: {
      bestSeason: 'November to March (Rooftop lounges, JBR Beach, skydive & dune bashing)',
      vibe: 'High-octane desert dune bashing, Marina yacht cruises, Palm Jumeirah beach clubs & Dubai Frame.',
      topPicks: ['Evening Desert Safari & Dune Bashing', 'Dubai Marina Yacht Tour', 'Burj Khalifa At The Top', 'JBR Walk & Ain Dubai Views']
    },
    forFamilies: {
      bestSeason: 'November to March (Outdoor Global Village, Miracle Garden & Aquaventure)',
      vibe: 'Aquaventure Waterpark, Dubai Aquarium, Miracle Garden, Global Village & family desert BBQ.',
      topPicks: ['Aquaventure Waterpark (Palm)', 'Dubai Aquarium & Underwater Zoo', 'Dubai Miracle Garden', 'Global Village Family Pavilions']
    },
    activities: [
      '4x4 Red Dunes Desert Safari & BBQ Dinner',
      'Burj Khalifa 124th/125th Floor Observation Deck',
      'Dubai Fountain Evening Show & Marina Dhow Cruise',
      'Aquaventure Waterpark & Lost Chambers Aquarium'
    ],
    zones: [
      {
        id: 'dxb-downtown',
        title: 'Day 1: Downtown Dubai, Burj Khalifa & Desert Safari',
        duration: 'Full Day',
        summary: 'Iconic skyline landmarks by morning and Arabian desert dunes by sunset.',
        spots: [
          {
            id: 'dxb-burj',
            name: 'Burj Khalifa (At The Top) & Dubai Mall Aquarium',
            distanceKm: 'Downtown Dubai',
            openTime: '08:00 AM',
            closeTime: '11:30 PM',
            highlights: 'World’s tallest observation deck, Dubai Fountain show & massive indoor aquarium.'
          },
          {
            id: 'dxb-desert',
            name: 'Lahbab Red Dunes Evening Desert Safari',
            distanceKm: '45 km from Downtown Dubai',
            openTime: '03:00 PM (Pick-up)',
            closeTime: '09:30 PM',
            highlights: '4x4 dune bashing, camel ride, sunset photos, Tanoura dance & Arabian BBQ dinner.'
          },
          {
            id: 'dxb-miracle',
            name: 'Dubai Miracle Garden',
            distanceKm: '22 km from Downtown Dubai',
            openTime: '09:00 AM',
            closeTime: '09:00 PM (Nov–Apr)',
            highlights: '150+ million blooming flowers arranged in Emirates A380 & castle sculptures.'
          }
        ]
      }
    ]
  }
];
