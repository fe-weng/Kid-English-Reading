import React, {useMemo, useState} from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  HERO_IMAGE,
  THEMES,
  VOCABULARY_CARDS,
  type ThemeId,
  type WordCard,
} from '../data/vocabulary';
import {
  calculateThemeProgress,
  filterVocabularyCards,
  type MasteryFilter,
} from '../utils/learningEngine';
import {playCardFlipSound, speakEnglishText} from '../utils/audioEngine';
import {WordIllustration} from './WordIllustration';

interface WordCardsViewProps {
  masteredIds: string[];
  stars: number;
  streakDays: number;
  onToggleMastered: (wordId: string) => void;
  onStartListening: (themeId?: ThemeId | 'all') => void;
}

export const WordCardsView: React.FC<WordCardsViewProps> = ({
  masteredIds,
  stars,
  streakDays,
  onToggleMastered,
  onStartListening,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<ThemeId | 'all'>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [speakingCardId, setSpeakingCardId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedThemeCovers, setFailedThemeCovers] = useState<
    Record<string, boolean>
  >({});

  const filteredCards = useMemo(
    () =>
      filterVocabularyCards(VOCABULARY_CARDS, {
        themeId: selectedTheme,
        search: searchQuery,
        masteryFilter,
        masteredIds,
      }),
    [selectedTheme, searchQuery, masteryFilter, masteredIds]
  );

  const activeCardIndex = useMemo(() => {
    if (!activeCardId) return -1;
    return filteredCards.findIndex((c) => c.id === activeCardId);
  }, [activeCardId, filteredCards]);

  const activeCard: WordCard | null =
    activeCardIndex >= 0
      ? filteredCards[activeCardIndex]
      : activeCardId
        ? VOCABULARY_CARDS.find((c) => c.id === activeCardId) ?? null
        : null;

  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  const handleSpeak = (text: string, cardId: string, slow = false) => {
    speakEnglishText(text, {
      slow,
      onStart: () => setSpeakingCardId(cardId),
      onEnd: () =>
        setSpeakingCardId((prev) => (prev === cardId ? null : prev)),
    });
  };

  const handleOpenCard = (card: WordCard) => {
    setActiveCardId(card.id);
    setIsFlipped(false);
    handleSpeak(card.word, card.id, false);
  };

  const handleFlip = () => {
    playCardFlipSound();
    setIsFlipped((prev) => !prev);
  };

  const handleNavigateModal = (delta: number) => {
    if (filteredCards.length === 0) return;
    const currentIdx = activeCardIndex >= 0 ? activeCardIndex : 0;
    const nextIdx =
      (currentIdx + delta + filteredCards.length) % filteredCards.length;
    const nextCard = filteredCards[nextIdx];
    setActiveCardId(nextCard.id);
    setIsFlipped(false);
    handleSpeak(nextCard.word, nextCard.id, false);
  };

  const getThemeName = (themeId: ThemeId) =>
    THEMES.find((t) => t.id === themeId)?.name ?? themeId;

  return (
    <div className="space-y-10">
      {/* Hero Split Banner */}
      <section className="grid grid-cols-1 items-stretch gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="space-y-4">
            <p className="text-sm font-semibold text-sky-700">
              第一期核心学习 · 离线可用
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
              30 张主题单词卡片，让孩子爱上开口说英语
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600">
              精选动物乐园、美味食物、自然太空、生活好物与运动音乐五大主题。每张卡片均配有双语例句、音节拆分与慢速标准发音，断网也能随时点读练习。
            </p>
          </div>

          <div className="space-y-5">
            {/* Clean unboxed metadata strip with typographic separators */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 tabular-nums">
              <span>
                已掌握{' '}
                <strong className="font-semibold text-slate-900">
                  {masteredIds.length} / 30
                </strong>{' '}
                张卡片
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                累计积分{' '}
                <strong className="font-semibold text-amber-700">
                  {stars} 星
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                连续打卡{' '}
                <strong className="font-semibold text-slate-900">
                  {streakDays} 天
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const firstUnmastered =
                    filteredCards.find((c) => !masteredSet.has(c.id)) ??
                    filteredCards[0] ??
                    VOCABULARY_CARDS[0];
                  handleOpenCard(firstUnmastered);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>打开沉浸翻卡模式</span>
              </button>
              <button
                type="button"
                onClick={() => onStartListening(selectedTheme)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
                <span>去练趣味听力</span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-100 bg-sky-50 lg:col-span-5">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="阳光书桌上的儿童英文绘本、积木字母与耳机插画"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-56 w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-56 w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-sky-50 to-amber-50 p-6 lg:h-full">
              <div className="aspect-square w-32 overflow-hidden rounded-xl shadow-xs">
                <WordIllustration wordId="rocket" className="h-full w-full" />
              </div>
              <p className="font-display text-base font-semibold text-slate-700">
                童芽英语绘本角
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Theme Gallery Filter Strip */}
      <section aria-labelledby="themes-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2
              id="themes-heading"
              className="font-display text-xl font-bold text-slate-900"
            >
              五大主题卡片集
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              点击主题封面即可筛选对应卡片，每组 6 张共 30 张精选词汇
            </p>
          </div>
          {selectedTheme !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedTheme('all')}
              className="text-sm font-semibold text-sky-700 hover:underline whitespace-nowrap shrink-0"
            >
              查看全部 30 张卡片
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {THEMES.map((theme) => {
            const isSelected = selectedTheme === theme.id;
            const stats = calculateThemeProgress(
              VOCABULARY_CARDS,
              masteredIds,
              theme.id
            );
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() =>
                  setSelectedTheme(isSelected ? 'all' : theme.id)
                }
                aria-pressed={isSelected}
                className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  isSelected
                    ? 'border-sky-600 bg-sky-50/40 ring-2 ring-sky-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  {!failedThemeCovers[theme.id] ? (
                    <img
                      src={theme.coverImage}
                      alt={`${theme.name}主题插画`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedThemeCovers((prev) => ({
                          ...prev,
                          [theme.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className={`flex h-full w-full items-center justify-center ${theme.softBg}`}
                    >
                      <span
                        className={`font-display text-lg font-bold ${theme.accentText}`}
                      >
                        {theme.name}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {theme.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {theme.englishName}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                    <span>
                      已掌握 {stats.mastered}/{stats.total}
                    </span>
                    <span
                      className={
                        isSelected
                          ? 'font-semibold text-sky-700'
                          : 'text-slate-400'
                      }
                    >
                      {isSelected ? '已筛选' : '点击查看'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Toolbar & 30-Card Grid */}
      <section aria-labelledby="cards-grid-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h2
              id="cards-grid-heading"
              className="font-display text-xl font-bold text-slate-900"
            >
              单词卡片库
            </h2>
            <span className="text-sm text-slate-500 tabular-nums">
              共显示 {filteredCards.length} 张
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <label htmlFor="card-search" className="sr-only">
                搜索英文或中文单词
              </label>
              <input
                id="card-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索英文或中文..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none sm:w-52"
              />
            </div>

            {/* Interactive Segmented Mastery Filter */}
            <div
              role="group"
              aria-label="掌握状态筛选"
              className="flex items-center gap-1 rounded-xl bg-slate-100 p-1"
            >
              {(
                [
                  {id: 'all', label: '全部'},
                  {id: 'learning', label: '待巩固'},
                  {id: 'mastered', label: '已掌握'},
                ] as {id: MasteryFilter; label: string}[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMasteryFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    masteryFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredCards.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-display text-lg font-semibold text-slate-800">
              没有找到符合条件的单词卡片
            </p>
            <p className="mt-1 text-sm text-slate-500">
              试试清空搜索词或切换回「全部」主题查看 30 张卡片
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTheme('all');
                setMasteryFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
            >
              重置筛选条件
            </button>
          </div>
        ) : (
          <div
            data-testid="word-cards-grid"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredCards.map((card) => {
              const isMastered = masteredSet.has(card.id);
              const isSpeaking = speakingCardId === card.id;

              return (
                <article
                  key={card.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div>
                    {/* Quiet unboxed metadata line */}
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {getThemeName(card.themeId)} · {card.partOfSpeech}
                      </span>
                      {isMastered ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>已掌握</span>
                        </span>
                      ) : (
                        <span>难度 {card.difficulty} 级</span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenCard(card)}
                      aria-label={`查看 ${card.word} 大图卡片`}
                      className="mt-3 block w-full overflow-hidden rounded-xl border border-slate-100 bg-slate-50 transition-transform duration-200 hover:scale-[1.01]"
                    >
                      <div className="aspect-square w-full">
                        <WordIllustration
                          wordId={card.id}
                          className="h-full w-full"
                        />
                      </div>
                    </button>

                    <div className="mt-4 flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                          {card.word}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-slate-500">
                          {card.phonetic}
                        </p>
                      </div>
                      <p className="shrink-0 text-lg font-bold text-slate-800">
                        {card.chinese}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSpeak(card.word, card.id, false)}
                        aria-label={`朗读 ${card.word}`}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isSpeaking
                            ? 'bg-sky-600 text-white'
                            : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{isSpeaking ? '朗读中' : '听发音'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleMastered(card.id)}
                        aria-label={
                          isMastered
                            ? `取消掌握 ${card.word}`
                            : `标为已掌握 ${card.word}`
                        }
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isMastered
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {isMastered ? '已学会' : '标为学会'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenCard(card)}
                      aria-label={`学习 ${card.word} 卡片详情`}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                    >
                      翻卡学习
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive 3D Flashcard Focus Modal */}
      {activeCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="focus-card-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="text-sm text-slate-600 tabular-nums">
                <span className="font-semibold text-slate-900">
                  {getThemeName(activeCard.themeId)}
                </span>
                <span className="mx-2 text-slate-300">·</span>
                <span>
                  第 {activeCardIndex >= 0 ? activeCardIndex + 1 : 1} /{' '}
                  {Math.max(filteredCards.length, 1)} 张
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveCardId(null)}
                aria-label="关闭卡片详情"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 3D Flip Card Stage */}
            <div className="perspective-1000 my-6">
              <div
                className={`transform-style-3d relative min-h-[370px] w-full transition-transform duration-200 ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front Face */}
                <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center">
                  <div className="flex w-full items-center justify-between text-xs text-slate-500">
                    <span>音节：{activeCard.syllables}</span>
                    <span>{activeCard.partOfSpeech}</span>
                  </div>

                  <div className="my-2 flex flex-col items-center">
                    <div className="aspect-square w-40 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                      <WordIllustration
                        wordId={activeCard.id}
                        className="h-full w-full"
                      />
                    </div>
                    <h3
                      id="focus-card-title"
                      className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-900"
                    >
                      {activeCard.word}
                    </h3>
                    <p className="mt-1 font-mono text-sm text-slate-500">
                      {activeCard.phonetic}
                    </p>
                    <p className="mt-2 text-xl font-bold text-sky-700">
                      {activeCard.chinese}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeak(activeCard.word, activeCard.id, false)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>标准发音</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeak(activeCard.word, activeCard.id, true)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <span>慢速跟读</span>
                    </button>
                  </div>
                </div>

                {/* Back Face */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-sky-200 bg-sky-50/60 p-6">
                  <div className="flex items-center justify-between text-xs text-sky-800">
                    <span className="font-semibold">
                      {activeCard.word} · 例句与记忆法
                    </span>
                    <span>{activeCard.chinese}</span>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-xl bg-white p-4">
                      <p className="font-display text-lg font-semibold leading-snug text-slate-900">
                        {activeCard.exampleSentence}
                      </p>
                      <p className="mt-1.5 text-sm text-slate-600">
                        {activeCard.exampleChinese}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleSpeak(
                            activeCard.exampleSentence,
                            activeCard.id,
                            false
                          )
                        }
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>朗读整句例句</span>
                      </button>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-700">
                      {activeCard.tip}
                    </p>
                  </div>

                  <div className="text-right text-xs text-slate-500">
                    点击下方「翻回正面」继续练发音
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavigateModal(-1)}
                  aria-label="上一张卡片"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>上一张</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateModal(1)}
                  aria-label="下一张卡片"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>下一张</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFlip}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <RotateCw className="h-4 w-4 text-sky-600" />
                  <span>{isFlipped ? '翻回正面' : '翻转看例句'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleMastered(activeCard.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                    masteredSet.has(activeCard.id)
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-amber-500 text-white hover:bg-amber-600'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {masteredSet.has(activeCard.id) ? '已掌握' : '标为已掌握'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
