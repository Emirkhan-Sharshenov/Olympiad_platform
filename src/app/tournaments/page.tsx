'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Tournament { id:string; title:string; description:string; status:string; startAt:string; endAt:string; maxPlayers:number; prizeXp:number; playerCount:number; isJoined?:boolean }
function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }

export default function TournamentsPage() {
  const router = useRouter()
  const [tours,    setTours]    = useState<Tournament[]>([])
  const [user,     setUser]     = useState<{name:string;xp:number;streak:number}|null>(null)
  const [subjects, setSubjects] = useState<{id:string;slug:string;nameRu:string;icon:string}[]>([])

  const load = () => {
    const token = getToken()
    const h = token ? { Authorization: `Bearer ${token}` } : {}
    fetch('/api/tournaments', { headers: h }).then(r=>r.json()).then(d => { if (d.success) setTours(d.data) })
  }

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
    const token = getToken()
    const h = token ? { Authorization: `Bearer ${token}` } : {}
    fetch('/api/subjects', { headers: h }).then(r=>r.json()).then(d => { if (d.success) setSubjects(d.data) })
    load()
  }, [])

  const join = async (id: string) => {
    const token = getToken()
    if (!token) { router.push('/auth'); return }
    const res = await fetch(`/api/tournaments/${id}/join`, { method:'POST', headers:{ Authorization:`Bearer ${token}` } })
    const d = await res.json()
    if (d.success) load()
    else alert(d.error || 'Ошибка')
  }

  const statusLabel: Record<string,string>    = { UPCOMING:'Скоро', ACTIVE:'Идёт', FINISHED:'Завершён' }
  const statusBg:    Record<string,string>    = { UPCOMING:'var(--c-gold-bg)', ACTIVE:'var(--c-accent-bg)', FINISHED:'var(--c-surface)' }
  const statusColor: Record<string,string>    = { UPCOMING:'var(--c-gold-text)', ACTIVE:'var(--c-accent-text)', FINISHED:'var(--c-muted)' }

  const NAV = [ {href:'/home',label:'Главная',icon:'🏠'},{href:'/practice',label:'Задачи',icon:'✏️'},{href:'/tournaments',label:'Турниры',icon:'⚔️'},{href:'/leaderboard',label:'Рейтинг',icon:'🏆'},{href:'/profile',label:'Профиль',icon:'👤'} ]

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', fontFamily:'var(--font-main)' }}>
      <aside style={{ width:200, minWidth:200, borderRight:'0.5px solid var(--c-border)', background:'var(--c-card)', display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'14px 16px', borderBottom:'0.5px solid var(--c-border)', fontFamily:'var(--font-head)', fontSize:14, fontWeight:700, display:'flex', alignItems:'center', gap:7 }}>
          ⟡ OlympIQ <span style={{ background:'var(--c-accent)', color:'#fff', fontSize:9, padding:'2px 6px', borderRadius:999 }}>ИИ</span>
        </div>
        <div style={{ padding:8, flex:1, overflowY:'auto' }}>
          <div style={{ fontSize:10, fontWeight:600, color:'var(--c-muted)', padding:'8px 8px 4px', letterSpacing:'0.8px', textTransform:'uppercase' }}>Навигация</div>
          {NAV.map(n => (
            <button key={n.href} onClick={() => router.push(n.href)} style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'7px 10px', border:'none', borderRadius:8, background: n.href==='/tournaments'?'var(--c-accent-bg)':'none', color: n.href==='/tournaments'?'var(--c-accent-text)':'var(--c-muted)', fontWeight: n.href==='/tournaments'?500:400, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)', textAlign:'left' }}>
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
        {user && <div style={{ padding:'10px 12px', borderTop:'0.5px solid var(--c-border)' }}><div style={{ fontSize:13, fontWeight:500, marginBottom:2 }}>{user.name}</div><div style={{ fontSize:11, color:'var(--c-gold)', fontWeight:600 }}>⚡ {user.xp.toLocaleString()} XP · 🔥 {user.streak}</div></div>}
      </aside>

      <div style={{ flex:1, overflowY:'auto' }}>
        <div style={{ maxWidth:640, margin:'0 auto', padding:24, display:'flex', flexDirection:'column', gap:12 }}>
          <div>
            <div style={{ fontFamily:'var(--font-head)', fontSize:22, fontWeight:700, marginBottom:4 }}>⚔️ Турниры</div>
            <div style={{ fontSize:13, color:'var(--c-muted)' }}>Соревнуйся с другими олимпиадниками</div>
          </div>

          {tours.length===0
            ? <div style={{ textAlign:'center', color:'var(--c-muted)', padding:60, fontSize:14 }}>Нет активных турниров</div>
            : tours.map(t => (
              <div key={t.id} style={{ background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:16, padding:20 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
                  <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:999, background:statusBg[t.status], color:statusColor[t.status] }}>{statusLabel[t.status]}</span>
                  <span style={{ fontSize:12, fontWeight:600, color:'var(--c-gold)' }}>🏆 +{t.prizeXp} XP</span>
                </div>
                <div style={{ fontFamily:'var(--font-head)', fontSize:15, fontWeight:600, marginBottom:6 }}>{t.title}</div>
                <div style={{ fontSize:13, color:'var(--c-muted)', marginBottom:12, lineHeight:1.5 }}>{t.description}</div>
                <div style={{ display:'flex', gap:16, fontSize:12, color:'var(--c-muted)', marginBottom:14, flexWrap:'wrap' }}>
                  <span>👥 {t.playerCount}/{t.maxPlayers} участников</span>
                  <span>📅 {new Date(t.startAt).toLocaleDateString('ru')} — {new Date(t.endAt).toLocaleDateString('ru')}</span>
                </div>
                <div>
                  {t.isJoined
                    ? <button disabled style={{ height:34, padding:'0 16px', background:'var(--c-accent-bg)', color:'var(--c-accent-text)', border:'none', borderRadius:8, fontSize:13, fontFamily:'var(--font-main)', fontWeight:500 }}>✓ Вы участвуете</button>
                    : t.status==='FINISHED'
                    ? <button disabled style={{ height:34, padding:'0 16px', background:'var(--c-surface)', color:'var(--c-muted)', border:'0.5px solid var(--c-border)', borderRadius:8, fontSize:13, fontFamily:'var(--font-main)' }}>Завершён</button>
                    : <button onClick={() => join(t.id)} style={{ height:34, padding:'0 16px', background:'var(--c-accent)', color:'#fff', border:'none', borderRadius:8, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)', fontWeight:500 }}>Участвовать</button>
                  }
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}
