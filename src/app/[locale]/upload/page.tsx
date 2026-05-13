'use client'
import { useState, useEffect } from 'react'
import { useLocale } from 'next-intl'
import Sidebar from '@/components/layout/Sidebar'

interface Subject { id: string; slug: string; nameRu: string; icon: string; totalTasks?: number; color?: string }
interface User { name: string; xp: number; streak: number; role?: string }

export default function UploadPage() {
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
        <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Загрузить свою задачу</h1>
        <div style={{ background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 12, padding: 32, textAlign: 'center', color: 'var(--c-muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🚀</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Загрузка задач</div>
          <div style={{ fontSize: 14 }}>Эта функция будет доступна в ближайшее время</div>
        </div>
      </div>
    </div>
  )
}
