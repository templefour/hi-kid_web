import { useEffect, useRef, useState } from 'react'
import { type Item } from '@/data/lessons'
import { type MatchCard } from '@/lib/lessonLogic'
import { playCorrect, playWrong } from '@/lib/sounds'
import styles from './LessonScreen.module.css'

interface MatchBoardProps {
  cards: MatchCard[]
  disabled: boolean
  /** Called on every flip so the word can be spoken. */
  onFlip: (item: Item) => void
  onDone: () => void
}

/** Memory game: flip two cards, hear the word, find the pairs. */
export default function MatchBoard({
  cards,
  disabled,
  onFlip,
  onDone
}: MatchBoardProps): React.JSX.Element {
  const [open, setOpen] = useState<string[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const later = (fn: () => void, ms: number): void => {
    timers.current.push(setTimeout(fn, ms))
  }

  const flip = (card: MatchCard): void => {
    if (disabled || open.length >= 2 || open.includes(card.key) || matched.includes(card.item.id))
      return
    onFlip(card.item)
    const nowOpen = [...open, card.key]
    setOpen(nowOpen)
    if (nowOpen.length < 2) return

    const first = cards.find((c) => c.key === nowOpen[0])
    if (first && first.item.id === card.item.id) {
      const all = [...matched, card.item.id]
      later(() => {
        playCorrect()
        setMatched(all)
        setOpen([])
      }, 500)
      if (all.length * 2 === cards.length) later(onDone, 1600)
    } else {
      later(() => {
        playWrong()
        setOpen([])
      }, 1100)
    }
  }

  return (
    <div className={styles.matchGrid}>
      {cards.map((card) => {
        const isMatched = matched.includes(card.item.id)
        const faceUp = isMatched || open.includes(card.key)
        return (
          <button
            key={card.key}
            className={`${styles.matchCard} ${faceUp ? styles.matchOpen : ''} ${
              isMatched ? styles.matchDone : ''
            }`}
            onClick={() => flip(card)}
            disabled={disabled || isMatched}
            type="button"
            aria-label={faceUp ? card.item.zh : '卡片'}
          >
            {faceUp ? card.item.emoji : '🐾'}
          </button>
        )
      })}
    </div>
  )
}
