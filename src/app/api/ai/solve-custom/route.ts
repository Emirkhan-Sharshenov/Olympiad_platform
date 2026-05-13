import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

const MODEL    = 'llama-3.3-70b-versatile'
const BASE_URL = 'https://api.groq.com/openai/v1/chat/completions'

async function callGroq(system: string, user: string, maxTokens = 2000): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey || apiKey === 'your-groq-api-key-here')
    throw new Error('GROQ_API_KEY не настроен в .env')

  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL, max_tokens: maxTokens, temperature: 0.7,
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    }),
  })
  if (!res.ok) {
    const e = await res.json().catch(() => ({}))
    throw new Error(e?.error?.message || `HTTP ${res.status}`)
  }
  const data = await res.json()
  return data.choices?.[0]?.message?.content?.trim() || ''
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req)
    const body = await req.json()
    const { taskText } = body

    if (!taskText?.trim())
      return NextResponse.json({ success: false, error: 'Текст задачи обязателен' }, { status: 400 })

    // ── Шаг 1: Классифицируем задачу ────────────────────────────────
    const classifyRaw = await callGroq(
      `Ты эксперт по олимпиадным задачам. Анализируй и возвращай ТОЛЬКО JSON без markdown.`,
      `Проанализируй задачу. Верни JSON:
{"subject":"math|physics|cs|chemistry","topic":"тема на русском","difficulty":"EASY|MEDIUM|HARD|OLYMPIAD","title":"название до 60 символов","points":50}

Задача: ${taskText}`, 300
    )
    let cls = { subject: 'math', topic: 'Алгебра', difficulty: 'MEDIUM', title: 'Пользовательская задача', points: 50 }
    try {
      const m = classifyRaw.replace(/```json|```/g,'').trim().match(/\{[\s\S]*\}/)
      if (m) cls = { ...cls, ...JSON.parse(m[0]) }
    } catch {}

    // ── Шаг 2: Решаем задачу ────────────────────────────────────────
    const solution = await callGroq(
      `Ты опытный учитель олимпиадных задач. Решай подробно и понятно на русском языке. Используй: ², √, ≥, ∈, ⟹`,
      `Реши эту задачу подробно шаг за шагом:

${taskText}

Формат:
📋 АНАЛИЗ УСЛОВИЯ
(что дано, что найти)

💡 КЛЮЧЕВАЯ ИДЕЯ
(главная мысль решения)

📝 РЕШЕНИЕ
Шаг 1: ...
Шаг 2: ...
...

✅ ОТВЕТ
(финальный ответ)

🔍 ПРОВЕРКА
(если возможна)`, 2000
    )

    // ── Шаг 3: Генерируем похожие задачи ────────────────────────────
    const similarRaw = await callGroq(
      `Ты составитель олимпиадных задач. Создавай оригинальные задачи. Возвращай ТОЛЬКО JSON без markdown.`,
      `На основе этой задачи создай 3 похожие задачи разной сложности (лёгкая, средняя, сложная).

Исходная задача: ${taskText}
Предмет: ${cls.subject}, Тема: ${cls.topic}

Верни JSON:
{"tasks":[
  {"title":"название","body":"условие (можно HTML: <code>формула</code>)","difficulty":"EASY","answer":"краткий ответ","explanation":"разбор","points":30},
  {"title":"название","body":"условие","difficulty":"MEDIUM","answer":"ответ","explanation":"разбор","points":60},
  {"title":"название","body":"условие","difficulty":"HARD","answer":"ответ","explanation":"разбор","points":100}
]}`, 2000
    )

    let similarTasks: { title:string; body:string; difficulty:string; answer:string; explanation:string; points:number }[] = []
    try {
      const m = similarRaw.replace(/```json|```/g,'').trim().match(/\{[\s\S]*\}/)
      if (m) similarTasks = JSON.parse(m[0]).tasks || []
    } catch {}

    // ── Шаг 4: Генерируем подсказки к исходной задаче ───────────────
    const hintsRaw = await callGroq(
      `Ты педагог. Создавай подсказки от простой к сложной. Возвращай ТОЛЬКО JSON без markdown.`,
      `Создай 3 подсказки для задачи (от простой к детальной):
Задача: ${taskText}
Верни JSON: {"hints":["подсказка 1","подсказка 2","подсказка 3"]}`, 400
    )
    let hints: string[] = []
    try {
      const m = hintsRaw.replace(/```json|```/g,'').trim().match(/\{[\s\S]*\}/)
      if (m) hints = JSON.parse(m[0]).hints || []
    } catch {}

    // ── Шаг 5: Сохраняем в БД если авторизован ──────────────────────
    let savedTaskId: string | null = null
    let savedSimilarCount = 0

    if (user) {
      const subjectDb = await prisma.subject.findUnique({ where: { slug: cls.subject } })
        || await prisma.subject.findFirst()
      const topicDb = subjectDb
        ? await prisma.topic.findFirst({ where: { subjectId: subjectDb.id, name: { contains: cls.topic.split(' ')[0] } } })
        : null

      if (subjectDb) {
        const saved = await prisma.task.create({
          data: {
            title: cls.title,
            body: taskText.replace(/\n/g, '<br/>'),
            difficulty: cls.difficulty,
            answer: 'см. решение ИИ',
            explanation: solution,
            points: cls.points,
            source: 'Загружено пользователем',
            subjectId: subjectDb.id,
            topicId: topicDb?.id,
            authorId: user.id,
            isVerified: false,
            isActive: true,
          },
        })
        savedTaskId = saved.id

        // Подсказки
        for (let i = 0; i < hints.length; i++) {
          await prisma.hint.create({ data: { taskId: saved.id, text: hints[i], order: i + 1 } })
        }

        // Похожие задачи
        for (const t of similarTasks) {
          await prisma.task.create({
            data: {
              title: t.title || 'Похожая задача',
              body: t.body || '',
              difficulty: t.difficulty || 'MEDIUM',
              answer: t.answer || '',
              explanation: t.explanation || '',
              points: t.points || 50,
              source: 'Сгенерировано ИИ',
              subjectId: subjectDb.id,
              topicId: topicDb?.id,
              authorId: user.id,
              isVerified: false,
              isActive: true,
            },
          })
          savedSimilarCount++
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        classification: cls,
        solution,
        hints,
        similarTasks,
        savedTaskId,
        savedSimilarCount,
        isSaved: !!savedTaskId,
      },
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('solve-custom error:', msg)
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
