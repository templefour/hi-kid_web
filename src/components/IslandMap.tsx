import { useEffect, useRef, useState } from 'react'
import Kitten from '@/components/Kitten'
import {
  ISLANDS,
  TOTAL_ITEMS,
  collectedItemIds,
  isLevelUnlocked,
  nextLevelId
} from '@/data/lessons'
import {
  FEED_XP,
  INTERACTIONS,
  interactionsUnlockedAt,
  kittenStatus,
  type KittenInteraction
} from '@/data/kitten'
import { canBuyToy, findToy } from '@/data/toyRoom'
import { REVIEW_SIZE, randomOf, WARDROBE_ZH, ZH } from '@/lib/lessonLogic'
import { canBuySomething } from '@/data/wardrobe'
import { playCorrect, playFanfare, playPop } from '@/lib/sounds'
import { speak } from '@/lib/speech'
import { sayLines } from '@/lib/sayLines'
import { type Progress, dueReviewIds, localDate } from '@/lib/progress'
import { useKittenState } from '@/hooks/useKittenState'
import styles from './IslandMap.module.css'

interface IslandMapProps {
  progress: Progress
  onStartLevel: (levelId: string) => void
  onStartReview: () => void
  onOpenStickers: () => void
  onOpenWardrobe: () => void
  onOpenToyRoom: () => void
  onOpenBackup: () => void
  onFeed: () => boolean
}

