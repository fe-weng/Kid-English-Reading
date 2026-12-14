import React, {useMemo, useState} from 'react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Flame,
  Gift,
  ShoppingBag,
  Star,
  Trophy,
} from 'lucide-react';
import {
  LEADERBOARD_BUDDIES,
  SHOP_ITEMS,
  THEMES,
  VOCABULARY_CARDS,
  type ShopItem,
} from '../data/vocabulary';
import {
  calculateThemeProgress,
  computeLeaderboard,
  type UserProgressState,
} from '../utils/learningEngine';
import {PWAInstallButton} from './PWAInstallButton';

interface ProgressShopViewProps {
  userState: UserProgressState;
  onUpdateName: (name: string) => void;
  onDailyCheckIn: () => void;
  onBuyItem: (item: ShopItem) => {success: boolean; message: string};
  onEquipItem: (item: ShopItem) => void;
}

const WEEK_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export const ProgressShopView: React.FC<ProgressShopViewProps> = ({
  userState,
  onUpdateName,
  onDailyCheckIn,
  onBuyItem,
  onEquipItem,
}) => {
  const [nameInput, setNameInput] = useState(userState.learnerName);
  const [shopToast, setShopToast] = useState<string | null>(null);

  const leaderboard = useMemo(
    () => computeLeaderboard(userState, LEADERBOARD_BUDDIES),
    [userState]
  );

  const todayChecked = userState.weeklyPracticeDays[6];

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (trimmed) {
      onUpdateName(trimmed);
      setShopToast('已更新小朋友的学习昵称');
    }
  };

  const handleBuy = (item: ShopItem) => {
    const result = onBuyItem(item);
    setShopToast(result.message);
  };

  return (
    <div className="space-y-8">
      {/* Top Progress Summary & Offline PWA Card */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {userState.learnerName} 的学习档案
            </h1>
            {userState.equippedFrameId === 'frame_gold' && (
              <span className="text-xs font-semibold text-amber-700">
                · 晨光金边荣誉框已佩戴
              </span>
            )}
          </div>

          <form
            onSubmit={handleSaveName}
            className="flex flex-wrap items-center gap-2"
          >
            <label htmlFor="learner-name-input" className="text-xs text-slate-600">
              修改昵称：
            </label>
            <input
              id="learner-name-input"
              type="text"
              maxLength={12}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              保存
            </button>
          </form>

          <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 tabular-nums">
            <div>
              <p className="text-xs text-slate-500">已掌握卡片</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                {userState.masteredIds.length} / 30
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">可用星星积分</p>
              <p
                data-testid="user-stars-balance"
                className="mt-1 font-display text-2xl font-bold text-amber-600"
              >
                {userState.stars}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">连续练习</p>
              <p className="mt-1 font-display text-2xl font-bold text-sky-700">
                {userState.streakDays} 天
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl bg-slate-50 p-5 lg:col-span-5">
          <div>
            <p className="text-sm font-bold text-slate-900">
              离线使用与本地缓存
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              30 张单词卡片、矢量插画与学习进度均保存在本地设备中。安装到主屏幕后，无网络环境也能随时打开练习。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton />
          </div>
        </div>
      </section>

      {/* Weekly Check-In & Theme Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-sky-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                每日坚持打卡
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 tabular-nums">
              <Flame className="h-4 w-4" />
              <span>已连签 {userState.streakDays} 天</span>
            </span>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-2 text-center">
            {WEEK_LABELS.map((day, idx) => {
              const done = userState.weeklyPracticeDays[idx];
              return (
                <div key={day} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border text-xs font-bold ${
                      done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span className="text-xs text-slate-500">{day}</span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={todayChecked}
            onClick={onDailyCheckIn}
            className={`mt-6 w-full rounded-xl py-2.5 text-sm font-semibold transition-colors ${
              todayChecked
                ? 'bg-emerald-50 text-emerald-700 cursor-default'
                : 'bg-sky-600 text-white hover:bg-sky-700'
            }`}
          >
            {todayChecked
              ? '今日已完成练习打卡（+10 星）'
              : '完成今日练习打卡（领 +10 星）'}
          </button>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-slate-900">
            五大主题掌握进度
          </h2>
          <div className="mt-4 space-y-3.5">
            {THEMES.map((theme) => {
              const stats = calculateThemeProgress(
                VOCABULARY_CARDS,
                userState.masteredIds,
                theme.id
              );
              return (
                <div key={theme.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm tabular-nums">
                    <span className="font-semibold text-slate-800">
                      {theme.name}
                    </span>
                    <span className="text-xs text-slate-500">
                      {stats.mastered} / {stats.total} 词（{stats.percent}%）
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-600 transition-all duration-300"
                      style={{width: `${stats.percent}%`}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Points Shop & Leaderboard */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Points Shop */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-amber-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                积分激励商城
              </h2>
            </div>
            <span className="text-xs font-semibold text-amber-700 tabular-nums">
              当前可用：{userState.stars} 颗星星
            </span>
          </div>

          {shopToast && (
            <div
              role="status"
              className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-900"
            >
              {shopToast}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {SHOP_ITEMS.map((item) => {
              const isOwned = userState.ownedShopIds.includes(item.id);
              const isEquipped =
                userState.equippedAvatarId === item.id ||
                userState.equippedFrameId === item.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {item.category === 'avatar'
                          ? '伙伴头像'
                          : item.category === 'badge'
                            ? '荣誉勋章'
                            : '个性边框'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700 tabular-nums">
                        <Star className="h-3.5 w-3.5" />
                        <span>{item.cost} 星</span>
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                        {item.category === 'badge' ? (
                          <Award className="h-5 w-5" />
                        ) : (
                          <Gift className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {item.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    {isOwned ? (
                      item.category === 'badge' ? (
                        <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-2 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>已收集勋章</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEquipItem(item)}
                          disabled={isEquipped}
                          className={`w-full rounded-lg py-2 text-xs font-semibold transition-colors ${
                            isEquipped
                              ? 'bg-emerald-50 text-emerald-700 cursor-default'
                              : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {isEquipped ? '当前使用中' : '立即佩戴'}
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBuy(item)}
                        disabled={userState.stars < item.cost}
                        className={`w-full rounded-lg py-2 text-xs font-semibold transition-colors ${
                          userState.stars >= item.cost
                            ? 'bg-amber-500 text-white hover:bg-amber-600'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {userState.stars >= item.cost
                          ? `用 ${item.cost} 星兑换`
                          : `还差 ${item.cost - userState.stars} 颗星`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Leaderboard */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              学习伙伴排行榜
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            按累计获得的总星星数实时排名（本地激励榜，离线可查看）
          </p>

          <div className="mt-4 divide-y divide-slate-100">
            {leaderboard.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-3 py-3 px-2.5 rounded-lg ${
                  entry.isCurrentUser ? 'bg-sky-50/80' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold tabular-nums ${
                      entry.rank === 1
                        ? 'bg-amber-100 text-amber-800'
                        : entry.rank === 2
                          ? 'bg-slate-200 text-slate-700'
                          : entry.rank === 3
                            ? 'bg-orange-100 text-orange-800'
                            : 'text-slate-500'
                    }`}
                  >
                    {entry.rank}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {entry.name}
                      {entry.isCurrentUser && (
                        <span className="ml-1.5 text-xs font-semibold text-sky-700">
                          （我）
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      掌握 {entry.masteredCount} 词 · 连签 {entry.streakDays} 天
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                  {entry.stars} 星
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
