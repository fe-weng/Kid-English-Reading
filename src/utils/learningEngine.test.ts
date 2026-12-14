import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHOP_ITEMS,
  VOCABULARY_CARDS,
} from '../data/vocabulary';
import {READING_LESSONS} from '../data/readingLessons';
import {
  calculateThemeProgress,
  checkSpellingAnswer,
  createInitialUserState,
  createScrambledLetters,
  evaluatePronunciation,
  filterVocabularyCards,
  generateListeningQuestions,
  purchaseShopItem,
} from './learningEngine';
import {
  calculateReadingProgress,
  evaluateReadingQuiz,
  filterReadingLessons,
} from './readingEngine';
import {assetUrl} from './assetPath';

function createSeededRng(seed = 42) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

test('vocabulary catalog contains exactly 30 unique cards across 5 themes', () => {
  assert.equal(VOCABULARY_CARDS.length, 30);
  const ids = new Set(VOCABULARY_CARDS.map((c) => c.id));
  assert.equal(ids.size, 30);
  const themes = new Set(VOCABULARY_CARDS.map((c) => c.themeId));
  assert.equal(themes.size, 5);
});

test('filterVocabularyCards filters by theme, mastery status, and search query', () => {
  const mastered = ['lion', 'rocket'];

  const animalCards = filterVocabularyCards(VOCABULARY_CARDS, {
    themeId: 'animals',
    search: '',
    masteryFilter: 'all',
    masteredIds: mastered,
  });
  assert.equal(animalCards.length, 6);

  const masteredOnly = filterVocabularyCards(VOCABULARY_CARDS, {
    themeId: 'all',
    search: '',
    masteryFilter: 'mastered',
    masteredIds: mastered,
  });
  assert.equal(masteredOnly.length, 2);

  const searchChinese = filterVocabularyCards(VOCABULARY_CARDS, {
    themeId: 'all',
    search: '草莓',
    masteryFilter: 'all',
    masteredIds: mastered,
  });
  assert.equal(searchChinese.length, 1);
  assert.equal(searchChinese[0].id, 'strawberry');
});

test('generateListeningQuestions produces 4 unique options including target', () => {
  const rng = createSeededRng(101);
  const questions = generateListeningQuestions(VOCABULARY_CARDS, 'food', 5, rng);
  assert.equal(questions.length, 5);

  for (const q of questions) {
    assert.equal(q.options.length, 4);
    assert.equal(q.target.themeId, 'food');
    const optionIds = new Set(q.options.map((o) => o.id));
    assert.equal(optionIds.size, 4);
    assert.equal(optionIds.has(q.target.id), true);
  }
});

test('createScrambledLetters and checkSpellingAnswer validate word spelling', () => {
  const rng = createSeededRng(7);
  const tiles = createScrambledLetters('Rocket', rng);
  assert.equal(tiles.length, 6);
  assert.notEqual(tiles.map((t) => t.letter).join(''), 'ROCKET');

  const ordered = 'ROCKET'.split('').map((letter, idx) => ({
    tileId: `test-${idx}`,
    letter,
  }));
  assert.equal(checkSpellingAnswer(ordered, 'Rocket'), true);

  const wrong = 'ROKCET'.split('').map((letter, idx) => ({
    tileId: `test-${idx}`,
    letter,
  }));
  assert.equal(checkSpellingAnswer(wrong, 'Rocket'), false);
});

test('evaluatePronunciation scores exact, close, and empty attempts appropriately', () => {
  const exact = evaluatePronunciation('elephant', 'Elephant');
  assert.equal(exact.score, 100);
  assert.equal(exact.status, 'excellent');
  assert.equal(exact.starsEarned, 15);

  const close = evaluatePronunciation('elefant', 'Elephant');
  assert.equal(close.status, 'good');
  assert.equal(close.starsEarned, 8);

  const empty = evaluatePronunciation('   ', 'Elephant');
  assert.equal(empty.score, 0);
  assert.equal(empty.status, 'try_again');
});

