import type {
  LeaderboardBuddy,
  ShopItem,
  ThemeId,
  WordCard,
} from '../data/vocabulary';

export type MasteryFilter = 'all' | 'mastered' | 'learning';

export interface FilterOptions {
  themeId: ThemeId | 'all';
  search: string;
  masteryFilter: MasteryFilter;
  masteredIds: string[];
}

export interface ListeningQuestion {
  target: WordCard;
  options: WordCard[];
}

export interface PronunciationFeedback {
  score: number;
  starsEarned: number;
  status: 'excellent' | 'good' | 'try_again';
  message: string;
}

export interface UserProgressState {
  learnerName: string;
  stars: number;
  totalStarsEarned: number;
  masteredIds: string[];
  streakDays: number;
  weeklyPracticeDays: boolean[]; // 7 days Mon..Sun
  completedListeningCount: number;
  completedSpeakingCount: number;
  unlockedIslands: ThemeId[];
  completedIslands: ThemeId[];
  completedReadingIds: string[];
  ownedShopIds: string[];
  equippedAvatarId: string;
  equippedFrameId: string | null;
  lastPracticeDate: string;
}

export function createInitialUserState(): UserProgressState {
  return {
    learnerName: '小芽芽',
    stars: 45,
    totalStarsEarned: 45,
    masteredIds: [],
    streakDays: 3,
    weeklyPracticeDays: [true, true, true, false, false, false, false],
    completedListeningCount: 0,
    completedSpeakingCount: 0,
    unlockedIslands: ['animals'],
    completedIslands: [],
    completedReadingIds: [],
    ownedShopIds: ['avatar_owl'],
    equippedAvatarId: 'avatar_owl',
    equippedFrameId: null,
    lastPracticeDate: new Date().toISOString().slice(0, 10),
  };
}

export function filterVocabularyCards(
  cards: WordCard[],
  options: FilterOptions
): WordCard[] {
  const query = options.search.trim().toLowerCase();
  const masteredSet = new Set(options.masteredIds);

  return cards.filter((card) => {
    if (options.themeId !== 'all' && card.themeId !== options.themeId) {
      return false;
    }
    if (options.masteryFilter === 'mastered' && !masteredSet.has(card.id)) {
      return false;
    }
    if (options.masteryFilter === 'learning' && masteredSet.has(card.id)) {
      return false;
    }
    if (query.length > 0) {
      const matchesWord = card.word.toLowerCase().includes(query);
      const matchesChinese = card.chinese.toLowerCase().includes(query);
      return matchesWord || matchesChinese;
    }
    return true;
  });
}

