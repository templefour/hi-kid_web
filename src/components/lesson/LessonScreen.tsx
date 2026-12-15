import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Kitten from '@/components/Kitten'
import MatchBoard from './MatchBoard'
import PickGame from './PickGame'
import { type Item, findItem, findLevel, followingLevelId, islandOfItem } from '@/data/lessons'
import {
  buildReviewSteps,
  buildSteps,
  computeStars,
  isScored,
  randomOf,
  ZH,
  type Step
} from '@/lib/lessonLogic'
import { playCorrect, playWrong, playFanfare, playPop } from '@/lib/sounds'
import { speak, stopSpeech, playRecording } from '@/lib/speech'
import { recordOnce, releaseMic } from '@/lib/recorder'
import { type Progress, completeLevel, completeReview } from '@/lib/progress'
import { useKittenState } from '@/hooks/useKittenState'
import styles from './LessonScreen.module.css'

interface LessonScreenProps {
  levelId: string
  /** Daily review: these words instead of a level. */
  reviewIds?: string[]
  onExit: () => void
  onFinished: (progress: Progress) => void
  onNextLevel: (levelId: string) => void
}

type Feedback = { kind: 'none' } | { kind: 'good'; text: string } | { kind: 'retry'; text: string }

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))
const CONFETTI = ['🎉', '⭐', '🐟', '🎈', '✨', '🌟', '🎊', '💛']

