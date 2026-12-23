import {
  FEMALE_ONLY_WORDS,
  MALE_ONLY_WORDS,
  SURNAME_ONLY_WORDS,
} from '../data/defaultWords';

export type GenderOption = 'all' | 'male' | 'female';
export type WordCountOption = 2 | 3;
export type WordCategory = 'surname' | 'male' | 'female' | 'unisex';

export interface GeneratorOptions {
  wordCount: WordCountOption;
  gender: GenderOption;
  surname: string;
  /** Keep pure surname words out of the final given-name position */
  smartVietnameseOrder?: boolean;
}

export interface GeneratedNameItem {
  id: number;
  fullName: string;
  gender: 'male' | 'female' | 'unisex';
  wordCount: WordCountOption;
  createdAt: number;
}

export interface WordPools {
  middlePool: string[];
  givenPool: string[];
  surnamePool: string[];
  rawPool: string[];
}

/**
 * Parse a vertical TXT file (1 word/syllable per line).
 * Strips UTF-8 BOM, trims whitespace, ignores empty lines, and removes exact/case-insensitive duplicates.
 */
export function parseVerticalTxt(content: string): string[] {
  const cleaned = content.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const rawLine of lines) {
    const word = rawLine.trim().replace(/\s+/g, ' ').normalize('NFC');
    if (!word) continue;
    const key = word.toLocaleLowerCase('vi');
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(word);
  }

  return result;
}

/**
 * Canonical deduplication key for generated full names.
 */
export function normalizeNameKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').normalize('NFC').toLocaleLowerCase('vi');
}

/**
 * Clean optional surname input (supports multi-word surnames like "Nguyễn Ngọc" or "Tôn Nữ").
 */
export function cleanSurname(surname: string): string {
  return surname.trim().replace(/\s+/g, ' ').normalize('NFC');
}

/**
 * Classify a single word from the TXT file into Vietnamese naming categories.
 */
export function classifyWord(word: string): WordCategory {
  const normalized = word.trim().normalize('NFC');
  if (SURNAME_ONLY_WORDS.has(normalized)) return 'surname';
  if (MALE_ONLY_WORDS.has(normalized)) return 'male';
  if (FEMALE_ONLY_WORDS.has(normalized)) return 'female';
  return 'unisex';
}

export function getCategoryLabel(category: WordCategory): string {
  switch (category) {
    case 'surname':
      return 'Họ';
    case 'male':
      return 'Nam';
    case 'female':
      return 'Nữ';
    case 'unisex':
      return 'Trung tính';
  }
}

export function getGenderLabel(gender: GenderOption): string {
  switch (gender) {
    case 'male':
      return 'Nam';
    case 'female':
      return 'Nữ';
    case 'all':
      return 'Tất cả';
  }
}

function matchesGender(category: WordCategory, gender: GenderOption): boolean {
  if (category === 'surname') return false;
  if (gender === 'all') return true;
  if (category === 'unisex') return true;
  return category === gender;
}

/**
 * Build candidate pools strictly from the provided TXT word list.
 */
export function buildWordPools(
  words: string[],
  gender: GenderOption,
  smartVietnameseOrder = true
): WordPools {
  const cleanedWords = words
    .map((w) => w.trim().normalize('NFC'))
    .filter(Boolean);

  if (!smartVietnameseOrder) {
    return {
      middlePool: cleanedWords,
      givenPool: cleanedWords,
      surnamePool: cleanedWords,
      rawPool: cleanedWords,
    };
  }

  const surnamePool = cleanedWords.filter((w) => classifyWord(w) === 'surname');
  const genderMatched = cleanedWords.filter((w) =>
    matchesGender(classifyWord(w), gender)
  );

  // Fallback gracefully if a user uploads a very custom TXT file with unknown words
  const effectivePool = genderMatched.length >= 2 ? genderMatched : cleanedWords;

  return {
    middlePool: effectivePool,
    givenPool: effectivePool,
    surnamePool: surnamePool.length > 0 ? surnamePool : effectivePool,
    rawPool: cleanedWords,
  };
}

/**
 * Infer a readable gender tag for a generated name from its non-surname parts.
 */
export function inferNameGender(
  parts: string[],
  requestedGender: GenderOption
): 'male' | 'female' | 'unisex' {
  if (requestedGender === 'male' || requestedGender === 'female') {
    return requestedGender;
  }

  let maleScore = 0;
  let femaleScore = 0;

  for (const part of parts) {
    const cat = classifyWord(part);
    if (cat === 'male') maleScore += 1;
    if (cat === 'female') femaleScore += 1;
  }

  if (maleScore > femaleScore) return 'male';
  if (femaleScore > maleScore) return 'female';
  return 'unisex';
}

