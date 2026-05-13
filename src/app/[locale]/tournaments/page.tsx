'use client'
import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { useState, useEffect } from 'react'
import Sidebar from '@/components/layout/Sidebar'

interface Subject { id: string; slug: string; nameRu: string; icon: string; totalTasks?: number; color?: string }
interface User { name: string; xp: number; streak: number; role?: string }

function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }

export default function TournamentsPage() {
  const router = useRouter()
  const locale = useLocale()
  const [user, setUser] = useState<User | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
    const token = getToken()
    fetch('/api/subjects', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(r => r.json()).then(d => { if (d.success) setSubjects(d.data) })
  }, [])

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar user={user} subjects={subjects} />
      <div style={{ flex: 1, overflowY: 'auto', padding: 28, maxWidth: 820, margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 700, marginBottom: 20 }}>⚔️ Турниры</h1>
        <div style={{ background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 12, padding: 20, textAlign: 'center', color: 'var(--c-muted)' }}>
          Турниры будут доступны в ближайшее время
        </div>
      </div>
    </div>
  )
}
