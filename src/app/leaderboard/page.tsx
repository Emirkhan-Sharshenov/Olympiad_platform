'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Entry { rank: number; userId: string; name: string; xp: number; streak: number; solvedCount: number; isCurrentUser?: boolean }
interface User   { name: string; xp: number; streak: number }
interface Subject { id: string; slug: string; nameRu: string; icon: string }

function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }
function initials(name: string) { return name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase() }

export default function LeaderboardPage() {
  const router   = useRouter()
  const [entries,  setEntries]  = useState<Entry[]>([])
  const [user,     setUser]     = useState<User | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
    const token = getToken()
    const h = token ? { Authorization: `Bearer ${token}` } : {}
    fetch('/api/leaderboard', { headers: h }).then(r=>r.json()).then(d => { if (d.success) setEntries(d.data) })
    fetch('/api/subjects',    { headers: h }).then(r=>r.json()).then(d => { if (d.success) setSubjects(d.data) })
  }, [])

  const medals = ['🥇','🥈','🥉']
  const top3 = entries.slice(0,3)
  const rest  = entries.slice(3)

  const NAV = [
    { href:'/home', label:'Главная', icon:'🏠' },
    { href:'/practice', label:'Задачи', icon:'✏️' },
    { href:'/tournaments', label:'Турниры', icon:'⚔️' },
    { href:'/leaderboard', label:'Рейтинг', icon:'🏆' },
    { href:'/profile', label:'Профиль', icon:'👤' },
  ]

  const s: Record<string, React.CSSProperties> = {
    layout: { display:'flex', height:'100vh', overflow:'hidden', fontFamily:'var(--font-main)' },
    sidebar:{ width:200, minWidth:200, borderRight:'0.5px solid var(--c-border)', background:'var(--c-card)', display:'flex', flexDirection:'column' as const },
    logo:   { padding:'14px 16px', borderBottom:'0.5px solid var(--c-border)', fontFamily:'var(--font-head)', fontSize:14, fontWeight:700, display:'flex', alignItems:'center', gap:7 },
    badge:  { background:'var(--c-accent)', color:'#fff', fontSize:9, padding:'2px 6px', borderRadius:999 },
    nav:    { padding:8, flex:1, overflowY:'auto' as const },
    lbl:    { fontSize:10, fontWeight:600, color:'var(--c-muted)', padding:'8px 8px 4px', letterSpacing:'0.8px', textTransform:'uppercase' as const },
    foot:   { padding:'10px 12px', borderTop:'0.5px solid var(--c-border)' },
    main:   { flex:1, overflowY:'auto' as const },
    inner:  { maxWidth:640, margin:'0 auto', padding:28 },
    title:  { fontFamily:'var(--font-head)', fontSize:22, fontWeight:700, marginBottom:4 },
    subtitle:{ fontSize:13, color:'var(--c-muted)', marginBottom:24 },
    podium: { display:'flex', alignItems:'flex-end', justifyContent:'center', gap:20, marginBottom:28, background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:16, padding:24 },
    pItem:  { display:'flex', flexDirection:'column' as const, alignItems:'center', gap:5 },
    pMedal: { fontSize:22 },
    pAv:    { width:48, height:48, borderRadius:'50%', background:'var(--c-surface)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-head)', fontSize:14, fontWeight:700 },
    pAv1:   { width:56, height:56, borderRadius:'50%', background:'var(--c-gold-bg)', color:'var(--c-gold)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-head)', fontSize:16, fontWeight:700 },
    pName:  { fontSize:12, fontWeight:500, textAlign:'center' as const, maxWidth:90 },
    pXp:    { fontFamily:'var(--font-head)', fontSize:12, fontWeight:700, color:'var(--c-gold)' },
    list:   { display:'flex', flexDirection:'column' as const, gap:6 },
    row:    { display:'flex', alignItems:'center', gap:12, padding:'11px 16px', background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:12, cursor:'pointer' },
    rowMe:  { display:'flex', alignItems:'center', gap:12, padding:'11px 16px', background:'var(--c-accent-bg)', border:'0.5px solid var(--c-accent)', borderRadius:12 },
    rank:   { fontFamily:'var(--font-head)', fontSize:13, fontWeight:600, width:28, textAlign:'center' as const, color:'var(--c-muted)' },
    av:     { width:34, height:34, borderRadius:'50%', background:'var(--c-purple-bg)', color:'var(--c-purple)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-head)', fontSize:11, fontWeight:600, flexShrink:0 },
    name2:  { flex:1, fontSize:14, fontWeight:500 },
    you:    { fontSize:10, fontWeight:600, background:'var(--c-accent)', color:'#fff', padding:'1px 6px', borderRadius:999, marginLeft:6 },
    meta2:  { fontSize:11, color:'var(--c-muted)', marginTop:2 },
    xp:     { fontFamily:'var(--font-head)', fontSize:13, fontWeight:700, color:'var(--c-gold)' },
  }

  return (
    <div style={s.layout}>
      <aside style={s.sidebar}>
        <div style={s.logo}>⟡ OlympIQ <span style={s.badge}>ИИ</span></div>
        <div style={s.nav}>
          <div style={s.lbl}>Навигация</div>
          {NAV.map(n => (
            <button key={n.href} onClick={() => router.push(n.href)}
              style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'7px 10px', border:'none', borderRadius:8, background: n.href==='/leaderboard' ? 'var(--c-accent-bg)' : 'none', color: n.href==='/leaderboard' ? 'var(--c-accent-text)' : 'var(--c-muted)', fontWeight: n.href==='/leaderboard' ? 500 : 400, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)', textAlign:'left' as const }}>
              <span style={{ fontSize:15, width:20, textAlign:'center' as const }}>{n.icon}</span>{n.label}
            </button>
          ))}
          <div style={{ ...s.lbl, marginTop:8 }}>Предметы</div>
          {subjects.map(s2 => (
            <button key={s2.id} onClick={() => router.push(`/practice?subject=${s2.slug}`)}
              style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'7px 10px', border:'none', borderRadius:8, background:'none', color:'var(--c-muted)', fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)', textAlign:'left' as const }}>
              <span style={{ fontSize:15, width:20, textAlign:'center' as const }}>{s2.icon}</span>{s2.nameRu}
            </button>
          ))}
        </div>
        {user && <div style={s.foot}><div style={{ fontSize:13, fontWeight:500, marginBottom:2 }}>{user.name}</div><div style={{ fontSize:11, color:'var(--c-gold)', fontWeight:600 }}>⚡ {user.xp.toLocaleString()} XP · 🔥 {user.streak}</div></div>}
      </aside>

      <div style={s.main}>
        <div style={s.inner}>
          <div style={s.title}>🏆 Рейтинг</div>
          <div style={s.subtitle}>Лучшие олимпиадники платформы</div>

          {top3.length >= 2 && (
            <div style={s.podium}>
              {[top3[1], top3[0], top3[2]].filter(Boolean).map((e, i) => {
                const realRank = i===0 ? 2 : i===1 ? 1 : 3
                return (
                  <div key={e.userId} style={{ ...s.pItem, transform: realRank===1 ? 'translateY(-12px)' : 'none' }}>
                    <div style={{ ...s.pMedal, fontSize: realRank===1 ? 28 : 22 }}>{medals[realRank-1]}</div>
                    <div style={realRank===1 ? s.pAv1 : s.pAv}>{initials(e.name)}</div>
                    <div style={s.pName}>{e.name}</div>
                    <div style={s.pXp}>{e.xp.toLocaleString()} XP</div>
                  </div>
                )
              })}
            </div>
          )}

          <div style={s.list}>
            {entries.map(e => (
              <div key={e.userId} style={e.isCurrentUser ? s.rowMe : s.row}>
                <div style={s.rank}>{e.rank <= 3 ? medals[e.rank-1] : e.rank}</div>
                <div style={{ ...s.av, background: e.isCurrentUser ? 'var(--c-accent-bg)' : 'var(--c-purple-bg)', color: e.isCurrentUser ? 'var(--c-accent-text)' : 'var(--c-purple)' }}>{initials(e.name)}</div>
                <div style={{ flex:1 }}>
                  <div style={s.name2}>{e.name}{e.isCurrentUser && <span style={s.you}>Вы</span>}</div>
                  <div style={s.meta2}>🔥 {e.streak} дней · {e.solvedCount} задач</div>
                </div>
                <div style={s.xp}>{e.xp.toLocaleString()} XP</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
