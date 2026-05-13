// src/components/ui/Avatar.tsx

interface Props {
  name: string
  size?: number
  color?: string
  bgColor?: string
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

// Deterministic colour from name
const PALETTES = [
  { bg: 'var(--c-accent-bg)',  text: 'var(--c-accent-text)' },
  { bg: 'var(--c-purple-bg)',  text: 'var(--c-purple)' },
  { bg: 'var(--c-gold-bg)',    text: 'var(--c-gold-text)' },
  { bg: 'var(--c-coral-bg)',   text: 'var(--c-coral)' },
]

function pickPalette(name: string) {
  const idx = name.charCodeAt(0) % PALETTES.length
  return PALETTES[idx]
}

export default function Avatar({ name, size = 36, color, bgColor }: Props) {
  const palette = pickPalette(name)
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: bgColor || palette.bg,
      color: color || palette.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-head)', fontWeight: 600,
      fontSize: size * 0.35,
      flexShrink: 0,
    }}>
      {getInitials(name)}
    </div>
  )
}
