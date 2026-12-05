// All project content, taken from the Sri Nandana Paradise e-brochure (12-11-26).
// Edit here; components read from this file.

export const img = (name) => `./images/${name}`

export const PROJECT = {
  name: 'Sri Nandana Paradise',
  developer: 'Sri Nandana Infra',
  rera: 'PRM/KA/RERA/1251/308/PR/301026/009059',
  phone: '+91  9066 663 333',
  phoneHref: 'tel:+919066664444',
  whatsapp: 'https://wa.me/919066664444?text=' +
    encodeURIComponent('Hi, I am interested in Sri Nandana Paradise. Please share details.'),
  email: 'info@spacez.in',
  brochure: './brochure/Sri-Nandana-Paradise-Brochure.pdf',
  addressLines: [
    'Hilalige Rd, Nearby Gold Coins Club,',
    'Glass Factory Layout, Electronic City Phase-2,',
    'Andapura, Karnataka 560100',
  ],
  shortLocation:
    'Ananthanagar Road, Hilalige Main Road, near Gold Coins Club, Andapura, off Electronic City Phase-2',
  mapEmbed:
    'https://maps.google.com/maps?q=' +
    encodeURIComponent('Hilalige Road, Gold Coins Club, Electronic City Phase 2, Andapura, Bengaluru 560100') +
    '&z=14&output=embed',
  mapLink:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Gold Coins Club, Hilalige Road, Electronic City Phase 2, Bengaluru'),
}

export const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'construction', label: 'Construction' },
  { id: 'floor-plans', label: 'Floor plans' },
  { id: 'specifications', label: 'Specifications' },
  { id: 'location', label: 'Location' },
  { id: 'contact', label: 'Contact' },
]

export const HIGHLIGHTS = [
  { title: '3 BHK', note: '1500 to 1650 sq.ft' },
  { title: '2 BHK', note: '1205 to 1240 sq.ft' },
  { title: 'BMRDA', note: 'Approved' },
  { title: 'CC & OC', note: 'Project' },
  { title: 'No common wall', note: 'Between homes' },
  { title: 'RERA', note: 'Approved' },
  { title: '100%', note: 'Vastu' },
  { title: '56%', note: 'Open space' },
  { title: 'E-Khatha', note: 'Flats' },
]

export const PROMISES = [
  'Mother Nature will take care of you',
  'Society will applaud you',
  'Life will toast you',
  'Health will smile on you',
  'Generations will remember you',
  'Your children will thank you',
]

// Ground floor plan legend: numbers match the master plan image.
export const AMENITY_LEGEND = [
  'Entry / exit gate',
  'Entry / exit ramp',
  'Elders park',
  'Multipurpose lawn: party, gathering, informal play, yoga lawn',
  'Lawn',
  'Jogging track',
  'Medical plants',
  'Birds & pet park',
  'Gym',
  'Indoor games',
  'Multipurpose hall',
  'Swimming pool',
  'Kids pool',
  'Pool deck',
  'Ladies change room, shower with W.C',
  'Gents change room, shower with W.C',
  'Herbal garden',
  'Zen garden',
  "Children's play area",
  'Lift',
]

export const AMENITY_GALLERY = [
  { src: 'amenity-pool.webp', title: 'A place to pause & unwind', alt: 'Swimming pool and pool deck' },
  { src: 'amenity-kids-play.webp', title: "A vibrant kids' play area designed for joyful moments", alt: "Children's play area with slides" },
  { src: 'amenity-garden.webp', title: 'Landscaped garden spaces', alt: 'Landscaped garden with pergola seating' },
  { src: 'amenity-zen-garden.webp', title: 'A tranquil meditation-inspired corner', alt: 'Zen garden with stone lanterns' },
]

const u = (no, type, area, facing) => ({ no, type, area, facing })

