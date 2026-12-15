// Drawings of the wardrobe items, in the kitten's 200×200 SVG coordinates.
// Head: circle at (100, 90) r 50. Eyes at y 85. Neck around y 140.
// Body: ellipse at (100, 155) 55×40.

import { type Slot } from '@/data/wardrobe'

type Drawing = (clipId: string) => React.JSX.Element

/** Clothes are clipped to the body so they follow its shape. */
const bodyClip = (clipId: string, children: React.ReactNode): React.JSX.Element => (
  <g clipPath={`url(#${clipId})`}>{children}</g>
)

export const OUTFIT_DRAWINGS: Record<string, Drawing> = {
  cape: () => <path d="M 64 130 Q 36 168 46 197 L 154 197 Q 164 168 136 130 Z" fill="#e85d5d" />,
  tshirt: (clipId) =>
    bodyClip(
      clipId,
      <>
        <rect x="40" y="134" width="120" height="52" fill="#8fc9ff" />
        <path
          d="M 100 154 l 4 8 l 9 1 l -7 6 l 2 9 l -8 -5 l -8 5 l 2 -9 l -7 -6 l 9 -1 Z"
          fill="#ffffff"
        />
      </>
    ),
  dress: (clipId) =>
    bodyClip(
      clipId,
      <>
        <rect x="40" y="134" width="120" height="56" fill="#ffb3c7" />
        {[62, 76, 90, 104, 118, 132].map((x) => (
          <circle key={x} cx={x + 3} cy="186" r="7" fill="#ff8fab" />
        ))}
        {[
          [80, 156],
          [100, 166],
          [120, 156],
          [90, 174],
          [110, 174]
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#ffffff" />
        ))}
      </>
    ),
  scarf: () => (
    <>
      <path d="M 60 128 Q 100 152 140 128 L 142 139 Q 100 164 58 139 Z" fill="#e85d5d" />
      <rect
        x="112"
        y="140"
        width="13"
        height="30"
        rx="3"
        fill="#d64545"
        transform="rotate(-12 118 140)"
      />
      <path
        d="M 70 135 L 70 145 M 82 140 L 82 150 M 118 140 L 118 150 M 130 135 L 130 145"
        stroke="#ffffff"
        strokeWidth="3"
      />
    </>
  ),
  tie: () => (
    <>
      <path d="M 93 137 L 107 137 L 104 146 L 96 146 Z" fill="#3e6fe0" />
      <path d="M 96 146 L 104 146 L 109 170 L 100 179 L 91 170 Z" fill="#4f7cff" />
    </>
  ),
  bell: () => (
    <>
      <path
        d="M 64 131 Q 100 154 136 131"
        fill="none"
        stroke="#ff6b81"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="100" cy="150" r="8" fill="#ffc53d" stroke="#e0a800" strokeWidth="1.5" />
      <path d="M 100 151 L 100 157" stroke="#8a5a00" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  glasses: () => (
    <g fill="rgba(255,255,255,0.18)" stroke="#4a3728" strokeWidth="3">
      <circle cx="75" cy="85" r="16" />
      <circle cx="125" cy="85" r="16" />
      <path d="M 91 83 Q 100 77 109 83 M 59 82 L 48 79 M 141 82 L 152 79" fill="none" />
    </g>
  ),
  sunglasses: () => (
    <>
      <rect x="57" y="74" width="36" height="24" rx="10" fill="#2d2d2d" />
      <rect x="107" y="74" width="36" height="24" rx="10" fill="#2d2d2d" />
      <path d="M 93 82 Q 100 77 107 82" fill="none" stroke="#2d2d2d" strokeWidth="4" />
      <path
        d="M 63 80 L 73 80 M 113 80 L 123 80"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
    </>
  ),
  hat: () => (
    <>
      <path d="M 62 58 Q 64 20 100 18 Q 136 20 138 58 Z" fill="#ff6b6b" />
      <ellipse cx="100" cy="58" rx="44" ry="7" fill="#e04848" />
      <circle cx="100" cy="19" r="4" fill="#e04848" />
    </>
  ),
  crown: () => (
    <>
      <path
        d="M 70 52 L 70 24 L 85 38 L 100 16 L 115 38 L 130 24 L 130 52 Z"
        fill="#ffd43b"
        stroke="#e0a800"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="42" r="4.5" fill="#ff4f6d" />
      <circle cx="82" cy="45" r="3" fill="#4dabf7" />
      <circle cx="118" cy="45" r="3" fill="#4dabf7" />
    </>
  ),
  bow: () => (
    <>
      <path d="M 134 50 L 117 39 L 119 62 Z" fill="#ff7eb3" />
      <path d="M 134 50 L 151 39 L 149 62 Z" fill="#ff7eb3" />
      <circle cx="134" cy="50" r="5.5" fill="#ff4f93" />
    </>
  ),
  flower: () => (
    <>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle
          key={a}
          cx={66 + 8 * Math.cos((a * Math.PI) / 180)}
          cy={50 + 8 * Math.sin((a * Math.PI) / 180)}
          r="7"
          fill="#ffb7d5"
        />
      ))}
      <circle cx="66" cy="50" r="5" fill="#ffd43b" />
    </>
  ),
  'party-hat': () => (
    <>
      <path d="M 80 48 L 100 8 L 120 48 Z" fill="#7ad7c4" />
      <path d="M 88 32 L 112 32 M 84 41 L 116 41" stroke="#ffffff" strokeWidth="3" />
      <circle cx="100" cy="9" r="6" fill="#ff9f43" />
    </>
  )
}

/** Drawing order: what is behind the body comes first. */
export const SLOT_LAYER: Record<Slot, 'back' | 'body' | 'front'> = {
  back: 'back',
  body: 'body',
  neck: 'front',
  face: 'front',
  head: 'front'
}
