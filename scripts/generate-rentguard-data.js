// Generates js/rentguard-data.js: ~10 reference listings per Bahrain area.
// Run with: node scripts/generate-rentguard-data.js
//
// This is a one-off content generator, not part of the runtime site — the
// site only ever loads the static output (js/rentguard-data.js) via <script>.
// Re-run this after editing the AREAS profiles below to expand coverage,
// add a new area, or adjust pricing assumptions. The RNG is seeded, so
// re-running with no changes reproduces the exact same file.

var path = require('path');
var fs = require('fs');

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
var rand = mulberry32(1337);

function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }
function pickWeighted(items) {
  // items: [[value, weight], ...]
  var total = items.reduce(function (s, i) { return s + i[1]; }, 0);
  var r = rand() * total;
  for (var i = 0; i < items.length; i++) {
    r -= items[i][1];
    if (r <= 0) return items[i][0];
  }
  return items[items.length - 1][0];
}
function randInt(min, max) { return Math.floor(rand() * (max - min + 1)) + min; }
function randFloat(min, max) { return rand() * (max - min) + min; }
function round5(n) { return Math.round(n / 5) * 5; }

// Base BHD/sqm/month by property type, before the area's premium multiplier
// is applied. Larger property types (villas, townhouses) rent for much less
// per sqm than small apartments — that's normal in Bahrain (land area scales
// faster than achievable rent), so this is keyed by type, not just area.
var TYPE_BASE_PRICE_PER_SQM = {
  apartment: [3.0, 7.0],
  duplex: [2.7, 6.2],
  townhouse: [1.8, 3.2],
  villa: [1.2, 2.6],
};

