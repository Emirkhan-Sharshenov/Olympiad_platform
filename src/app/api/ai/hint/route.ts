// src/app/api/ai/hint/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { generateHint } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { taskId, level = 1, previousHints = [] } = await req.json()

    if (!taskId) return NextResponse.json({ success: false, error: 'taskId обязателен' }, { status: 400 })

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: {
        title: true, body: true, difficulty: true,
        subject: { select: { slug: true, nameRu: true } },
        topic:   { select: { name: true } },
      },
    })
    if (!task) return NextResponse.json({ success: false, error: 'Задача не найдена' }, { status: 404 })

    const hint = await generateHint(task, level as 1|2|3, previousHints)
    return NextResponse.json({ success: true, data: { hint } })

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error('AI hint error:', msg)
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
