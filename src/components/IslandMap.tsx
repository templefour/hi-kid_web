import { useEffect, useRef, useState } from 'react'
import Kitten from '@/components/Kitten'
import {
  ISLANDS,
  TOTAL_ITEMS,
  collectedItemIds,
  isLevelUnlocked,
  nextLevelId
} from '@/data/lessons'
import { REVIEW_SIZE, randomOf, WARDROBE_ZH, ZH } from '@/lib/lessonLogic'
import { canBuySomething } from '@/data/wardrobe'
import { playCorrect } from '@/lib/sounds'
import { speak } from '@/lib/speech'
import { type Progress, dueReviewIds, localDate } from '@/lib/progress'
import { useKittenState } from '@/hooks/useKittenState'
import styles from './IslandMap.module.css'

interface IslandMapProps {
  progress: Progress
  onStartLevel: (levelId: string) => void
  onStartReview: () => void
  onOpenStickers: () => void
  onOpenWardrobe: () => void
  onFeed: () => boolean
}

export default function IslandMap({
  progress,
  onStartLevel,
  onStartReview,
  onOpenStickers,
  onOpenWardrobe,
  onFeed
}: IslandMapProps): React.JSX.Element {
  const kittenState = useKittenState()
  const [happy, setHappy] = useState(false)
  const [thanks, setThanks] = useState('')
  const stars = progress.levelStars
  const upNext = nextLevelId(stars)
  const collected = collectedItemIds(stars).size
  const nextRef = useRef<HTMLButtonElement>(null)
  const canShop = canBuySomething(progress.fish, progress.owned)
  const reviewDue = dueReviewIds(progress, localDate(), REVIEW_SIZE).length
  const hasLearned = Object.keys(progress.review).length > 0

  // Bring the level the child should play next into view.
  useEffect(() => {
    nextRef.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }, [upNext])

  const handleFeed = (): void => {
    if (happy || !onFeed()) return
    playCorrect()
    const line = randomOf(ZH.thanks)
    setThanks(line)
    setHappy(true)
    void speak(line, 'zh')
    setTimeout(() => {
      setHappy(false)
      setThanks('')
    }, 1800)
  }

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
        <div className={styles.kittenSmall}>
          <Kitten state={happy ? 'happy' : kittenState} />
        </div>
        <div className={styles.kittenSide}>
          <div className={styles.bubble}>
            {thanks ||
              (reviewDue > 0
                ? '先来复习一下学过的单词吧！'
                : canShop
                  ? WARDROBE_ZH.canShop
                  : upNext
                    ? '点一下亮亮的关卡，我们开始吧！'
                    : '你把所有小岛都玩完啦，真厉害！')}
          </div>
          <button
            className={styles.feedBtn}
            onClick={handleFeed}
            disabled={progress.fish < 1 || happy}
            type="button"
          >
            🐟 喂小猫
          </button>
          <button className={styles.wardrobeBtn} onClick={onOpenWardrobe} type="button">
            👗 小猫衣橱
            {canShop && <span className={styles.dot} aria-label="有新衣服可以买" />}
          </button>
        </div>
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