// Per-area profile driving generation. `premiumMultiplier` scales the type
// base rate up/down for how desirable/expensive that area is overall.
// To add a new area: add an entry here (with its own block numbers, not
// used by any other area) and re-run this script.
var AREAS = [
  {
    name: 'Manama', blocks: [301, 302, 303, 304, 305],
    types: [['apartment', 8], ['duplex', 2]],
    furnished: [['furnished', 4], ['semi-furnished', 3], ['unfurnished', 3]],
    premiumMultiplier: 1.05,
    features: ['covered parking', 'gym', 'central a/c', 'balcony', 'renovated'],
  },
  {
    name: 'Juffair', blocks: [338, 339, 341, 342, 343],
    types: [['apartment', 7], ['duplex', 3]],
    furnished: [['furnished', 5], ['semi-furnished', 3], ['unfurnished', 2]],
    premiumMultiplier: 1.15,
    features: ['gym', 'pool', 'covered parking', 'balcony', 'sea view'],
  },
  {
    name: 'Adliya', blocks: [335, 336, 337, 340],
    types: [['apartment', 7], ['duplex', 3]],
    furnished: [['furnished', 4], ['semi-furnished', 3], ['unfurnished', 3]],
    premiumMultiplier: 1.0,
    features: ['covered parking', 'balcony', 'renovated', 'central a/c'],
  },
  {
    name: 'Seef', blocks: [424, 425, 426, 427],
    types: [['apartment', 8], ['duplex', 2]],
    furnished: [['furnished', 6], ['semi-furnished', 3], ['unfurnished', 1]],
    premiumMultiplier: 1.25,
    features: ['gym', 'pool', 'covered parking', 'sea view', 'maid room'],
  },
  {
    name: 'Amwaj Islands', blocks: [431, 432, 433, 434],
    types: [['apartment', 5], ['townhouse', 3], ['villa', 2]],
    furnished: [['furnished', 5], ['semi-furnished', 3], ['unfurnished', 2]],
    premiumMultiplier: 1.35,
    features: ['sea view', 'pool', 'private pool', 'gym', 'covered parking', 'private garden'],
  },
  {
    name: 'Diyar Al Muharraq', blocks: [1601, 1602, 1603, 1604],
    types: [['apartment', 5], ['townhouse', 4], ['villa', 1]],
    furnished: [['furnished', 3], ['semi-furnished', 4], ['unfurnished', 3]],
    premiumMultiplier: 1.05,
    features: ['sea view', 'pool', 'covered parking', 'balcony', 'private garden'],
  },
  {
    name: 'Durrat Al Bahrain', blocks: [1901, 1902, 1903],
    types: [['villa', 5], ['townhouse', 3], ['apartment', 2]],
    furnished: [['furnished', 3], ['semi-furnished', 4], ['unfurnished', 3]],
    premiumMultiplier: 1.1,
    features: ['sea view', 'private pool', 'pool', 'private garden', 'maid room'],
  },
  {
    name: 'Muharraq', blocks: [201, 202, 203, 204],
    types: [['apartment', 9], ['duplex', 1]],
    furnished: [['furnished', 2], ['semi-furnished', 4], ['unfurnished', 4]],
    premiumMultiplier: 0.8,
    features: ['covered parking', 'balcony', 'central a/c'],
  },
  {
    name: 'Riffa', blocks: [905, 906, 907, 908],
    types: [['villa', 6], ['townhouse', 2], ['apartment', 2]],
    furnished: [['furnished', 2], ['semi-furnished', 3], ['unfurnished', 5]],
    premiumMultiplier: 0.85,
    features: ['private garden', 'covered parking', 'maid room'],
  },
  {
    name: 'Riffa Views', blocks: [940, 941, 942],
    types: [['villa', 7], ['townhouse', 3]],
    furnished: [['furnished', 3], ['semi-furnished', 4], ['unfurnished', 3]],
    premiumMultiplier: 1.05,
    features: ['private garden', 'pool', 'covered parking', 'maid room', 'renovated'],
  },
  {
    name: 'Saar', blocks: [750, 751, 752, 753],
    types: [['villa', 8], ['townhouse', 2]],
    furnished: [['furnished', 2], ['semi-furnished', 3], ['unfurnished', 5]],
    premiumMultiplier: 0.95,
    features: ['private garden', 'covered parking', 'maid room', 'pool'],
  },
  {
    name: 'Budaiya', blocks: [570, 571, 572],
    types: [['villa', 6], ['townhouse', 4]],
    furnished: [['furnished', 2], ['semi-furnished', 3], ['unfurnished', 5]],
    premiumMultiplier: 0.95,
    features: ['private garden', 'covered parking', 'balcony'],
  },
  {
    name: 'Janabiya', blocks: [780, 781, 782],
    types: [['villa', 8], ['townhouse', 2]],
    furnished: [['furnished', 2], ['semi-furnished', 3], ['unfurnished', 5]],
    premiumMultiplier: 0.9,
    features: ['private garden', 'covered parking', 'maid room'],
  },
  {
    name: 'Hamala', blocks: [631, 632],
    types: [['villa', 6], ['townhouse', 4]],
    furnished: [['furnished', 3], ['semi-furnished', 3], ['unfurnished', 4]],
    premiumMultiplier: 1.0,
    features: ['private garden', 'covered parking', 'pool', 'renovated'],
  },
  {
    name: 'Sanabis', blocks: [330, 331],
    types: [['apartment', 9], ['duplex', 1]],
    furnished: [['furnished', 3], ['semi-furnished', 4], ['unfurnished', 3]],
    premiumMultiplier: 0.95,
    features: ['covered parking', 'balcony', 'central a/c'],
  },
  {
    name: 'Isa Town', blocks: [601, 602, 603],
    types: [['apartment', 6], ['villa', 4]],
    furnished: [['furnished', 1], ['semi-furnished', 3], ['unfurnished', 6]],
    premiumMultiplier: 0.75,
    features: ['covered parking', 'balcony'],
  },
  {
    name: 'Sitra', blocks: [611, 612],
    types: [['apartment', 8], ['villa', 2]],
    furnished: [['furnished', 1], ['semi-furnished', 3], ['unfurnished', 6]],
    premiumMultiplier: 0.68,
    features: ['covered parking'],
  },
  {
    name: "A'ali", blocks: [641, 642],
    types: [['villa', 6], ['apartment', 4]],
    furnished: [['furnished', 1], ['semi-furnished', 3], ['unfurnished', 6]],
    premiumMultiplier: 0.72,
    features: ['private garden', 'covered parking'],
  },
  {
    name: 'Hidd', blocks: [252, 253, 254],
    types: [['apartment', 9], ['duplex', 1]],
    furnished: [['furnished', 2], ['semi-furnished', 4], ['unfurnished', 4]],
    premiumMultiplier: 0.78,
    features: ['covered parking', 'balcony'],
  },
  {
    name: 'Zinj', blocks: [320, 321],
    types: [['apartment', 9], ['duplex', 1]],
    furnished: [['furnished', 3], ['semi-furnished', 4], ['unfurnished', 3]],
    premiumMultiplier: 0.9,
    features: ['covered parking', 'balcony', 'central a/c'],
  },
];

var BEDROOM_SIZE_RANGE = {
  apartment: { 1: [50, 75], 2: [85, 125], 3: [130, 180], 4: [180, 230] },
  duplex: { 2: [110, 150], 3: [150, 200], 4: [200, 250] },
  townhouse: { 3: [200, 260], 4: [250, 320], 5: [300, 380] },
  villa: { 3: [260, 320], 4: [320, 400], 5: [380, 500] },
};
var BEDROOMS_BY_TYPE = {
  apartment: [[1, 3], [2, 5], [3, 3], [4, 1]],
  duplex: [[2, 3], [3, 5], [4, 2]],
  townhouse: [[3, 4], [4, 4], [5, 2]],
  villa: [[3, 3], [4, 5], [5, 2]],
};
var FURNISH_MULT = { unfurnished: 1.0, 'semi-furnished': 1.07, furnished: 1.16 };

function areaCode(name) {
  return name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
}

var comparables = [];
var blockAreaMap = {};