/**
 * Estimate the maximum number of unique combinations without repeating the exact same word
 * inside a single generated name.
 */
export function estimateMaxUniqueCombinations(
  words: string[],
  options: GeneratorOptions
): number {
  const smart = options.smartVietnameseOrder !== false;
  const pools = buildWordPools(words, options.gender, smart);
  const surname = cleanSurname(options.surname);
  const surnameTokenSet = new Set(
    surname
      ? surname.split(' ').map((token) => normalizeNameKey(token))
      : []
  );

  const filterOut = (list: string[]) =>
    list.filter((w) => !surnameTokenSet.has(normalizeNameKey(w)));

  const middleAvailable = filterOut(pools.middlePool);
  const givenAvailable = filterOut(pools.givenPool);

  if (surname) {
    if (options.wordCount === 2) {
      return givenAvailable.length;
    }
    // wordCount === 3 -> surname + 2 distinct words from middle/given pool
    const n = givenAvailable.length;
    return n >= 2 ? n * (n - 1) : 0;
  }

  // No optional surname provided -> all words drawn from TXT list
  if (options.wordCount === 2) {
    const n = middleAvailable.length;
    return n >= 2 ? n * (n - 1) : 0;
  }

  // 3 words without fixed surname
  const n = middleAvailable.length;
  return n >= 3 ? n * (n - 1) * (n - 2) : 0;
}

function pickRandom<T>(items: T[], rng: () => number): T {
  const idx = Math.floor(rng() * items.length);
  return items[Math.min(idx, items.length - 1)];
}

function sampleCandidateParts(
  pools: WordPools,
  wordCount: WordCountOption,
  fixedSurname: string,
  rng: () => number
): string[] | null {
  const surnameTokens = fixedSurname ? fixedSurname.split(' ') : [];
  const used = new Set<string>(
    surnameTokens.map((token) => normalizeNameKey(token))
  );

  const neededFromTxt = fixedSurname ? wordCount - 1 : wordCount;
  if (neededFromTxt <= 0) {
    return surnameTokens;
  }

  const availablePool = pools.givenPool.filter(
    (w) => !used.has(normalizeNameKey(w))
  );

  if (availablePool.length < neededFromTxt) {
    return null;
  }

  const chosen: string[] = [];
  const working = [...availablePool];

  for (let i = 0; i < neededFromTxt; i += 1) {
    const idx = Math.floor(rng() * working.length);
    const picked = working[Math.min(idx, working.length - 1)];
    chosen.push(picked);
    working.splice(idx, 1);
  }

  return [...surnameTokens, ...chosen];
}

/**
 * Deterministic exhaustive fallback when random probing hits high collision density
 * (guarantees zero false "exhausted" states while remaining fast for the 131-word pool).
 */
function findFirstUnusedCombination(
  pools: WordPools,
  options: GeneratorOptions,
  fixedSurname: string,
  existingKeys: Set<string>,
  rng: () => number
): string[] | null {
  const surnameTokens = fixedSurname ? fixedSurname.split(' ') : [];
  const blocked = new Set<string>(
    surnameTokens.map((t) => normalizeNameKey(t))
  );
  const candidates = pools.givenPool.filter(
    (w) => !blocked.has(normalizeNameKey(w))
  );

  // Shuffle shallow copy so fallback stays unpredictable
  const shuffled = [...candidates];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const needed = fixedSurname ? options.wordCount - 1 : options.wordCount;

  if (needed === 1) {
    for (const a of shuffled) {
      const parts = [...surnameTokens, a];
      if (!existingKeys.has(normalizeNameKey(parts.join(' ')))) {
        return parts;
      }
    }
    return null;
  }

  if (needed === 2) {
    for (let i = 0; i < shuffled.length; i += 1) {
      for (let j = 0; j < shuffled.length; j += 1) {
        if (i === j) continue;
        const parts = [...surnameTokens, shuffled[i], shuffled[j]];
        if (!existingKeys.has(normalizeNameKey(parts.join(' ')))) {
          return parts;
        }
      }
    }
    return null;
  }

  // needed === 3
  for (let i = 0; i < shuffled.length; i += 1) {
    for (let j = 0; j < shuffled.length; j += 1) {
      if (i === j) continue;
      for (let k = 0; k < shuffled.length; k += 1) {
        if (k === i || k === j) continue;
        const parts = [...surnameTokens, shuffled[i], shuffled[j], shuffled[k]];
        if (!existingKeys.has(normalizeNameKey(parts.join(' ')))) {
          return parts;
        }
      }
    }
  }

  return null;
}

