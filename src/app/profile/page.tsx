'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }
function initials(name: string) { return name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase() }

const DIFF_LABELS: Record<string, string> = { EASY:'Лёгкая', MEDIUM:'Средняя', HARD:'Сложная', OLYMPIAD:'Олимпийский' }
const DIFF_COLORS: Record<string, {bg:string;color:string}> = { EASY:{bg:'#E1F5EE',color:'#085041'}, MEDIUM:{bg:'#FAEEDA',color:'#633806'}, HARD:{bg:'#FCEBEB',color:'#A32D2D'}, OLYMPIAD:{bg:'#EEEDFE',color:'#534AB7'} }

export default function ProfilePage() {
  const router = useRouter()
  const [user,     setUser]     = useState<{id:string;name:string;email:string;role:string;xp:number;streak:number;school?:string;grade?:number} | null>(null)
  const [stats,    setStats]    = useState<{totalSolved:number;totalAttempts:number;accuracy:number;rank:number} | null>(null)
  const [progress, setProgress] = useState<{subjectId:string;tasksSolved:number;tasksTotal:number;subject:{nameRu:string;icon:string}}[]>([])
  const [attempts, setAttempts] = useState<{id:string;isCorrect:boolean;createdAt:string;task:{title:string;difficulty:string;subject:{nameRu:string;icon:string}}}[]>([])
  const [achs,     setAchs]     = useState<{id:string;title:string;description:string;icon:string;xpReward:number;rarity:string}[]>([])
  const [tab,      setTab]      = useState<'stats'|'achievements'|'history'>('stats')
  const [subjects, setSubjects] = useState<{id:string;slug:string;nameRu:string;icon:string}[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
    const token = getToken()
    if (!token) return
    const h = { Authorization: `Bearer ${token}` }
    fetch('/api/progress', { headers: h }).then(r=>r.json()).then(d => { if (d.success) { setStats(d.data.stats); setProgress(d.data.progress); setAttempts(d.data.recentAttempts) } })
    fetch('/api/users/me', { headers: h }).then(r=>r.json()).then(d => { if (d.success) { setUser(d.data); setAchs(d.data.achievements||[]) } })
    fetch('/api/subjects', { headers: h }).then(r=>r.json()).then(d => { if (d.success) setSubjects(d.data) })
  }, [])

  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); router.push('/auth') }

  const NAV = [ {href:'/home',label:'Главная',icon:'🏠'},{href:'/practice',label:'Задачи',icon:'✏️'},{href:'/tournaments',label:'Турниры',icon:'⚔️'},{href:'/leaderboard',label:'Рейтинг',icon:'🏆'},{href:'/profile',label:'Профиль',icon:'👤'} ]

  if (!user) return null

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', fontFamily:'var(--font-main)' }}>
      {/* Sidebar */}
      <aside style={{ width:200, minWidth:200, borderRight:'0.5px solid var(--c-border)', background:'var(--c-card)', display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'14px 16px', borderBottom:'0.5px solid var(--c-border)', fontFamily:'var(--font-head)', fontSize:14, fontWeight:700, display:'flex', alignItems:'center', gap:7 }}>
          ⟡ OlympIQ <span style={{ background:'var(--c-accent)', color:'#fff', fontSize:9, padding:'2px 6px', borderRadius:999 }}>ИИ</span>
        </div>
        <div style={{ padding:8, flex:1, overflowY:'auto' }}>
          <div style={{ fontSize:10, fontWeight:600, color:'var(--c-muted)', padding:'8px 8px 4px', letterSpacing:'0.8px', textTransform:'uppercase' }}>Навигация</div>
          {NAV.map(n => (
            <button key={n.href} onClick={() => router.push(n.href)} style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'7px 10px', border:'none', borderRadius:8, background: n.href==='/profile' ? 'var(--c-accent-bg)' : 'none', color: n.href==='/profile' ? 'var(--c-accent-text)' : 'var(--c-muted)', fontWeight: n.href==='/profile' ? 500 : 400, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)', textAlign:'left' }}>
              <span style={{ fontSize:15, width:20, textAlign:'center' }}>{n.icon}</span>{n.label}
            </button>
          ))}
          <div style={{ fontSize:10, fontWeight:600, color:'var(--c-muted)', padding:'8px 8px 4px', letterSpacing:'0.8px', textTransform:'uppercase', marginTop:8 }}>Предметы</div>
          {subjects.map(s => (
            <button key={s.id} onClick={() => router.push(`/practice?subject=${s.slug}`)} style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'7px 10px', border:'none', borderRadius:8, background:'none', color:'var(--c-muted)', fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)', textAlign:'left' }}>
              <span style={{ fontSize:15, width:20, textAlign:'center' }}>{s.icon}</span>{s.nameRu}
            </button>
          ))}
        </div>
        <div style={{ padding:'10px 12px', borderTop:'0.5px solid var(--c-border)' }}>
          <div style={{ fontSize:13, fontWeight:500, marginBottom:2 }}>{user.name}</div>
          <div style={{ fontSize:11, color:'var(--c-gold)', fontWeight:600 }}>⚡ {user.xp.toLocaleString()} XP</div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex:1, overflowY:'auto' }}>
        <div style={{ maxWidth:760, margin:'0 auto', padding:24, display:'flex', flexDirection:'column', gap:16 }}>

          {/* Header card */}
          <div style={{ background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:16, padding:'20px 24px', display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
            <div style={{ width:56, height:56, borderRadius:'50%', background:'var(--c-accent-bg)', color:'var(--c-accent-text)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-head)', fontSize:18, fontWeight:700, flexShrink:0 }}>{initials(user.name)}</div>
            <div style={{ flex:1, minWidth:160 }}>
              <div style={{ fontFamily:'var(--font-head)', fontSize:18, fontWeight:700, marginBottom:4 }}>{user.name}</div>
              <div style={{ fontSize:13, color:'var(--c-muted)', display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
                {user.school && <span>🏫 {user.school}</span>}
                {user.grade  && <span>· {user.grade} класс</span>}
                <span style={{ background:'var(--c-accent-bg)', color:'var(--c-accent-text)', padding:'2px 8px', borderRadius:999, fontSize:11, fontWeight:600 }}>{user.role==='ADMIN'?'🔧 Админ':user.role==='TEACHER'?'👩‍🏫 Учитель':'👤 Ученик'}</span>
              </div>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              {[{val:`${user.xp.toLocaleString()}`,lbl:'XP'},{val:`🔥${user.streak}`,lbl:'стрик'},{val:`#${stats?.rank??'—'}`,lbl:'место'}].map(p => (
                <div key={p.lbl} style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'8px 14px', background:'var(--c-surface)', borderRadius:8, minWidth:60 }}>
                  <div style={{ fontFamily:'var(--font-head)', fontSize:15, fontWeight:700 }}>{p.val}</div>
                  <div style={{ fontSize:10, color:'var(--c-muted)', marginTop:2 }}>{p.lbl}</div>
                </div>
              ))}
            </div>
            <button onClick={logout} style={{ height:32, padding:'0 14px', background:'none', border:'0.5px solid var(--c-border)', borderRadius:8, fontSize:13, cursor:'pointer', color:'var(--c-muted)', fontFamily:'var(--font-main)' }}>Выйти</button>
          </div>

          {/* Tabs */}
          <div style={{ display:'flex', gap:4 }}>
            {([['stats','📊 Статистика'],['achievements','🏅 Достижения'],['history','📋 История']] as const).map(([t,l]) => (
              <button key={t} onClick={() => setTab(t)} style={{ height:36, padding:'0 16px', border:'0.5px solid var(--c-border)', borderRadius:8, background: tab===t ? 'var(--c-accent-bg)' : 'none', color: tab===t ? 'var(--c-accent-text)' : 'var(--c-muted)', borderColor: tab===t ? 'var(--c-accent)' : undefined, fontWeight: tab===t ? 500 : 400, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)' }}>{l}</button>
            ))}
          </div>

          {/* Stats */}
          {tab==='stats' && (
            <div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,minmax(0,1fr))', gap:10, marginBottom:20 }}>
                {[{v:stats?.totalSolved??0,l:'Задач решено'},{v:stats?.totalAttempts??0,l:'Попыток'},{v:`${stats?.accuracy??0}%`,l:'Точность'},{v:`#${stats?.rank??'—'}`,l:'Место'}].map(c => (
                  <div key={c.l} style={{ background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:12, padding:'14px', textAlign:'center' }}>
                    <div style={{ fontFamily:'var(--font-head)', fontSize:22, fontWeight:700, marginBottom:4 }}>{typeof c.v==='number'?c.v.toLocaleString():c.v}</div>
                    <div style={{ fontSize:12, color:'var(--c-muted)' }}>{c.l}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontFamily:'var(--font-head)', fontSize:13, fontWeight:600, marginBottom:10 }}>Прогресс по предметам</div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {progress.map(p => (
                  <div key={p.subjectId} style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <span style={{ fontSize:22 }}>{p.subject.icon}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500, marginBottom:4 }}>{p.subject.nameRu}</div>
                      <div style={{ height:4, background:'var(--c-border)', borderRadius:99, overflow:'hidden' }}>
                        <div style={{ height:'100%', background:'var(--c-accent)', borderRadius:99, width: p.tasksTotal>0?`${Math.round(p.tasksSolved/p.tasksTotal*100)}%`:'0%' }} />
                      </div>
                    </div>
                    <div style={{ fontSize:12, color:'var(--c-muted)', whiteSpace:'nowrap' }}>{p.tasksSolved}/{p.tasksTotal}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Achievements */}
          {tab==='achievements' && (
            <div>
              {achs.length===0
                ? <div style={{ textAlign:'center', color:'var(--c-muted)', padding:40 }}>Пока нет достижений — реши первую задачу! 🎯</div>
                : <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))', gap:10 }}>
                    {achs.map(a => (
                      <div key={a.id} style={{ background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:12, padding:14, textAlign:'center' }}>
                        <div style={{ fontSize:28, marginBottom:6 }}>{a.icon}</div>
                        <div style={{ fontSize:13, fontWeight:600, marginBottom:3 }}>{a.title}</div>
                        <div style={{ fontSize:11, color:'var(--c-muted)', marginBottom:6 }}>{a.description}</div>
                        <div style={{ fontSize:11, fontWeight:600, color:'var(--c-gold)' }}>+{a.xpReward} XP</div>
                      </div>
                    ))}
                  </div>
              }
            </div>
          )}

          {/* History */}
          {tab==='history' && (
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {attempts.length===0
                ? <div style={{ textAlign:'center', color:'var(--c-muted)', padding:40 }}>Нет истории попыток</div>
                : attempts.map(a => {
                    const dc = DIFF_COLORS[a.task.difficulty] || DIFF_COLORS.MEDIUM
                    return (
                      <div key={a.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 14px', background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderLeft: `3px solid ${a.isCorrect?'var(--c-accent)':'var(--c-red)'}`, borderRadius:12 }}>
                        <span style={{ fontSize:14, fontWeight:700, color: a.isCorrect?'var(--c-accent)':'var(--c-red)', width:20 }}>{a.isCorrect?'✓':'✗'}</span>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontSize:13, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{a.task.title}</div>
                          <div style={{ fontSize:11, color:'var(--c-muted)', marginTop:2 }}>{a.task.subject.icon} {a.task.subject.nameRu} · {new Date(a.createdAt).toLocaleDateString('ru')}</div>
                        </div>
                        <span style={{ fontSize:10, fontWeight:600, padding:'2px 7px', borderRadius:999, background:dc.bg, color:dc.color, whiteSpace:'nowrap' }}>{DIFF_LABELS[a.task.difficulty]}</span>
                      </div>
                    )
                  })
              }
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
