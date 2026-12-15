import Kitten from '@/components/Kitten'
import styles from './OnboardingScreen.module.css'

interface OnboardingScreenProps {
  onStart: () => void
}

const STEPS = [
  '在小岛上闯关，每关只学 5 个单词',
  '听一听、点一点，再跟我读一读',
  '得到星星和小鱼干，记得来喂我哦'
]

export default function OnboardingScreen({ onStart }: OnboardingScreenProps): React.JSX.Element {
  return (
    <div className={styles.container}>
      <div className={styles.kittenWrapper}>
        <Kitten state="idle" />
      </div>

      <div className={styles.content}>
        <h2 className={styles.title}>你好，我是小猫老师！</h2>
        <p className={styles.subtitle}>我来陪你学英语，一点都不难</p>

        <div className={styles.steps}>
          {STEPS.map((text, i) => (
            <div key={text} className={styles.step}>
              <span className={styles.stepIcon}>{i + 1}</span>
              <span className={styles.stepText}>{text}</span>
            </div>
          ))}
        </div>

        <button className={styles.startBtn} onClick={onStart} type="button">
          出发！
        </button>
      </div>
    </div>
  )
}