/**
 * Generate one unique Vietnamese name guaranteed not to appear in `existingKeys`.
 * Returns `null` when all unique combinations have been exhausted or word pool is insufficient.
 */
export function generateUniqueName(
  words: string[],
  options: GeneratorOptions,
  existingKeys: Set<string>,
  rng: () => number = Math.random
): { fullName: string; gender: 'male' | 'female' | 'unisex' } | null {
  const smart = options.smartVietnameseOrder !== false;
  const fixedSurname = cleanSurname(options.surname);
  const pools = buildWordPools(words, options.gender, smart);

  // Fast random probing first
  const maxRandomAttempts = 200;
  for (let attempt = 0; attempt < maxRandomAttempts; attempt += 1) {
    const parts = sampleCandidateParts(pools, options.wordCount, fixedSurname, rng);
    if (!parts) return null;
    const fullName = parts.join(' ');
    const key = normalizeNameKey(fullName);
    if (!existingKeys.has(key)) {
      const nonSurnameParts = fixedSurname ? parts.slice(fixedSurname.split(' ').length) : parts;
      return {
        fullName,
        gender: inferNameGender(nonSurnameParts, options.gender),
      };
    }
  }

  // Fallback exhaustive search for near-exhausted pools
  const fallbackParts = findFirstUnusedCombination(
    pools,
    options,
    fixedSurname,
    existingKeys,
    rng
  );
  if (!fallbackParts) return null;

  const fullName = fallbackParts.join(' ');
  const nonSurnameParts = fixedSurname
    ? fallbackParts.slice(fixedSurname.split(' ').length)
    : fallbackParts;

  return {
    fullName,
    gender: inferNameGender(nonSurnameParts, options.gender),
  };
}

/**
 * Generate a batch of unique names, updating a cloned key set internally.
 */
export function generateBatchUniqueNames(
  words: string[],
  options: GeneratorOptions,
  count: number,
  existingKeys: Set<string>,
  rng: () => number = Math.random
): {
  items: Array<{ fullName: string; gender: 'male' | 'female' | 'unisex' }>;
  exhausted: boolean;
} {
  const workingKeys = new Set<string>(existingKeys);
  const items: Array<{ fullName: string; gender: 'male' | 'female' | 'unisex' }> = [];

  for (let i = 0; i < count; i += 1) {
    const next = generateUniqueName(words, options, workingKeys, rng);
    if (!next) {
      return { items, exhausted: true };
    }
    workingKeys.add(normalizeNameKey(next.fullName));
    items.push(next);
  }

  return { items, exhausted: false };
}

/**
 * Return a clean human-readable format example reflecting current options.
 */
export function getFormatExample(
  wordCount: WordCountOption,
  gender: GenderOption,
  surname: string
): string {
  const cleaned = cleanSurname(surname);
  const sampleMale = wordCount === 2 ? ['Minh'] : ['Minh', 'Khang'];
  const sampleFemale = wordCount === 2 ? ['Linh'] : ['Ngọc', 'Anh'];
  const sampleAll = wordCount === 2 ? ['An'] : ['Bảo', 'Châu'];

  if (cleaned) {
    const tail =
      gender === 'male'
        ? sampleMale
        : gender === 'female'
          ? sampleFemale
          : sampleAll;
    return [cleaned, ...tail].join(' ');
  }

  if (wordCount === 2) {
    return gender === 'male'
      ? 'Minh Khang'
      : gender === 'female'
        ? 'Ngọc Anh'
        : 'Bảo An';
  }

  return gender === 'male'
    ? 'Gia Minh Khang'
    : gender === 'female'
      ? 'Khánh Ngọc Anh'
      : 'An Bảo Châu';
}

/**
 * Sort words cleanly according to Vietnamese locale (A-Z with proper diacritics).
 */
export function sortVietnameseWords(words: string[]): string[] {
  return [...words].sort((a, b) => a.localeCompare(b, 'vi'));
}

export function clampSpeed(speed: number): number {
  if (!Number.isFinite(speed)) return 1;
  return Math.max(1, Math.min(30, Math.round(speed)));
}

export function pickRandomSample(words: string[], rng: () => number = Math.random): string {
  return pickRandom(words, rng);
}
