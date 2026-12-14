import React, {useState} from 'react';
import {
  Award,
  CheckCircle2,
  Lock,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {THEMES, VOCABULARY_CARDS, type ThemeId} from '../data/vocabulary';
import {
  generateListeningQuestions,
  type ListeningQuestion,
} from '../utils/learningEngine';
import {
  playErrorTone,
  playSuccessChime,
  playVictoryFanfare,
  speakEnglishText,
} from '../utils/audioEngine';
import {WordIllustration} from './WordIllustration';

interface AdventureQuestViewProps {
  unlockedIslands: ThemeId[];
  completedIslands: ThemeId[];
  onCompleteIsland: (themeId: ThemeId, bonusStars: number) => void;
}

export const AdventureQuestView: React.FC<AdventureQuestViewProps> = ({
  unlockedIslands,
  completedIslands,
  onCompleteIsland,
}) => {
  const [activeIsland, setActiveIsland] = useState<ThemeId | null>(null);
  const [questions, setQuestions] = useState<ListeningQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [stageResult, setStageResult] = useState<
    'playing' | 'won' | 'lost'
  >('playing');
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const startIsland = (themeId: ThemeId) => {
    const qs = generateListeningQuestions(VOCABULARY_CARDS, themeId, 5);
    setActiveIsland(themeId);
    setQuestions(qs);
    setQIndex(0);
    setHearts(3);
    setStageResult('playing');
    setLastFeedback(null);
    if (qs[0]) {
      speakEnglishText(qs[0].target.word);
    }
  };

  const currentQuestion = questions[qIndex] ?? null;
  const activeThemeInfo = THEMES.find((t) => t.id === activeIsland);

  const handleAnswer = (optionId: string) => {
    if (!currentQuestion || stageResult !== 'playing') return;

    if (optionId === currentQuestion.target.id) {
      playSuccessChime();
      setLastFeedback(`答对了！${currentQuestion.target.word}（${currentQuestion.target.chinese}）`);
      if (qIndex + 1 >= questions.length) {
        playVictoryFanfare();
        setStageResult('won');
        if (activeIsland) {
          onCompleteIsland(activeIsland, 30);
        }
      } else {
        const nextIdx = qIndex + 1;
        setQIndex(nextIdx);
        window.setTimeout(() => {
          setLastFeedback(null);
          speakEnglishText(questions[nextIdx].target.word);
        }, 450);
      }
    } else {
      playErrorTone();
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setLastFeedback(
        `扣掉 1 颗爱心，正确答案是 ${currentQuestion.target.word}`
      );
      if (nextHearts <= 0) {
        setStageResult('lost');
      }
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold text-sky-700">主题闯关冒险岛</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          解锁五大主题岛屿，赢取通关宝箱
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          每个主题岛屿包含 5 道听音速选挑战，守住 3 颗爱心成功通关即可获得 +30 星星并解锁下一座岛屿。
        </p>
      </section>

      {activeIsland && activeThemeInfo ? (
        <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {activeThemeInfo.name} · 闯关挑战
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                进度 {Math.min(qIndex + 1, questions.length)} / {questions.length} · 剩余爱心 {hearts} / 3
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveIsland(null)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              返回岛屿地图
            </button>
          </div>

          {stageResult === 'won' ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Award className="h-9 w-9" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-slate-900">
                恭喜通关「{activeThemeInfo.name}」！
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                获得通关奖励 +30 颗星星，下一座主题岛屿已为你开启！
              </p>
              <button
                type="button"
                onClick={() => setActiveIsland(null)}
                className="mt-6 rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
              >
                回到闯关地图
              </button>
            </div>
          ) : stageResult === 'lost' ? (
            <div className="py-10 text-center">
              <h3 className="font-display text-2xl font-bold text-slate-900">
                爱心用完啦，再试一次吧！
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                可以先回「单词卡片」熟悉这组词汇再来挑战。
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startIsland(activeIsland)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>重新闯关</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIsland(null)}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  返回地图
                </button>
              </div>
            </div>
          ) : currentQuestion ? (
            <div className="mt-6 space-y-6">
              <div className="flex flex-col items-center rounded-2xl bg-slate-50 p-5 text-center">
                <button
                  type="button"
                  onClick={() => speakEnglishText(currentQuestion.target.word)}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>听单词发音选择对应卡片</span>
                </button>
                {lastFeedback && (
                  <p className="mt-3 text-xs font-semibold text-slate-700">
                    {lastFeedback}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleAnswer(opt.id)}
                    className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-sky-500"
                  >
                    <div className="aspect-square w-16 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                      <WordIllustration
                        wordId={opt.id}
                        className="h-full w-full"
                      />
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold text-slate-900">
                        {opt.word}
                      </p>
                      <p className="text-xs text-slate-500">{opt.chinese}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {THEMES.map((theme, idx) => {
            const isUnlocked = unlockedIslands.includes(theme.id);
            const isCompleted = completedIslands.includes(theme.id);
            return (
              <div
                key={theme.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white ${
                  isUnlocked
                    ? 'border-slate-200'
                    : 'border-slate-200 opacity-75'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <img
                    src={theme.coverImage}
                    alt={`${theme.name}关卡插画`}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover ${
                      !isUnlocked ? 'grayscale' : ''
                    }`}
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>第 {idx + 1} 关</span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>已通关</span>
                        </span>
                      ) : isUnlocked ? (
                        <span className="font-semibold text-sky-700">
                          可挑战
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Lock className="h-3.5 w-3.5" />
                          <span>通关前一关解锁</span>
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                      {theme.name}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {theme.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => startIsland(theme.id)}
                    className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                      isUnlocked
                        ? 'bg-sky-600 text-white hover:bg-sky-700'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isUnlocked ? (
                      <>
                        <Play className="h-4 w-4" />
                        <span>{isCompleted ? '再次挑战' : '开始闯关'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        <span>待解锁</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
