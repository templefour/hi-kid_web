import { ISLANDS, collectedItemIds } from '@/data/lessons'
import { speak } from '@/lib/speech'
import { type Progress } from '@/lib/progress'
import styles from './StickerBook.module.css'

interface StickerBookProps {
  progress: Progress
  onBack: () => void
}

/** Everything the child has learned so far; tap a sticker to hear it again. */
export default function StickerBook({ progress, onBack }: StickerBookProps): React.JSX.Element {
  const collected = collectedItemIds(progress.levelStars)

  return (
    <div className={styles.book}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack} type="button">
          ← 返回地图
        </button>
        <span className={styles.title}>📒 我的贴纸册</span>
      </div>
      <p className={styles.hint}>闯关就能收集贴纸，点一点贴纸可以再听一遍哦！</p>

      {ISLANDS.map((island) => (
        <section key={island.id} className={styles.section}>
          <h3 className={styles.sectionTitle}>
            {island.emoji} {island.name}
          </h3>
          <div className={styles.grid}>
            {[...island.words, ...island.phrases].map((item) =>
              collected.has(item.id) ? (
                <button
                  key={item.id}
                  className={`${styles.sticker} ${item.kind === 'phrase' ? styles.wide : ''}`}
                  onClick={() => void speak(item.en, 'en')}
                  type="button"
                >
                  <span className={styles.emoji}>{item.emoji}</span>
                  <span className={styles.en}>{item.en}</span>
                  <span className={styles.zh}>{item.zh}</span>
                </button>
              ) : (
                <div key={item.id} className={`${styles.sticker} ${styles.locked}`}>
                  <span className={styles.emoji}>❓</span>
                </div>
              )
            )}
          </div>
        </section>
      ))}
    </div>
  )
}
