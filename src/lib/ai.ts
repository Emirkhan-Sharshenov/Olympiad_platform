// src/lib/ai.ts
// Groq API — бесплатно, очень быстро, стабильно
// Ключ: console.groq.com -> API Keys -> Create API Key (бесплатно)

export interface ChatMessage { role: 'user' | 'assistant'; content: string }

// Бесплатные модели Groq (очень быстрые)
const MODEL   = 'llama-3.3-70b-versatile'
const BASE_URL = 'https://api.groq.com/openai/v1/chat/completions'

async function callGroq(
  systemPrompt: string,
  messages: ChatMessage[],
  userMessage: string,
  maxTokens = 1024
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY

  if (!apiKey || apiKey === 'your-groq-key-here' || apiKey.length < 10) {
    throw new Error('GROQ_API_KEY не настроен в .env (получи на console.groq.com)')
  }

  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
        { role: 'user', content: userMessage },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `HTTP ${response.status}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content || ''
  if (!content) throw new Error('Пустой ответ от модели')
  return content.trim()
}

function buildSystemPrompt(task: {
  title: string; body: string; difficulty: string
  subject: { nameRu: string; slug: string }
  topic?: { name: string } | null
}): string {
  const diffMap: Record<string, string> = {
    EASY: 'школьный уровень',
    MEDIUM: 'муниципальная/региональная олимпиада',
    HARD: 'всероссийский уровень',
    OLYMPIAD: 'международный уровень (IMO, IPhO, ICPC)',
  }
  return `Ты — ИИ-наставник платформы OlympIQ. Помогаешь школьникам готовиться к олимпиадам.

ТЕКУЩАЯ ЗАДАЧА:
Название: ${task.title}
Предмет: ${task.subject.nameRu}
Тема: ${task.topic?.name ?? 'не указана'}
Уровень: ${diffMap[task.difficulty] ?? task.difficulty}
Условие: ${task.body.replace(/<[^>]+>/g, '').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')}

ПРАВИЛА:
- Не давай полное решение сразу — направляй наводящими вопросами
- Если просят подсказку — дай небольшую
- Если прямо просят полное решение — дай его с объяснением каждого шага
- ВСЕГДА отвечай только на русском языке
- Пиши кратко (3-5 предложений) если не просят подробно`
}

export async function chatWithTutor(
  task: { title: string; body: string; difficulty: string; subject: { nameRu: string; slug: string }; topic?: { name: string } | null },
  history: ChatMessage[],
  userMessage: string
): Promise<{ reply: string; tokens: number }> {
  const reply = await callGroq(buildSystemPrompt(task), history, userMessage)
  return { reply, tokens: 0 }
}

export async function generateHint(
  task: { title: string; body: string; difficulty: string; subject: { nameRu: string; slug: string }; topic?: { name: string } | null },
  level: 1 | 2 | 3,
  previousHints: string[]
): Promise<string> {
  const prompts: Record<number, string> = {
    1: 'Дай маленькую подсказку — только направление мысли, 1-2 предложения.',
    2: 'Дай подсказку среднего уровня — объясни ключевую идею, 3-4 предложения.',
    3: 'Дай подробную подсказку — объясни метод пошагово.',
  }
  const prev = previousHints.length > 0 ? `\nУже выданные подсказки (не повторяй):\n${previousHints.map((h,i)=>`${i+1}. ${h}`).join('\n')}` : ''
  return callGroq(buildSystemPrompt(task) + prev, [], prompts[level], 512)
}

export async function checkFreeformAnswer(
  task: { title: string; body: string; answer: string },
  studentAnswer: string
): Promise<{ isCorrect: boolean; feedback: string; score: number }> {
  const prompt = `Задача: ${task.body.replace(/<[^>]+>/g,'')}
Эталонный ответ: ${task.answer}
Ответ ученика: "${studentAnswer}"
Верни ТОЛЬКО JSON без markdown: {"isCorrect": true/false, "score": 0-100, "feedback": "1-2 предложения на русском"}`
  try {
    const raw = await callGroq('Ты проверяющий задач. Отвечай только JSON.', [], prompt, 200)
    const match = raw.replace(/```json|```/g,'').trim().match(/\{[\s\S]*\}/)
    if (match) return JSON.parse(match[0])
    return { isCorrect: false, score: 0, feedback: 'Не удалось проверить.' }
  } catch { return { isCorrect: false, score: 0, feedback: 'Ошибка проверки.' } }
}
