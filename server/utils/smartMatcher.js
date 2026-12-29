import { SMART_MATCH_THRESHOLD, SMART_MATCH_WEIGHTS } from '../config/constants.js';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'is', 'was', 'were', 'it', 'its', 'my', 'this', 'that',
  'near', 'around', 'inside', 'outside', 'lost', 'found', 'item', 'please',
]);

// Canonical campus item synonym normalization improves cross-word recall without altering weights.
const SYNONYM_MAP = {
  earphones: 'earbuds',
  headset: 'headphones',
  specs: 'eyeglasses',
  spectacles: 'eyeglasses',
  glasses: 'eyeglasses',
  rucksack: 'backpack',
  bag: 'backpack',
  purse: 'wallet',
  adapter: 'charger',
  calc: 'calculator',
  flask: 'bottle',
  tumbler: 'bottle',
  pendrive: 'usb',
  flashdrive: 'usb',
};

const COLOUR_FAMILIES = {
  black: ['black', 'charcoal', 'matte black', 'jet black', 'dark'],
  blue: ['blue', 'navy', 'cobalt', 'royal blue', 'sky blue', 'teal'],
  grey: ['grey', 'gray', 'silver', 'metallic', 'titanium', 'space grey'],
  white: ['white', 'ivory', 'cream', 'pearl', 'off-white'],
  red: ['red', 'maroon', 'crimson', 'burgundy'],
  green: ['green', 'emerald', 'olive', 'mint'],
  brown: ['brown', 'tan', 'leather', 'beige', 'khaki'],
  pink: ['pink', 'rose', 'rose gold', 'magenta'],
  purple: ['purple', 'violet', 'lavender'],
  yellow: ['yellow', 'gold', 'amber'],
  orange: ['orange', 'coral'],
};

const CAMPUS_CLUSTERS = [
  ['Academic Block A', 'Academic Block B', 'Computer Science Lab', 'Engineering Workshop'],
  ['Central Library', 'Auditorium Lobby', 'Student Activity Center', 'Main Cafeteria'],
  ['Sports Complex', 'Hostel Quadrangle'],
  ['Parking Zone & Main Gate', 'Campus Security Desk'],
];

/**
 * Normalizes raw strings into cleaned lowercase text without punctuation noise.
 */
function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits text into meaningful tokens while dropping stop words and mapping campus synonyms.
 */
function tokenize(value = '') {
  const normalized = normalizeText(value);
  if (!normalized) return [];
  return normalized
    .split(' ')
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token))
    .map((token) => SYNONYM_MAP[token] || token);
}

/**
 * Computes token Jaccard and overlap blend so short titles match partial phrases gracefully.
 */
function tokenOverlapScore(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) {
      intersection += 1;
    } else {
      // Partial stem/prefix bonus for plurals or model abbreviations (e.g. "airpod" vs "airpods")
      for (const candidate of setB) {
        if (
          token.length >= 4 &&
          candidate.length >= 4 &&
          (token.startsWith(candidate) || candidate.startsWith(token))
        ) {
          intersection += 0.75;
          break;
        }
      }
    }
  }
  const unionSize = new Set([...setA, ...setB]).size;
  const containment = intersection / Math.min(setA.size, setB.size);
  const jaccard = intersection / unionSize;
  return Math.min(1, 0.55 * jaccard + 0.45 * containment);
}

/**
 * Resolves a colour string to its parent perceptual colour family.
 */
function getColourFamily(colour = '') {
  const normalized = normalizeText(colour);
  for (const [family, aliases] of Object.entries(COLOUR_FAMILIES)) {
    if (aliases.some((alias) => normalized === alias || normalized.includes(alias))) {
      return family;
    }
  }
  return normalized;
}

/**
 * Scores item title / name similarity (weight: 30%).
 */
function scoreTitle(sourceTitle, candidateTitle) {
  const normA = normalizeText(sourceTitle);
  const normB = normalizeText(candidateTitle);
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;
  if (normA.includes(normB) || normB.includes(normA)) {
    return Math.max(0.85, tokenOverlapScore(tokenize(normA), tokenize(normB)));
  }
  return tokenOverlapScore(tokenize(normA), tokenize(normB));
}

/**
 * Scores category match (weight: 25%).
 */
function scoreCategory(sourceCategory, candidateCategory) {
  if (!sourceCategory || !candidateCategory) return 0;
  if (sourceCategory === candidateCategory) return 1;
  if (sourceCategory === 'Other' || candidateCategory === 'Other') return 0.2;
  return 0;
}

/**
 * Scores primary colour match including close colour families (weight: 15%).
 */
function scoreColour(sourceColour, candidateColour) {
  const normA = normalizeText(sourceColour);
  const normB = normalizeText(candidateColour);
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;
  if (normA.includes('multi') || normB.includes('multi')) return 0.35;
  const famA = getColourFamily(normA);
  const famB = getColourFamily(normB);
  return famA && famB && famA === famB ? 0.72 : 0;
}

/**
 * Scores campus location proximity using physical building clusters (weight: 15%).
 */
function scoreLocation(sourceLocation, candidateLocation) {
  if (!sourceLocation || !candidateLocation) return 0;
  if (sourceLocation === candidateLocation) return 1;

  // Items turned in at Campus Security Desk often originated from any campus building.
  if (
    sourceLocation === 'Campus Security Desk' ||
    candidateLocation === 'Campus Security Desk'
  ) {
    return 0.45;
  }

  const sameCluster = CAMPUS_CLUSTERS.some(
    (cluster) => cluster.includes(sourceLocation) && cluster.includes(candidateLocation)
  );
  return sameCluster ? 0.65 : 0.1;
}

