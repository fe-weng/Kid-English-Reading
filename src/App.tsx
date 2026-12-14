import {useEffect, useState} from 'react';
import type {ShopItem, ThemeId} from './data/vocabulary';
import {
  purchaseShopItem,
  type UserProgressState,
} from './utils/learningEngine';
import {loadUserProgress, saveUserProgress} from './utils/storage';
import {playSuccessChime} from './utils/audioEngine';
import {HeaderNav, type AppTab} from './components/HeaderNav';
import {WordCardsView} from './components/WordCardsView';
import {GradedReadingView} from './components/GradedReadingView';
import {ListeningView} from './components/ListeningView';
import {SpeakingView} from './components/SpeakingView';
import {AdventureQuestView} from './components/AdventureQuestView';
import {ProgressShopView} from './components/ProgressShopView';
import {OfflineIndicator} from './components/OfflineIndicator';

const ALL_THEMES: ThemeId[] = [
  'animals',
  'food',
  'space',
  'daily',
  'music_sports',
];

function getInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'cards';
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  if (
    tab === 'cards' ||
    tab === 'reading' ||
    tab === 'listening' ||
    tab === 'speaking' ||
    tab === 'quest' ||
    tab === 'progress'
  ) {
    return tab;
  }
  return 'cards';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);
  const [listeningTheme, setListeningTheme] = useState<ThemeId | 'all'>('all');
  const [userState, setUserState] = useState<UserProgressState>(() =>
    loadUserProgress()
  );

  useEffect(() => {
    saveUserProgress(userState);
  }, [userState]);

  const handleToggleMastered = (wordId: string) => {
    setUserState((prev) => {
      const exists = prev.masteredIds.includes(wordId);
      if (exists) {
        return {
          ...prev,
          masteredIds: prev.masteredIds.filter((id) => id !== wordId),
        };
      }
      playSuccessChime();
      return {
        ...prev,
        stars: prev.stars + 5,
        totalStarsEarned: prev.totalStarsEarned + 5,
        masteredIds: [...prev.masteredIds, wordId],
      };
    });
  };

  const handleAwardStars = (
    starsDelta: number,
    markListeningCompleted = false
  ) => {
    if (starsDelta <= 0 && !markListeningCompleted) return;
    setUserState((prev) => ({
      ...prev,
      stars: prev.stars + starsDelta,
      totalStarsEarned: prev.totalStarsEarned + starsDelta,
      completedListeningCount: markListeningCompleted
        ? prev.completedListeningCount + 1
        : prev.completedListeningCount,
    }));
  };

  const handleSpeakingStars = (starsDelta: number, markSpeaking = false) => {
    setUserState((prev) => ({
      ...prev,
      stars: prev.stars + starsDelta,
      totalStarsEarned: prev.totalStarsEarned + starsDelta,
      completedSpeakingCount: markSpeaking
        ? prev.completedSpeakingCount + 1
        : prev.completedSpeakingCount,
    }));
  };

  const handleCompleteReadingLesson = (
    lessonId: string,
    starsEarned: number
  ) => {
    setUserState((prev) => {
      const nextCompleted = prev.completedReadingIds.includes(lessonId)
        ? prev.completedReadingIds
        : [...prev.completedReadingIds, lessonId];
      return {
        ...prev,
        stars: prev.stars + starsEarned,
        totalStarsEarned: prev.totalStarsEarned + starsEarned,
        completedReadingIds: nextCompleted,
      };
    });
  };

  const handleCompleteIsland = (themeId: ThemeId, bonusStars: number) => {
    setUserState((prev) => {
      const idx = ALL_THEMES.indexOf(themeId);
      const nextTheme =
        idx >= 0 && idx + 1 < ALL_THEMES.length ? ALL_THEMES[idx + 1] : null;
      const nextUnlocked =
        nextTheme && !prev.unlockedIslands.includes(nextTheme)
          ? [...prev.unlockedIslands, nextTheme]
          : prev.unlockedIslands;
      const nextCompleted = prev.completedIslands.includes(themeId)
        ? prev.completedIslands
        : [...prev.completedIslands, themeId];

      return {
        ...prev,
        stars: prev.stars + bonusStars,
        totalStarsEarned: prev.totalStarsEarned + bonusStars,
        unlockedIslands: nextUnlocked,
        completedIslands: nextCompleted,
      };
    });
  };

  const handleDailyCheckIn = () => {
    setUserState((prev) => {
      if (prev.weeklyPracticeDays[6]) return prev;
      playSuccessChime();
      const nextDays = [...prev.weeklyPracticeDays];
      nextDays[6] = true;
      return {
        ...prev,
        stars: prev.stars + 10,
        totalStarsEarned: prev.totalStarsEarned + 10,
        streakDays: prev.streakDays + 1,
        weeklyPracticeDays: nextDays,
      };
    });
  };

  const handleBuyShopItem = (
    item: ShopItem
  ): {success: boolean; message: string} => {
    const result = purchaseShopItem(userState, item);
    if (result.success) {
      playSuccessChime();
      setUserState(result.nextState);
      return {
        success: true,
        message: `成功兑换「${item.name}」！快去看看吧。`,
      };
    }
    if (result.reason === 'already_owned') {
      return {success: false, message: '你已经拥有这项奖励啦！'};
    }
    return {
      success: false,
      message: '星星还不够哦，多做几道听力题就能兑换了！',
    };
  };

  const handleEquipShopItem = (item: ShopItem) => {
    setUserState((prev) => ({
      ...prev,
      equippedAvatarId:
        item.category === 'avatar' ? item.id : prev.equippedAvatarId,
      equippedFrameId:
        item.category === 'frame' ? item.id : prev.equippedFrameId,
    }));
  };

  const handleStartListening = (themeId: ThemeId | 'all' = 'all') => {
    setListeningTheme(themeId);
    setActiveTab('listening');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <HeaderNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({top: 0, behavior: 'smooth'});
        }}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'cards' && (
          <WordCardsView
            masteredIds={userState.masteredIds}
            stars={userState.stars}
            streakDays={userState.streakDays}
            onToggleMastered={handleToggleMastered}
            onStartListening={handleStartListening}
          />
        )}

        {activeTab === 'reading' && (
          <GradedReadingView
            completedReadingIds={userState.completedReadingIds}
            onCompleteLesson={handleCompleteReadingLesson}
          />
        )}

        {activeTab === 'listening' && (
          <ListeningView
            initialTheme={listeningTheme}
            onAwardStars={handleAwardStars}
          />
        )}

        {activeTab === 'speaking' && (
          <SpeakingView onAwardStars={handleSpeakingStars} />
        )}

        {activeTab === 'quest' && (
          <AdventureQuestView
            unlockedIslands={userState.unlockedIslands}
            completedIslands={userState.completedIslands}
            onCompleteIsland={handleCompleteIsland}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressShopView
            userState={userState}
            onUpdateName={(name) =>
              setUserState((prev) => ({...prev, learnerName: name}))
            }
            onDailyCheckIn={handleDailyCheckIn}
            onBuyItem={handleBuyShopItem}
            onEquipItem={handleEquipShopItem}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>童芽英语 · 30 张主题单词卡片与趣味听力离线学习应用</p>
          <p>学习记录安全保存在本地浏览器，断网亦可随时复习</p>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