export const WINGS = [
  {
    id: 'wing-1',
    label: 'Wing 1',
    image: 'floor-plan-wing-1.webp',
    units: [
      u('01', '3 BHK', 1540, 'North'), u('02', '2 BHK', 1205, 'West'), u('03', '3 BHK', 1540, 'North'),
      u('04', '3 BHK', 1530, 'East'), u('05', '3 BHK', 1500, 'East'), u('06', '3 BHK', 1655, 'East'),
      u('07', '2 BHK', 1240, 'East'), u('08', '3 BHK', 1515, 'East'), u('09', '3 BHK', 1545, 'East'),
    ],
  },
  {
    id: 'wing-2',
    label: 'Wing 2',
    image: 'floor-plan-wing-2.webp',
    units: [
      u('10', '3 BHK', 1545, 'North'), u('11', '2 BHK', 1205, 'West'), u('12', '3 BHK', 1530, 'North'),
      u('13', '3 BHK', 1530, 'East'), u('14', '3 BHK', 1500, 'East'), u('15', '3 BHK', 1650, 'East'),
      u('16', '3 BHK', 1505, 'East'), u('17', '3 BHK', 1475, 'North'),
    ],
  },
  {
    id: 'wing-3',
    label: 'Wing 3',
    image: 'floor-plan-wing-3.webp',
    units: [
      u('18', '3 BHK', 1545, 'North'), u('19', '2 BHK', 1205, 'West'), u('20', '3 BHK', 1540, 'North'),
      u('21', '3 BHK', 1530, 'East'), u('22', '3 BHK', 1500, 'East'), u('23', '3 BHK', 1650, 'East'),
      u('24', '3 BHK', 1505, 'East'), u('25', '3 BHK', 1510, 'North'),
    ],
  },
]

export const ISOMETRICS = [
  { src: 'iso-2bhk-unit-2.webp', title: 'Unit 2', detail: '2 BHK, 1205 sq.ft, west facing' },
  { src: 'iso-3bhk-unit-6.webp', title: 'Unit 6', detail: '3 BHK, 1650 sq.ft, east facing' },
]

export const SPECIFICATIONS = [
  { title: 'Framed structure', items: ['RCC framed structure designed for Zone II regulations'] },
  { title: 'Walls', items: ['6" thick external walls and 4" thick internal walls of solid block masonry'] },
  { title: 'Plastering', items: ['Double coat sponge finish for external walls', 'Neeru finish for internal walls'] },
  { title: 'Painting', items: ['Asian Paints interior emulsion', 'External Apex, enamel paint for grills and doors'] },
  { title: 'Flooring', items: ['Vitrified tiles in hall, dining, kitchen and all bedrooms', 'Anti-skid tiles in balcony and utility'] },
  { title: 'Doors', items: ['Main door: teak wood frame with teak panelled door', 'All other doors: red sal wood frame with flush doors'] },
  { title: 'Windows', items: ['UPVC windows with 3 track and 2 track'] },
  { title: 'Kitchen', items: ['Steel sink on granite platform with 2 ft dado above platform', 'Power points for water purifier, refrigerator, cooking range and exhaust fan'] },
  { title: 'Electrical', items: ['Provision for 1 AC point in master bedroom', 'TV and telecom points in living and master bedroom', 'GreatWhite / Anchor / equivalent switches'] },
  { title: 'Toilets', items: ['Jaquar / equivalent hot & cold mixer in master bedroom', 'Glazed ceramic tiles, wall tiles up to 7 ft height', 'Jaquar / equivalent sanitary fittings', 'EWC and wash basin in all toilets'] },
  { title: 'Common areas', items: ['Granite flooring for lobby and staircase', 'MS railings on all floors', 'Balcony SS grills with glass'] },
  { title: 'Water supply', items: ['24-hour water supply with sump and borewell'] },
  { title: 'Car parking', items: ['Spacious covered car parking'] },
  { title: 'Lifts', items: ['3 standard make lifts'] },
]

export const INTERIORS = [
  { src: 'interior-bathroom.webp', alt: 'Bathroom interior with glass shower' },
  { src: 'interior-kitchen.webp', alt: 'Modular kitchen interior' },
  { src: 'interior-dining.webp', alt: 'Dining area interior' },
]

