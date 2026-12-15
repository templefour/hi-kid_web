import { useEffect, useRef, useState } from 'react'
import Kitten from '@/components/Kitten'
import { WARDROBE, type WardrobeItem, isWearing, likeLine, wearItem } from '@/data/wardrobe'
import { type Progress, buyItem, toggleWear } from '@/lib/progress'
import { speak, stopSpeech } from '@/lib/speech'
import { playCorrect, playFanfare, playWrong } from '@/lib/sounds'
import { WARDROBE_ZH } from '@/lib/lessonLogic'
import { useKittenState } from '@/hooks/useKittenState'
import styles from './Wardrobe.module.css'

interface WardrobeProps {
  progress: Progress
  onChange: (progress: Progress) => void
  onBack: () => void
}

/** The kitten's wardrobe: tap to try on, spend fish treats to keep it. */
export default function Wardrobe({ progress, onChange, onBack }: WardrobeProps): React.JSX.Element {
  const kittenState = useKittenState()
  const [selected, setSelected] = useState<WardrobeItem | null>(null)
  const [happy, setHappy] = useState(false)
  const [bubble, setBubble] = useState(WARDROBE_ZH.intro)
  const happyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    void speak(WARDROBE_ZH.intro, 'zh')
    return () => {
      clearTimeout(happyTimer.current)
      stopSpeech()
    }
  }, [])

  const cheer = (): void => {
    setHappy(true)
    clearTimeout(happyTimer.current)
    happyTimer.current = setTimeout(() => setHappy(false), 1600)
  }

  const owned = (item: WardrobeItem): boolean => progress.owned.includes(item.id)
  // Trying on: show the selected item even if it is not bought yet.
  const preview = selected ? wearItem(progress.outfit, selected.id) : progress.outfit

  const choose = async (item: WardrobeItem): Promise<void> => {
    setSelected(item)
    setBubble(`${item.en} · ${item.zh}`)
    if (await speak(item.en, 'en')) await speak(item.zh, 'zh')
  }

  const buy = async (item: WardrobeItem): Promise<void> => {
    const result = buyItem(item.id)
    if (!result.ok) {
      playWrong()
      setBubble(`还差 ${result.missing} 条小鱼干`)
      await speak(WARDROBE_ZH.notEnough, 'zh')
      return
    }
    onChange(result.progress)
    playFanfare()
    cheer()
    setBubble(likeLine(item))
    if (await speak(likeLine(item), 'en')) await speak(WARDROBE_ZH.bought, 'zh')
  }

  const toggle = (item: WardrobeItem): void => {
    const wasOn = isWearing(progress.outfit, item.id)
    onChange(toggleWear(item.id))
    if (wasOn) {
      setSelected(null)
      setBubble(WARDROBE_ZH.intro)
      return
    }
    playCorrect()
    cheer()
    setBubble(likeLine(item))
    void speak(likeLine(item), 'en')
  }

  return (
    <div className={styles.wardrobe}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack} type="button">
          ← 返回地图
        </button>
        <span className={styles.title}>👗 小猫衣橱</span>
        <span className={styles.fish}>🐟 {progress.fish}</span>
      </div>

      {/* Stays in view while scrolling the items, so the try-on is always visible. */}
      <div className={styles.sticky}>
        <div className={styles.stage}>
          <div className={styles.kitten}>
            <Kitten state={happy ? 'happy' : kittenState} outfit={preview} />
          </div>
          <div className={styles.bubble}>{bubble}</div>
        </div>

        <div className={styles.action}>
          {selected &&
            (owned(selected) ? (
              <button className={styles.primaryBtn} onClick={() => toggle(selected)} type="button">
                {isWearing(progress.outfit, selected.id) ? '脱下来' : '穿上'}
              </button>
            ) : (
              <button
                className={`${styles.primaryBtn} ${
                  progress.fish < selected.price ? styles.short : ''
                }`}
                onClick={() => void buy(selected)}
                type="button"
              >
                🐟 {selected.price} 买下来
              </button>
            ))}
        </div>
      </div>

      <div className={styles.grid}>
        {WARDROBE.map((item) => {
          const has = owned(item)
          const on = isWearing(progress.outfit, item.id)
          return (
            <button
              key={item.id}
              className={`${styles.item} ${selected?.id === item.id ? styles.selected : ''} ${
                has ? styles.owned : ''
              }`}
              onClick={() => void choose(item)}
              type="button"
              aria-label={item.zh}
            >
              <span className={styles.emoji}>{item.emoji}</span>
              <span className={styles.en}>{item.en}</span>
              <span className={styles.tag}>
                {on ? '✅ 穿着' : has ? '已拥有' : `🐟 ${item.price}`}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
