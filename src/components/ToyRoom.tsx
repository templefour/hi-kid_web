import { useEffect, useRef, useState } from 'react'
import Kitten from '@/components/Kitten'
import { TOYS, type ToyItem, findToy, toyPlayLines } from '@/data/toyRoom'
import { type Progress, buyToy, toggleToy } from '@/lib/progress'
import { sayLines } from '@/lib/sayLines'
import { speak, stopSpeech } from '@/lib/speech'
import { playCorrect, playFanfare, playWrong } from '@/lib/sounds'
import { TOY_ROOM_ZH, WARDROBE_ZH } from '@/lib/lessonLogic'
import { useKittenState } from '@/hooks/useKittenState'
import styles from './ToyRoom.module.css'

interface ToyRoomProps {
  progress: Progress
  onChange: (progress: Progress) => void
  onBack: () => void
}

/** The kitten's toy room: tap a toy to hear its name, spend fish to keep it, then play. */
export default function ToyRoom({ progress, onChange, onBack }: ToyRoomProps): React.JSX.Element {
  const kittenState = useKittenState()
  const [selected, setSelected] = useState<ToyItem | null>(null)
  const [happy, setHappy] = useState(false)
  const [bubble, setBubble] = useState(TOY_ROOM_ZH.intro)
  const happyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    void speak("Let's play!", 'en')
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

  const owned = (toy: ToyItem): boolean => progress.toys.owned.includes(toy.id)
  const playingId = progress.toys.playing
  const playingToy = playingId ? findToy(playingId) : undefined
  // Trying a toy: show the selected toy even if it is not bought yet.
  const previewToy = selected ?? playingToy

  const choose = async (toy: ToyItem): Promise<void> => {
    setSelected(toy)
    setBubble(`${toy.en} · ${toy.zh}`)
    if (await speak(toy.en, 'en')) await speak(toy.zh, 'zh')
  }

  const play = async (toy: ToyItem): Promise<void> => {
    const lines = toyPlayLines(toy)
    setBubble(toy.play ? lines.map((l) => l.text).join(' ') : `Let's play! ${toy.zh}`)
    await sayLines(lines)
  }

  const buy = async (toy: ToyItem): Promise<void> => {
    const result = buyToy(toy.id)
    if (!result.ok) {
      playWrong()
      setBubble(`还差 ${result.missing} 条小鱼干`)
      await speak(WARDROBE_ZH.notEnough, 'zh')
      return
    }
    onChange(result.progress)
    playFanfare()
    cheer()
    await play(toy)
    if (await speak(WARDROBE_ZH.bought, 'zh')) setBubble(WARDROBE_ZH.bought)
  }

  const toggle = (toy: ToyItem): void => {
    const wasPlaying = progress.toys.playing === toy.id
    onChange(toggleToy(toy.id))
    if (wasPlaying) {
      setSelected(null)
      playCorrect()
      setBubble(TOY_ROOM_ZH.putAway)
      void sayLines([
        { text: 'Put away your toys.', lang: 'en' },
        { text: '把玩具收好。', lang: 'zh' }
      ])
      return
    }
    playCorrect()
    cheer()
    void play(toy)
  }

  return (
    <div className={styles.toyRoom}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack} type="button">
          ← 返回地图
        </button>
        <span className={styles.title}>🧸 小猫玩具屋</span>
        <span className={styles.fish}>🐟 {progress.fish}</span>
      </div>

      {/* Stays in view while scrolling the toys, so play-time is always visible. */}
      <div className={styles.sticky}>
        <div className={styles.stage}>
          <div className={styles.kitten}>
            <Kitten
              state={happy ? 'happy' : kittenState}
              toy={previewToy?.emoji}
              toyAction={previewToy?.motion}
            />
          </div>
          <div className={styles.bubble}>{bubble}</div>
        </div>

        <div className={styles.action}>
          {selected &&
            (owned(selected) ? (
              <button className={styles.primaryBtn} onClick={() => toggle(selected)} type="button">
                {playingId === selected.id ? '收起来' : '一起玩'}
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
        {TOYS.map((toy) => {
          const has = owned(toy)
          const on = playingId === toy.id
          return (
            <button
              key={toy.id}
              className={`${styles.item} ${selected?.id === toy.id ? styles.selected : ''} ${
                has ? styles.owned : ''
              }`}
              onClick={() => void choose(toy)}
              type="button"
              aria-label={toy.zh}
            >
              <span className={styles.emoji}>{toy.emoji}</span>
              <span className={styles.en}>{toy.en}</span>
              <span className={styles.tag}>
                {on ? '🎮 在玩' : has ? '已拥有' : `🐟 ${toy.price}`}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