export const LOCATION_GROUPS = [
  { icon: 'briefcase', title: 'IT parks', summary: '3.5 km', items: ['Infosys, HP, TCS, Timken, Wipro Technologies – 3.5 km'] },
  { icon: 'hospital', title: 'Hospitals', summary: 'from 2.2 km', items: ['Narayana Hrudayalaya – 2.2 km', 'Bhoomika Multi Speciality Hospital – 2.5 km', 'Live 100 Hospital', 'Swamy Trauma Care', 'Sparsh Hospital', 'Vimalaya Hospital', 'Srinidhi Hospital'] },
  { icon: 'cart', title: 'Shopping & leisure', summary: 'from 2 km', items: ["D'Mart – 2 km", 'Gold Coins Club – 3 km'] },
  { icon: 'school', title: 'Schools & colleges', summary: 'from 1.5 km', items: ['SFS School & College – 1.5 km', 'National Public School (NPS) – 1.5 km', 'Symbiosis and PES University – 2.5 km', 'JSP School', 'Delhi Public School', 'Vidya Vahini Public School', 'Day School', 'Paradise Residential School', 'Acts Secondary School', 'BRS Global Center', 'Suryodaya Pre University College'] },
  { icon: 'road', title: 'Roads', summary: 'from 1.25 km', items: ['6-lane Bangalore–Hosur Main Road (NH-7) – 1.25 km', 'Elevated 4-lane expressway flyover – 3.5 km', 'Electronic City corridor & NICE Road – 4.5 km'] },
  { icon: 'train', title: 'Metro stations', summary: '5 stations', items: ['Bommasandra', 'Biocon Hebbagodi', 'Huskur Road', 'Hosa Road', 'Electronic City'] },
  { icon: 'bank', title: 'Banks', summary: '2 km', items: ['ICICI', 'HDFC', 'Axis Bank', 'Indian Bank', 'Punjab National Bank'] },
]

export const WITHIN_5KM = [
  'Metro stations', 'Shopping malls', 'Ring road', 'Health centres', 'Corporate companies',
  'Schools & colleges', 'Fast food & restaurants', 'Banks', 'Entertainment zones',
]

// Unit outlines on each wing's typical floor plan image: [left%, top%, width%, height%]
export const PLAN_HOTSPOTS = { "wing-1": { "03": [4.05, 4.07, 16.37, 21.48], "04": [22.96, 4.07, 14.59, 25.56], "05": [40.14, 4.07, 16.59, 22.59], "02": [2.16, 28.15, 16.21, 19.63], "06": [40.25, 27.04, 18.37, 23.33], "01": [3.94, 50.59, 16.48, 23.85], "09": [22.96, 42.96, 14.59, 31.11], "07": [40.25, 52.96, 15.94, 18.89], "08": [40.25, 74.81, 18.1, 22.22] }, "wing-2": { "12": [5.83, 4.07, 21.18, 27.78], "13": [30.42, 4.07, 19.02, 32.96], "14": [52.67, 4.07, 23.77, 26.3], "11": [3.35, 36.07, 20.69, 24.3], "15": [52.67, 34.81, 23.77, 30.37], "10": [3.35, 64.44, 23.66, 27.78], "17": [30.42, 60.0, 19.02, 32.22], "16": [52.67, 68.52, 23.77, 27.04] }, "wing-3": { "20": [3.13, 5.56, 23.34, 27.04], "21": [29.61, 5.56, 19.29, 31.85], "22": [51.59, 5.56, 23.23, 26.3], "19": [3.13, 36.07, 20.37, 24.67], "23": [51.59, 35.41, 23.23, 29.78], "18": [3.13, 64.44, 23.34, 27.41], "25": [29.61, 59.63, 19.56, 32.22], "24": [51.59, 68.52, 23.23, 27.04] } }

// Construction time-lapse stages (t = 0..1 across the image sequence)
export const BUILD_STAGES = [
  { at: 0.0, title: 'Site secured', text: 'The plot is cleared, levelled and hoarded off. BMRDA approval and RERA registration in place.' },
  { at: 0.13, title: 'RCC frame rises', text: 'Columns and slabs go up floor by floor: an RCC framed structure designed for Zone II.' },
  { at: 0.3, title: 'Block masonry', text: '6-inch external and 4-inch internal walls in solid block masonry.' },
  { at: 0.46, title: 'Scaffolding & plaster', text: 'Double-coat sponge finish on the outside, neeru finish inside, under shade-net for safety.' },
  { at: 0.6, title: 'Facade & finishes', text: 'Asian Paints, UPVC windows, SS-and-glass balcony grills and granite lobbies.' },
  { at: 0.9, title: 'Ready for families', text: 'Hoarding comes down: landscaping, compound wall and gate complete. CC & OC project.' },
]

export const ALL_UNITS = WINGS.flatMap((w) => w.units.map((u) => ({ ...u, wing: w.id, wingLabel: w.label })))
