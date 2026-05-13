'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import ChatPanel from '@/components/practice/ChatPanel'
import TaskCard from '@/components/practice/TaskCard'

// ─── Types ────────────────────────────────────────────────
interface Subject { id: string; slug: string; nameRu: string; icon: string; color: string; topics: { id: string; name: string }[] }
interface Task    { id: string; title: string; body: string; difficulty: string; points: number; source: string | null; year: number | null; subject: { slug: string; nameRu: string; icon: string; color: string }; topic: { name: string } | null; hints: { id: string; text: string; order: number }[]; isSolved?: boolean }

function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }

const DIFF_LABELS: Record<string, string> = { EASY: 'Лёгкая', MEDIUM: 'Средняя', HARD: 'Сложная', OLYMPIAD: 'Олимпийский' }
const DIFF_COLORS: Record<string, { bg: string; color: string }> = {
  EASY:     { bg: '#E1F5EE', color: '#085041' },
  MEDIUM:   { bg: '#FAEEDA', color: '#633806' },
  HARD:     { bg: '#FCEBEB', color: '#A32D2D' },
  OLYMPIAD: { bg: '#EEEDFE', color: '#534AB7' },
}

export default function PracticePage() {
  const params = useSearchParams()

  const [subjects,   setSubjects]   = useState<Subject[]>([])
  const [tasks,      setTasks]      = useState<Task[]>([])
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [selSubject, setSelSubject] = useState(params.get('subject') || '')
  const [selDiff,    setSelDiff]    = useState('')
  const [selTopic,   setSelTopic]   = useState('')
  const [loadingT,   setLoadingT]   = useState(false)
  const [user,       setUser]       = useState<{ name: string; xp: number; streak: number } | null>(null)

  // Load user from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
  }, [])

  // Load subjects
  useEffect(() => {
    const token = getToken()
    fetch('/api/subjects', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => r.json())
      .then(d => { if (d.success) setSubjects(d.data) })
  }, [])

  // Load tasks
  const loadTasks = useCallback(() => {
    setLoadingT(true)
    const token = getToken()
    const q = new URLSearchParams()
    if (selSubject) q.set('subject', selSubject)
    if (selDiff)    q.set('difficulty', selDiff)
    if (selTopic)   q.set('topicId', selTopic)
    q.set('limit', '30')

    fetch(`/api/tasks?${q}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          setTasks(d.data)
          if (d.data.length > 0 && !activeTask) setActiveTask(d.data[0])
        }
        setLoadingT(false)
      })
  }, [selSubject, selDiff, selTopic]) // eslint-disable-line

  useEffect(() => { loadTasks() }, [loadTasks])

  const currentSubject = subjects.find(s => s.slug === selSubject)
  const topics = currentSubject?.topics || []

  const updateXP = (xpEarned: number, newTotal: number) => {
    setUser(prev => {
      if (!prev) return prev
      const updated = { ...prev, xp: newTotal }
      localStorage.setItem('user', JSON.stringify(updated))
      return updated
    })
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'var(--font-main)' }}>

      {/* ── Sidebar ────────────────────────────────── */}
      <aside style={{ width: 200, minWidth: 200, borderRight: '0.5px solid var(--c-border)', background: 'var(--c-card)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Logo */}
        <div style={{ padding: '14px 16px', borderBottom: '0.5px solid var(--c-border)', fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
          <span>⟡ OlympIQ</span>
          <span style={{ background: 'var(--c-accent)', color: '#fff', fontSize: 9, padding: '2px 6px', borderRadius: 999 }}>ИИ</span>
        </div>

        {/* Nav */}
        <div style={{ padding: '8px', overflowY: 'auto', flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--c-muted)', padding: '8px 8px 4px', letterSpacing: '0.8px', textTransform: 'uppercase' }}>Предметы</div>
          <NavBtn label="Все" icon="📚" active={!selSubject} onClick={() => { setSelSubject(''); setSelTopic('') }} />
          {subjects.map(s => (
            <NavBtn key={s.id} label={s.nameRu} icon={s.icon} active={selSubject === s.slug} onClick={() => { setSelSubject(s.slug); setSelTopic('') }} />
          ))}
        </div>

        {/* User footer */}
        {user && (
          <div style={{ padding: '10px 12px', borderTop: '0.5px solid var(--c-border)', fontSize: 12 }}>
            <div style={{ fontWeight: 500, marginBottom: 2 }}>{user.name}</div>
            <div style={{ color: 'var(--c-gold)', fontWeight: 600 }}>⚡ {user.xp.toLocaleString()} XP · 🔥 {user.streak}</div>
          </div>
        )}
      </aside>

      {/* ── Main ───────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Filter bar */}
        <div style={{ padding: '8px 14px', borderBottom: '0.5px solid var(--c-border)', background: 'var(--c-card)', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', flexShrink: 0 }}>
          {/* Topics */}
          {topics.length > 0 && (
            <>
              <Chip label="Все темы" active={!selTopic} onClick={() => setSelTopic('')} />
              {topics.map(t => <Chip key={t.id} label={t.name} active={selTopic === t.id} onClick={() => setSelTopic(t.id)} />)}
              <div style={{ width: 1, height: 20, background: 'var(--c-border)', margin: '0 4px' }} />
            </>
          )}
          {/* Difficulty */}
          <Chip label="Все уровни" active={!selDiff} onClick={() => setSelDiff('')} />
          {['EASY','MEDIUM','HARD','OLYMPIAD'].map(d => (
            <Chip key={d} label={DIFF_LABELS[d]} active={selDiff === d} onClick={() => setSelDiff(d)}
              style={selDiff === d ? { background: DIFF_COLORS[d].bg, color: DIFF_COLORS[d].color, borderColor: DIFF_COLORS[d].color } : undefined}
            />
          ))}
        </div>

        {/* Content: task list + task + chat */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

          {/* Task list */}
          <div style={{ width: 240, minWidth: 240, borderRight: '0.5px solid var(--c-border)', overflowY: 'auto', background: 'var(--c-surface)' }}>
            <div style={{ padding: '10px 12px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: 'var(--c-surface)' }}>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: 11, fontWeight: 600 }}>Задачи</span>
              <span style={{ fontSize: 11, color: 'var(--c-muted)', background: 'var(--c-card)', border: '0.5px solid var(--c-border)', padding: '1px 7px', borderRadius: 999 }}>{tasks.length}</span>
            </div>

            {loadingT && <div style={{ padding: '20px 14px', fontSize: 13, color: 'var(--c-muted)', textAlign: 'center' }}>Загрузка...</div>}
            {!loadingT && tasks.length === 0 && <div style={{ padding: '20px 14px', fontSize: 13, color: 'var(--c-muted)', textAlign: 'center' }}>Нет задач</div>}

            {tasks.map(task => {
              const dc = DIFF_COLORS[task.difficulty] || DIFF_COLORS.MEDIUM
              const isActive = activeTask?.id === task.id
              return (
                <button
                  key={task.id}
                  onClick={() => setActiveTask(task)}
                  style={{ width: '100%', padding: '10px 12px', border: 'none', borderBottom: '0.5px solid var(--c-border)', borderLeft: isActive ? '2px solid var(--c-accent)' : '2px solid transparent', background: isActive ? 'var(--c-card)' : 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-main)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 999, background: dc.bg, color: dc.color }}>{DIFF_LABELS[task.difficulty]}</span>
                    {task.isSolved && <span style={{ fontSize: 11, color: '#085041' }}>✓</span>}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4, color: 'var(--c-ink)', marginBottom: 3 }}>{task.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--c-muted)' }}>{task.subject.icon} {task.topic?.name || task.subject.nameRu} · +{task.points} XP</div>
                </button>
              )
            })}
          </div>

          {/* Active task */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
            {activeTask
              ? <div style={{ maxWidth: 660 }}><TaskCard task={activeTask} onXPEarned={updateXP} /></div>
              : <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--c-muted)', fontSize: 14, gap: 10 }}>
                  <span style={{ fontSize: 36 }}>✏️</span>
                  <span>Выберите задачу из списка</span>
                </div>
            }
          </div>

          {/* AI Chat */}
          <div style={{ width: 320, minWidth: 320, borderLeft: '0.5px solid var(--c-border)', overflow: 'hidden' }}>
            <ChatPanel taskId={activeTask?.id ?? null} />
          </div>

        </div>
      </div>
    </div>
  )
}

// ── Small helpers ────────────────────────────────────────
function NavBtn({ label, icon, active, onClick }: { label: string; icon: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 10px', border: 'none', borderRadius: 8, background: active ? 'var(--c-accent-bg)' : 'none', color: active ? 'var(--c-accent-text)' : 'var(--c-muted)', fontWeight: active ? 500 : 400, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-main)', textAlign: 'left' }}>
      <span style={{ fontSize: 15, width: 20, textAlign: 'center' }}>{icon}</span>
      {label}
    </button>
  )
}

function Chip({ label, active, onClick, style }: { label: string; active: boolean; onClick: () => void; style?: React.CSSProperties }) {
  return (
    <button onClick={onClick} style={{ fontSize: 12, padding: '4px 11px', borderRadius: 999, border: '0.5px solid var(--c-border)', background: active ? 'var(--c-accent-bg)' : 'none', color: active ? 'var(--c-accent-text)' : 'var(--c-muted)', fontWeight: active ? 500 : 400, cursor: 'pointer', fontFamily: 'var(--font-main)', borderColor: active ? 'var(--c-accent)' : undefined, ...style }}>
      {label}
    </button>
  )
}
