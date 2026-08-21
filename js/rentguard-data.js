/**
 * RentGuard (Bahrain) — reference comparable dataset
 * -----------------------------------------------------
 * This is a SAMPLE / SEED dataset used to demonstrate the RentGuard
 * algorithm end-to-end. Rents and sizes are illustrative of typical
 * Bahrain market ranges by area/type as of recent years — they are
 * NOT pulled from a live listings feed.
 *
 * For production use, replace RENTGUARD_COMPARABLES with real,
 * regularly-refreshed listings (e.g. scraped/ingested from local
 * classifieds, brokers, or a real-estate data provider) that follow
 * the same object shape. The algorithm in rentguard-algorithm.js does
 * not care where the array comes from.
 *
 * Shape of one comparable:
 * {
 *   id: string,
 *   block: number,          // Bahrain block number
 *   road: number,           // road number within the block
 *   building: number,       // building/house number
 *   area: string,           // neighborhood name (Juffair, Seef, ...)
 *   propertyType: 'apartment' | 'duplex' | 'townhouse' | 'villa',
 *   bedrooms: number,
 *   sizeSqm: number,
 *   furnished: 'furnished' | 'semi-furnished' | 'unfurnished',
 *   features: string[],     // e.g. 'sea view', 'pool', 'covered parking'
 *   rentBHD: number,        // monthly rent
 *   listedMonthsAgo: number // how many months ago this listing/lease was recorded
 * }
 */

// Maps a Bahrain block number to the neighborhood it belongs to.
// Used to work out "same block" vs "nearby blocks (same area)" vs
// "wider area" (rest of Bahrain) when a subject property's block
// isn't itself present in the comparable dataset.
const RENTGUARD_BLOCK_AREA_MAP = {
  // Juffair
  338: 'Juffair', 339: 'Juffair', 341: 'Juffair', 342: 'Juffair',
  // Adliya
  335: 'Adliya', 336: 'Adliya', 337: 'Adliya',
  // Seef
  424: 'Seef', 425: 'Seef', 426: 'Seef',
  // Amwaj Islands
  431: 'Amwaj Islands', 432: 'Amwaj Islands', 433: 'Amwaj Islands',
  // Saar
  750: 'Saar', 751: 'Saar', 752: 'Saar',
  // Riffa
  905: 'Riffa', 906: 'Riffa', 907: 'Riffa',
  // Janabiya
  780: 'Janabiya', 781: 'Janabiya',
  // Budaiya
  570: 'Budaiya', 571: 'Budaiya',
  // Hidd
  252: 'Hidd', 253: 'Hidd',
  // Muharraq
  201: 'Muharraq', 202: 'Muharraq',
};

