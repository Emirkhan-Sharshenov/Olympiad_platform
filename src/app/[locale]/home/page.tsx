'use client'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import Sidebar from '@/components/layout/Sidebar'

interface Subject { id: string; slug: string; nameRu: string; icon: string; description: string; totalTasks: number; solvedTasks: number; progressPercent: number }
interface User    { name: string; xp: number; streak: number; role?: string }

function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }

export default function HomePage() {
  const router   = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations()
  const [user,     setUser]     = useState<User | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
    const token = getToken()
    fetch('/api/subjects', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => r.json()).then(d => { if (d.success) setSubjects(d.data) })
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 6 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'

  const s: Record<string, React.CSSProperties> = {
    layout:  { display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: 'var(--font-main)' },
    main:    { flex: 1, overflowY: 'auto' as const },
    inner:   { maxWidth: 820, margin: '0 auto', padding: 28, display: 'flex', flexDirection: 'column' as const, gap: 24 },
    greet:   { fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 700, marginBottom: 3 },
    sub:     { fontSize: 13, color: 'var(--c-muted)' },
    statsRow:{ display: 'flex', gap: 10 },
    statCard:{ background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 12, padding: '14px 20px', minWidth: 120 },
    statVal: { fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 700, marginBottom: 3 },
    statLbl: { fontSize: 12, color: 'var(--c-muted)' },
    sTitle:  { fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 600, marginBottom: 12 },
    grid:    { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12 },
    card:    { background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 12, padding: 16, cursor: 'pointer', transition: 'border-color 0.15s, transform 0.15s' },
    icon:    { fontSize: 28, marginBottom: 8 },
    name:    { fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 600, marginBottom: 4 },
    desc:    { fontSize: 12, color: 'var(--c-muted)', marginBottom: 10, lineHeight: 1.4 },
    pbar:    { height: 3, background: 'var(--c-border)', borderRadius: 99, overflow: 'hidden' },
    pfill:   { height: '100%', background: 'var(--c-accent)', borderRadius: 99 },
    ptxt:    { fontSize: 11, color: 'var(--c-muted)', marginTop: 4 },
    cta:     { background: 'var(--c-accent-bg)', border: '0.5px solid var(--c-accent)', borderRadius: 16, padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' as const },
    ctaT:    { fontFamily: 'var(--font-head)', fontSize: 15, fontWeight: 600, color: 'var(--c-accent-text)', marginBottom: 3 },
    ctaS:    { fontSize: 13, color: 'var(--c-accent-text)', opacity: 0.8 },
  }

  return (
    <div style={s.layout}>
      <Sidebar user={user} subjects={subjects} />
      <div style={s.main}>
        <div style={s.inner}>
          <div>
            <div style={s.greet}>{greeting}, {user?.name?.split(' ')[0] || 'Олимпиадник'}! 👋</div>
            <div style={s.sub}>Сегодня отличный день для олимпиады</div>
          </div>

          {user && (
            <div style={s.statsRow}>
              <div style={s.statCard}><div style={s.statVal}>🔥 {user.streak}</div><div style={s.statLbl}>Дней подряд</div></div>
              <div style={s.statCard}><div style={{ ...s.statVal, color:'var(--c-gold)' }}>{user.xp.toLocaleString()}</div><div style={s.statLbl}>XP набрано</div></div>
              <div style={s.statCard}><div style={s.statVal}>{subjects.reduce((a,b)=>a+b.solvedTasks,0)}</div><div style={s.statLbl}>Задач решено</div></div>
            </div>
          )}

          <div>
            <div style={s.sTitle}>Предметы</div>
            <div style={s.grid}>
              {subjects.map(subj => (
                <div key={subj.id} style={s.card}
                  onClick={() => router.push(`/${locale}/practice?subject=${subj.slug}`)}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor='var(--c-accent)'; (e.currentTarget as HTMLElement).style.transform='translateY(-1px)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor='var(--c-border)'; (e.currentTarget as HTMLElement).style.transform='none' }}>
                  <div style={s.icon}>{subj.icon}</div>
                  <div style={s.name}>{subj.nameRu}</div>
                  <div style={s.desc}>{subj.description}</div>
                  <div style={s.pbar}><div style={{ ...s.pfill, width: `${subj.progressPercent}%` }} /></div>
                  <div style={s.ptxt}>{subj.progressPercent}% · {subj.solvedTasks}/{subj.totalTasks} задач</div>
                </div>
              ))}
            </div>
          </div>

          <div style={s.cta}>
            <div>
              <div style={s.ctaT}>Готов к тренировке? 💪</div>
              <div style={s.ctaS}>ИИ-наставник на базе Llama 3 поможет с любой задачей</div>
            </div>
            <button onClick={() => router.push(`/${locale}/practice`)}
              style={{ height:48, padding:'0 28px', background:'var(--c-accent)', color:'#fff', border:'none', borderRadius:8, fontSize:16, fontWeight:500, cursor:'pointer', fontFamily:'var(--font-main)', whiteSpace:'nowrap' as const }}>
              Начать практику →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
