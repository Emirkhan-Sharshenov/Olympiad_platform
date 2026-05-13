'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'

export default function AuthPage() {
  const router = useRouter()
  const locale = useLocale()
  const [mode,    setMode]    = useState<'login'|'register'>('login')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [form,    setForm]    = useState({ name:'', email:'', password:'' })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    setError(''); setLoading(true)
    const url  = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
    const body = mode === 'login'
      ? { email: form.email, password: form.password }
      : { name: form.name, email: form.email, password: form.password }

    try {
      const res  = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
      const data = await res.json()
      if (data.success && data.data) {
        localStorage.setItem('token', data.data.token)
        localStorage.setItem('user',  JSON.stringify(data.data.user))
        router.push(`/${locale}/practice`)
      } else {
        setError(data.error || 'Ошибка входа')
      }
    } catch { setError('Ошибка соединения') }
    setLoading(false)
  }

  const fillDemo = (email: string) => {
    set('email', email); set('password', 'password123')
    if (email.includes('teacher')) set('name', 'Диана Маратова')
    else if (email.includes('admin')) set('name', 'Администратор')
    else set('name', 'Алишер Тулегенов')
  }

  const s: Record<string, React.CSSProperties> = {
    page:   { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--c-bg)', padding:24, fontFamily:'var(--font-main)' },
    card:   { width:'100%', maxWidth:400, background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:16, padding:32 },
    logo:   { fontFamily:'var(--font-head)', fontSize:22, fontWeight:700, letterSpacing:'-0.5px', marginBottom:4, color:'var(--c-accent)' },
    sub:    { fontSize:13, color:'var(--c-muted)', marginBottom:24 },
    tabs:   { display:'flex', border:'0.5px solid var(--c-border)', borderRadius:8, overflow:'hidden', marginBottom:24 },
    form:   { display:'flex', flexDirection:'column' as const, gap:14 },
    field:  { display:'flex', flexDirection:'column' as const, gap:5 },
    label:  { fontSize:12, fontWeight:500, color:'var(--c-muted)' },
    input:  { height:40, padding:'0 12px', border:'0.5px solid var(--c-border)', borderRadius:8, fontSize:14, fontFamily:'var(--font-main)', background:'var(--c-card)', color:'var(--c-ink)', outline:'none' },
    err:    { fontSize:13, color:'var(--c-red)', background:'var(--c-red-bg)', padding:'8px 12px', borderRadius:8 },
    btn:    { height:48, background:'var(--c-accent)', color:'#fff', border:'none', borderRadius:8, fontSize:15, fontWeight:500, cursor:'pointer', fontFamily:'var(--font-main)', marginTop:4 },
    demo:   { marginTop:20, paddingTop:16, borderTop:'0.5px solid var(--c-border)' },
    demoT:  { fontSize:11, color:'var(--c-muted)', marginBottom:8, textAlign:'center' as const },
    demoRow:{ display:'flex', gap:6 },
    demoBtn:{ flex:1, height:32, border:'0.5px solid var(--c-border)', borderRadius:8, background:'none', fontSize:11, fontFamily:'var(--font-main)', cursor:'pointer', color:'var(--c-muted)' },
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logo}>⟡ OlympIQ</div>
        <div style={s.sub}>ИИ-наставник для олимпиадников</div>

        <div style={s.tabs}>
          {(['login','register'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)} style={{ flex:1, height:36, border:'none', background: mode===m ? 'var(--c-accent-bg)' : 'none', color: mode===m ? 'var(--c-accent-text)' : 'var(--c-muted)', fontWeight: mode===m ? 500 : 400, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)' }}>
              {m === 'login' ? 'Войти' : 'Регистрация'}
            </button>
          ))}
        </div>

        <div style={s.form}>
          {mode === 'register' && (
            <div style={s.field}>
              <label style={s.label}>Имя</label>
              <input style={s.input} placeholder="Алишер Тулегенов" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
          )}
          <div style={s.field}>
            <label style={s.label}>Email</label>
            <input style={s.input} type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Пароль</label>
            <input style={s.input} type="password" placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} onKeyDown={e => e.key==='Enter' && handleSubmit()} />
          </div>
          {error && <div style={s.err}>{error}</div>}
          <button style={{ ...s.btn, opacity: loading ? 0.6 : 1 }} onClick={handleSubmit} disabled={loading}>
            {loading ? 'Загрузка...' : mode==='login' ? 'Войти' : 'Создать аккаунт'}
          </button>
        </div>

        <div style={s.demo}>
          <div style={s.demoT}>Тестовые аккаунты (пароль: password123)</div>
          <div style={s.demoRow}>
            <button style={s.demoBtn} onClick={() => fillDemo('student@olympiq.kz')}>👤 Ученик</button>
            <button style={s.demoBtn} onClick={() => fillDemo('teacher@olympiq.kz')}>👩‍🏫 Учитель</button>
            <button style={s.demoBtn} onClick={() => fillDemo('admin@olympiq.kz')}>🔧 Админ</button>
          </div>
        </div>
      </div>
    </div>
  )
}
