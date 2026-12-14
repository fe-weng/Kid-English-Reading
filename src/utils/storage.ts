import {
  createInitialUserState,
  type UserProgressState,
} from './learningEngine';

const STORAGE_KEY = 'tongya_english_progress_v1';

export function loadUserProgress(): UserProgressState {
  if (typeof window === 'undefined') {
    return createInitialUserState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialUserState();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const defaults = createInitialUserState();
    return {
      ...defaults,
      ...parsed,
      masteredIds: Array.isArray(parsed.masteredIds)
        ? parsed.masteredIds
        : defaults.masteredIds,
      weeklyPracticeDays:
        Array.isArray(parsed.weeklyPracticeDays) &&
        parsed.weeklyPracticeDays.length === 7
          ? parsed.weeklyPracticeDays
          : defaults.weeklyPracticeDays,
      unlockedIslands: Array.isArray(parsed.unlockedIslands)
        ? parsed.unlockedIslands
        : defaults.unlockedIslands,
      completedIslands: Array.isArray(parsed.completedIslands)
        ? parsed.completedIslands
        : defaults.completedIslands,
      completedReadingIds: Array.isArray(parsed.completedReadingIds)
        ? parsed.completedReadingIds
        : defaults.completedReadingIds,
      ownedShopIds: Array.isArray(parsed.ownedShopIds)
        ? parsed.ownedShopIds
        : defaults.ownedShopIds,
    };
  } catch {
    return createInitialUserState();
  }
}

export function saveUserProgress(state: UserProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted environments
  }
}
