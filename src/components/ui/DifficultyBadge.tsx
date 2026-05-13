// src/components/ui/DifficultyBadge.tsx
import { Difficulty, DIFFICULTY_LABELS } from '@/types'

const CLASS_MAP: Record<Difficulty, string> = {
  EASY:     'badge badge-easy',
  MEDIUM:   'badge badge-medium',
  HARD:     'badge badge-hard',
  OLYMPIAD: 'badge badge-olympiad',
}

interface Props {
  difficulty: Difficulty
  className?: string
}

export default function DifficultyBadge({ difficulty, className = '' }: Props) {
  return (
    <span className={`${CLASS_MAP[difficulty]} ${className}`}>
      {DIFFICULTY_LABELS[difficulty]}
    </span>
  )
}
