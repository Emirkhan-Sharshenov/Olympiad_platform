'use client'
import { useState, useRef, useEffect } from 'react'

interface Message { role: 'user' | 'assistant'; content: string }

interface Props { taskId: string | null }

function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

const QUICK = [
  'Объясни подробно',
  'Дай маленькую подсказку',
  'Покажи решение шаг за шагом',
  'Где я ошибаюсь?',
]

const s: Record<string, React.CSSProperties> = {
  panel:   { display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--c-surface)', overflow: 'hidden' },
  header:  { display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderBottom: '0.5px solid var(--c-border)', background: 'var(--c-card)', flexShrink: 0 },
  avatar:  { width: 30, height: 30, borderRadius: '50%', background: 'var(--c-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 },
  name:    { fontSize: 13, fontWeight: 500 },
  status:  { fontSize: 11 },
  chips:   { display: 'flex', gap: 5, flexWrap: 'wrap', padding: '8px 10px', borderBottom: '0.5px solid var(--c-border)', background: 'var(--c-card)', flexShrink: 0 },
  chip:    { fontSize: 11, padding: '4px 9px', borderRadius: 999, border: '0.5px solid var(--c-border)', background: 'none', cursor: 'pointer', color: 'var(--c-muted)', fontFamily: 'var(--font-main)' },
  msgs:    { flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 },
  msgAi:   { background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 10, padding: '10px 12px', fontSize: 13, lineHeight: 1.65, color: 'var(--c-ink)' },
  msgUser: { background: 'var(--c-accent)', borderRadius: 10, padding: '10px 12px', fontSize: 13, lineHeight: 1.65, color: '#fff', alignSelf: 'flex-end' },
  msgLbl:  { fontSize: 10, color: 'var(--c-muted)', marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px' },
  typing:  { display: 'flex', gap: 4, alignItems: 'center', padding: '10px 12px', background: 'var(--c-card)', border: '0.5px solid var(--c-border)', borderRadius: 10, width: 'fit-content' },
  dot:     { width: 6, height: 6, borderRadius: '50%', background: 'var(--c-muted)' },
  inputRow:{ display: 'flex', gap: 6, padding: 10, borderTop: '0.5px solid var(--c-border)', background: 'var(--c-card)', flexShrink: 0 },
  input:   { flex: 1, height: 36, border: '0.5px solid var(--c-border)', borderRadius: 8, padding: '0 10px', fontSize: 13, fontFamily: 'var(--font-main)', background: 'var(--c-surface)', color: 'var(--c-ink)', outline: 'none' },
  send:    { width: 36, height: 36, background: 'var(--c-accent)', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#fff', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' },
}

export default function ChatPanel({ taskId }: Props) {
  const [messages,  setMessages]  = useState<Message[]>([])
  const [input,     setInput]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const dotAnim   = useRef<ReturnType<typeof setInterval>>()
  const [dotIdx,  setDotIdx]  = useState(0)

  // Reset when task changes
  useEffect(() => { setMessages([]); setInput('') }, [taskId])

  // Scroll to bottom
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  // Dot animation
  useEffect(() => {
    if (loading) { dotAnim.current = setInterval(() => setDotIdx(i => (i+1)%3), 400) }
    else         { clearInterval(dotAnim.current); setDotIdx(0) }
    return () => clearInterval(dotAnim.current)
  }, [loading])

  const send = async (text: string) => {
    if (!taskId || !text.trim() || loading) return
    const userMsg = { role: 'user' as const, content: text.trim() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const token = getToken()
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: text.trim(),
          taskId,
          history: messages,
        }),
      })
      const data = await res.json()
      if (data.success && data.data?.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.data.reply }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `Ошибка: ${data.error || 'Нет ответа от ИИ'}` }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Ошибка соединения. Проверь интернет.' }])
    }
    setLoading(false)
  }

  const isOnline = !loading
  const statusColor = isOnline ? 'var(--c-accent)' : 'var(--c-gold)'

  return (
    <div style={s.panel}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.avatar}>🤖</div>
        <div>
          <div style={s.name}>Наставник Лукас</div>
          <div style={{ ...s.status, color: statusColor }}>
            {loading ? '● думает...' : '● онлайн'}
          </div>
        </div>
      </div>

      {/* Quick asks */}
      <div style={s.chips}>
        {QUICK.map(q => (
          <button
            key={q}
            style={s.chip}
            onClick={() => send(q)}
            disabled={loading || !taskId}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={s.msgs}>
        {messages.length === 0 && (
          <div style={s.msgAi}>
            <div style={s.msgLbl}>Наставник Лукас</div>
            Привет! Задай любой вопрос по задаче — объясню через примеры, шаги или с нуля 🎯
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} style={m.role === 'user' ? s.msgUser : s.msgAi}>
            {m.role === 'assistant' && <div style={s.msgLbl}>Наставник Лукас</div>}
            <div dangerouslySetInnerHTML={{ __html: m.content.replace(/\n/g, '<br/>') }} />
          </div>
        ))}

        {loading && (
          <div style={s.typing}>
            {[0,1,2].map(i => (
              <div key={i} style={{ ...s.dot, opacity: dotIdx === i ? 1 : 0.2, transition: 'opacity 0.2s' }} />
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={s.inputRow}>
        <input
          style={s.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send(input)}
          placeholder={taskId ? 'Спроси по задаче...' : 'Выберите задачу слева'}
          disabled={!taskId || loading}
        />
        <button
          style={{ ...s.send, opacity: !taskId || loading || !input.trim() ? 0.4 : 1 }}
          onClick={() => send(input)}
          disabled={!taskId || loading || !input.trim()}
        >
          ↑
        </button>
      </div>
    </div>
  )
}
