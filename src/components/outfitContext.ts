import { createContext } from 'react'
import { type Outfit } from '@/data/wardrobe'

/** What the kitten is wearing everywhere in the app (set once in App). */
export const OutfitContext = createContext<Outfit>({})
