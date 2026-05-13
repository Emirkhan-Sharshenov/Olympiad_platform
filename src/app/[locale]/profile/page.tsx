'use client'
import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { useState, useEffect } from 'react'
import Sidebar from '@/components/layout/Sidebar'

interface Subject { id: string; slug: string; nameRu: string; icon: string; totalTasks?: number; color?: string }
interface User { name: string; xp: number; streak: number; role?: string }

export default function ProfilePage() {
  const router = useRouter()
  const locale = useLocale()
  const [user, setUser] = useState<User | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
    const token = localStorage.getItem('token')
    fetch('/api/subjects', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => r.json()).then(d => { if (d.success) setSubjects(d.data) })
  }, [])

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar user={user} subjects={subjects} />
      <div style={{ flex: 1, overflowY: 'auto', padding: 28, maxWidth: 820, margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Профиль</h1>
        {user && (
          <div style={{ background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{user.name}</div>
            <div style={{ fontSize: 13, color: 'var(--c-muted)', marginBottom: 16 }}>⚡ {user.xp.toLocaleString()} XP · 🔥 {user.streak} дней</div>
            <button onClick={() => { localStorage.clear(); router.push(`/${locale}/auth`); }}
              style={{ padding: '8px 16px', background: 'var(--c-accent-bg)', border: '0.5px solid var(--c-accent)', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500 }}>
              Выход
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
