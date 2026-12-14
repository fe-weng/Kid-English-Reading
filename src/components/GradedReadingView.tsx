import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  READING_LESSONS,
  READING_LEVELS,
  type ReadingLesson,
  type ReadingLevel,
} from '../data/readingLessons';
import {VOCABULARY_CARDS} from '../data/vocabulary';
import {
  calculateReadingProgress,
  evaluateReadingQuiz,
  filterReadingLessons,
  type ReadingQuizEvaluation,
} from '../utils/readingEngine';
import {
  playCardFlipSound,
  playSuccessChime,
  playVictoryFanfare,
  speakEnglishText,
} from '../utils/audioEngine';
import {WordIllustration} from './WordIllustration';

interface GradedReadingViewProps {
  completedReadingIds: string[];
  onCompleteLesson: (lessonId: string, starsEarned: number) => void;
}

export const GradedReadingView: React.FC<GradedReadingViewProps> = ({
  completedReadingIds,
  onCompleteLesson,
}) => {
  const [levelFilter, setLevelFilter] = useState<ReadingLevel | 'all'>('all');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [showChinese, setShowChinese] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [tappedWordId, setTappedWordId] = useState<string | null>(null);
  const [stageMode, setStageMode] = useState<'reading' | 'quiz' | 'summary'>(
    'reading'
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizEval, setQuizEval] = useState<ReadingQuizEvaluation | null>(null);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const [failedSpreadScene, setFailedSpreadScene] = useState(false);

  const completedSet = useMemo(
    () => new Set(completedReadingIds),
    [completedReadingIds]
  );

  const filteredLessons = useMemo(
    () => filterReadingLessons(READING_LESSONS, levelFilter),
    [levelFilter]
  );

  const overallStats = useMemo(
    () => calculateReadingProgress(READING_LESSONS, completedReadingIds, 'all'),
    [completedReadingIds]
  );

  const activeLesson: ReadingLesson | null = useMemo(
    () => READING_LESSONS.find((l) => l.id === activeLessonId) ?? null,
    [activeLessonId]
  );

  const currentPage = activeLesson?.pages[pageIndex] ?? null;

  const focusWordCard = useMemo(() => {
    const targetId = tappedWordId ?? currentPage?.focusWordId;
    if (!targetId) return null;
    return VOCABULARY_CARDS.find((c) => c.id === targetId) ?? null;
  }, [tappedWordId, currentPage]);

  const openLesson = (lesson: ReadingLesson) => {
    setActiveLessonId(lesson.id);
    setPageIndex(0);
    setStageMode('reading');
    setShowChinese(true);
    setTappedWordId(null);
    setQuizAnswers({});
    setQuizEval(null);
    setFailedSpreadScene(false);
    const firstSentence = lesson.pages[0]?.english;
    if (firstSentence) {
      speakEnglishText(firstSentence, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    }
  };

  const handleSpeakPage = (slow = false) => {
    if (!currentPage) return;
    speakEnglishText(currentPage.english, {
      slow,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleTapFocusWord = (wordId: string) => {
    const card = VOCABULARY_CARDS.find((c) => c.id === wordId);
    if (!card) return;
    setTappedWordId(card.id);
    speakEnglishText(card.word, {slow: false});
  };

  const handlePageMove = (delta: number) => {
    if (!activeLesson) return;
    const next = pageIndex + delta;
    if (next < 0) return;
    if (next >= activeLesson.pages.length) {
      playCardFlipSound();
      setStageMode('quiz');
      return;
    }
    playCardFlipSound();
    setPageIndex(next);
    setTappedWordId(null);
    speakEnglishText(activeLesson.pages[next].english, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleSubmitQuiz = () => {
    if (!activeLesson) return;
    const isFirst = !completedSet.has(activeLesson.id);
    const result = evaluateReadingQuiz(
      activeLesson.comprehensionQuestions,
      quizAnswers,
      isFirst
    );
    setQuizEval(result);
    setStageMode('summary');
    if (result.passed) {
      playVictoryFanfare();
    } else if (result.starsEarned > 0) {
      playSuccessChime();
    }
    onCompleteLesson(activeLesson.id, result.starsEarned);
  };

  const renderInteractiveSentence = (english: string, focusWordId: string) => {
    const focusCard = VOCABULARY_CARDS.find((c) => c.id === focusWordId);
    if (!focusCard) {
      return <span>{english}</span>;
    }
    const regex = new RegExp(`\\b(${focusCard.word})\\b`, 'i');
    const parts = english.split(regex);
    return (
      <>
        {parts.map((part, idx) =>
          part.toLowerCase() === focusCard.word.toLowerCase() ? (
            <button
              key={`${part}-${idx}`}
              type="button"
              onClick={() => handleTapFocusWord(focusCard.id)}
              title={`点击听 ${focusCard.word} 发音`}
              className="mx-0.5 inline rounded-lg border-b-2 border-sky-600 bg-sky-50 px-1.5 py-0.5 text-sky-800 transition-colors hover:bg-sky-100"
            >
              {part}
            </button>
          ) : (
            <span key={`${part}-${idx}`}>{part}</span>
          )
        )}
      </>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-sky-700">
              分级阅读绘本课时 · Level aa–C
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl [text-wrap:balance]">
              从指读短句到独立短篇，把学过的单词读进故事里
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
              借鉴分级阅读的阶梯规律（Level aa 启蒙重复句型 → Level A 基础短句 → Level B 方位表达 → Level C 完整小故事），每节课时串联核心词汇卡片并配有逐页点读与读后理解测验。
            </p>
            <div className="pt-1 text-sm text-slate-600 tabular-nums">
              <span>
                已完成课时{' '}
                <strong className="font-semibold text-slate-900">
                  {overallStats.completed} / {overallStats.total}
                </strong>
              </span>
              <span className="mx-2.5 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>离线随时可点读</span>
            </div>
          </div>

          {!activeLesson && (
            <div
              role="group"
              aria-label="分级难度筛选"
              className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 self-start lg:self-center"
            >
              <button
                type="button"
                onClick={() => setLevelFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  levelFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                全部级别
              </button>
              {READING_LEVELS.map((lvl) => (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => setLevelFilter(lvl.level)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    levelFilter === lvl.level
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Level {lvl.level}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Active Reader Stage OR Lesson Catalog */}
      {activeLesson ? (
        <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold text-sky-700">
                Level {activeLesson.level} · {activeLesson.chineseTitle}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                {activeLesson.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setActiveLessonId(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回课时列表</span>
            </button>
          </div>

          {stageMode === 'reading' && currentPage ? (
            <div className="mt-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                <span>
                  绘本第 {pageIndex + 1} / {activeLesson.pages.length} 页
                </span>
                <button
                  type="button"
                  onClick={() => setShowChinese((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-slate-900"
                >
                  {showChinese ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>隐藏中文译文</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>显示中文译文</span>
                    </>
                  )}
                </button>
              </div>

              {/* Storybook Page Spread */}
              <div className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-12 sm:p-6">
                <div className="sm:col-span-6">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    {!failedSpreadScene ? (
                      <img
                        src={activeLesson.coverImage}
                        alt={`${activeLesson.title} 绘本插画`}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedSpreadScene(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <WordIllustration
                        wordId={currentPage.focusWordId}
                        className="h-full w-full"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-4 sm:col-span-6">
                  <p className="font-display text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
                    {renderInteractiveSentence(
                      currentPage.english,
                      currentPage.focusWordId
                    )}
                  </p>

                  {showChinese && (
                    <p className="text-base text-slate-600">
                      {currentPage.chinese}
                    </p>
                  )}

                  {focusWordCard && (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-2.5 text-xs text-slate-600">
                      <div className="aspect-square w-16 shrink-0 overflow-hidden rounded-lg border border-slate-100">
                        <WordIllustration
                          wordId={focusWordCard.id}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-slate-500">核心词汇（点击蓝字发音）</p>
                        <p className="mt-0.5">
                          <strong className="font-semibold text-slate-900">
                            {focusWordCard.word}
                          </strong>{' '}
                          <span className="font-mono text-slate-500">
                            {focusWordCard.phonetic}
                          </span>{' '}
                          · {focusWordCard.chinese}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSpeakPage(false)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
                        isSpeaking
                          ? 'bg-sky-700'
                          : 'bg-sky-600 hover:bg-sky-700'
                      }`}
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>{isSpeaking ? '朗读中...' : '朗读本页'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSpeakPage(true)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      慢速指读
                    </button>
                  </div>
                </div>
              </div>

              {/* Page Stepper */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={pageIndex === 0}
                  onClick={() => handlePageMove(-1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>上一页</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePageMove(1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  <span>
                    {pageIndex + 1 >= activeLesson.pages.length
                      ? '进入读后小测验'
                      : '下一页'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : stageMode === 'quiz' ? (
            <div className="mt-6 space-y-6">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  读后理解小测验
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  完成以下 2 道阅读理解题，全部答对即可点亮本课时并获得星星奖励。
                </p>
              </div>

              <div className="space-y-5">
                {activeLesson.comprehensionQuestions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 p-4 sm:p-5"
                  >
                    <p className="font-semibold text-slate-900">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {q.options.map((opt, optIdx) => {
                        const selected = quizAnswers[q.id] === optIdx;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [q.id]: optIdx,
                              }))
                            }
                            className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                              selected
                                ? 'border-sky-600 bg-sky-50 text-sky-900 font-semibold'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStageMode('reading')}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  回看故事课文
                </button>
                <button
                  type="button"
                  disabled={
                    Object.keys(quizAnswers).length <
                    activeLesson.comprehensionQuestions.length
                  }
                  onClick={handleSubmitQuiz}
                  className="rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-40"
                >
                  提交阅读答案
                </button>
              </div>
            </div>
          ) : quizEval ? (
            <div className="mt-6 space-y-6">
              <div className="rounded-2xl bg-slate-50 p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold text-slate-900">
                  {quizEval.passed
                    ? '太棒了！本节分级阅读通关！'
                    : '完成阅读！再回顾一次重点吧'}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 tabular-nums">
                  答对 {quizEval.correctCount} / {quizEval.totalCount} 题 · 获得 +
                  {quizEval.starsEarned} 颗星星
                </p>
              </div>

              <div className="space-y-3">
                {activeLesson.comprehensionQuestions.map((q, idx) => {
                  const isCorrect = quizAnswers[q.id] === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4 text-sm ${
                        isCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-amber-200 bg-amber-50 text-amber-900'
                      }`}
                    >
                      <p className="font-semibold">
                        {idx + 1}. {q.prompt}
                      </p>
                      <p className="mt-1 text-xs opacity-90">{q.explanation}</p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => openLesson(activeLesson)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>再读一遍</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLessonId(null)}
                  className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  返回选择下一课
                </button>
              </div>
            </div>
          ) : null}
        </section>
      ) : (
        <section className="space-y-6">
          {/* Level Overview Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {READING_LEVELS.map((lvl) => {
              const lvlStats = calculateReadingProgress(
                READING_LESSONS,
                completedReadingIds,
                lvl.level
              );
              const isSelected = levelFilter === lvl.level;
              return (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() =>
                    setLevelFilter(isSelected ? 'all' : lvl.level)
                  }
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-sky-600 bg-sky-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                    <span>{lvl.targetAge}</span>
                    <span>
                      已完成 {lvlStats.completed}/{lvlStats.total}
                    </span>
                  </div>
                  <p className="mt-1.5 font-display text-base font-bold text-slate-900">
                    {lvl.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {lvl.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Lessons Grid */}
          <div
            data-testid="reading-lessons-grid"
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {filteredLessons.map((lesson) => {
              const isDone = completedSet.has(lesson.id);
              return (
                <article
                  key={lesson.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        Level {lesson.level} · {lesson.pages.length} 页绘本 ·{' '}
                        {lesson.comprehensionQuestions.length} 道理解题
                      </span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>已读完</span>
                        </span>
                      ) : (
                        <span>未完成</span>
                      )}
                    </div>

                    <div className="mt-3 aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-100 bg-slate-100">
                      {!failedCovers[lesson.id] ? (
                        <img
                          src={lesson.coverImage}
                          alt={`${lesson.title} 卡通绘本封面`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedCovers((prev) => ({
                              ...prev,
                              [lesson.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
                        />
                      ) : (
                        <WordIllustration
                          wordId={lesson.targetWordIds[0]}
                          className="h-full w-full"
                        />
                      )}
                    </div>

                    <div className="mt-3.5">
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        {lesson.title}
                      </h2>
                      <p className="mt-0.5 text-sm font-semibold text-sky-700">
                        {lesson.chineseTitle}
                      </p>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {lesson.summary}
                    </p>

                    <p className="mt-3 text-xs text-slate-500">
                      高频词：{lesson.sightWords.join(' / ')}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <span className="text-xs text-slate-500">
                      含 {lesson.targetWordIds.length} 个核心词汇
                    </span>
                    <button
                      type="button"
                      onClick={() => openLesson(lesson)}
                      aria-label={`开始阅读 ${lesson.title}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{isDone ? '再读一次' : '开始阅读'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
