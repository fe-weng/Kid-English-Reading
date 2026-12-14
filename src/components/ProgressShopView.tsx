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
} from 'lucide-react';
import {
  SHOP_ITEMS,
  THEMES,
  VOCABULARY_CARDS,
  type ShopItem,
} from '../data/vocabulary';
import {
  calculateThemeProgress,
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
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const todayChecked = userState.weeklyPracticeDays[6];

  const equippedAvatar = useMemo(
    () =>
      SHOP_ITEMS.find((i) => i.id === userState.equippedAvatarId) ??
      SHOP_ITEMS[0],
    [userState.equippedAvatarId]
  );

  const hasGoldFrame = userState.equippedFrameId === 'frame_gold';

  const ownedBadges = useMemo(
    () =>
      SHOP_ITEMS.filter(
        (item) =>
          item.category === 'badge' &&
          userState.ownedShopIds.includes(item.id)
      ),
    [userState.ownedShopIds]
  );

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
      <section
        className={`grid grid-cols-1 gap-6 rounded-2xl border p-6 sm:p-8 lg:grid-cols-12 ${
          hasGoldFrame
            ? 'border-amber-300 bg-gradient-to-br from-amber-50/40 via-white to-white'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-4">
            {/* Equipped Buddy Avatar Portrait */}
            <div
              data-testid="profile-avatar-frame"
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border bg-slate-50 sm:h-24 sm:w-24 ${
                hasGoldFrame
                  ? 'border-amber-400 ring-4 ring-amber-300/60 shadow-sm'
                  : 'border-slate-200'
              }`}
            >
              {!failedImages[equippedAvatar.id] ? (
                <img
                  src={equippedAvatar.image}
                  alt={`当前学习伙伴：${equippedAvatar.name}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [equippedAvatar.id]: true,
                    }))
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-sky-50 text-sky-700">
                  <Gift className="h-8 w-8" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  {userState.learnerName} 的学习档案
                </h1>
              </div>
              <p className="text-xs text-slate-500">
                当前伙伴：
                <strong className="font-semibold text-slate-800">
                  {equippedAvatar.name}
                </strong>
                {hasGoldFrame && (
                  <>
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span className="font-semibold text-amber-700">
                      晨光金边荣誉框已佩戴
                    </span>
                  </>
                )}
              </p>

              <form
                onSubmit={handleSaveName}
                className="flex flex-wrap items-center gap-2 pt-1.5"
              >
                <label
                  htmlFor="learner-name-input"
                  className="text-xs text-slate-600"
                >
                  修改昵称：
                </label>
                <input
                  id="learner-name-input"
                  type="text"
                  maxLength={12}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  保存
                </button>
              </form>
            </div>
          </div>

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

          {/* Collected Honor Badges Showcase in Profile */}
          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-600">
              已点亮荣誉勋章（{ownedBadges.length} / 2）
            </p>
            {ownedBadges.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-3">
                {ownedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/50 px-3 py-2"
                  >
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-amber-200 bg-white">
                      <img
                        src={badge.image}
                        alt={badge.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-900">
                      {badge.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                在下方积分激励商城兑换荣誉勋章后，勋章会陈列在这里。
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl bg-slate-50 p-5 lg:col-span-5">
          <div>
            <p className="text-sm font-bold text-slate-900">
              本地保存与离线可用
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              所有单词卡片、分级绘本插画与学习进度均安全保存在当前设备的浏览器本地，无需后台账号，断网也能随时打开练习。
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

      {/* Points Shop (Full Width 3-Column Grid) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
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
        <p className="mt-1 text-xs text-slate-500">
          兑换后的伙伴头像、金边荣誉框与勋章会直接装扮在上方「学习档案」中。
        </p>

        {shopToast && (
          <div
            role="status"
            className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-900"
          >
            {shopToast}
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

                  <div className="mt-3 flex items-center gap-3.5">
                    <div className="aspect-square w-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                      {!failedImages[item.id] ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [item.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-amber-50 text-amber-600">
                          {item.category === 'badge' ? (
                            <Award className="h-6 w-6" />
                          ) : (
                            <Gift className="h-6 w-6" />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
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
    </div>
  );
};