test('purchaseShopItem enforces star balance and prevents duplicate purchases', () => {
  const initial = createInitialUserState(); // 45 stars
  const astronaut = SHOP_ITEMS.find((i) => i.id === 'avatar_astronaut')!; // cost 40
  const goldFrame = SHOP_ITEMS.find((i) => i.id === 'frame_gold')!; // cost 100

  const tooExpensive = purchaseShopItem(initial, goldFrame);
  assert.equal(tooExpensive.success, false);
  assert.equal(tooExpensive.reason, 'insufficient_stars');
  assert.equal(tooExpensive.nextState.stars, 45);

  const bought = purchaseShopItem(initial, astronaut);
  assert.equal(bought.success, true);
  assert.equal(bought.nextState.stars, 5);
  assert.equal(bought.nextState.ownedShopIds.includes('avatar_astronaut'), true);
  assert.equal(bought.nextState.equippedAvatarId, 'avatar_astronaut');

  const duplicate = purchaseShopItem(bought.nextState, astronaut);
  assert.equal(duplicate.success, false);
  assert.equal(duplicate.reason, 'already_owned');
});

test('shop items all provide valid local image assets', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  assert.equal(SHOP_ITEMS.length, 6);
  for (const item of SHOP_ITEMS) {
    assert.equal(item.image.startsWith('/src/assets/images/'), true);
    const imgPath = path.resolve(process.cwd(), item.image.slice(1));
    assert.equal(fs.existsSync(imgPath), true, `Missing shop item image: ${item.id}`);
  }
});

test('calculateThemeProgress computes accurate per-theme percentage', () => {
  const progress = calculateThemeProgress(
    VOCABULARY_CARDS,
    ['lion', 'elephant', 'giraffe'],
    'animals'
  );
  assert.equal(progress.total, 6);
  assert.equal(progress.mastered, 3);
  assert.equal(progress.percent, 50);
});

test('reading lessons cover Level aa to C and link only valid vocabulary word IDs', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  assert.equal(READING_LESSONS.length, 8);
  const validWordIds = new Set(VOCABULARY_CARDS.map((c) => c.id));
  const levels = new Set(READING_LESSONS.map((l) => l.level));
  assert.deepEqual([...levels].sort(), ['A', 'B', 'C', 'aa']);

  for (const card of VOCABULARY_CARDS) {
    const imgPath = path.resolve(process.cwd(), `src/assets/images/cards/${card.id}.jpg`);
    assert.equal(fs.existsSync(imgPath), true, `Missing card image for ${card.id}`);
  }

  for (const lesson of READING_LESSONS) {
    assert.equal(lesson.pages.length, 4);
    assert.equal(lesson.comprehensionQuestions.length, 2);
    assert.equal(lesson.coverImage.startsWith('/src/assets/images/'), true);
    const coverPath = path.resolve(process.cwd(), lesson.coverImage.slice(1));
    assert.equal(fs.existsSync(coverPath), true, `Missing cover image for ${lesson.id}`);
    for (const page of lesson.pages) {
      assert.equal(validWordIds.has(page.focusWordId), true);
    }
  }
});

test('filterReadingLessons, calculateReadingProgress, and evaluateReadingQuiz work accurately', () => {
  const levelAa = filterReadingLessons(READING_LESSONS, 'aa');
  assert.equal(levelAa.length, 2);

  const progress = calculateReadingProgress(
    READING_LESSONS,
    ['raz_aa_meadow'],
    'aa'
  );
  assert.equal(progress.completed, 1);
  assert.equal(progress.total, 2);
  assert.equal(progress.percent, 50);

  const lesson = READING_LESSONS[0];
  const perfectEval = evaluateReadingQuiz(
    lesson.comprehensionQuestions,
    {
      [lesson.comprehensionQuestions[0].id]:
        lesson.comprehensionQuestions[0].correctIndex,
      [lesson.comprehensionQuestions[1].id]:
        lesson.comprehensionQuestions[1].correctIndex,
    },
    true
  );
  assert.equal(perfectEval.passed, true);
  assert.equal(perfectEval.starsEarned, 20);
});

test('assetUrl resolves paths cleanly for root and repository subpaths', () => {
  assert.equal(
    assetUrl('src/assets/images/cards/lion.jpg', '/'),
    '/src/assets/images/cards/lion.jpg'
  );
  assert.equal(
    assetUrl('/src/assets/images/cards/lion.jpg', '/tongya-english/'),
    '/tongya-english/src/assets/images/cards/lion.jpg'
  );
  assert.equal(
    assetUrl('src/assets/images/cards/lion.jpg', '/tongya-english'),
    '/tongya-english/src/assets/images/cards/lion.jpg'
  );
});

