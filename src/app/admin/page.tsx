'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }

interface Stats { totalUsers:number; totalTasks:number; totalAttempts:number; newUsersWeek:number; activeToday:number; solveRate:number; topUsers:{id:string;name:string;xp:number;streak:number}[] }

export default function AdminPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats|null>(null)
  const [tab,   setTab]   = useState<'overview'|'tasks'|'users'>('overview')
  const [user,  setUser]  = useState<{name:string;role:string}|null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { const u = JSON.parse(stored); setUser(u); if (u.role!=='ADMIN'&&u.role!=='TEACHER') router.push('/practice') } catch {} }
    const token = getToken()
    if (!token) { router.push('/auth'); return }
    fetch('/api/admin/analytics', { headers:{ Authorization:`Bearer ${token}` } }).then(r=>r.json()).then(d => { if (d.success) setStats(d.data) })
  }, [])

  const NAV = [ {href:'/home',label:'Главная',icon:'🏠'},{href:'/practice',label:'Задачи',icon:'✏️'},{href:'/tournaments',label:'Турниры',icon:'⚔️'},{href:'/leaderboard',label:'Рейтинг',icon:'🏆'},{href:'/profile',label:'Профиль',icon:'👤'},{href:'/admin',label:'Управление',icon:'🔧'} ]

  const metrics = stats ? [
    { icon:'👥', label:'Пользователей',    val: stats.totalUsers },
    { icon:'📝', label:'Задач',            val: stats.totalTasks },
    { icon:'✏️', label:'Попыток',          val: stats.totalAttempts },
    { icon:'🆕', label:'Новых за неделю',  val: stats.newUsersWeek },
    { icon:'🟢', label:'Активны сегодня',  val: stats.activeToday },
    { icon:'✅', label:'Процент решений',  val: `${stats.solveRate}%` },
  ] : []

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', fontFamily:'var(--font-main)' }}>
      <aside style={{ width:200, minWidth:200, borderRight:'0.5px solid var(--c-border)', background:'var(--c-card)', display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'14px 16px', borderBottom:'0.5px solid var(--c-border)', fontFamily:'var(--font-head)', fontSize:14, fontWeight:700, display:'flex', alignItems:'center', gap:7 }}>
          ⟡ OlympIQ <span style={{ background:'var(--c-accent)', color:'#fff', fontSize:9, padding:'2px 6px', borderRadius:999 }}>ИИ</span>
        </div>
        <div style={{ padding:8, flex:1 }}>
          {NAV.map(n => (
            <button key={n.href} onClick={() => router.push(n.href)} style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'7px 10px', border:'none', borderRadius:8, background: n.href==='/admin'?'var(--c-accent-bg)':'none', color: n.href==='/admin'?'var(--c-accent-text)':'var(--c-muted)', fontWeight: n.href==='/admin'?500:400, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)', textAlign:'left' }}>
              <span style={{ fontSize:15, width:20, textAlign:'center' }}>{n.icon}</span>{n.label}
            </button>
          ))}
        </div>
        {user && <div style={{ padding:'10px 12px', borderTop:'0.5px solid var(--c-border)' }}><div style={{ fontSize:13, fontWeight:500 }}>{user.name}</div><div style={{ fontSize:11, color:'var(--c-gold)', fontWeight:600 }}>{user.role}</div></div>}
      </aside>

      <div style={{ flex:1, overflowY:'auto' }}>
        <div style={{ maxWidth:900, margin:'0 auto', padding:24 }}>
          <div style={{ fontFamily:'var(--font-head)', fontSize:22, fontWeight:700, marginBottom:4 }}>🔧 Панель управления</div>
          <div style={{ fontSize:13, color:'var(--c-muted)', marginBottom:20 }}>Статистика платформы OlympIQ</div>

          <div style={{ display:'flex', gap:4, marginBottom:20 }}>
            {([['overview','📊 Обзор'],['tasks','📝 Задачи'],['users','👥 Пользователи']] as const).map(([t,l]) => (
              <button key={t} onClick={() => setTab(t)} style={{ height:36, padding:'0 16px', border:'0.5px solid var(--c-border)', borderRadius:8, background: tab===t?'var(--c-accent-bg)':'none', color: tab===t?'var(--c-accent-text)':'var(--c-muted)', borderColor: tab===t?'var(--c-accent)':undefined, fontWeight: tab===t?500:400, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)' }}>{l}</button>
            ))}
          </div>

          {tab==='overview' && (
            <div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,minmax(0,1fr))', gap:10, marginBottom:24 }}>
                {metrics.map(m => (
                  <div key={m.label} style={{ background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:12, padding:'16px 20px' }}>
                    <div style={{ fontSize:24, marginBottom:8 }}>{m.icon}</div>
                    <div style={{ fontFamily:'var(--font-head)', fontSize:24, fontWeight:700, marginBottom:4 }}>{typeof m.val==='number'?m.val.toLocaleString():m.val}</div>
                    <div style={{ fontSize:12, color:'var(--c-muted)' }}>{m.label}</div>
                  </div>
                ))}
              </div>
              {stats?.topUsers && (
                <>
                  <div style={{ fontFamily:'var(--font-head)', fontSize:13, fontWeight:600, marginBottom:10 }}>🏆 Топ пользователей</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                    {stats.topUsers.map((u,i) => (
                      <div key={u.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 14px', background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:12 }}>
                        <span style={{ fontFamily:'var(--font-head)', fontSize:13, fontWeight:700, width:24, textAlign:'center', color:'var(--c-muted)' }}>{i+1}</span>
                        <span style={{ flex:1, fontSize:14, fontWeight:500 }}>{u.name}</span>
                        <span style={{ fontFamily:'var(--font-head)', fontSize:13, fontWeight:700, color:'var(--c-gold)' }}>{u.xp.toLocaleString()} XP</span>
                        <span style={{ fontSize:12, color:'var(--c-muted)' }}>🔥 {u.streak}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {(tab==='tasks'||tab==='users') && (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:60, color:'var(--c-muted)', gap:10 }}>
              <span style={{ fontSize:40 }}>{tab==='tasks'?'📝':'👥'}</span>
              <div style={{ fontSize:16, fontWeight:600, color:'var(--c-ink)' }}>{tab==='tasks'?'Управление задачами':'Управление пользователями'}</div>
              <code style={{ fontSize:12, background:'var(--c-surface)', padding:'6px 12px', borderRadius:8 }}>{tab==='tasks'?'GET/POST /api/tasks':'GET /api/leaderboard'}</code>
              <a href={tab==='tasks'?'/api/tasks':'/api/leaderboard'} target="_blank" style={{ height:32, padding:'0 16px', background:'none', border:'0.5px solid var(--c-border)', borderRadius:8, fontSize:13, cursor:'pointer', color:'var(--c-muted)', textDecoration:'none', display:'flex', alignItems:'center' }}>Открыть API →</a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
