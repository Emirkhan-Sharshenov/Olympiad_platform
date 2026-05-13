// src/hooks/index.ts
import { useState, useEffect, useCallback, useRef } from 'react'
import { UserPublic, SubjectWithProgress, TaskPublic, LeaderboardEntry, Notification, Tournament } from '@/types'

async function apiFetch<T>(url: string, options?: RequestInit): Promise<{ success: boolean; data?: T; error?: string; meta?: Record<string, unknown> }> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options?.headers },
  })
  return res.json()
}

export function useAuth() {
  const [user,    setUser]    = useState<UserPublic | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) { try { setUser(JSON.parse(stored)) } catch {} }
    setLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{ user: UserPublic; token: string }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    if (res.success && res.data) { localStorage.setItem('token', res.data.token); localStorage.setItem('user', JSON.stringify(res.data.user)); setUser(res.data.user) }
    return res
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await apiFetch<{ user: UserPublic; token: string }>('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) })
    if (res.success && res.data) { localStorage.setItem('token', res.data.token); localStorage.setItem('user', JSON.stringify(res.data.user)); setUser(res.data.user) }
    return res
  }, [])

  const logout = useCallback(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); window.location.href = '/auth' }, [])

  const updateXP = useCallback((newXp: number) => {
    setUser(prev => { if (!prev) return null; const u = { ...prev, xp: newXp }; localStorage.setItem('user', JSON.stringify(u)); return u })
  }, [])

  return { user, loading, login, register, logout, updateXP }
}

export function useSubjects() {
  const [subjects, setSubjects] = useState<SubjectWithProgress[]>([])
  const [loading,  setLoading]  = useState(true)
  const load = useCallback(async () => {
    setLoading(true)
    const res = await apiFetch<SubjectWithProgress[]>('/api/subjects')
    if (res.success && res.data) setSubjects(res.data)
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])
  return { subjects, loading, reload: load }
}

interface UseTasksParams { subject?: string; difficulty?: string; topicId?: string; limit?: number }

export function useTasks(params: UseTasksParams = {}) {
  const [tasks,   setTasks]   = useState<TaskPublic[]>([])
  const [loading, setLoading] = useState(false)
  const [total,   setTotal]   = useState(0)

  const load = useCallback(async (p: UseTasksParams = params) => {
    setLoading(true)
    const q = new URLSearchParams()
    if (p.subject)    q.set('subject',    p.subject)
    if (p.difficulty) q.set('difficulty', p.difficulty)
    if (p.topicId)    q.set('topicId',    p.topicId)
    if (p.limit)      q.set('limit',      String(p.limit))
    const res = await apiFetch<TaskPublic[]>(`/api/tasks?${q}`)
    if (res.success && res.data) { setTasks(res.data); setTotal((res.meta as Record<string, number>)?.total || res.data.length) }
    setLoading(false)
  }, []) // eslint-disable-line
  useEffect(() => { load() }, []) // eslint-disable-line
  return { tasks, loading, total, load }
}

export function useTaskAttempt() {
  const [checking, setChecking] = useState(false)
  const startRef = useRef<number>(0)
  const startTimer = () => { startRef.current = Date.now() }
  const submitAnswer = useCallback(async (taskId: string, answer: string, onResult: (r: { isCorrect: boolean; xpEarned: number; newXp: number; explanation: string | null; newAchievements: string[] }) => void) => {
    setChecking(true)
    const timeSpentMs = startRef.current > 0 ? Date.now() - startRef.current : 0
    const res = await apiFetch<{ isCorrect: boolean; xpEarned: number; newXp: number; explanation: string | null; newAchievements: string[] }>(`/api/tasks/${taskId}/attempt`, { method: 'POST', body: JSON.stringify({ answer, timeSpentMs }) })
    if (res.success && res.data) onResult(res.data)
    setChecking(false)
    return res
  }, [])
  return { checking, submitAnswer, startTimer }
}

export function useAIChat(taskId: string | null) {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  const [loading,  setLoading]  = useState(false)
  const resetChat = useCallback(() => setMessages([]), [])
  useEffect(() => { resetChat() }, [taskId]) // eslint-disable-line

  const sendMessage = useCallback(async (message: string) => {
    if (!taskId || !message.trim() || loading) return
    setMessages(prev => [...prev, { role: 'user', content: message }])
    setLoading(true)
    const res = await apiFetch<{ reply: string }>('/api/ai/chat', { method: 'POST', body: JSON.stringify({ message, taskId, history: messages }) })
    setMessages(prev => [...prev, { role: 'assistant', content: res.success && res.data ? res.data.reply : `Ошибка: ${res.error}` }])
    setLoading(false)
  }, [taskId, messages, loading])

  const requestHint = useCallback(async (level: 1 | 2 | 3) => {
    if (!taskId || loading) return
    setLoading(true)
    const prev = messages.filter(m => m.role === 'assistant').map(m => m.content).slice(-level)
    const res = await apiFetch<{ hint: string }>('/api/ai/hint', { method: 'POST', body: JSON.stringify({ taskId, level, previousHints: prev }) })
    if (res.success && res.data) setMessages(p => [...p, { role: 'user', content: `Подсказка ${level}` }, { role: 'assistant', content: res.data!.hint }])
    setLoading(false)
  }, [taskId, messages, loading])

  return { messages, loading, sendMessage, resetChat, requestHint }
}

export function useLeaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    apiFetch<LeaderboardEntry[]>('/api/leaderboard').then(res => { if (res.success && res.data) setEntries(res.data); setLoading(false) })
  }, [])
  return { entries, loading }
}

export function useNotifications() {
  const [items,  setItems]  = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const load = useCallback(() => {
    apiFetch<Notification[]>('/api/notifications').then(res => {
      if (res.success && res.data) { setItems(res.data); setUnread(res.data.filter(n => !n.isRead).length) }
    })
  }, [])
  useEffect(() => { load() }, [load])
  const markRead = useCallback(async (ids?: string[]) => { await apiFetch('/api/notifications', { method: 'PATCH', body: JSON.stringify({ ids }) }); load() }, [load])
  return { items, unread, markRead, reload: load }
}

export function useTournaments() {
  const [tours,   setTours]   = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { apiFetch<Tournament[]>('/api/tournaments').then(res => { if (res.success && res.data) setTours(res.data); setLoading(false) }) }, [])
  return { tours, loading }
}

export function useSearch() {
  const [query,   setQuery]   = useState('')
  const [results, setResults] = useState<Pick<TaskPublic, 'id'|'title'|'difficulty'|'subject'|'topic'>[]>([])
  const [loading, setLoading] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()
  const search = useCallback((q: string) => {
    setQuery(q)
    clearTimeout(timerRef.current)
    if (q.length < 2) { setResults([]); return }
    timerRef.current = setTimeout(async () => {
      setLoading(true)
      const res = await apiFetch<typeof results>(`/api/search?q=${encodeURIComponent(q)}`)
      if (res.success && res.data) setResults(res.data)
      setLoading(false)
    }, 300)
  }, [])
  return { query, results, loading, search, clear: () => { setQuery(''); setResults([]) } }
}
