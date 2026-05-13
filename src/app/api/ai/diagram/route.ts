import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { generateDiagram } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { taskId } = await req.json()
    if (!taskId) return NextResponse.json({ success: false, error: 'taskId обязателен' }, { status: 400 })

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { title: true, body: true, subject: { select: { slug: true, nameRu: true } } },
    })
    if (!task) return NextResponse.json({ success: false, error: 'Задача не найдена' }, { status: 404 })

    const svg = await generateDiagram(task)
    return NextResponse.json({ success: true, data: { svg } })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