export function shuffleArray<T>(
  items: T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateListeningQuestions(
  allCards: WordCard[],
  themeId: ThemeId | 'all',
  count: number,
  rng: () => number = Math.random
): ListeningQuestion[] {
  const pool =
    themeId === 'all'
      ? allCards
      : allCards.filter((card) => card.themeId === themeId);

  if (pool.length === 0) return [];

  const targets = shuffleArray(pool, rng).slice(0, Math.min(count, pool.length));

  return targets.map((target) => {
    const sameThemeDistractors = shuffleArray(
      allCards.filter((c) => c.id !== target.id && c.themeId === target.themeId),
      rng
    );
    const otherDistractors = shuffleArray(
      allCards.filter((c) => c.id !== target.id && c.themeId !== target.themeId),
      rng
    );

    const distractors = [...sameThemeDistractors, ...otherDistractors].slice(0, 3);
    const options = shuffleArray([target, ...distractors], rng);

    return {
      target,
      options,
    };
  });
}

export interface LetterTile {
  tileId: string;
  letter: string;
}

export function createScrambledLetters(
  word: string,
  rng: () => number = Math.random
): LetterTile[] {
  const letters = word
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('');

  const indexed = letters.map((letter, index) => ({
    tileId: `${index}-${letter}`,
    letter,
  }));

  if (indexed.length <= 1) return indexed;

  let shuffled = shuffleArray(indexed, rng);
  // Ensure order differs from original when possible
  const originalStr = letters.join('');
  if (shuffled.map((t) => t.letter).join('') === originalStr) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return shuffled;
}

export function checkSpellingAnswer(
  selectedLetters: LetterTile[],
  targetWord: string
): boolean {
  const attempt = selectedLetters.map((t) => t.letter).join('').toLowerCase();
  const expected = targetWord.toLowerCase().replace(/[^a-z]/g, '');
  return attempt === expected;
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({length: m + 1}, () =>
    Array(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function evaluatePronunciation(
  spokenRaw: string,
  targetWord: string
): PronunciationFeedback {
  const normalizedTarget = targetWord.toLowerCase().replace(/[^a-z]/g, '');
  const tokens = spokenRaw
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return {
      score: 0,
      starsEarned: 0,
      status: 'try_again',
      message: '没有听清楚哦，再靠近麦克风试一次吧！',
    };
  }

  let bestScore = 0;
  for (const token of tokens) {
    if (token === normalizedTarget) {
      bestScore = 100;
      break;
    }
    const dist = levenshteinDistance(token, normalizedTarget);
    const maxLen = Math.max(token.length, normalizedTarget.length, 1);
    const similarity = Math.round(((maxLen - dist) / maxLen) * 100);
    if (similarity > bestScore) {
      bestScore = similarity;
    }
  }

  if (bestScore >= 85) {
    return {
      score: bestScore,
      starsEarned: 15,
      status: 'excellent',
      message: `发音非常标准！读得像小小播音员一样棒！`,
    };
  }

  if (bestScore >= 55) {
    return {
      score: bestScore,
      starsEarned: 8,
      status: 'good',
      message: `很不错哦！可以点一下“慢速跟读”再练一次。`,
    };
  }

  return {
    score: Math.max(bestScore, 30),
    starsEarned: 3,
    status: 'try_again',
    message: `勇敢开口就值得鼓励！先听一遍读音再跟读吧。`,
  };
}

export function purchaseShopItem(
  state: UserProgressState,
  item: ShopItem
): {
  success: boolean;
  reason?: 'already_owned' | 'insufficient_stars';
  nextState: UserProgressState;
} {
  if (state.ownedShopIds.includes(item.id)) {
    return {success: false, reason: 'already_owned', nextState: state};
  }
  if (state.stars < item.cost) {
    return {success: false, reason: 'insufficient_stars', nextState: state};
  }

  const nextOwned = [...state.ownedShopIds, item.id];
  const nextState: UserProgressState = {
    ...state,
    stars: state.stars - item.cost,
    ownedShopIds: nextOwned,
    equippedAvatarId:
      item.category === 'avatar' ? item.id : state.equippedAvatarId,
    equippedFrameId:
      item.category === 'frame' ? item.id : state.equippedFrameId,
  };

  return {success: true, nextState};
}

export interface RankedLearner {
  id: string;
  name: string;
  avatarKey: string;
  stars: number;
  masteredCount: number;
  streakDays: number;
  isCurrentUser: boolean;
  rank: number;
}

export function computeLeaderboard(
  state: UserProgressState,
  buddies: LeaderboardBuddy[]
): RankedLearner[] {
  const currentUserEntry = {
    id: 'current_user',
    name: state.learnerName || '小芽芽',
    avatarKey: state.equippedAvatarId.replace('avatar_', ''),
    stars: state.totalStarsEarned,
    masteredCount: state.masteredIds.length,
    streakDays: state.streakDays,
    isCurrentUser: true,
  };

  const combined = [
    ...buddies.map((b) => ({...b, isCurrentUser: false})),
    currentUserEntry,
  ].sort((a, b) => {
    if (b.stars !== a.stars) return b.stars - a.stars;
    if (b.masteredCount !== a.masteredCount) {
      return b.masteredCount - a.masteredCount;
    }
    return a.isCurrentUser ? -1 : 1;
  });

  return combined.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export function calculateThemeProgress(
  cards: WordCard[],
  masteredIds: string[],
  themeId: ThemeId
): {total: number; mastered: number; percent: number} {
  const themeCards = cards.filter((c) => c.themeId === themeId);
  const masteredSet = new Set(masteredIds);
  const mastered = themeCards.filter((c) => masteredSet.has(c.id)).length;
  const total = themeCards.length;
  const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
  return {total, mastered, percent};
}
