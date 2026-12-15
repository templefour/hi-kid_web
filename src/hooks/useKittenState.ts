import { useSyncExternalStore } from 'react'
import { isSpeaking, subscribeSpeaking } from '@/lib/speech'
import { type KittenState } from '@/components/Kitten'

/** The kitten moves its mouth whenever a line is being spoken. */
export function useKittenState(): KittenState {
  const speaking = useSyncExternalStore(subscribeSpeaking, isSpeaking)
  return speaking ? 'speaking' : 'idle'
}
