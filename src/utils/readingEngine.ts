import type {
  ReadingComprehensionQuestion,
  ReadingLesson,
  ReadingLevel,
} from '../data/readingLessons';

export function filterReadingLessons(
  lessons: ReadingLesson[],
  levelFilter: ReadingLevel | 'all'
): ReadingLesson[] {
  if (levelFilter === 'all') return lessons;
  return lessons.filter((lesson) => lesson.level === levelFilter);
}

export function calculateReadingProgress(
  lessons: ReadingLesson[],
  completedIds: string[],
  levelFilter: ReadingLevel | 'all' = 'all'
): {total: number; completed: number; percent: number} {
  const scoped = filterReadingLessons(lessons, levelFilter);
  const completedSet = new Set(completedIds);
  const completed = scoped.filter((l) => completedSet.has(l.id)).length;
  const total = scoped.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return {total, completed, percent};
}

export interface ReadingQuizEvaluation {
  correctCount: number;
  totalCount: number;
  passed: boolean;
  starsEarned: number;
}

export function evaluateReadingQuiz(
  questions: ReadingComprehensionQuestion[],
  selectedAnswers: Record<string, number>,
  isFirstCompletion: boolean
): ReadingQuizEvaluation {
  let correctCount = 0;
  for (const q of questions) {
    if (selectedAnswers[q.id] === q.correctIndex) {
      correctCount++;
    }
  }
  const totalCount = questions.length;
  const passed = totalCount > 0 && correctCount === totalCount;
  const starsEarned = passed
    ? isFirstCompletion
      ? 20
      : 8
    : correctCount > 0
      ? 5
      : 0;

  return {
    correctCount,
    totalCount,
    passed,
    starsEarned,
  };
}
