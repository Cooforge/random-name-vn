import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_WORDS, DEFAULT_TXT_CONTENT } from '../data/defaultWords';
import {
  buildWordPools,
  classifyWord,
  clampSpeed,
  estimateMaxUniqueCombinations,
  generateBatchUniqueNames,
  generateUniqueName,
  normalizeNameKey,
  parseVerticalTxt,
} from './nameGenerator';

test('parseVerticalTxt keeps all 131 unique words from default TXT content', () => {
  const parsed = parseVerticalTxt(DEFAULT_TXT_CONTENT);
  assert.equal(parsed.length, 131);
  assert.equal(parsed[0], 'An');
  assert.equal(parsed[parsed.length - 1], 'Ý');
});

test('parseVerticalTxt strips BOM, trims whitespace, ignores blanks, deduplicates case-insensitively', () => {
  const input = '\uFEFF  An \n\nan\n  An  \r\nBảo\r\n';
  const parsed = parseVerticalTxt(input);
  assert.deepEqual(parsed, ['An', 'Bảo']);
});

test('classifyWord identifies surnames, male, female, and unisex words accurately', () => {
  assert.equal(classifyWord('Nguyễn'), 'surname');
  assert.equal(classifyWord('Trần'), 'surname');
  assert.equal(classifyWord('Cường'), 'male');
  assert.equal(classifyWord('Quỳnh'), 'female');
  assert.equal(classifyWord('An'), 'unisex');
  assert.equal(classifyWord('Minh'), 'unisex');
});

test('generateUniqueName respects wordCount=2 and wordCount=3 both with and without surname', () => {
  const empty = new Set<string>();

  const twoNoSurname = generateUniqueName(
    DEFAULT_WORDS,
    { wordCount: 2, gender: 'all', surname: '' },
    empty
  );
  assert.ok(twoNoSurname);
  assert.equal(twoNoSurname.fullName.split(' ').length, 2);

  const threeWithSurname = generateUniqueName(
    DEFAULT_WORDS,
    { wordCount: 3, gender: 'female', surname: 'Nguyễn' },
    empty
  );
  assert.ok(threeWithSurname);
  assert.ok(threeWithSurname.fullName.startsWith('Nguyễn '));
  assert.equal(threeWithSurname.fullName.split(' ').length, 3);
});

test('generateBatchUniqueNames never produces duplicates and exhausts cleanly on small pool', () => {
  const tinyPool = ['An', 'Bình', 'Châu'];
  const existing = new Set<string>();
  const { items, exhausted } = generateBatchUniqueNames(
    tinyPool,
    { wordCount: 2, gender: 'all', surname: 'Nguyễn' },
    10,
    existing
  );
  // Only 3 unique names possible: Nguyễn An, Nguyễn Bình, Nguyễn Châu
  assert.equal(items.length, 3);
  assert.equal(exhausted, true);

  const uniqueKeys = new Set(items.map((item) => normalizeNameKey(item.fullName)));
  assert.equal(uniqueKeys.size, 3);
});

test('generateBatchUniqueNames strictly filters gender pools when Nam or Nữ selected', () => {
  const existing = new Set<string>();
  const malePools = new Set(buildWordPools(DEFAULT_WORDS, 'male', true).givenPool);
  const femalePools = new Set(buildWordPools(DEFAULT_WORDS, 'female', true).givenPool);

  const maleBatch = generateBatchUniqueNames(
    DEFAULT_WORDS,
    { wordCount: 3, gender: 'male', surname: 'Trần' },
    40,
    existing
  );
  assert.equal(maleBatch.items.length, 40);
  for (const item of maleBatch.items) {
    const [, middle, given] = item.fullName.split(' ');
    assert.ok(malePools.has(middle), `Unexpected male middle word: ${middle}`);
    assert.ok(malePools.has(given), `Unexpected male given word: ${given}`);
    assert.notEqual(middle, given);
  }

  const femaleBatch = generateBatchUniqueNames(
    DEFAULT_WORDS,
    { wordCount: 2, gender: 'female', surname: 'Lê' },
    40,
    existing
  );
  assert.equal(femaleBatch.items.length, 40);
  for (const item of femaleBatch.items) {
    const [, given] = item.fullName.split(' ');
    assert.ok(femalePools.has(given), `Unexpected female given word: ${given}`);
  }
});

test('estimateMaxUniqueCombinations matches exact permutation math', () => {
  const maxWithSurname2 = estimateMaxUniqueCombinations(['An', 'Bình', 'Châu'], {
    wordCount: 2,
    gender: 'all',
    surname: 'Nguyễn',
  });
  assert.equal(maxWithSurname2, 3);

  const maxWithSurname3 = estimateMaxUniqueCombinations(['An', 'Bình', 'Châu'], {
    wordCount: 3,
    gender: 'all',
    surname: 'Nguyễn',
  });
  assert.equal(maxWithSurname3, 6);

  const maxWithoutSurname2 = estimateMaxUniqueCombinations(['An', 'Bình', 'Châu'], {
    wordCount: 2,
    gender: 'all',
    surname: '',
  });
  assert.equal(maxWithoutSurname2, 6);
});

test('clampSpeed restricts values between 1 and 30 names per second', () => {
  assert.equal(clampSpeed(0), 1);
  assert.equal(clampSpeed(12.4), 12);
  assert.equal(clampSpeed(99), 30);
});
