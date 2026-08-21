/**
 * RentGuard (Bahrain) — fair-rent estimation & guaranteed-rent algorithm.
 *
 * Given a subject property (location + attributes), this module:
 *   1. Finds comparable rental properties in the same block, nearby
 *      blocks (same neighborhood/area), and the wider Bahrain market.
 *   2. Scores each comparable by location proximity, property type,
 *      bedrooms, size, furnishing, feature overlap, and listing recency.
 *   3. Produces a weighted "Estimated Market Rent" from the best matches.
 *   4. Compares it against the property's actual rent to derive the
 *      RentGuard "Guaranteed Rent" — always the LOWER of the two, so a
 *      landlord is never guaranteed more than fair market value.
 *
 * Works in both the browser (relies on the global RENTGUARD_COMPARABLES /
 * RENTGUARD_BLOCK_AREA_MAP from rentguard-data.js) and Node (via require).
 */

(function (root) {
  'use strict';

  var DATA = (typeof module !== 'undefined' && module.exports)
    ? require('./rentguard-data.js')
    : { RENTGUARD_COMPARABLES: root.RENTGUARD_COMPARABLES, RENTGUARD_BLOCK_AREA_MAP: root.RENTGUARD_BLOCK_AREA_MAP };

  var COMPARABLES = DATA.RENTGUARD_COMPARABLES;
  var BLOCK_AREA_MAP = DATA.RENTGUARD_BLOCK_AREA_MAP;

  // ---- Tunable constants -------------------------------------------------

  var TIER_WEIGHT = { same_block: 1.0, nearby_block: 0.65, wider_area: 0.35 };

  var ATTRIBUTE_WEIGHTS = {
    type: 0.25,
    bedrooms: 0.15,
    size: 0.30,
    furnished: 0.10,
    features: 0.20,
  };

  var TYPE_COMPAT = {
    'apartment|apartment': 1.0,
    'duplex|duplex': 1.0,
    'townhouse|townhouse': 1.0,
    'villa|villa': 1.0,
    'apartment|duplex': 0.6,
    'apartment|townhouse': 0.4,
    'apartment|villa': 0.15,
    'duplex|townhouse': 0.6,
    'duplex|villa': 0.4,
    'townhouse|villa': 0.7,
  };

  var FURNISHED_ORDINAL = { unfurnished: 0, 'semi-furnished': 1, furnished: 2 };

  // Flat rent premiums applied for notable features present on the
  // subject property (capped in total). This is a simplification: it does
  // not try to disentangle how much of each comparable's rent is already
  // attributable to shared features — see README notes in this file.
  var FEATURE_PREMIUMS = {
    'sea view': 0.05,
    pool: 0.04,
    'private pool': 0.06,
    gym: 0.02,
    'covered parking': 0.02,
    'maid room': 0.02,
    balcony: 0.01,
    renovated: 0.02,
    'private garden': 0.03,
    'central a/c': 0.01,
  };
  var FEATURE_BONUS_CAP = 0.15;

  var MIN_SCORE_THRESHOLD = 0.15;
  var RELAXED_SCORE_THRESHOLD = 0.05;
  var MAX_COMPARABLES_USED = 8;
  var MIN_COMPARABLES_WANTED = 3;

  // ---- Normalization helpers ---------------------------------------------

  function normType(t) {
    var s = String(t || '').trim().toLowerCase();
    if (s === 'flat') return 'apartment';
    if (s === 'apartment' || s === 'duplex' || s === 'townhouse' || s === 'villa') return s;
    return s;
  }

  function normFurnished(f) {
    var s = String(f || '').trim().toLowerCase().replace(/\s+/g, '-');
    if (s === 'semi' || s === 'part-furnished' || s === 'partly-furnished') return 'semi-furnished';
    if (s in FURNISHED_ORDINAL) return s;
    return 'unfurnished';
  }

  function normFeatures(list) {
    if (!list) return [];
    if (typeof list === 'string') {
      list = list.split(',');
    }
    return list
      .map(function (f) { return String(f).trim().toLowerCase(); })
      .filter(Boolean);
  }

  function typeCompatibility(a, b) {
    if (a === b) return 1.0;
    var key1 = a + '|' + b;
    var key2 = b + '|' + a;
    if (TYPE_COMPAT[key1] != null) return TYPE_COMPAT[key1];
    if (TYPE_COMPAT[key2] != null) return TYPE_COMPAT[key2];
    return 0.1; // unknown/unrelated type combination
  }

  function jaccard(a, b) {
    if (!a.length && !b.length) return 0.7; // neutral: nothing to compare
    var setA = new Set(a), setB = new Set(b);
    var intersection = 0;
    setA.forEach(function (x) { if (setB.has(x)) intersection++; });
    var union = new Set(a.concat(b)).size;
    return union === 0 ? 0.7 : intersection / union;
  }

  // ---- Scoring -------------------------------------------------------------

  function resolveTier(subject, comp) {
    if (comp.block === subject.block) return 'same_block';
    if (subject.area && comp.area === subject.area) return 'nearby_block';
    return 'wider_area';
  }

  function scoreComparable(subject, comp) {
    var tier = resolveTier(subject, comp);
    var tierWeight = TIER_WEIGHT[tier];

    var typeScore = typeCompatibility(subject.propertyType, comp.propertyType);

    var bedDiff = Math.abs(subject.bedrooms - comp.bedrooms);
    var bedScore = Math.max(0, 1 - bedDiff * 0.3);

    var relSizeDiff = Math.abs(comp.sizeSqm - subject.sizeSqm) / subject.sizeSqm;
    var sizeScore = Math.exp(-(relSizeDiff * relSizeDiff) / (2 * 0.15 * 0.15));

    var furnDiff = Math.abs(FURNISHED_ORDINAL[subject.furnished] - FURNISHED_ORDINAL[comp.furnished]);
    var furnScore = Math.max(0, 1 - furnDiff * 0.4);

    var featScore = subject.features.length
      ? jaccard(subject.features, comp.features)
      : 0.7;

    var attributeComposite =
      ATTRIBUTE_WEIGHTS.type * typeScore +
      ATTRIBUTE_WEIGHTS.bedrooms * bedScore +
      ATTRIBUTE_WEIGHTS.size * sizeScore +
      ATTRIBUTE_WEIGHTS.furnished * furnScore +
      ATTRIBUTE_WEIGHTS.features * featScore;

    var recencyWeight = Math.pow(0.5, comp.listedMonthsAgo / 12);

    var score = tierWeight * attributeComposite * recencyWeight;

    return {
      comp: comp,
      tier: tier,
      score: score,
      breakdown: { typeScore: typeScore, bedScore: bedScore, sizeScore: sizeScore, furnScore: furnScore, featScore: featScore, recencyWeight: recencyWeight, tierWeight: tierWeight },
    };
  }

  function tierLabel(tier) {
    return tier === 'same_block' ? 'Same block'
      : tier === 'nearby_block' ? 'Nearby block (same area)'
      : 'Wider area';
  }

  function buildReason(subject, scored) {
    var c = scored.comp, b = scored.breakdown, reasons = [];

    if (scored.tier === 'same_block') {
      reasons.push('Same block (Block ' + c.block + ')');
    } else if (scored.tier === 'nearby_block') {
      reasons.push('Nearby block in ' + c.area + ' (Block ' + c.block + ')');
    } else {
      reasons.push('Wider-area reference (' + c.area + ', Block ' + c.block + ')');
    }

    if (c.propertyType === subject.propertyType) {
      reasons.push('same property type (' + c.propertyType + ')');
    } else {
      reasons.push('related property type (' + c.propertyType + ' vs ' + subject.propertyType + ')');
    }

    var bedDiff = c.bedrooms - subject.bedrooms;
    reasons.push(bedDiff === 0 ? 'same bedroom count (' + c.bedrooms + 'BR)'
      : (bedDiff > 0 ? bedDiff : -bedDiff) + ' bedroom(s) ' + (bedDiff > 0 ? 'more' : 'fewer') + ' (' + c.bedrooms + 'BR vs ' + subject.bedrooms + 'BR)');

    var sizePct = ((c.sizeSqm - subject.sizeSqm) / subject.sizeSqm) * 100;
    reasons.push('similar size (' + c.sizeSqm + ' sqm vs ' + subject.sizeSqm + ' sqm subject, ' + (sizePct >= 0 ? '+' : '') + sizePct.toFixed(1) + '%)');

    reasons.push(c.furnished === subject.furnished ? 'same furnishing (' + c.furnished + ')' : 'furnishing differs (' + c.furnished + ' vs ' + subject.furnished + ')');

    if (subject.features.length) {
      var shared = c.features.filter(function (f) { return subject.features.indexOf(f) !== -1; });
      reasons.push(shared.length ? 'shares features: ' + shared.join(', ') : 'no matching extra features');
    }

    return reasons.join('; ');
  }

  // ---- Estimation ------------------------------------------------------

  function normalizeSubject(input) {
    return {
      block: Number(input.block),
      road: Number(input.road),
      building: Number(input.building),
      area: input.area || BLOCK_AREA_MAP[Number(input.block)] || null,
      propertyType: normType(input.propertyType),
      bedrooms: Number(input.bedrooms),
      sizeSqm: Number(input.sizeSqm),
      furnished: normFurnished(input.furnished),
      features: normFeatures(input.features),
    };
  }

  function pickComparables(subject, comparables) {
    var scored = comparables.map(function (c) { return scoreComparable(subject, c); });
    scored.sort(function (a, b) { return b.score - a.score; });

    var threshold = MIN_SCORE_THRESHOLD;
    var picked = scored.filter(function (s) { return s.score >= threshold; });
    if (picked.length < MIN_COMPARABLES_WANTED) {
      threshold = RELAXED_SCORE_THRESHOLD;
      picked = scored.filter(function (s) { return s.score >= threshold; });
    }
    return picked.slice(0, MAX_COMPARABLES_USED);
  }

  function confidenceLevel(picked) {
    if (!picked.length) return 'None';
    var avgScore = picked.reduce(function (sum, s) { return sum + s.score; }, 0) / picked.length;
    if (picked.length >= 5 && avgScore >= 0.6) return 'High';
    if (picked.length >= 3 && avgScore >= 0.35) return 'Medium';
    return 'Low';
  }

  function estimateMarketRent(rawSubject, options) {
    options = options || {};
    var comparables = options.comparables || COMPARABLES;
    var subject = normalizeSubject(rawSubject);

    if (!subject.sizeSqm || subject.sizeSqm <= 0) {
      throw new Error('Property size (sqm) must be a positive number.');
    }

    var picked = pickComparables(subject, comparables);

    if (!picked.length) {
      return {
        estimatedMarketRent: null,
        currency: 'BHD',
        confidence: 'None',
        comparablesUsed: [],
        notes: ['No comparable properties found in the dataset for this configuration.'],
      };
    }

    var totalWeight = picked.reduce(function (s, x) { return s + x.score; }, 0);

    var weightedPricePerSqm = picked.reduce(function (sum, x) {
      return sum + x.score * (x.comp.rentBHD / x.comp.sizeSqm);
    }, 0) / totalWeight;

    var baseEstimate = weightedPricePerSqm * subject.sizeSqm;

    // Furnishing adjustment: shift the estimate based on how the subject's
    // furnishing compares to the (weighted) furnishing mix of the comps used.
    var avgCompOrdinal = picked.reduce(function (sum, x) {
      return sum + x.score * FURNISHED_ORDINAL[x.comp.furnished];
    }, 0) / totalWeight;
    var subjOrdinal = FURNISHED_ORDINAL[subject.furnished];
    var furnishAdjFactor = 1 + Math.max(-0.16, Math.min(0.16, (subjOrdinal - avgCompOrdinal) * 0.08));

    // Feature bonus: small, capped premium for notable subject features.
    var featureBonus = Math.min(
      FEATURE_BONUS_CAP,
      subject.features.reduce(function (sum, f) { return sum + (FEATURE_PREMIUMS[f] || 0); }, 0)
    );

    var finalEstimate = baseEstimate * furnishAdjFactor * (1 + featureBonus);
    finalEstimate = Math.round(finalEstimate / 5) * 5; // round to nearest 5 BHD

    var comparablesUsed = picked.map(function (s) {
      return {
        id: s.comp.id,
        block: s.comp.block,
        road: s.comp.road,
        building: s.comp.building,
        area: s.comp.area,
        propertyType: s.comp.propertyType,
        bedrooms: s.comp.bedrooms,
        sizeSqm: s.comp.sizeSqm,
        furnished: s.comp.furnished,
        features: s.comp.features,
        rentBHD: s.comp.rentBHD,
        tier: tierLabel(s.tier),
        matchScorePct: Math.round(s.score * 100),
        reason: buildReason(subject, s),
      };
    });

    return {
      estimatedMarketRent: finalEstimate,
      currency: 'BHD',
      confidence: confidenceLevel(picked),
      comparablesUsed: comparablesUsed,
      notes: [
        'Weighted avg price: ' + weightedPricePerSqm.toFixed(2) + ' BHD/sqm across ' + picked.length + ' comparable(s).',
        'Furnishing adjustment: ' + (furnishAdjFactor >= 1 ? '+' : '') + ((furnishAdjFactor - 1) * 100).toFixed(1) + '%.',
        'Feature bonus: +' + (featureBonus * 100).toFixed(1) + '%.',
      ],
    };
  }

  function rentGuard(rawSubject, actualRentBHD, options) {
    var estimate = estimateMarketRent(rawSubject, options);
    var actual = actualRentBHD != null && actualRentBHD !== '' ? Number(actualRentBHD) : null;

    var result = {
      estimatedMarketRent: estimate.estimatedMarketRent,
      currency: 'BHD',
      confidence: estimate.confidence,
      comparablesUsed: estimate.comparablesUsed,
      notes: estimate.notes,
      actualRent: actual,
      guaranteedRent: null,
      explanation: null,
    };

    if (estimate.estimatedMarketRent == null) {
      result.explanation = 'Guaranteed Rent could not be calculated: no comparable data available.';
      return result;
    }

    if (actual == null) {
      result.explanation = 'Enter the actual rent to calculate the RentGuard Guaranteed Rent.';
      return result;
    }

    var guaranteed = Math.min(actual, estimate.estimatedMarketRent);
    result.guaranteedRent = guaranteed;
    result.explanation = actual <= estimate.estimatedMarketRent
      ? 'Actual rent (' + actual + ' BHD) is at or below the estimated market rent (' + estimate.estimatedMarketRent + ' BHD), so the Guaranteed Rent equals the actual rent.'
      : 'Actual rent (' + actual + ' BHD) is above the estimated market rent (' + estimate.estimatedMarketRent + ' BHD), so the Guaranteed Rent is capped at the market estimate.';

    return result;
  }

  var api = { estimateMarketRent: estimateMarketRent, rentGuard: rentGuard, _internal: { scoreComparable: scoreComparable, normalizeSubject: normalizeSubject } };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.RentGuard = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
