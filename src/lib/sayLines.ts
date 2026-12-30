// Say several lines in order (e.g. English then Chinese); stop if one is cut off.
import { speak } from './speech'
import type { SpokenLine } from '@/data/kitten'

export async function sayLines(lines: SpokenLine[]): Promise<void> {
  for (const line of lines) {
    if (!(await speak(line.text, line.lang))) return
  }
}
