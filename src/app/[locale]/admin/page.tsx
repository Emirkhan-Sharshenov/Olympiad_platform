'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import Sidebar from '@/components/layout/Sidebar'

interface Subject { id: string; slug: string; nameRu: string; icon: string; totalTasks?: number; color?: string }
interface User { name: string; xp: number; streak: number; role?: string }

function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }

export default function AdminPage() {
  const router = useRouter()
  const locale = useLocale()
  const [user, setUser] = useState<User | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      try {
        const parsedUser = JSON.parse(stored) as User
        if (parsedUser.role !== 'ADMIN' && parsedUser.role !== 'TEACHER') {
          router.push(`/${locale}/home`)
          return
        }
        setUser(parsedUser)
      } catch { router.push(`/${locale}/home`) }
    }
    const token = getToken()
    fetch('/api/subjects', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => r.json()).then(d => { if (d.success) setSubjects(d.data) })
  }, [router, locale])

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar user={user} subjects={subjects} />
      <div style={{ flex: 1, overflowY: 'auto', padding: 28, maxWidth: 820, margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 700, marginBottom: 20 }}>🔧 Администрирование</h1>
        <div style={{ background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 12, padding: 20 }}>
          <p style={{ fontSize: 14, color: 'var(--c-muted)', marginBottom: 16 }}>Добро пожаловать в панель администратора</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button style={{ padding: '12px 16px', textAlign: 'left', background: 'var(--c-accent-bg)', border: '0.5px solid var(--c-accent)', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500 }}>
              👥 Управление пользователями
            </button>
            <button style={{ padding: '12px 16px', textAlign: 'left', background: 'var(--c-accent-bg)', border: '0.5px solid var(--c-accent)', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500 }}>
              📋 Управление задачами
            </button>
            <button style={{ padding: '12px 16px', textAlign: 'left', background: 'var(--c-accent-bg)', border: '0.5px solid var(--c-accent)', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500 }}>
              📊 Аналитика
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
