import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  Ear,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {THEMES, VOCABULARY_CARDS, type ThemeId} from '../data/vocabulary';
import {
  checkSpellingAnswer,
  createScrambledLetters,
  generateListeningQuestions,
  type LetterTile,
  type ListeningQuestion,
} from '../utils/learningEngine';
import {
  playErrorTone,
  playSuccessChime,
  playVictoryFanfare,
  speakEnglishText,
} from '../utils/audioEngine';
import {WordIllustration} from './WordIllustration';

type ListeningMode = 'pick' | 'spell' | 'clue';

interface ListeningViewProps {
  initialTheme?: ThemeId | 'all';
  onAwardStars: (stars: number, markListeningCompleted?: boolean) => void;
}

export const ListeningView: React.FC<ListeningViewProps> = ({
  initialTheme = 'all',
  onAwardStars,
}) => {
  const [mode, setMode] = useState<ListeningMode>('pick');
  const [themeFilter, setThemeFilter] = useState<ThemeId | 'all'>(initialTheme);
  const [questions, setQuestions] = useState<ListeningQuestion[]>(() =>
    generateListeningQuestions(VOCABULARY_CARDS, initialTheme, 6)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<'idle' | 'correct' | 'wrong'>(
    'idle'
  );
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showTextHint, setShowTextHint] = useState(false);
  const [roundScore, setRoundScore] = useState(0);
  const [roundStars, setRoundStars] = useState(0);
  const [combo, setCombo] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Spelling mode state
  const [availableTiles, setAvailableTiles] = useState<LetterTile[]>([]);
  const [selectedTiles, setSelectedTiles] = useState<LetterTile[]>([]);

  const currentQuestion = questions[currentIndex] ?? null;

  const startNewRound = (
    nextMode: ListeningMode = mode,
    nextTheme: ThemeId | 'all' = themeFilter
  ) => {
    const newQuestions = generateListeningQuestions(
      VOCABULARY_CARDS,
      nextTheme,
      6
    );
    setMode(nextMode);
    setThemeFilter(nextTheme);
    setQuestions(newQuestions);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setAnswerStatus('idle');
    setShowTextHint(false);
    setRoundScore(0);
    setRoundStars(0);
    setCombo(0);
    setIsCompleted(false);
    if (newQuestions[0]) {
      setAvailableTiles(createScrambledLetters(newQuestions[0].target.word));
      setSelectedTiles([]);
    }
  };

  useEffect(() => {
    if (currentQuestion) {
      setAvailableTiles(createScrambledLetters(currentQuestion.target.word));
      setSelectedTiles([]);
    }
  }, [currentIndex, currentQuestion]);

  const playCurrentPrompt = (slow = false) => {
    if (!currentQuestion) return;
    const textToSpeak =
      mode === 'clue'
        ? currentQuestion.target.listeningClue
        : currentQuestion.target.word;

    speakEnglishText(textToSpeak, {
      slow,
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
    });
  };

  const handleChooseOption = (optionId: string) => {
    if (!currentQuestion || answerStatus !== 'idle') return;
    setSelectedOptionId(optionId);

    const isCorrect = optionId === currentQuestion.target.id;
    if (isCorrect) {
      playSuccessChime();
      const nextCombo = combo + 1;
      const earned = nextCombo >= 3 ? 15 : 10;
      setCombo(nextCombo);
      setRoundScore((s) => s + 1);
      setRoundStars((s) => s + earned);
      setAnswerStatus('correct');
      onAwardStars(earned, false);
    } else {
      playErrorTone();
      setCombo(0);
      setAnswerStatus('wrong');
    }
  };

  const handlePickTile = (tile: LetterTile) => {
    if (answerStatus !== 'idle') return;
    setAvailableTiles((prev) => prev.filter((t) => t.tileId !== tile.tileId));
    setSelectedTiles((prev) => [...prev, tile]);
  };

  const handleRemoveLastTile = () => {
    if (answerStatus !== 'idle' || selectedTiles.length === 0) return;
    const last = selectedTiles[selectedTiles.length - 1];
    setSelectedTiles((prev) => prev.slice(0, -1));
    setAvailableTiles((prev) => [...prev, last]);
  };

  const handleSubmitSpelling = () => {
    if (!currentQuestion || answerStatus !== 'idle') return;
    const isCorrect = checkSpellingAnswer(
      selectedTiles,
      currentQuestion.target.word
    );
    if (isCorrect) {
      playSuccessChime();
      const nextCombo = combo + 1;
      const earned = nextCombo >= 3 ? 20 : 15;
      setCombo(nextCombo);
      setRoundScore((s) => s + 1);
      setRoundStars((s) => s + earned);
      setAnswerStatus('correct');
      onAwardStars(earned, false);
    } else {
      playErrorTone();
      setCombo(0);
      setAnswerStatus('wrong');
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      playVictoryFanfare();
      setIsCompleted(true);
      onAwardStars(10, true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOptionId(null);
      setAnswerStatus('idle');
      setShowTextHint(false);
    }
  };

  const accuracyPercent = useMemo(() => {
    if (questions.length === 0) return 0;
    return Math.round((roundScore / questions.length) * 100);
  }, [roundScore, questions.length]);

  return (
    <div className="space-y-8">
      {/* Header & Mode Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-sky-700">
              趣味听力互动训练
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              听一听、选一选、拼一拼
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              三种听力挑战模式均内置本地发音支持，每答对一题立得 10–20 颗星星奖励。
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:items-end">
            {/* Segmented Mode Selector */}
            <div
              role="tablist"
              aria-label="听力练习模式"
              className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1"
            >
              {(
                [
                  {id: 'pick', label: '听音选词'},
                  {id: 'spell', label: '听音拼词'},
                  {id: 'clue', label: '情景猜词'},
                ] as {id: ListeningMode; label: string}[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === item.id}
                  onClick={() => startNewRound(item.id, themeFilter)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    mode === item.id
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="listening-theme-select"
                className="text-xs font-medium text-slate-600"
              >
                出题范围：
              </label>
              <select
                id="listening-theme-select"
                value={themeFilter}
                onChange={(e) =>
                  startNewRound(mode, e.target.value as ThemeId | 'all')
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-sky-600 focus:outline-none"
              >
                <option value="all">全部主题（30 词）</option>
                {THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}（6 词）
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Active Stage or Completion Summary */}
      {isCompleted ? (
        <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">
            本轮听力练习完成！
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            坚持每天练一练，耳朵对英语的反应会越来越敏锐。
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4 border-y border-slate-100 py-5 tabular-nums">
            <div>
              <p className="text-xs text-slate-500">答对题数</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                {roundScore} / {questions.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">正确率</p>
              <p className="mt-1 font-display text-2xl font-bold text-emerald-700">
                {accuracyPercent}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">本轮共获星星</p>
              <p className="mt-1 font-display text-2xl font-bold text-amber-600">
                +{roundStars + 10}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startNewRound(mode, themeFilter)}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>再来一轮挑战</span>
            </button>
            <button
              type="button"
              onClick={() =>
                startNewRound(mode === 'pick' ? 'spell' : 'pick', themeFilter)
              }
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              切换其他听力模式
            </button>
          </div>
        </section>
      ) : currentQuestion ? (
        <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          {/* Progress Metadata Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 text-sm tabular-nums">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-semibold text-slate-900">
                第 {currentIndex + 1} / {questions.length} 题
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>连对 {combo} 题</span>
            </div>
            <div className="font-semibold text-amber-700">
              本轮已获 +{roundStars} 星
            </div>
          </div>

          {/* Audio Prompt Controls */}
          <div className="my-6 flex flex-col items-center rounded-2xl bg-slate-50 p-6 text-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
              <Ear className="h-4 w-4" />
              <span>
                {mode === 'pick' && '点击播放单词发音，选出正确的图片与单词'}
                {mode === 'spell' && '听单词读音，点击字母方块拼出完整单词'}
                {mode === 'clue' && '听一段英文线索描述，猜一猜它是哪张卡片'}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => playCurrentPrompt(false)}
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-colors ${
                  isPlayingAudio
                    ? 'bg-sky-700'
                    : 'bg-sky-600 hover:bg-sky-700'
                }`}
              >
                <Volume2 className="h-5 w-5" />
                <span>{isPlayingAudio ? '正在播报...' : '播放题目音频'}</span>
              </button>

              <button
                type="button"
                onClick={() => playCurrentPrompt(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                <span>慢速播放</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTextHint((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <HelpCircle className="h-4 w-4 text-amber-600" />
                <span>{showTextHint ? '隐藏文字提示' : '需要文字提示'}</span>
              </button>
            </div>

            {showTextHint && (
              <div className="mt-4 rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700">
                {mode === 'clue' ? (
                  <>
                    <p className="font-medium text-slate-900">
                      {currentQuestion.target.listeningClue}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {currentQuestion.target.listeningClueChinese}
                    </p>
                  </>
                ) : (
                  <p>
                    中文提示：
                    <strong className="text-slate-900">
                      {currentQuestion.target.chinese}
                    </strong>
                    （音节：{currentQuestion.target.syllables}）
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Mode-Specific Interactive Area */}
          {mode === 'spell' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-5">
                <div className="aspect-square w-28 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <WordIllustration
                    wordId={currentQuestion.target.id}
                    className="h-full w-full"
                  />
                </div>
                <div>
                  <p className="text-xs text-slate-500">看图听音拼单词</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                    {currentQuestion.target.chinese}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    {currentQuestion.target.phonetic}
                  </p>
                </div>
              </div>

              {/* Answer Slots */}
              <div
                aria-label="已选字母拼写区"
                className="flex min-h-[60px] flex-wrap items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3"
              >
                {selectedTiles.length === 0 ? (
                  <span className="text-sm text-slate-400">
                    点击下方字母方块拼写单词
                  </span>
                ) : (
                  selectedTiles.map((tile) => (
                    <span
                      key={tile.tileId}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-200 bg-white font-display text-lg font-bold text-sky-700 shadow-xs"
                    >
                      {tile.letter}
                    </span>
                  ))
                )}
              </div>

              {/* Available Letter Tiles */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {availableTiles.map((tile) => (
                  <button
                    key={tile.tileId}
                    type="button"
                    disabled={answerStatus !== 'idle'}
                    onClick={() => handlePickTile(tile)}
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white font-display text-lg font-bold text-slate-900 transition-transform hover:-translate-y-0.5 hover:border-sky-400 disabled:opacity-50"
                  >
                    {tile.letter}
                  </button>
                ))}
              </div>

              {answerStatus === 'idle' && (
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRemoveLastTile}
                    disabled={selectedTiles.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Delete className="h-4 w-4" />
                    <span>退格</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitSpelling}
                    disabled={selectedTiles.length === 0}
                    className="rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-40"
                  >
                    确认拼写
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Listen & Pick / Sentence Clue 4-Choice Grid */
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {currentQuestion.options.map((option) => {
                const isSelected = selectedOptionId === option.id;
                const isTarget = option.id === currentQuestion.target.id;

                let cardStyle =
                  'border-slate-200 bg-white hover:border-sky-400';
                if (answerStatus !== 'idle') {
                  if (isTarget) {
                    cardStyle =
                      'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20';
                  } else if (isSelected && !isTarget) {
                    cardStyle = 'border-rose-400 bg-rose-50';
                  } else {
                    cardStyle = 'border-slate-200 bg-slate-50 opacity-65';
                  }
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={answerStatus !== 'idle'}
                    onClick={() => handleChooseOption(option.id)}
                    className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all ${cardStyle}`}
                  >
                    <div className="aspect-square w-20 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                      <WordIllustration
                        wordId={option.id}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xl font-bold text-slate-900">
                        {option.word}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {option.chinese}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback & Next Bar */}
          {answerStatus !== 'idle' && (
            <div
              role="status"
              className={`mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                answerStatus === 'correct'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              <div className="flex items-start gap-3">
                {answerStatus === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                )}
                <div>
                  <p className="font-semibold">
                    {answerStatus === 'correct'
                      ? '回答正确！耳朵真灵敏！'
                      : `差一点点，正确单词是 ${currentQuestion.target.word}（${currentQuestion.target.chinese}）`}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs opacity-85">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                    <span>{currentQuestion.target.tip}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <span>
                  {currentIndex + 1 >= questions.length ? '查看成绩单' : '下一题'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
};
