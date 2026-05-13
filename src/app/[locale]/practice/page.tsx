'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import ChatPanel from '@/components/practice/ChatPanel'
import TaskCard from '@/components/practice/TaskCard'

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
  const locale = useLocale()
  const router = useRouter()

  const [subjects,   setSubjects]   = useState<Subject[]>([])
  const [tasks,      setTasks]      = useState<Task[]>([])
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [selSubject, setSelSubject] = useState(params.get('subject') || '')
  const [selDiff,    setSelDiff]    = useState('')
  const [selTopic,   setSelTopic]   = useState('')
  const [loadingT,   setLoadingT]   = useState(false)
  const [user,       setUser]       = useState<{ name: string; xp: number; streak: number } | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
  }, [])

  useEffect(() => {
    const token = getToken()
    fetch('/api/subjects', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => r.json())
      .then(d => { if (d.success) setSubjects(d.data) })
  }, [])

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
  }, [selSubject, selDiff, selTopic])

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

  const NavBtn = ({ label, icon, active, onClick }: any) => (
    <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 10px', border: 'none', borderRadius: 8, background: active ? 'var(--c-accent-bg)' : 'none', color: active ? 'var(--c-accent-text)' : 'var(--c-muted)', fontWeight: active ? 500 : 400, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-main)', textAlign: 'left' as const }}>
      <span style={{ fontSize: 15, width: 20, textAlign: 'center' as const }}>{icon}</span>{label}
    </button>
  )

  const Chip = ({ label, active, onClick, style }: any) => (
    <button onClick={onClick} style={{ padding: '4px 10px', border: '0.5px solid var(--c-border)', borderRadius: 6, background: active ? 'var(--c-accent-bg)' : 'none', color: active ? 'var(--c-accent-text)' : 'var(--c-muted)', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-main)', whiteSpace: 'nowrap', ...style }} >
      {label}
    </button>
  )

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'var(--font-main)' }}>
      <aside style={{ width: 200, minWidth: 200, borderRight: '0.5px solid var(--c-border)', background: 'var(--c-card)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px', borderBottom: '0.5px solid var(--c-border)', fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
          <span>⟡ OlympIQ</span>
          <span style={{ background: 'var(--c-accent)', color: '#fff', fontSize: 9, padding: '2px 6px', borderRadius: 999 }}>ИИ</span>
        </div>
        <div style={{ padding: '8px', overflowY: 'auto', flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--c-muted)', padding: '8px 8px 4px', letterSpacing: '0.8px', textTransform: 'uppercase' }}>Предметы</div>
          <NavBtn label="Все" icon="📚" active={!selSubject} onClick={() => { setSelSubject(''); setSelTopic('') }} />
          {subjects.map(s => (
            <NavBtn key={s.id} label={s.nameRu} icon={s.icon} active={selSubject === s.slug} onClick={() => { setSelSubject(s.slug); setSelTopic('') }} />
          ))}
        </div>
        {user && (
          <div style={{ padding: '10px 12px', borderTop: '0.5px solid var(--c-border)', fontSize: 12 }}>
            <div style={{ fontWeight: 500, marginBottom: 2 }}>{user.name}</div>
            <div style={{ color: 'var(--c-gold)', fontWeight: 600 }}>⚡ {user.xp.toLocaleString()} XP · 🔥 {user.streak}</div>
          </div>
        )}
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '8px 14px', borderBottom: '0.5px solid var(--c-border)', background: 'var(--c-card)', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', flexShrink: 0 }}>
          {topics.length > 0 && (
            <>
              <Chip label="Все темы" active={!selTopic} onClick={() => setSelTopic('')} />
              {topics.map(t => <Chip key={t.id} label={t.name} active={selTopic === t.id} onClick={() => setSelTopic(t.id)} />)}
              <div style={{ width: 1, height: 20, background: 'var(--c-border)', margin: '0 4px' }} />
            </>
          )}
          <Chip label="Все уровни" active={!selDiff} onClick={() => setSelDiff('')} />
          {['EASY','MEDIUM','HARD','OLYMPIAD'].map(d => (
            <Chip key={d} label={DIFF_LABELS[d]} active={selDiff === d} onClick={() => setSelDiff(d)}
              style={selDiff === d ? { background: DIFF_COLORS[d].bg, color: DIFF_COLORS[d].color, borderColor: DIFF_COLORS[d].color } : undefined}
            />
          ))}
        </div>

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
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
                <button key={task.id} onClick={() => setActiveTask(task)} style={{ width: '100%', padding: '10px 12px', border: 'none', background: isActive ? 'var(--c-accent-bg)' : 'none', borderBottom: '0.5px solid var(--c-border)', cursor: 'pointer', textAlign: 'left', color: isActive ? 'var(--c-accent-text)' : 'var(--c-muted)' }}>
                  <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{task.title}</div>
                  <div style={{ fontSize: 11, display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ background: dc.bg, color: dc.color, padding: '1px 6px', borderRadius: 4 }}>{DIFF_LABELS[task.difficulty]}</span>
                    <span>{task.points}pts</span>
                  </div>
                </button>
              )
            })}
          </div>

          {activeTask && (
            <>
              <TaskCard task={activeTask} onSolved={() => updateXP(activeTask.points, (user?.xp || 0) + activeTask.points)} />
              <ChatPanel task={activeTask} subject={activeTask.subject} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