/**
 * Scores brand similarity while treating generic/unbranded placeholders neutrally (weight: 10%).
 */
function scoreBrand(sourceBrand = '', candidateBrand = '') {
  const normA = normalizeText(sourceBrand);
  const normB = normalizeText(candidateBrand);
  const genericTerms = new Set(['generic', 'unbranded', 'generic unbranded', 'none', 'na', 'unknown', '']);

  const aGeneric = genericTerms.has(normA);
  const bGeneric = genericTerms.has(normB);

  if (aGeneric && bGeneric) return 0.4;
  if (aGeneric || bGeneric) return 0.15;
  if (normA === normB) return 1;
  if (normA.includes(normB) || normB.includes(normA)) return 0.85;
  return tokenOverlapScore(tokenize(normA), tokenize(normB));
}

/**
 * Scores descriptive keyword similarity (weight: 5%).
 */
function scoreDescription(sourceDescription = '', candidateDescription = '') {
  const tokensA = tokenize(sourceDescription).filter((token) => token.length >= 3);
  const tokensB = tokenize(candidateDescription).filter((token) => token.length >= 3);
  return tokenOverlapScore(tokensA, tokensB);
}

/**
 * Computes the weighted similarity score (0-100) and detailed factor breakdown
 * between a source item and a candidate opposite-type item.
 */
export function calculateMatchScore(sourceItem, candidateItem) {
  const titleRatio = scoreTitle(sourceItem.title, candidateItem.title);
  const categoryRatio = scoreCategory(sourceItem.category, candidateItem.category);
  const colourRatio = scoreColour(sourceItem.colour, candidateItem.colour);
  const locationRatio = scoreLocation(sourceItem.location, candidateItem.location);
  const brandRatio = scoreBrand(sourceItem.brand, candidateItem.brand);
  const descriptionRatio = scoreDescription(sourceItem.description, candidateItem.description);

  const weightedTotal =
    titleRatio * SMART_MATCH_WEIGHTS.title +
    categoryRatio * SMART_MATCH_WEIGHTS.category +
    colourRatio * SMART_MATCH_WEIGHTS.colour +
    locationRatio * SMART_MATCH_WEIGHTS.location +
    brandRatio * SMART_MATCH_WEIGHTS.brand +
    descriptionRatio * SMART_MATCH_WEIGHTS.description;

  const score = Math.round(weightedTotal * 100);

  let confidenceLabel = 'Low Match';
  if (score >= 75) confidenceLabel = 'High Match';
  else if (score >= 55) confidenceLabel = 'Strong Match';
  else if (score >= SMART_MATCH_THRESHOLD) confidenceLabel = 'Possible Match';

  return {
    score,
    confidenceLabel,
    breakdown: {
      title: Math.round(titleRatio * SMART_MATCH_WEIGHTS.title * 100),
      category: Math.round(categoryRatio * SMART_MATCH_WEIGHTS.category * 100),
      colour: Math.round(colourRatio * SMART_MATCH_WEIGHTS.colour * 100),
      location: Math.round(locationRatio * SMART_MATCH_WEIGHTS.location * 100),
      brand: Math.round(brandRatio * SMART_MATCH_WEIGHTS.brand * 100),
      description: Math.round(descriptionRatio * SMART_MATCH_WEIGHTS.description * 100),
    },
  };
}

/**
 * Filters, scores, and sorts opposite-type candidate items against a target item.
 * Excludes self, same-type reports, rejected reports, and already returned items.
 */
export function findSmartMatches(sourceItem, candidateItems = [], limit = 6) {
  const targetOppositeType = sourceItem.type === 'lost' ? 'found' : 'lost';
  const sourceId = sourceItem._id ? String(sourceItem._id) : null;

  return candidateItems
    .filter((candidate) => {
      const candidateId = candidate._id ? String(candidate._id) : null;
      if (sourceId && candidateId && sourceId === candidateId) return false;
      if (candidate.type !== targetOppositeType) return false;
      if (candidate.approvalStatus === 'rejected') return false;
      if (candidate.status === 'returned') return false;
      return true;
    })
    .map((candidate) => {
      const match = calculateMatchScore(sourceItem, candidate);
      return {
        item: candidate,
        ...match,
      };
    })
    .filter((result) => result.score >= SMART_MATCH_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Detects potential duplicate same-type reports before submission so students avoid
 * creating redundant listings across the campus feed.
 */
export function findDuplicateCandidates(draftItem, sameTypeItems = [], threshold = 60, limit = 4) {
  const sourceId = draftItem._id ? String(draftItem._id) : null;

  return sameTypeItems
    .filter((candidate) => {
      const candidateId = candidate._id ? String(candidate._id) : null;
      if (sourceId && candidateId && sourceId === candidateId) return false;
      if (candidate.type !== draftItem.type) return false;
      if (candidate.approvalStatus === 'rejected') return false;
      if (candidate.status === 'returned') return false;
      return true;
    })
    .map((candidate) => ({
      item: candidate,
      ...calculateMatchScore(draftItem, candidate),
    }))
    .filter((result) => result.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
