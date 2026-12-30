import { useRef, useState } from 'react'
import { TOYS } from '@/data/toyRoom'
import { WARDROBE } from '@/data/wardrobe'
import { kittenStatus } from '@/data/kitten'
import {
  type Progress,
  exportProgress,
  importProgress,
  localDate,
  parseBackup
} from '@/lib/progress'
import { playCorrect, playWrong } from '@/lib/sounds'
import styles from './BackupScreen.module.css'

interface BackupScreenProps {
  progress: Progress
  onChange: (progress: Progress) => void
  onBack: () => void
}

type Status = { kind: 'ok' | 'error'; text: string } | null

/** Save the learning record to a file, or restore it on another device. */
export default function BackupScreen({
  progress,
  onChange,
  onBack
}: BackupScreenProps): React.JSX.Element {
  const fileRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>(null)
  const [pending, setPending] = useState<{ progress: Progress; text: string } | null>(null)
  const kitten = kittenStatus(progress.kitten.xp)
  const doneLevels = Object.keys(progress.levelStars).length

  const handleExport = (): void => {
    const text = exportProgress(progress)
    const name = `hikid-backup-${localDate()}.json`
    try {
      const blob = new Blob([text], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      playCorrect()
      setStatus({ kind: 'ok', text: `已导出备份文件：${name}` })
    } catch {
      playWrong()
      setStatus({ kind: 'error', text: '导出失败了，请再试一次' })
    }
  }

  const handleFile = async (ev: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = ev.target.files?.[0]
    // Allow picking the same file again later.
    ev.target.value = ''
    if (!file) return
    let text: string
    try {
      text = await file.text()
    } catch {
      playWrong()
      setPending(null)
      setStatus({ kind: 'error', text: '读取文件失败，请再试一次' })
      return
    }
    const parsed = parseBackup(text)
    if (!parsed.ok) {
      playWrong()
      setPending(null)
      setStatus({ kind: 'error', text: `导入失败：${parsed.error}` })
      return
    }
    setStatus(null)
    setPending({ progress: parsed.progress, text })
  }

  const confirmImport = (): void => {
    if (!pending) return
    const result = importProgress(pending.text)
    if (!result.ok) {
      playWrong()
      setPending(null)
      setStatus({ kind: 'error', text: `导入失败：${result.error}` })
      return
    }
    onChange(result.progress)
    setPending(null)
    playCorrect()
    setStatus({
      kind: 'ok',
      text: `导入成功！已恢复 ⭐ ${result.progress.totalStars} 颗星星、${Object.keys(result.progress.levelStars).length} 个关卡的学习记录`
    })
  }

  return (
    <div className={styles.backup}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack} type="button">
          ← 返回地图
        </button>
        <span className={styles.title}>💾 学习记录</span>
      </div>

      <p className={styles.hint}>
        重新部署网站不会清空学习记录；但换设备、清理浏览器或重装前，可以先导出备份，在新设备上导入就能接着学。
        第一次打开后会在后台把语音存到本机，以后打开和播放都会快很多，没有网络也能继续学；把网页「添加到主屏幕」就能像
        App 一样打开。
      </p>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>当前进度</h3>
        <div className={styles.stats}>
          <span className={styles.stat}>⭐ {progress.totalStars} 颗星星</span>
          <span className={styles.stat}>✅ {doneLevels} 个关卡</span>
          <span className={styles.stat}>🐟 {progress.fish} 条小鱼干</span>
          <span className={styles.stat}>🔥 连续 {progress.streak.count} 天</span>
          <span className={styles.stat}>
            🐱 Lv.{kitten.level} {kitten.title}
          </span>
          <span className={styles.stat}>
            👗 {progress.owned.length}/{WARDROBE.length} 件衣服
          </span>
          <span className={styles.stat}>
            🧸 {progress.toys.owned.length}/{TOYS.length} 个玩具
          </span>
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>导出学习记录</h3>
        <p className={styles.desc}>把当前所有进度保存成一个备份文件，可以存到网盘或发到新设备。</p>
        <button className={styles.primaryBtn} onClick={handleExport} type="button">
          ⬇️ 导出学习记录
        </button>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>导入学习记录</h3>
        <p className={styles.desc}>
          选择之前导出的备份文件。导入会覆盖这台设备上的学习记录，建议先导出当前记录。
        </p>
        <input
          ref={fileRef}
          className={styles.fileInput}
          type="file"
          accept=".json,application/json"
          onChange={(e) => void handleFile(e)}
          aria-label="选择备份文件"
        />
        <button
          className={styles.primaryBtn}
          onClick={() => fileRef.current?.click()}
          type="button"
        >
          ⬆️ 导入学习记录
        </button>
        {pending && (
          <div className={styles.confirmBox}>
            <p className={styles.confirmText}>
              备份里有 ⭐ {pending.progress.totalStars} 颗星星、
              {Object.keys(pending.progress.levelStars).length} 个关卡、🐟 {pending.progress.fish}{' '}
              条小鱼干。确定覆盖当前记录吗？
            </p>
            <div className={styles.confirmActions}>
              <button className={styles.confirmBtn} onClick={confirmImport} type="button">
                确认导入
              </button>
              <button className={styles.cancelBtn} onClick={() => setPending(null)} type="button">
                取消
              </button>
            </div>
          </div>
        )}
      </section>

      {status && (
        <p className={status.kind === 'ok' ? styles.statusOk : styles.statusError} role="status">
          {status.text}
        </p>
      )}
    </div>
  )
}