const RENTGUARD_COMPARABLES = [
  // ---- Juffair (338/339/341/342) — apartment-heavy, expat rental hub ----
  { id: 'JF-01', block: 338, road: 12, building: 1450, area: 'Juffair', propertyType: 'apartment', bedrooms: 1, sizeSqm: 65,  furnished: 'furnished',      features: ['gym', 'covered parking', 'pool'],            rentBHD: 320, listedMonthsAgo: 2 },
  { id: 'JF-02', block: 338, road: 15, building: 1220, area: 'Juffair', propertyType: 'apartment', bedrooms: 2, sizeSqm: 105, furnished: 'furnished',      features: ['gym', 'pool', 'covered parking', 'balcony'], rentBHD: 480, listedMonthsAgo: 1 },
  { id: 'JF-03', block: 338, road: 18, building: 980,  area: 'Juffair', propertyType: 'apartment', bedrooms: 2, sizeSqm: 110, furnished: 'semi-furnished',  features: ['pool', 'covered parking'],                   rentBHD: 430, listedMonthsAgo: 4 },
  { id: 'JF-04', block: 339, road: 22, building: 340,  area: 'Juffair', propertyType: 'apartment', bedrooms: 3, sizeSqm: 155, furnished: 'furnished',      features: ['gym', 'pool', 'sea view', 'maid room'],      rentBHD: 650, listedMonthsAgo: 3 },
  { id: 'JF-05', block: 339, road: 24, building: 512,  area: 'Juffair', propertyType: 'apartment', bedrooms: 2, sizeSqm: 100, furnished: 'unfurnished',     features: ['covered parking'],                           rentBHD: 350, listedMonthsAgo: 6 },
  { id: 'JF-06', block: 341, road: 31, building: 77,   area: 'Juffair', propertyType: 'duplex',    bedrooms: 3, sizeSqm: 170, furnished: 'furnished',      features: ['pool', 'covered parking', 'balcony'],        rentBHD: 620, listedMonthsAgo: 5 },
  { id: 'JF-07', block: 342, road: 9,  building: 205,  area: 'Juffair', propertyType: 'apartment', bedrooms: 1, sizeSqm: 70,  furnished: 'semi-furnished',  features: ['covered parking'],                           rentBHD: 300, listedMonthsAgo: 7 },

  // ---- Adliya (335/336/337) — mixed low-rise apartments, cafe district ----
  { id: 'AD-01', block: 335, road: 3,  building: 610,  area: 'Adliya', propertyType: 'apartment', bedrooms: 1, sizeSqm: 60,  furnished: 'furnished',      features: ['covered parking'],                     rentBHD: 260, listedMonthsAgo: 2 },
  { id: 'AD-02', block: 335, road: 5,  building: 44,   area: 'Adliya', propertyType: 'apartment', bedrooms: 2, sizeSqm: 95,  furnished: 'furnished',      features: ['covered parking', 'balcony'],          rentBHD: 380, listedMonthsAgo: 3 },
  { id: 'AD-03', block: 336, road: 8,  building: 812,  area: 'Adliya', propertyType: 'apartment', bedrooms: 2, sizeSqm: 100, furnished: 'unfurnished',     features: [],                                       rentBHD: 300, listedMonthsAgo: 8 },
  { id: 'AD-04', block: 336, road: 11, building: 90,   area: 'Adliya', propertyType: 'duplex',    bedrooms: 3, sizeSqm: 160, furnished: 'semi-furnished',  features: ['covered parking', 'maid room'],        rentBHD: 500, listedMonthsAgo: 5 },
  { id: 'AD-05', block: 337, road: 14, building: 233,  area: 'Adliya', propertyType: 'apartment', bedrooms: 3, sizeSqm: 145, furnished: 'furnished',      features: ['covered parking', 'balcony', 'renovated'], rentBHD: 520, listedMonthsAgo: 1 },

  // ---- Seef (424/425/426) — premium towers near malls/business district ----
  { id: 'SF-01', block: 424, road: 2801, building: 15,  area: 'Seef', propertyType: 'apartment', bedrooms: 1, sizeSqm: 72,  furnished: 'furnished', features: ['gym', 'pool', 'covered parking'],           rentBHD: 380, listedMonthsAgo: 2 },
  { id: 'SF-02', block: 424, road: 2803, building: 27,  area: 'Seef', propertyType: 'apartment', bedrooms: 2, sizeSqm: 120, furnished: 'furnished', features: ['gym', 'pool', 'covered parking', 'sea view'], rentBHD: 620, listedMonthsAgo: 1 },
  { id: 'SF-03', block: 425, road: 2812, building: 8,   area: 'Seef', propertyType: 'apartment', bedrooms: 3, sizeSqm: 165, furnished: 'furnished', features: ['gym', 'pool', 'covered parking', 'maid room'], rentBHD: 780, listedMonthsAgo: 4 },
  { id: 'SF-04', block: 425, road: 2815, building: 41,  area: 'Seef', propertyType: 'apartment', bedrooms: 2, sizeSqm: 115, furnished: 'semi-furnished', features: ['covered parking'],                     rentBHD: 500, listedMonthsAgo: 6 },
  { id: 'SF-05', block: 426, road: 2820, building: 3,   area: 'Seef', propertyType: 'duplex',    bedrooms: 4, sizeSqm: 210, furnished: 'furnished', features: ['gym', 'pool', 'covered parking', 'sea view'], rentBHD: 950, listedMonthsAgo: 3 },

  // ---- Amwaj Islands (431/432/433) — waterfront, higher-end ----
  { id: 'AM-01', block: 431, road: 4201, building: 55,  area: 'Amwaj Islands', propertyType: 'apartment', bedrooms: 1, sizeSqm: 75,  furnished: 'furnished', features: ['sea view', 'pool', 'covered parking'],        rentBHD: 420, listedMonthsAgo: 2 },
  { id: 'AM-02', block: 431, road: 4205, building: 12,  area: 'Amwaj Islands', propertyType: 'apartment', bedrooms: 2, sizeSqm: 130, furnished: 'furnished', features: ['sea view', 'pool', 'gym', 'covered parking'], rentBHD: 700, listedMonthsAgo: 1 },
  { id: 'AM-03', block: 432, road: 4212, building: 3,   area: 'Amwaj Islands', propertyType: 'townhouse', bedrooms: 3, sizeSqm: 210, furnished: 'unfurnished', features: ['sea view', 'private garden'],          rentBHD: 850, listedMonthsAgo: 5 },
  { id: 'AM-04', block: 433, road: 4220, building: 9,   area: 'Amwaj Islands', propertyType: 'villa', bedrooms: 4, sizeSqm: 320, furnished: 'semi-furnished', features: ['sea view', 'private pool', 'maid room'], rentBHD: 1300, listedMonthsAgo: 4 },

  // ---- Saar (750/751/752) — family villas, gated compounds ----
  { id: 'SR-01', block: 750, road: 1102, building: 21,  area: 'Saar', propertyType: 'villa', bedrooms: 3, sizeSqm: 300, furnished: 'unfurnished', features: ['private garden', 'covered parking'],           rentBHD: 550, listedMonthsAgo: 3 },
  { id: 'SR-02', block: 750, road: 1104, building: 8,   area: 'Saar', propertyType: 'villa', bedrooms: 4, sizeSqm: 380, furnished: 'semi-furnished', features: ['private garden', 'maid room', 'covered parking'], rentBHD: 700, listedMonthsAgo: 2 },
  { id: 'SR-03', block: 751, road: 1110, building: 33,  area: 'Saar', propertyType: 'villa', bedrooms: 4, sizeSqm: 400, furnished: 'unfurnished', features: ['private garden', 'covered parking'],           rentBHD: 680, listedMonthsAgo: 6 },
  { id: 'SR-04', block: 752, road: 1120, building: 5,   area: 'Saar', propertyType: 'townhouse', bedrooms: 3, sizeSqm: 250, furnished: 'furnished', features: ['pool', 'covered parking'],                    rentBHD: 620, listedMonthsAgo: 5 },

  // ---- Riffa (905/906/907) — more affordable family housing ----
  { id: 'RF-01', block: 905, road: 3301, building: 61,  area: 'Riffa', propertyType: 'villa', bedrooms: 3, sizeSqm: 280, furnished: 'unfurnished', features: ['private garden'],                 rentBHD: 380, listedMonthsAgo: 4 },
  { id: 'RF-02', block: 906, road: 3310, building: 14,  area: 'Riffa', propertyType: 'villa', bedrooms: 4, sizeSqm: 350, furnished: 'unfurnished', features: ['private garden', 'covered parking'], rentBHD: 450, listedMonthsAgo: 2 },
  { id: 'RF-03', block: 907, road: 3320, building: 7,   area: 'Riffa', propertyType: 'apartment', bedrooms: 2, sizeSqm: 100, furnished: 'semi-furnished', features: ['covered parking'],           rentBHD: 240, listedMonthsAgo: 5 },

  // ---- Janabiya / Budaiya — northern suburbs, villas & compounds ----
  { id: 'JN-01', block: 780, road: 2201, building: 19,  area: 'Janabiya', propertyType: 'villa', bedrooms: 4, sizeSqm: 360, furnished: 'unfurnished', features: ['private garden', 'covered parking'], rentBHD: 500, listedMonthsAgo: 3 },
  { id: 'JN-02', block: 781, road: 2210, building: 4,   area: 'Janabiya', propertyType: 'villa', bedrooms: 5, sizeSqm: 420, furnished: 'semi-furnished', features: ['private garden', 'pool', 'maid room'], rentBHD: 650, listedMonthsAgo: 6 },
  { id: 'BD-01', block: 570, road: 1801, building: 12,  area: 'Budaiya', propertyType: 'villa', bedrooms: 3, sizeSqm: 290, furnished: 'unfurnished', features: ['private garden'],                 rentBHD: 400, listedMonthsAgo: 4 },
  { id: 'BD-02', block: 571, road: 1810, building: 6,   area: 'Budaiya', propertyType: 'townhouse', bedrooms: 3, sizeSqm: 230, furnished: 'furnished', features: ['covered parking', 'balcony'],    rentBHD: 430, listedMonthsAgo: 2 },

  // ---- Hidd / Muharraq — more affordable, older housing stock ----
  { id: 'HD-01', block: 252, road: 601, building: 22,  area: 'Hidd', propertyType: 'apartment', bedrooms: 2, sizeSqm: 95,  furnished: 'unfurnished', features: ['covered parking'], rentBHD: 220, listedMonthsAgo: 5 },
  { id: 'HD-02', block: 253, road: 610, building: 8,   area: 'Hidd', propertyType: 'apartment', bedrooms: 3, sizeSqm: 130, furnished: 'semi-furnished', features: ['covered parking'], rentBHD: 280, listedMonthsAgo: 3 },
  { id: 'MH-01', block: 201, road: 401, building: 40,  area: 'Muharraq', propertyType: 'apartment', bedrooms: 1, sizeSqm: 60, furnished: 'unfurnished', features: [], rentBHD: 150, listedMonthsAgo: 7 },
  { id: 'MH-02', block: 202, road: 410, building: 17,  area: 'Muharraq', propertyType: 'apartment', bedrooms: 2, sizeSqm: 100, furnished: 'furnished', features: ['covered parking'], rentBHD: 260, listedMonthsAgo: 4 },
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RENTGUARD_COMPARABLES, RENTGUARD_BLOCK_AREA_MAP };
} else {
  // Classic <script> top-level `const` does not attach to `window`,
  // so expose these explicitly for rentguard-algorithm.js to find.
  window.RENTGUARD_COMPARABLES = RENTGUARD_COMPARABLES;
  window.RENTGUARD_BLOCK_AREA_MAP = RENTGUARD_BLOCK_AREA_MAP;
}