AREAS.forEach(function (area) {
  area.blocks.forEach(function (b) { blockAreaMap[b] = area.name; });
  var code = areaCode(area.name);
  for (var i = 1; i <= 10; i++) {
    var type = pickWeighted(area.types);
    var bedrooms = pickWeighted(BEDROOMS_BY_TYPE[type]);
    var sizeRange = BEDROOM_SIZE_RANGE[type][bedrooms];
    var sizeSqm = Math.round(randFloat(sizeRange[0], sizeRange[1]));
    var furnished = pickWeighted(area.furnished);
    var typeBase = TYPE_BASE_PRICE_PER_SQM[type];
    var pricePerSqm = randFloat(typeBase[0], typeBase[1]) * area.premiumMultiplier;
    var noise = randFloat(0.93, 1.07);
    var rentBHD = round5(sizeSqm * pricePerSqm * FURNISH_MULT[furnished] * noise);

    var featureCount = randInt(0, Math.min(4, area.features.length));
    var pool = area.features.slice();
    var features = [];
    for (var f = 0; f < featureCount; f++) {
      var idx = Math.floor(rand() * pool.length);
      features.push(pool.splice(idx, 1)[0]);
    }

    comparables.push({
      id: code + '-' + String(i).padStart(2, '0'),
      block: pick(area.blocks),
      road: randInt(1, area.name === 'Diyar Al Muharraq' || area.name === 'Durrat Al Bahrain' ? 60 : 40),
      building: randInt(1, 1600),
      area: area.name,
      propertyType: type,
      bedrooms: bedrooms,
      sizeSqm: sizeSqm,
      furnished: furnished,
      features: features,
      rentBHD: rentBHD,
      listedMonthsAgo: randInt(0, 9),
    });
  }
});

// ---- Emit js/rentguard-data.js ----

function jsLiteral(comp) {
  return '  { id: ' + JSON.stringify(comp.id) +
    ', block: ' + comp.block +
    ', road: ' + comp.road +
    ', building: ' + comp.building +
    ', area: ' + JSON.stringify(comp.area) +
    ', propertyType: ' + JSON.stringify(comp.propertyType) +
    ', bedrooms: ' + comp.bedrooms +
    ', sizeSqm: ' + comp.sizeSqm +
    ', furnished: ' + JSON.stringify(comp.furnished) +
    ', features: ' + JSON.stringify(comp.features) +
    ', rentBHD: ' + comp.rentBHD +
    ', listedMonthsAgo: ' + comp.listedMonthsAgo + ' },';
}

var lines = [];
lines.push("/**");
lines.push(" * RentGuard (Bahrain) — reference comparable dataset");
lines.push(" * -----------------------------------------------------");
lines.push(" * SAMPLE / SEED dataset (programmatically generated, ~10 listings");
lines.push(" * per area) used to demonstrate the RentGuard algorithm end-to-end.");
lines.push(" * Rents/sizes are illustrative of typical Bahrain market ranges by");
lines.push(" * area and property type — NOT pulled from a live listings feed.");
lines.push(" *");
lines.push(" * For production use, replace RENTGUARD_COMPARABLES with real,");
lines.push(" * regularly-refreshed listings that follow the same object shape.");
lines.push(" * The algorithm in rentguard-algorithm.js does not care where the");
lines.push(" * array comes from.");
lines.push(" *");
lines.push(" * Shape of one comparable:");
lines.push(" * {");
lines.push(" *   id: string,");
lines.push(" *   block: number, road: number, building: number, area: string,");
lines.push(" *   propertyType: 'apartment' | 'duplex' | 'townhouse' | 'villa',");
lines.push(" *   bedrooms: number, sizeSqm: number,");
lines.push(" *   furnished: 'furnished' | 'semi-furnished' | 'unfurnished',");
lines.push(" *   features: string[], rentBHD: number, listedMonthsAgo: number");
lines.push(" * }");
lines.push(" */");
lines.push("");
lines.push("const RENTGUARD_BLOCK_AREA_MAP = " + JSON.stringify(blockAreaMap, null, 2).replace(/"(\d+)":/g, '$1:') + ";");
lines.push("");
lines.push("const RENTGUARD_COMPARABLES = [");
comparables.forEach(function (c) { lines.push(jsLiteral(c)); });
lines.push("];");
lines.push("");
lines.push("if (typeof module !== 'undefined' && module.exports) {");
lines.push("  module.exports = { RENTGUARD_COMPARABLES, RENTGUARD_BLOCK_AREA_MAP };");
lines.push("} else {");
lines.push("  // Classic <script> top-level `const` does not attach to `window`,");
lines.push("  // so expose these explicitly for rentguard-algorithm.js to find.");
lines.push("  window.RENTGUARD_COMPARABLES = RENTGUARD_COMPARABLES;");
lines.push("  window.RENTGUARD_BLOCK_AREA_MAP = RENTGUARD_BLOCK_AREA_MAP;");
lines.push("}");
lines.push("");

var outPath = path.join(__dirname, '..', 'js', 'rentguard-data.js');
fs.writeFileSync(outPath, lines.join('\n'));
console.log('Generated', comparables.length, 'comparables across', AREAS.length, 'areas.');
console.log('Written to', outPath);
