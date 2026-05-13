'use client'
import { useState, useEffect } from 'react'

// ─── Types ────────────────────────────────────────────────
interface Hint   { id: string; text: string; order: number }
interface Topic  { name: string }
interface Subject { slug: string; nameRu: string; icon: string; color: string }
interface Task {
  id: string; title: string; body: string; difficulty: string
  points: number; source: string | null; year: number | null
  subject: Subject; topic: Topic | null; hints: Hint[]
  isSolved?: boolean
}

interface Props {
  task: Task
  onXPEarned?: (xp: number, newTotal: number) => void
}

const DIFF_LABELS: Record<string, string> = { EASY: 'Лёгкая', MEDIUM: 'Средняя', HARD: 'Сложная', OLYMPIAD: 'Олимпийский' }
const DIFF_STYLE:  Record<string, React.CSSProperties> = {
  EASY:     { background: '#E1F5EE', color: '#085041' },
  MEDIUM:   { background: '#FAEEDA', color: '#633806' },
  HARD:     { background: '#FCEBEB', color: '#A32D2D' },
  OLYMPIAD: { background: '#EEEDFE', color: '#534AB7' },
}

// ─── Helper: get token ────────────────────────────────────
function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

// ─── Styles ───────────────────────────────────────────────
const s: Record<string, React.CSSProperties> = {
  card:        { background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 16, padding: '22px 24px' },
  header:      { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' as const },
  badge:       { fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 999, display: 'inline-block' },
  source:      { fontSize: 12, color: 'var(--c-muted)' },
  solvedTag:   { fontSize: 11, fontWeight: 600, color: '#085041', background: '#E1F5EE', padding: '2px 8px', borderRadius: 999, marginLeft: 'auto' },
  title:       { fontFamily: 'var(--font-head)', fontSize: 15, fontWeight: 600, lineHeight: 1.5, marginBottom: 8 },
  meta:        { display: 'flex', gap: 6, fontSize: 12, color: 'var(--c-muted)', marginBottom: 18, flexWrap: 'wrap' as const },
  body:        { fontSize: 14, lineHeight: 1.8, marginBottom: 20 },
  hintWrap:    { marginBottom: 18, display: 'flex', flexDirection: 'column' as const, gap: 6 },
  hintDetails: { border: '0.5px solid var(--c-border)', borderRadius: 8, overflow: 'hidden' },
  hintSummary: { padding: '8px 12px', cursor: 'pointer', fontSize: 13, color: 'var(--c-muted)', listStyle: 'none' },
  hintBody:    { padding: '10px 14px', fontSize: 13, lineHeight: 1.65, borderTop: '0.5px solid var(--c-border)', background: 'var(--c-surface)' },
  label:       { fontSize: 12, fontWeight: 500, color: 'var(--c-muted)', marginBottom: 8 },
  row:         { display: 'flex', gap: 8, marginBottom: 10 },
  input:       { flex: 1, height: 40, padding: '0 12px', border: '0.5px solid var(--c-border)', borderRadius: 8, fontSize: 14, fontFamily: 'var(--font-main)', background: 'var(--c-card)', color: 'var(--c-ink)', outline: 'none' },
  btnPrimary:  { height: 40, padding: '0 18px', background: 'var(--c-accent)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-main)' },
  btnGhost:    { height: 36, padding: '0 14px', background: 'none', color: 'var(--c-muted)', border: '0.5px solid var(--c-border)', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-main)' },
  resultOk:    { padding: '12px 16px', borderRadius: 10, background: '#E1F5EE', marginTop: 12 },
  resultFail:  { padding: '12px 16px', borderRadius: 10, background: '#FCEBEB', marginTop: 12 },
  resultTitle: { fontWeight: 600, fontSize: 14, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 },
  xpBadge:     { fontSize: 12, background: 'var(--c-accent)', color: '#fff', padding: '2px 8px', borderRadius: 999 },
  explanation: { fontSize: 13, lineHeight: 1.7, marginBottom: 12 },
  quickRow:    { display: 'flex', gap: 8, flexWrap: 'wrap' as const, marginTop: 8 },
}

export default function TaskCard({ task, onXPEarned }: Props) {
  const [answer,   setAnswer]   = useState('')
  const [checking, setChecking] = useState(false)
  const [result,   setResult]   = useState<{ isCorrect: boolean; xpEarned: number; newXp: number; explanation: string | null } | null>(null)
  const [startMs,  setStartMs]  = useState(0)

  // Reset when task changes
  useEffect(() => { setAnswer(''); setResult(null); setStartMs(Date.now()) }, [task.id])

  const handleCheck = async () => {
    if (!answer.trim() || checking) return
    setChecking(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/tasks/${task.id}/attempt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ answer: answer.trim(), timeSpentMs: Date.now() - startMs }),
      })
      const data = await res.json()
      if (data.success && data.data) {
        setResult(data.data)
        if (data.data.isCorrect && data.data.xpEarned > 0) {
          onXPEarned?.(data.data.xpEarned, data.data.newXp)
        }
      } else {
        alert(data.error || 'Ошибка проверки ответа')
      }
    } catch (e) {
      alert('Ошибка соединения с сервером')
    }
    setChecking(false)
  }

  const handleReset = () => { setAnswer(''); setResult(null); setStartMs(Date.now()) }

  return (
    <div style={s.card}>
      {/* Header */}
      <div style={s.header}>
        <span style={{ ...s.badge, ...DIFF_STYLE[task.difficulty] }}>
          {DIFF_LABELS[task.difficulty] || task.difficulty}
        </span>
        {task.source && (
          <span style={s.source}>{task.source}{task.year ? ` · ${task.year}` : ''}</span>
        )}
        {task.isSolved && <span style={s.solvedTag}>✓ Решено</span>}
      </div>

      {/* Title */}
      <div style={s.title}>{task.title}</div>

      {/* Meta */}
      <div style={s.meta}>
        <span>{task.subject.icon} {task.subject.nameRu}</span>
        {task.topic && <span>· {task.topic.name}</span>}
        <span>· +{task.points} XP</span>
      </div>

      {/* Body */}
      <div style={s.body} dangerouslySetInnerHTML={{ __html: task.body }} />

      {/* Hints */}
      {task.hints.length > 0 && (
        <div style={s.hintWrap}>
          {task.hints.map((h, i) => (
            <details key={h.id} style={s.hintDetails}>
              <summary style={s.hintSummary}>💡 Подсказка {i + 1}</summary>
              <div style={s.hintBody}>{h.text}</div>
            </details>
          ))}
        </div>
      )}

      {/* Answer area */}
      {!result ? (
        <div>
          <div style={s.label}>Ваш ответ</div>
          <div style={s.row}>
            <input
              style={s.input}
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCheck()}
              placeholder="Введите ответ..."
              disabled={checking}
            />
            <button
              style={{ ...s.btnPrimary, opacity: checking || !answer.trim() ? 0.5 : 1 }}
              onClick={handleCheck}
              disabled={checking || !answer.trim()}
            >
              {checking ? 'Проверяю...' : 'Проверить'}
            </button>
          </div>
        </div>
      ) : (
        <div style={result.isCorrect ? s.resultOk : s.resultFail}>
          <div style={{ ...s.resultTitle, color: result.isCorrect ? '#085041' : '#A32D2D' }}>
            {result.isCorrect ? '✓ Верно!' : '✗ Неверно'}
            {result.isCorrect && result.xpEarned > 0 && (
              <span style={s.xpBadge}>+{result.xpEarned} XP</span>
            )}
          </div>
          {result.explanation && (
            <div style={s.explanation}>{result.explanation}</div>
          )}
          <div style={s.quickRow}>
            <button style={s.btnGhost} onClick={handleReset}>Попробовать ещё раз</button>
          </div>
        </div>
      )}
    </div>
  )
}
