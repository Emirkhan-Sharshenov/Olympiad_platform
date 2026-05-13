import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAIAnswer } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { taskId } = await req.json()
    if (!taskId) return NextResponse.json({ success: false, error: 'taskId обязателен' }, { status: 400 })

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { title: true, body: true, difficulty: true, subject: { select: { slug: true, nameRu: true } }, topic: { select: { name: true } } },
    })
    if (!task) return NextResponse.json({ success: false, error: 'Задача не найдена' }, { status: 404 })

    const answer = await getAIAnswer(task)
    return NextResponse.json({ success: true, data: { answer } })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
