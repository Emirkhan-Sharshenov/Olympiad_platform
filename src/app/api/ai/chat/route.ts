// src/app/api/ai/chat/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { chatWithTutor, ChatMessage } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { message, taskId, history = [] } = body

    if (!message?.trim() || !taskId) {
      return NextResponse.json({ success: false, error: 'message и taskId обязательны' }, { status: 400 })
    }

    // Загружаем задачу
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: {
        id: true, title: true, body: true, difficulty: true,
        subject: { select: { slug: true, nameRu: true } },
        topic:   { select: { name: true } },
      },
    })
    if (!task) return NextResponse.json({ success: false, error: 'Задача не найдена' }, { status: 404 })

    // Получаем ответ от DeepSeek R1
    const { reply } = await chatWithTutor(task, history as ChatMessage[], message.trim())

    // Сохраняем историю если авторизован
    const user = await getCurrentUser(req)
    if (user) {
      await prisma.chatMessage.createMany({
        data: [
          { userId: user.id, taskId, role: 'USER',      content: message },
          { userId: user.id, taskId, role: 'ASSISTANT', content: reply   },
        ],
      })
    }

    return NextResponse.json({ success: true, data: { reply } })

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error('AI chat error:', msg)

    if (msg.includes('OPENROUTER_API_KEY'))
      return NextResponse.json({ success: false, error: 'Настрой OPENROUTER_API_KEY в .env (получи на openrouter.ai)' }, { status: 500 })
    if (msg.includes('rate') || msg.includes('429'))
      return NextResponse.json({ success: false, error: 'Слишком много запросов. Подожди минуту.' }, { status: 429 })
    if (msg.includes('quota') || msg.includes('limit'))
      return NextResponse.json({ success: false, error: 'Исчерпан дневной лимит. Попробуй завтра.' }, { status: 429 })

    return NextResponse.json({ success: false, error: 'Ошибка ИИ: ' + msg }, { status: 500 })
  }
}