export default function IslandMap({
  progress,
  onStartLevel,
  onStartReview,
  onOpenStickers,
  onOpenWardrobe,
  onOpenToyRoom,
  onOpenBackup,
  onFeed
}: IslandMapProps): React.JSX.Element {
  const kittenState = useKittenState()
  const [happy, setHappy] = useState(false)
  const [flash, setFlash] = useState('')
  const [interaction, setInteraction] = useState<KittenInteraction | null>(null)
  const happyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const interactionTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const lastInteraction = useRef<KittenInteraction['id'] | null>(null)
  const stars = progress.levelStars
  const upNext = nextLevelId(stars)
  const collected = collectedItemIds(stars).size
  const nextRef = useRef<HTMLButtonElement>(null)
  const canShop = canBuySomething(progress.fish, progress.owned)
  const canBuyToyNow = canBuyToy(progress.fish, progress.toys.owned)
  const status = kittenStatus(progress.kitten.xp)
  const playingToy = progress.toys.playing ? findToy(progress.toys.playing) : undefined
  const reviewDue = dueReviewIds(progress, localDate(), REVIEW_SIZE).length
  const hasLearned = Object.keys(progress.review).length > 0

  // Bring the level the child should play next into view.
  useEffect(() => {
    nextRef.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }, [upNext])

  useEffect(
    () => () => {
      clearTimeout(happyTimer.current)
      clearTimeout(flashTimer.current)
      clearTimeout(interactionTimer.current)
    },
    []
  )

  const showFlash = (text: string, ms = 2200): void => {
    setFlash(text)
    clearTimeout(flashTimer.current)
    flashTimer.current = setTimeout(() => setFlash(''), ms)
  }

  const cheer = (): void => {
    setHappy(true)
    clearTimeout(happyTimer.current)
    happyTimer.current = setTimeout(() => setHappy(false), 1800)
  }

  const playInteraction = (next: KittenInteraction): void => {
    lastInteraction.current = next.id
    setInteraction(next)
    playPop()
    cheer()
    showFlash(next.bubble, 2400)
    clearTimeout(interactionTimer.current)
    interactionTimer.current = setTimeout(() => setInteraction(null), 1600)
    void sayLines(next.lines)
  }

  const handleKittenClick = (): void => {
    const pool = status.unlocked
    if (pool.length === 0) return
    const choices =
      pool.length > 1 && lastInteraction.current
        ? pool.filter((i) => i.id !== lastInteraction.current)
        : pool
    playInteraction(randomOf(choices))
  }

  const handleInteractionClick = (next: KittenInteraction): void => {
    if (next.level > status.level) return
    playInteraction(next)
  }

  const handleFeed = (): void => {
    if (happy || !onFeed()) return
    const line = randomOf(ZH.thanks)
    const after = kittenStatus(progress.kitten.xp + FEED_XP)
    if (after.level > status.level) {
      playFanfare()
      cheer()
      const names = interactionsUnlockedAt(after.level)
        .map((i) => `${i.emoji}${i.name}`)
        .join('、')
      showFlash(
        `升级啦！Lv.${after.level} ${after.title}${names ? `，解锁新互动：${names}` : ''}`,
        3200
      )
      void speak('太厉害了！', 'zh')
      return
    }
    playCorrect()
    cheer()
    showFlash(line)
    void speak(line, 'zh')
  }

  const defaultBubble =
    reviewDue > 0
      ? '先来复习一下学过的单词吧！'
      : canShop
        ? WARDROBE_ZH.canShop
        : canBuyToyNow
          ? '小鱼干够啦，去玩具屋买个新玩具吧！'
          : upNext
            ? '点一下亮亮的关卡，我们开始吧！'
            : '你把所有小岛都玩完啦，真厉害！'

  return (
    <div className={styles.map}>
      <div className={styles.stats}>
        <span className={styles.stat} title="星星">
          ⭐ {progress.totalStars}
        </span>
        <span className={styles.stat} title="小鱼干">
          🐟 {progress.fish}
        </span>
        <span className={styles.stat} title="连续学习天数">
          🔥 连续 {progress.streak.count} 天
        </span>
        <button className={styles.stickerBtn} onClick={onOpenStickers} type="button">
          📒 贴纸册 {collected}/{TOTAL_ITEMS}
        </button>
        <button className={styles.backupBtn} onClick={onOpenBackup} type="button">
          💾 学习记录
        </button>
      </div>

      {hasLearned && (
        <button
          className={`${styles.reviewBtn} ${reviewDue > 0 ? styles.reviewDue : ''}`}
          onClick={onStartReview}
          disabled={reviewDue === 0}
          type="button"
        >
          {reviewDue > 0 ? `📅 今日复习 · ${reviewDue} 个单词` : '✅ 今天的复习完成啦'}
        </button>
      )}

      <div className={styles.kittenArea}>
        <div className={styles.kittenCol}>
          <button
            className={`${styles.kittenBtn} ${interaction ? styles[`anim-${interaction.id}`] : ''}`}
            onClick={handleKittenClick}
            type="button"
            aria-label={`和小猫玩（Lv.${status.level} ${status.title}）`}
          >
            <Kitten
              state={happy ? 'happy' : kittenState}
              toy={playingToy?.emoji}
              toyAction={playingToy?.motion}
            />
            {interaction && (
              <span className={styles.reaction} aria-hidden="true">
                {interaction.emoji}
              </span>
            )}
          </button>
          <div className={styles.levelBadge}>
            Lv.{status.level} · {status.title}
          </div>
          <div
            className={styles.xpBar}
            role="progressbar"
            aria-label="小猫成长值"
            aria-valuemin={0}
            aria-valuemax={status.nextXp ?? status.xp}
            aria-valuenow={status.xp}
          >
            <span
              className={styles.xpFill}
              style={{ width: `${Math.round(status.ratio * 100)}%` }}
            />
          </div>
          <div className={styles.xpText}>
            {status.nextXp === null ? '已满级 🎉' : `成长 ${status.xp}/${status.nextXp}`}
          </div>
        </div>
        <div className={styles.kittenSide}>
          <div className={styles.bubble}>{flash || defaultBubble}</div>
          <button
            className={styles.feedBtn}
            onClick={handleFeed}
            disabled={progress.fish < 1 || happy}
            type="button"
          >
            🐟 喂小猫 +{FEED_XP} 成长
          </button>
          <div className={styles.actionRow}>
            <button className={styles.wardrobeBtn} onClick={onOpenWardrobe} type="button">
              👗 小猫衣橱
              {canShop && <span className={styles.dot} aria-label="有新衣服可以买" />}
            </button>
            <button className={styles.toyBtn} onClick={onOpenToyRoom} type="button">
              🧸 玩具屋
              {canBuyToyNow && <span className={styles.dot} aria-label="有新玩具可以买" />}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.interactions} aria-label="和小猫的互动">
        {INTERACTIONS.map((item) => {
          const unlocked = item.level <= status.level
          return (
            <button
              key={item.id}
              className={`${styles.interaction} ${unlocked ? '' : styles.interactionLocked} ${
                interaction?.id === item.id ? styles.interactionActive : ''
              }`}
              onClick={() => handleInteractionClick(item)}
              disabled={!unlocked}
              type="button"
              aria-label={unlocked ? item.name : `${item.name}（Lv.${item.level} 解锁）`}
            >
              <span className={styles.interactionEmoji}>{unlocked ? item.emoji : '🔒'}</span>
              <span>{item.name}</span>
              {!unlocked && <span className={styles.interactionLv}>Lv.{item.level}</span>}
            </button>
          )
        })}
      </div>

      <div className={styles.islands}>
        {ISLANDS.map((island) => (
          <div key={island.id} className={styles.island}>
            <div className={styles.islandHead}>
              <span className={styles.islandEmoji}>{island.emoji}</span>
              <span className={styles.islandName}>{island.name}</span>
            </div>
            <div className={styles.levels}>
              {island.levels.map((level) => {
                const unlocked = isLevelUnlocked(level.id, stars)
                const got = stars[level.id] ?? 0
                const isNext = level.id === upNext
                return (
                  <button
                    key={level.id}
                    ref={isNext ? nextRef : undefined}
                    className={`${styles.level} ${got ? styles.levelDone : ''} ${
                      isNext ? styles.levelNext : ''
                    }`}
                    onClick={() => onStartLevel(level.id)}
                    disabled={!unlocked}
                    type="button"
                    aria-label={`${island.name} ${level.title}`}
                  >
                    <span className={styles.levelIcon}>{unlocked ? level.icon : '🔒'}</span>
                    <span className={styles.levelTitle}>{level.title}</span>
                    <span className={styles.levelStars}>
                      {[1, 2, 3].map((n) => (n <= got ? '★' : '☆')).join('')}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
