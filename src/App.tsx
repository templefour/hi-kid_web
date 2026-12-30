import { useEffect, useState } from 'react'
import OnboardingScreen from '@/components/OnboardingScreen'
import IslandMap from '@/components/IslandMap'
import StickerBook from '@/components/StickerBook'
import Wardrobe from '@/components/Wardrobe'
import ToyRoom from '@/components/ToyRoom'
import BackupScreen from '@/components/BackupScreen'
import { OutfitContext } from '@/components/outfitContext'
import LessonScreen from '@/components/lesson/LessonScreen'
import { useProgress } from '@/hooks/useProgress'
import { REVIEW_SIZE, ZH } from '@/lib/lessonLogic'
import { dueReviewIds, localDate } from '@/lib/progress'
import { speak, stopSpeech, unlockAudio } from '@/lib/speech'

type Screen = 'onboarding' | 'map' | 'lesson' | 'stickers' | 'wardrobe' | 'toyroom' | 'backup'

const ONBOARDED_KEY = 'hikid-onboarded'

function hasOnboarded(): boolean {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === 'true'
  } catch {
    return false
  }
}

function markOnboarded(): void {
  try {
    localStorage.setItem(ONBOARDED_KEY, 'true')
  } catch {
    // ignore
  }
}

function App(): React.JSX.Element {
  const [screen, setScreen] = useState<Screen>(() => (hasOnboarded() ? 'map' : 'onboarding'))
  const [activeLevelId, setActiveLevelId] = useState<string | null>(null)
  const { progress, setProgress, feed } = useProgress()

  // Browsers only allow sound after a tap; the first tap anywhere unlocks it.
  useEffect(() => {
    const unlock = (): void => {
      unlockAudio()
      document.removeEventListener('pointerdown', unlock)
    }
    document.addEventListener('pointerdown', unlock)
    return () => document.removeEventListener('pointerdown', unlock)
  }, [])

  // Progress restored from the Mac app's file: skip the welcome screen.
  const restored = screen === 'onboarding' && Object.keys(progress.levelStars).length > 0
  useEffect(() => {
    if (restored) markOnboarded()
  }, [restored])
  const shown: Screen = restored ? 'map' : screen

  const handleCompleteOnboarding = (): void => {
    markOnboarded()
    setScreen('map')
    void speak(ZH.hello, 'zh')
  }

  const handleStartLevel = (levelId: string): void => {
    stopSpeech()
    setReviewIds(null)
    setActiveLevelId(levelId)
    setScreen('lesson')
  }

  const [reviewIds, setReviewIds] = useState<string[] | null>(null)

  const handleStartReview = (): void => {
    const ids = dueReviewIds(progress, localDate(), REVIEW_SIZE)
    if (ids.length === 0) return
    stopSpeech()
    setActiveLevelId(null)
    setReviewIds(ids)
    setScreen('lesson')
  }

  const handleBackToMap = (): void => {
    setReviewIds(null)
    setActiveLevelId(null)
    setScreen('map')
  }

  return (
    <OutfitContext.Provider value={progress.outfit}>
      <div className="app-shell">
        <main className="app-stage">
          {shown === 'onboarding' && <OnboardingScreen onStart={handleCompleteOnboarding} />}

          {shown === 'map' && (
            <IslandMap
              progress={progress}
              onStartLevel={handleStartLevel}
              onStartReview={handleStartReview}
              onOpenStickers={() => setScreen('stickers')}
              onOpenWardrobe={() => setScreen('wardrobe')}
              onOpenToyRoom={() => setScreen('toyroom')}
              onOpenBackup={() => setScreen('backup')}
              onFeed={feed}
            />
          )}

          {shown === 'stickers' && <StickerBook progress={progress} onBack={handleBackToMap} />}

          {shown === 'wardrobe' && (
            <Wardrobe progress={progress} onChange={setProgress} onBack={handleBackToMap} />
          )}

          {shown === 'toyroom' && (
            <ToyRoom progress={progress} onChange={setProgress} onBack={handleBackToMap} />
          )}

          {shown === 'backup' && (
            <BackupScreen progress={progress} onChange={setProgress} onBack={handleBackToMap} />
          )}

          {shown === 'lesson' && reviewIds && (
            <LessonScreen
              key={`review-${reviewIds.join(',')}`}
              levelId="review"
              reviewIds={reviewIds}
              onExit={handleBackToMap}
              onFinished={setProgress}
              onNextLevel={handleStartLevel}
            />
          )}

          {shown === 'lesson' && activeLevelId && (
            <LessonScreen
              key={activeLevelId}
              levelId={activeLevelId}
              onExit={handleBackToMap}
              onFinished={setProgress}
              onNextLevel={handleStartLevel}
            />
          )}
        </main>
      </div>
    </OutfitContext.Provider>
  )
}

export default App
