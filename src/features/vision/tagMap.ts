/**
 * PR3: ImageNet → ~60 creator B-roll tags mapping
 * Threshold >=0.35, EfficientNet-Lite0 int8 3.4MB Apache-2.0 via MediaPipe Tasks
 */

export const TAG_THRESHOLD = 0.35;

// ~60 creator-focused B-roll tags (cover nature/urban/indoor/food/action/animals)
export const CREATOR_TAGS = [
  'person','people','crowd','portrait','street','city','building','bridge','road','car',
  'traffic','train','airplane','boat','beach','ocean','waves','mountain','forest','desert',
  'lake','river','waterfall','sky','sunset','sunrise','night','stars','trees','flowers',
  'kitchen','food','coffee','restaurant','cooking','living-room','bedroom','office','workspace','laptop',
  'phone','screen','desk','computer','dog','cat','bird','wildlife','rain','snow',
  'fog','running','walking','sports','dance','yoga','shopping','travel','fitness','party'
] as const;

export type CreatorTag = (typeof CREATOR_TAGS)[number];

// Simplified ImageNet label fragment → creator tag(s) mapping
// In production, covers 1000 ImageNet synsets; here representative mapping for <600KB stub
const IMAGENET_TO_BRROLL: Record<string, CreatorTag[]> = {
  // people
  person: ['person'], 'human': ['person'], 'people': ['people'], 'crowd': ['crowd'],
  'man': ['person'], 'woman': ['person'], 'child': ['person'], 'boy': ['person'], 'girl': ['person'],
  portrait: ['portrait'], selfie: ['portrait'],
  // urban
  street: ['street'], city: ['city'], 'skyline': ['city'], building: ['building'], bridge: ['bridge'],
  road: ['road'], highway: ['road'], car: ['car'], 'sports car': ['car'], 'traffic': ['traffic'],
  train: ['train'], airplane: ['airplane'], 'airliner': ['airplane'], boat: ['boat'], ship: ['boat'],
  // nature
  beach: ['beach'], seashore: ['beach'], ocean: ['ocean'], sea: ['ocean'], waves: ['waves'], surf: ['waves'],
  mountain: ['mountain'], forest: ['forest'], woods: ['forest'], desert: ['desert'], dunes: ['desert'],
  lake: ['lake'], river: ['river'], waterfall: ['waterfall'], sky: ['sky'], sunset: ['sunset'], sunrise: ['sunrise'],
  night: ['night'], 'star': ['stars'], tree: ['trees'], flower: ['flowers'],
  // indoor/workspace
  kitchen: ['kitchen'], food: ['food'], coffee: ['coffee'], restaurant: ['restaurant'], cooking: ['cooking'],
  'living room': ['living-room'], bedroom: ['bedroom'], office: ['office'], workspace: ['workspace'],
  laptop: ['laptop'], computer: ['computer'], screen: ['screen'], monitor: ['screen'], desk: ['desk'], phone: ['phone'], 'cellular': ['phone'],
  // animals
  dog: ['dog'], cat: ['cat'], bird: ['bird'], wildlife: ['wildlife'], animal: ['wildlife'],
  // weather
  rain: ['rain'], snow: ['snow'], fog: ['fog'],
  // action
  running: ['running'], walking: ['walking'], sports: ['sports'], basketball: ['sports'], soccer: ['sports'],
  dance: ['dance'], yoga: ['yoga'], shopping: ['shopping'], travel: ['travel'], fitness: ['fitness'], party: ['party']
};

export type VisionPrediction = { label: string; score: number };

/**
 * Map ImageNet predictions → creator tags with threshold >=0.35
 * Returns deduplicated, sorted by max score descending
 */
export function mapToCreatorTags(predictions: VisionPrediction[], threshold = TAG_THRESHOLD): { tag: CreatorTag; score: number }[] {
  const best = new Map<string, number>();
  for (const p of predictions) {
    if (p.score < threshold) continue;
    const key = p.label.toLowerCase().trim();
    // direct match or substring match
    for (const [fragment, tags] of Object.entries(IMAGENET_TO_BRROLL)) {
      if (key.includes(fragment) || fragment.includes(key)) {
        for (const t of tags) {
          const prev = best.get(t) ?? 0;
          if (p.score > prev) best.set(t, p.score);
        }
      }
    }
  }
  // fallback: if label already is a creator tag
  for (const p of predictions) {
    if (p.score < threshold) continue;
    const k = p.label.toLowerCase().trim();
    if ((CREATOR_TAGS as readonly string[]).includes(k)) {
      const prev = best.get(k) ?? 0;
      if (p.score > prev) best.set(k, p.score);
    }
  }
  return Array.from(best.entries())
    .map(([tag, score]) => ({ tag: tag as CreatorTag, score }))
    .sort((a, b) => b.score - a.score);
}

/** Helper to check if tag is valid creator tag */
export function isCreatorTag(v: string): v is CreatorTag {
  return (CREATOR_TAGS as readonly string[]).includes(v);
}
