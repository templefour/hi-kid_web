import { type Item } from '@/data/lessons'
import { type PickMode } from '@/lib/lessonLogic'
import styles from './PickGame.module.css'

interface PickGameProps {
  mode: Exclude<PickMode, 'cards'>
  options: Item[]
  /** Show the Chinese meaning under the picture (abstract words, phrases). */
  caption: (item: Item) => boolean
  correctId: string | null
  wrongIds: string[]
  disabled: boolean
  onPick: (id: string) => void
}

const BALLOON_COLORS = ['#ff9fb2', '#8fc9ff', '#ffe08a']

/**
 * Listen-and-tap as a little game: pop the right balloon, bop the right mole,
 * or give the kitten what it asked for. Same rules as the picture cards.
 */
export default function PickGame({
  mode,
  options,
  caption,
  correctId,
  wrongIds,
  disabled,
  onPick
}: PickGameProps): React.JSX.Element {
  return (
    <div className={`${styles.field} ${styles[mode]}`}>
      {options.map((o, i) => {
        const state =
          correctId === o.id ? styles.correct : wrongIds.includes(o.id) ? styles.wrong : ''
        const picture = (
          <>
            <span className={styles.emoji}>{o.emoji}</span>
            {caption(o) && <span className={styles.caption}>{o.zh}</span>}
          </>
        )
        return (
          <div key={o.id} className={styles.slot} style={{ animationDelay: `${i * 0.35}s` }}>
            <button
              className={`${styles.target} ${state}`}
              style={
                mode === 'balloon'
                  ? { background: BALLOON_COLORS[i % BALLOON_COLORS.length] }
                  : undefined
              }
              onClick={() => onPick(o.id)}
              disabled={disabled}
              type="button"
              aria-label={o.zh}
            >
              {picture}
              {mode === 'balloon' && correctId === o.id && (
                <span className={styles.pop} aria-hidden="true">
                  💥
                </span>
              )}
            </button>
            {mode === 'balloon' && <span className={styles.string} aria-hidden="true" />}
            {mode === 'mole' && <span className={styles.hole} aria-hidden="true" />}
            {mode === 'feed' && <span className={styles.plate} aria-hidden="true" />}
          </div>
        )
      })}
    </div>
  )
}
