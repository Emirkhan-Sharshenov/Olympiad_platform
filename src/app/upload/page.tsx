'use client'
import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'

function getToken() { return typeof window !== 'undefined' ? localStorage.getItem('token') : null }

const DIFF_STYLE: Record<string, React.CSSProperties> = {
  EASY:     { background: '#E1F5EE', color: '#085041' },
  MEDIUM:   { background: '#FAEEDA', color: '#633806' },
  HARD:     { background: '#FCEBEB', color: '#A32D2D' },
  OLYMPIAD: { background: '#EEEDFE', color: '#534AB7' },
}
const DIFF_LABEL: Record<string, string> = { EASY:'Лёгкая', MEDIUM:'Средняя', HARD:'Сложная', OLYMPIAD:'Олимпийский' }

interface SimilarTask { title: string; body: string; difficulty: string; answer: string; explanation: string; points: number }
interface Result {
  classification: { subject: string; topic: string; difficulty: string; title: string; points: number }
  solution: string
  hints: string[]
  similarTasks: SimilarTask[]
  savedTaskId: string | null
  savedSimilarCount: number
  isSaved: boolean
}

export default function UploadPage() {
  const router  = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [taskText,  setTaskText]  = useState('')
  const [loading,   setLoading]   = useState(false)
  const [result,    setResult]    = useState<Result | null>(null)
  const [error,     setError]     = useState('')
  const [step,      setStep]      = useState(0)
  const [dragging,  setDragging]  = useState(false)
  const [activeTab, setActiveTab] = useState<'solution'|'similar'|'hints'>('solution')
  const [expandedSimilar, setExpandedSimilar] = useState<number | null>(null)

  const STEPS = ['📋 Анализ задачи...', '🧠 Решаю задачу...', '✨ Генерирую похожие...', '💡 Создаю подсказки...', '💾 Сохраняю в базу...']

  // ── File handling ──────────────────────────────────────
  const handleFile = useCallback((file: File) => {
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader()
      reader.onload = e => setTaskText(e.target?.result as string || '')
      reader.readAsText(file)
    } else if (file.type === 'application/pdf') {
      setError('PDF загружен. Текст из PDF нужно скопировать вручную — вставьте его в поле ниже.')
    } else {
      const reader = new FileReader()
      reader.onload = e => setTaskText(e.target?.result as string || '')
      reader.readAsText(file)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  // ── Submit ─────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!taskText.trim()) { setError('Введите текст задачи'); return }
    setLoading(true); setError(''); setResult(null); setStep(0)

    // Simulate step progress
    const stepTimer = setInterval(() => {
      setStep(s => s < STEPS.length - 1 ? s + 1 : s)
    }, 1800)

    try {
      const token = getToken()
      const res = await fetch('/api/ai/solve-custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ taskText }),
      })
      const data = await res.json()
      if (data.success) {
        setResult(data.data)
        setActiveTab('solution')
      } else {
        setError(data.error || 'Ошибка ИИ')
      }
    } catch { setError('Ошибка соединения') }

    clearInterval(stepTimer)
    setStep(STEPS.length - 1)
    setLoading(false)
  }

  const handleReset = () => { setTaskText(''); setResult(null); setError(''); setStep(0) }

  // ── Styles ─────────────────────────────────────────────
  const s = {
    page:     { display:'flex', height:'100vh', overflow:'hidden', fontFamily:'var(--font-main)' } as React.CSSProperties,
    sidebar:  { width:56, background:'var(--c-card)', borderRight:'0.5px solid var(--c-border)', display:'flex', flexDirection:'column' as const, alignItems:'center', padding:'14px 0', gap:4 },
    navBtn:   { width:40, height:40, border:'none', borderRadius:8, background:'none', cursor:'pointer', fontSize:18, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--c-muted)' } as React.CSSProperties,
    main:     { flex:1, overflowY:'auto' as const, background:'var(--c-bg)' },
    inner:    { maxWidth:860, margin:'0 auto', padding:'28px 24px', display:'flex', flexDirection:'column' as const, gap:20 },
    heading:  { fontFamily:'var(--font-head)', fontSize:24, fontWeight:700, marginBottom:4 } as React.CSSProperties,
    sub:      { fontSize:14, color:'var(--c-muted)' } as React.CSSProperties,
    card:     { background:'var(--c-card)', border:'0.5px solid var(--c-border)', borderRadius:16, padding:'20px 24px' } as React.CSSProperties,
    dropzone: { border:'2px dashed var(--c-border)', borderRadius:12, padding:'24px', textAlign:'center' as const, cursor:'pointer', transition:'all 0.15s', marginBottom:16 } as React.CSSProperties,
    textarea: { width:'100%', minHeight:160, padding:'12px 14px', border:'0.5px solid var(--c-border)', borderRadius:10, fontSize:14, fontFamily:'var(--font-main)', background:'var(--c-surface)', color:'var(--c-ink)', outline:'none', resize:'vertical' as const, lineHeight:1.65 } as React.CSSProperties,
    btnPrimary:{ height:44, padding:'0 24px', background:'var(--c-accent)', color:'#fff', border:'none', borderRadius:10, fontSize:15, fontWeight:600, cursor:'pointer', fontFamily:'var(--font-main)', display:'flex', alignItems:'center', gap:8 } as React.CSSProperties,
    btnGhost: { height:36, padding:'0 16px', background:'none', color:'var(--c-muted)', border:'0.5px solid var(--c-border)', borderRadius:8, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)' } as React.CSSProperties,
  }

  return (
    <div style={s.page}>
      {/* Mini sidebar */}
      <div style={s.sidebar}>
        <div style={{ fontFamily:'var(--font-head)', fontSize:11, color:'var(--c-accent)', fontWeight:700, marginBottom:8 }}>⟡</div>
        {[['🏠','/home'],['✏️','/practice'],['🏆','/leaderboard'],['👤','/profile']].map(([icon,href]) => (
          <button key={href} style={s.navBtn} onClick={() => router.push(href)} title={href}>{icon}</button>
        ))}
      </div>

      <div style={s.main}>
        <div style={s.inner}>

          {/* Header */}
          <div>
            <div style={s.heading}>🧠 Загрузить свою задачу</div>
            <div style={s.sub}>ИИ-агент решит задачу, создаст подсказки и сгенерирует похожие задачи автоматически</div>
          </div>

          {!result ? (
            <div style={s.card}>
              {/* Dropzone */}
              <div
                style={{ ...s.dropzone, borderColor: dragging ? 'var(--c-accent)' : 'var(--c-border)', background: dragging ? 'var(--c-accent-bg)' : 'transparent' }}
                onDragOver={e => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
              >
                <div style={{ fontSize:32, marginBottom:8 }}>📂</div>
                <div style={{ fontSize:14, fontWeight:500, marginBottom:4 }}>Перетащи файл или нажми</div>
                <div style={{ fontSize:12, color:'var(--c-muted)' }}>Поддерживаются .txt файлы с условием задачи</div>
                <input ref={fileRef} type="file" accept=".txt,.text" style={{ display:'none' }} onChange={e => { const f=e.target.files?.[0]; if(f) handleFile(f) }} />
              </div>

              {/* Divider */}
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
                <div style={{ flex:1, height:'0.5px', background:'var(--c-border)' }} />
                <span style={{ fontSize:12, color:'var(--c-muted)' }}>или напиши вручную</span>
                <div style={{ flex:1, height:'0.5px', background:'var(--c-border)' }} />
              </div>

              {/* Text area */}
              <div style={{ marginBottom:8, fontSize:12, fontWeight:500, color:'var(--c-muted)' }}>Условие задачи</div>
              <textarea
                style={s.textarea}
                value={taskText}
                onChange={e => setTaskText(e.target.value)}
                placeholder="Например:&#10;Найдите все простые числа p, q такие что p² + q² = r² для некоторого простого r.&#10;&#10;Или вставьте задачу с ЕГЭ, ВсОШ, IPhO, ICPC — ИИ сам разберётся с предметом и сложностью."
              />

              {/* Examples */}
              <div style={{ marginBottom:16, display:'flex', gap:8, flexWrap:'wrap' as const }}>
                {[
                  { label:'📐 Математика', text:'Докажите, что для любых натуральных n выражение n⁷ - n делится на 42.' },
                  { label:'⚛️ Физика', text:'Два шара массами m₁=2 кг и m₂=3 кг движутся навстречу друг другу со скоростями v₁=4 м/с и v₂=2 м/с. Найдите скорость после абсолютно неупругого удара.' },
                  { label:'💻 Информатика', text:'Дан массив из n целых чисел. Найдите максимальную сумму подмассива (задача Кадана).' },
                ].map(ex => (
                  <button key={ex.label} onClick={() => setTaskText(ex.text)} style={{ ...s.btnGhost, fontSize:12 }}>{ex.label}</button>
                ))}
              </div>

              {error && <div style={{ padding:'10px 14px', background:'var(--c-red-bg)', color:'var(--c-red)', borderRadius:8, fontSize:13, marginBottom:16 }}>{error}</div>}

              {/* Loading state */}
              {loading && (
                <div style={{ padding:'20px', background:'var(--c-surface)', borderRadius:10, marginBottom:16 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                    <div style={{ width:20, height:20, border:'2px solid var(--c-accent)', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
                    <div style={{ fontSize:14, fontWeight:500 }}>{STEPS[step]}</div>
                  </div>
                  <div style={{ display:'flex', gap:4 }}>
                    {STEPS.map((_, i) => (
                      <div key={i} style={{ flex:1, height:3, borderRadius:99, background: i <= step ? 'var(--c-accent)' : 'var(--c-border)', transition:'background 0.3s' }} />
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display:'flex', gap:10 }}>
                <button
                  style={{ ...s.btnPrimary, opacity: loading || !taskText.trim() ? 0.5 : 1 }}
                  onClick={handleSubmit} disabled={loading || !taskText.trim()}>
                  {loading ? '⏳ Агент работает...' : '🚀 Запустить ИИ-агента'}
                </button>
                {taskText && <button style={s.btnGhost} onClick={() => setTaskText('')}>Очистить</button>}
              </div>
            </div>
          ) : (
            /* ── RESULTS ─────────────────────────────────────── */
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

              {/* Classification badge */}
              <div style={{ ...s.card, display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' as const }}>
                <div>
                  <div style={{ fontSize:11, color:'var(--c-muted)', marginBottom:4, fontWeight:600, letterSpacing:'0.5px', textTransform:'uppercase' as const }}>Задача распознана</div>
                  <div style={{ fontFamily:'var(--font-head)', fontSize:16, fontWeight:700 }}>{result.classification.title}</div>
                </div>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' as const, marginLeft:'auto' }}>
                  <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:999, ...DIFF_STYLE[result.classification.difficulty] }}>{DIFF_LABEL[result.classification.difficulty]}</span>
                  <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:999, background:'var(--c-surface)', color:'var(--c-ink)' }}>📚 {result.classification.topic}</span>
                  <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:999, background:'var(--c-gold-bg)', color:'var(--c-gold-text)' }}>⭐ +{result.classification.points} XP</span>
                </div>
                {result.isSaved && (
                  <div style={{ fontSize:12, color:'var(--c-accent-text)', background:'var(--c-accent-bg)', padding:'6px 12px', borderRadius:8 }}>
                    ✓ Сохранено в базу вместе с {result.savedSimilarCount} похожими задачами
                  </div>
                )}
              </div>

              {/* Tabs */}
              <div style={{ display:'flex', gap:4 }}>
                {([['solution','🧠 Решение'],['similar',`✨ Похожие задачи (${result.similarTasks.length})`],['hints',`💡 Подсказки (${result.hints.length})`]] as const).map(([tab, label]) => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    style={{ height:38, padding:'0 16px', border:'0.5px solid var(--c-border)', borderRadius:10, background: activeTab===tab?'var(--c-accent-bg)':'none', color: activeTab===tab?'var(--c-accent-text)':'var(--c-muted)', borderColor: activeTab===tab?'var(--c-accent)':undefined, fontWeight: activeTab===tab?600:400, fontSize:13, cursor:'pointer', fontFamily:'var(--font-main)' }}>
                    {label}
                  </button>
                ))}
              </div>

              {/* Solution tab */}
              {activeTab === 'solution' && (
                <div style={s.card}>
                  <div style={{ fontSize:12, fontWeight:600, color:'var(--c-purple)', marginBottom:12, display:'flex', alignItems:'center', gap:6 }}>
                    <span style={{ fontSize:16 }}>🤖</span> Решение от ИИ-наставника
                  </div>
                  <div style={{ fontSize:14, lineHeight:1.85, whiteSpace:'pre-wrap' as const, color:'var(--c-ink)' }}>{result.solution}</div>
                </div>
              )}

              {/* Similar tasks tab */}
              {activeTab === 'similar' && (
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {result.similarTasks.map((task, i) => (
                    <div key={i} style={{ ...s.card, cursor:'pointer' }} onClick={() => setExpandedSimilar(expandedSimilar===i ? null : i)}>
                      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom: expandedSimilar===i ? 12 : 0 }}>
                        <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:999, ...DIFF_STYLE[task.difficulty] }}>{DIFF_LABEL[task.difficulty]}</span>
                        <div style={{ fontFamily:'var(--font-head)', fontSize:14, fontWeight:600, flex:1 }}>{task.title}</div>
                        <span style={{ fontSize:12, color:'var(--c-muted)' }}>+{task.points} XP</span>
                        <span style={{ fontSize:12, color:'var(--c-muted)' }}>{expandedSimilar===i?'▲':'▼'}</span>
                      </div>
                      {expandedSimilar === i && (
                        <div>
                          <div style={{ fontSize:14, lineHeight:1.75, marginBottom:12, color:'var(--c-ink)' }} dangerouslySetInnerHTML={{ __html: task.body }} />
                          <details style={{ border:'0.5px solid var(--c-border)', borderRadius:8, overflow:'hidden' }}>
                            <summary style={{ padding:'8px 12px', cursor:'pointer', fontSize:13, color:'var(--c-muted)', listStyle:'none' }}>✅ Показать ответ и разбор</summary>
                            <div style={{ padding:'12px 14px', background:'var(--c-accent-bg)', borderTop:'0.5px solid var(--c-border)' }}>
                              <div style={{ fontSize:13, fontWeight:600, color:'var(--c-accent-text)', marginBottom:6 }}>Ответ: {task.answer}</div>
                              <div style={{ fontSize:13, lineHeight:1.65, color:'var(--c-ink)' }}>{task.explanation}</div>
                            </div>
                          </details>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Hints tab */}
              {activeTab === 'hints' && (
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {result.hints.map((hint, i) => (
                    <div key={i} style={{ ...s.card, borderLeft:'3px solid var(--c-accent)' }}>
                      <div style={{ fontSize:12, fontWeight:600, color:'var(--c-accent-text)', marginBottom:6 }}>💡 Подсказка {i+1} {i===0?'(лёгкая)':i===1?'(средняя)':'(детальная)'}</div>
                      <div style={{ fontSize:14, lineHeight:1.7 }}>{hint}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div style={{ display:'flex', gap:10, flexWrap:'wrap' as const }}>
                <button onClick={handleReset} style={s.btnPrimary}>📤 Загрузить ещё задачу</button>
                <button onClick={() => router.push('/practice')} style={s.btnGhost}>✏️ К задачам</button>
                {result.isSaved && (
                  <button onClick={() => router.push('/practice')} style={{ ...s.btnGhost, color:'var(--c-accent-text)', borderColor:'var(--c-accent)' }}>
                    ✓ Смотреть сохранённые задачи
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