export default function LessonScreen({
  levelId,
  reviewIds,
  onExit,
  onFinished,
  onNextLevel
}: LessonScreenProps): React.JSX.Element {
  const isReview = !!reviewIds
  const found = isReview ? null : findLevel(levelId)
  if (!isReview && !found) throw new Error(`Unknown level ${levelId}`)
  const island = found?.island ?? null
  const level = found?.level ?? null
  const kittenState = useKittenState()

  const [playCount, setPlayCount] = useState(0)
  const steps = useMemo(
    () =>
      found
        ? buildSteps(found.island, found.level)
        : buildReviewSteps(
            (reviewIds ?? []).map(findItem).filter((x): x is Item => x !== undefined)
          ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuild only on replay / level change
    [levelId, playCount]
  )
  const title = level && island ? `${island.emoji} ${island.name} · ${level.title}` : '📅 今日复习'
  const introLine = level?.introZh ?? island?.introZh ?? ZH.reviewIntro
  const questions = steps.filter(isScored).length

  const [stepIdx, setStepIdx] = useState(0)
  const [busy, setBusy] = useState(true)
  const [subtitle, setSubtitle] = useState('')
  const [wrongIds, setWrongIds] = useState<string[]>([])
  const [correctId, setCorrectId] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [listening, setListening] = useState(false)
  const [micLevel, setMicLevel] = useState(0)
  const [micOk, setMicOk] = useState(true)
  const [recorded, setRecorded] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>({ kind: 'none' })
  const [stars, setStars] = useState<1 | 2 | 3 | null>(null)
  const [nextId, setNextId] = useState<string | null>(null)
  const [happy, setHappy] = useState(false)
  const [activeLine, setActiveLine] = useState<'ask' | 'reply' | null>(null)

  const firstTryRef = useRef(0)
  /** Review: whether each word was remembered on the first try. */
  const outcomesRef = useRef<Record<string, boolean>>({})
  const comboRef = useRef(0)
  const scoredRef = useRef(-1)
  const runRef = useRef(0)

  const step: Step = steps[stepIdx]

  // Speak a line; returns false if the step changed meanwhile (caller should stop).
  const say = useCallback(
    async (text: string, lang: 'en' | 'zh', run: number): Promise<boolean> => {
      if (runRef.current !== run) return false
      if (lang === 'zh') setSubtitle(text)
      // Without any voice the subtitle still shows; pause so it can be read.
      if (!(await speak(text, lang))) await wait(600)
      return runRef.current === run
    },
    []
  )

  const next = useCallback(() => {
    runRef.current++
    setWrongIds([])
    setCorrectId(null)
    setAttempts(0)
    setRecorded(false)
    setMicLevel(0)
    setActiveLine(null)
    setFeedback({ kind: 'none' })
    setBusy(true)
    setStepIdx((i) => i + 1)
  }, [])

  /** Count a first-try success once per step and return the praise to show. */
  const praise = useCallback(
    (firstTry: boolean): string => {
      if (firstTry && scoredRef.current !== stepIdx) {
        scoredRef.current = stepIdx
        firstTryRef.current++
        comboRef.current++
      } else if (!firstTry) {
        comboRef.current = 0
      }
      return comboRef.current >= 3 ? `🔥 连对 ${comboRef.current} 个！` : randomOf(ZH.great)
    },
    [stepIdx]
  )

  // Run the scripted part of each step when it starts.
  useEffect(() => {
    const run = runRef.current
    const cur = steps[stepIdx]
    const go = async (): Promise<void> => {
      if (cur.kind === 'intro') {
        if (!(await say(introLine, 'zh', run))) return
        await wait(300)
        if (runRef.current === run) next()
        return
      }
      if (cur.kind === 'learn') {
        const first =
          level?.kind === 'pattern'
            ? ZH.patternFirst
            : cur.item.example
              ? ZH.learnLetterFirst
              : cur.item.kind === 'phrase'
                ? ZH.learnPhraseFirst
                : ZH.learnFirst
        if (cur.index === 0 && !(await say(first, 'zh', run))) return
        if (!(await say(cur.item.en, 'en', run))) return
        await wait(400)
        if (!(await say(cur.item.en, 'en', run))) return
        // Letters: "A is for apple."
        if (cur.item.example && !(await say(cur.item.example.en, 'en', run))) return
        if (!(await say(cur.item.zh, 'zh', run))) return
      } else if (cur.kind === 'pick') {
        const first =
          cur.mode === 'balloon'
            ? ZH.balloonFirst
            : cur.mode === 'mole'
              ? ZH.moleFirst
              : cur.mode === 'feed'
                ? ZH.feedFirst
                : cur.item.kind === 'phrase'
                  ? ZH.pickPhraseFirst
                  : ZH.pickFirst
        if (cur.first && !(await say(first, 'zh', run))) return
        if (!(await say(cur.item.en, 'en', run))) return
      } else if (cur.kind === 'quiz') {
        if (cur.index === 0 && !(await say(ZH.quizFirst, 'zh', run))) return
        if (!(await say(cur.quiz.zh, 'zh', run))) return
      } else if (cur.kind === 'dialog') {
        // Question then answer, each in English and then in Chinese.
        if (cur.index === 0 && !(await say(ZH.dialogFirst, 'zh', run))) return
        for (const who of ['ask', 'reply'] as const) {
          setActiveLine(who)
          if (!(await say(cur.dialogue[who].en, 'en', run))) return
          if (!(await say(cur.dialogue[who].zh, 'zh', run))) return
        }
        setActiveLine(null)
      } else if (cur.kind === 'reply') {
        if (cur.index === 0 && !(await say(ZH.replyFirst, 'zh', run))) return
        if (!(await say(cur.dialogue.ask.en, 'en', run))) return
      } else if (cur.kind === 'match') {
        if (!(await say(ZH.matchFirst, 'zh', run))) return
      } else if (cur.kind === 'repeat') {
        const first = cur.ask ? ZH.rolePlayFirst : ZH.repeatFirst
        if (cur.index === 0 && !(await say(first, 'zh', run))) return
        // Role play: the kitten asks, then models the answer the child will say.
        if (cur.ask) {
          setActiveLine('ask')
          if (!(await say(cur.ask.en, 'en', run))) return
          await wait(300)
          setActiveLine('reply')
        }
        if (!(await say(cur.item.en, 'en', run))) return
      } else if (cur.kind === 'result') {
        const earned = computeStars(firstTryRef.current, questions)
        setStars(earned)
        setHappy(true)
        playFanfare()
        const progress = isReview
          ? completeReview(outcomesRef.current, earned)
          : completeLevel(levelId, earned)
        onFinished(progress)
        setNextId(isReview ? null : followingLevelId(levelId, progress.levelStars))
        await say(ZH.result(earned), 'zh', run)
        if (runRef.current === run) setHappy(false)
      }
      if (runRef.current === run) setBusy(false)
    }
    void go()
    // Cancel this step's script if the step changes or the screen unmounts
    const runs = runRef
    return () => {
      if (runs.current === run) runs.current++
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per step
  }, [stepIdx, playCount])

  // Stop audio and turn the microphone off when leaving the lesson.
  useEffect(() => {
    const runs = runRef
    return () => {
      runs.current++
      stopSpeech()
      releaseMic()
    }
  }, [])

  const replay = async (): Promise<void> => {
    if (busy) return
    const run = runRef.current
    setBusy(true)
    let ok = true
    if (step.kind === 'quiz') ok = await say(step.quiz.zh, 'zh', run)
    else if (step.kind === 'reply') ok = await say(step.dialogue.ask.en, 'en', run)
    else if (step.kind === 'dialog')
      ok =
        (await say(step.dialogue.ask.en, 'en', run)) &&
        (await say(step.dialogue.reply.en, 'en', run))
    else if (step.kind === 'repeat' && step.ask)
      ok = (await say(step.ask.en, 'en', run)) && (await say(step.item.en, 'en', run))
    else if ('item' in step) ok = await say(step.item.en, 'en', run)
    if (ok) setBusy(false)
  }

  const handlePick = async (optionId: string): Promise<void> => {
    if (
      busy ||
      (step.kind !== 'pick' && step.kind !== 'quiz' && step.kind !== 'reply') ||
      correctId
    )
      return
    const run = runRef.current
    if (optionId === step.item.id) {
      if (!(step.item.id in outcomesRef.current)) {
        outcomesRef.current[step.item.id] = wrongIds.length === 0
      }
      if (step.kind === 'pick' && step.mode === 'balloon') playPop()
      playCorrect()
      if (step.kind === 'pick' && step.mode === 'feed') {
        // The kitten got its snack.
        setHappy(true)
        setTimeout(() => setHappy(false), 1200)
      }
      setCorrectId(optionId)
      setFeedback({ kind: 'good', text: praise(wrongIds.length === 0) })
      setBusy(true)
      if (step.kind === 'quiz' || step.kind === 'reply') {
        // The answer to the question is the English to remember.
        if (!(await say(step.item.en, 'en', run))) return
        await wait(400)
      } else {
        await wait(900)
      }
      if (runRef.current === run) next()
    } else {
      playWrong()
      comboRef.current = 0
      setWrongIds((ids) => [...ids, optionId])
      setBusy(true)
      const again =
        step.kind === 'quiz'
          ? say(step.quiz.zh, 'zh', run)
          : step.kind === 'reply'
            ? say(step.dialogue.ask.en, 'en', run)
            : say(step.item.en, 'en', run)
      if (await again) setBusy(false)
    }
  }

  const handleRecord = async (): Promise<void> => {
    if (busy || step.kind !== 'repeat') return
    const run = runRef.current
    const item = step.item
    setBusy(true)
    setListening(true)
    setRecorded(false)
    setFeedback({ kind: 'none' })
    stopSpeech()
    const result = await recordOnce({
      maxMs: item.kind === 'phrase' ? 6000 : 4000,
      onLevel: setMicLevel
    })
    if (runRef.current !== run) return
    setListening(false)
    setMicLevel(0)

    if (!result.ok) {
      // No microphone: the child reads aloud and taps "done" instead.
      setMicOk(false)
      if (await say(ZH.noMic, 'zh', run)) setBusy(false)
      return
    }

    if (!result.spoke) {
      const tries = attempts + 1
      setAttempts(tries)
      playWrong()
      comboRef.current = 0
      if (tries >= 2) {
        setFeedback({ kind: 'retry', text: ZH.letsMoveOn })
        if (!(await say(ZH.letsMoveOn, 'zh', run))) return
        if (runRef.current === run) next()
        return
      }
      setFeedback({ kind: 'retry', text: ZH.notHeard })
      if (!(await say(ZH.notHeard, 'zh', run))) return
      if (!(await say(item.en, 'en', run))) return
      setBusy(false)
      return
    }

    // Let the child hear their own voice, then the model again.
    const text = praise(attempts === 0)
    setSubtitle(ZH.hearYou)
    await playRecording(result.url)
    if (runRef.current !== run) return
    await wait(250)
    if (!(await say(item.en, 'en', run))) return
    playCorrect()
    setFeedback({ kind: 'good', text })
    setRecorded(true)
    setBusy(false)
  }

  /** Without a microphone the child reads aloud and confirms. */
  const handleSelfDone = async (): Promise<void> => {
    if (busy || step.kind !== 'repeat') return
    const run = runRef.current
    setBusy(true)
    playCorrect()
    setFeedback({ kind: 'good', text: praise(true) })
    await wait(800)
    if (runRef.current === run) next()
  }

  const handleExit = (): void => {
    runRef.current++
    stopSpeech()
    releaseMic()
    onExit()
  }

  const handlePlayAgain = (): void => {
    runRef.current++
    firstTryRef.current = 0
    outcomesRef.current = {}
    comboRef.current = 0
    scoredRef.current = -1
    setStars(null)
    setNextId(null)
    setHappy(false)
    setWrongIds([])
    setCorrectId(null)
    setAttempts(0)
    setRecorded(false)
    setFeedback({ kind: 'none' })
    setBusy(true)
    setStepIdx(0)
    setPlayCount((c) => c + 1)
  }

  const progressPct = Math.round((stepIdx / (steps.length - 1)) * 100)
  const showCaption = (item: Item): boolean =>
    // Sentence patterns: the pictures are enough; Chinese would give the answer away.
    !(step.kind === 'pick' && step.frame) &&
    (item.kind === 'phrase' || (islandOfItem(item.id)?.captions ?? false))

  const itemCard = (item: Item): React.JSX.Element => (
    <div className={styles.card}>
      <div className={styles.bigEmoji}>{item.emoji}</div>
      <div className={item.kind === 'phrase' ? styles.phraseEn : styles.wordEn}>{item.en}</div>
      {item.example && (
        <div className={styles.example}>
          {item.example.emoji} {item.example.en}
        </div>
      )}
      <div className={styles.wordZh}>{item.zh}</div>
    </div>
  )

  /** One line of a dialogue, as a speech bubble with its speaker. */
  const line = (item: Item, who: 'ask' | 'reply', hideText = false): React.JSX.Element => (
    <div
      className={`${styles.line} ${who === 'reply' ? styles.lineReply : ''} ${
        activeLine === who ? styles.lineActive : ''
      }`}
    >
      <span className={styles.lineWho}>{who === 'ask' ? '🐱' : '🧒'}</span>
      <span className={styles.lineBubble}>
        <span className={styles.lineEn}>{hideText ? '？？？' : item.en}</span>
        {!hideText && <span className={styles.lineZh}>{item.zh}</span>}
      </span>
    </div>
  )

  return (
    <div className={styles.lesson}>
      <div className={styles.topBar}>
        <button className={styles.exitBtn} onClick={handleExit} type="button">
          ← 返回地图
        </button>
        <span className={styles.levelName}>{title}</span>
        <div className={styles.progressTrack} aria-hidden="true">
          <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className={styles.kittenRow}>
        <div className={styles.kittenSmall}>
          <Kitten state={happy ? 'happy' : listening ? 'listening' : kittenState} />
        </div>
        {subtitle && <div className={styles.bubble}>{subtitle}</div>}
      </div>

      <div className={styles.stage}>
        {step.kind === 'intro' && <div className={styles.bigEmoji}>{island?.emoji ?? '📅'}</div>}

        {step.kind === 'learn' && itemCard(step.item)}

        {step.kind === 'dialog' && (
          <div className={styles.dialog}>
            {line(step.dialogue.ask, 'ask')}
            {line(step.dialogue.reply, 'reply')}
          </div>
        )}

        {step.kind === 'reply' && (
          <div className={styles.dialog}>
            {line(step.dialogue.ask, 'ask')}
            {line(step.dialogue.reply, 'reply', correctId === null)}
          </div>
        )}

        {step.kind === 'pick' && step.frame && (
          <div className={`${styles.frame} ${correctId ? styles.frameDone : ''}`}>
            {correctId ? step.item.en : step.frame.en}
          </div>
        )}

        {step.kind === 'pick' && step.mode !== 'cards' && (
          <PickGame
            key={stepIdx}
            mode={step.mode}
            options={step.options}
            caption={showCaption}
            correctId={correctId}
            wrongIds={wrongIds}
            disabled={busy}
            onPick={(id) => void handlePick(id)}
          />
        )}

        {((step.kind === 'pick' && step.mode === 'cards') ||
          step.kind === 'quiz' ||
          step.kind === 'reply') && (
          <div className={styles.options}>
            {step.options.map((o) => {
              const state =
                correctId === o.id
                  ? styles.optionCorrect
                  : wrongIds.includes(o.id)
                    ? styles.optionWrong
                    : ''
              return (
                <button
                  key={o.id}
                  className={`${styles.option} ${state}`}
                  onClick={() => void handlePick(o.id)}
                  disabled={busy}
                  type="button"
                  aria-label={o.zh}
                >
                  <span className={styles.optionEmoji}>{o.emoji}</span>
                  {showCaption(o) && <span className={styles.optionCaption}>{o.zh}</span>}
                </button>
              )
            })}
          </div>
        )}

        {step.kind === 'match' && (
          <MatchBoard
            key={playCount}
            cards={step.cards}
            disabled={busy}
            onFlip={(item) => void speak(item.en, 'en')}
            onDone={next}
          />
        )}

        {step.kind === 'repeat' && (
          <>
            {step.ask ? (
              <div className={styles.dialog}>
                {line(step.ask, 'ask')}
                {line(step.item, 'reply')}
              </div>
            ) : (
              itemCard(step.item)
            )}
            {listening && (
              <div className={styles.meter} aria-hidden="true">
                {[0.15, 0.3, 0.45, 0.6, 0.75].map((t) => (
                  <span key={t} className={micLevel >= t ? styles.meterOn : styles.meterOff} />
                ))}
              </div>
            )}
          </>
        )}

        {step.kind === 'result' && stars !== null && (
          <div className={styles.result}>
            <div className={styles.confetti} aria-hidden="true">
              {CONFETTI.map((c, i) => (
                <span key={i} style={{ left: `${6 + i * 12}%`, animationDelay: `${i * 0.12}s` }}>
                  {c}
                </span>
              ))}
            </div>
            <div className={styles.stars}>
              {[1, 2, 3].map((n) => (
                <span key={n} className={n <= stars ? styles.starOn : styles.starOff}>
                  ⭐
                </span>
              ))}
            </div>
            <div className={styles.resultText}>你得到了 {stars} 条小鱼干！🐟</div>
            <div className={styles.resultActions}>
              <button className={styles.secondaryBtn} onClick={handlePlayAgain} type="button">
                再玩一次
              </button>
              {nextId ? (
                <button
                  className={styles.primaryBtn}
                  onClick={() => onNextLevel(nextId)}
                  type="button"
                >
                  下一关 →
                </button>
              ) : (
                <button className={styles.primaryBtn} onClick={handleExit} type="button">
                  返回地图
                </button>
              )}
            </div>
          </div>
        )}

        {feedback.kind !== 'none' && (
          <div className={feedback.kind === 'good' ? styles.feedbackGood : styles.feedbackRetry}>
            {feedback.text}
          </div>
        )}
      </div>

      <div className={styles.controls}>
        {(step.kind === 'learn' ||
          step.kind === 'dialog' ||
          step.kind === 'pick' ||
          step.kind === 'quiz' ||
          step.kind === 'reply') && (
          <button
            className={styles.secondaryBtn}
            onClick={() => void replay()}
            disabled={busy}
            type="button"
          >
            🔊 再听一遍
          </button>
        )}
        {(step.kind === 'learn' || step.kind === 'dialog') && (
          <button className={styles.primaryBtn} onClick={next} disabled={busy} type="button">
            下一个 →
          </button>
        )}
        {step.kind === 'repeat' && (
          <>
            <button
              className={styles.secondaryBtn}
              onClick={() => void replay()}
              disabled={busy}
              type="button"
              aria-label="再听一遍"
            >
              🔊
            </button>
            {!micOk ? (
              <button
                className={styles.micBtn}
                onClick={() => void handleSelfDone()}
                disabled={busy}
                type="button"
              >
                ✅ 我读好了
              </button>
            ) : recorded ? (
              <>
                <button
                  className={styles.secondaryBtn}
                  onClick={() => void handleRecord()}
                  disabled={busy}
                  type="button"
                >
                  🎤 再读一次
                </button>
                <button className={styles.primaryBtn} onClick={next} disabled={busy} type="button">
                  下一个 →
                </button>
              </>
            ) : (
              <button
                className={`${styles.micBtn} ${listening ? styles.micActive : ''}`}
                onClick={() => void handleRecord()}
                disabled={busy}
                type="button"
              >
                🎤 {listening ? '正在听…' : step.ask ? '点我，来回答' : '点我，跟着读'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
