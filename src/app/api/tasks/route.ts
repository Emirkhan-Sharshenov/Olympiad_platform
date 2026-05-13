import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req)
    const { searchParams } = new URL(req.url)
    const subjectSlug = searchParams.get('subject')
    const difficulty  = searchParams.get('difficulty')
    const topicId     = searchParams.get('topicId')
    const page        = parseInt(searchParams.get('page') || '1')
    const limit       = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const skip        = (page - 1) * limit

    let subjectId: string | undefined
    if (subjectSlug) {
      const subj = await prisma.subject.findUnique({ where: { slug: subjectSlug } })
      subjectId = subj?.id
    }

    const where: Record<string, unknown> = { isActive: true }
    if (subjectId)  where.subjectId  = subjectId
    if (difficulty) where.difficulty = difficulty
    if (topicId)    where.topicId    = topicId

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where, skip, take: limit,
        orderBy: [{ difficulty: 'asc' }, { createdAt: 'desc' }],
        select: {
          id: true, title: true, body: true, difficulty: true,
          points: true, source: true, year: true,
          subjectId: true, topicId: true, isVerified: true, viewCount: true,
          subject:   { select: { slug: true, nameRu: true, icon: true, color: true } },
          topic:     { select: { name: true } },
          hints:     { select: { id: true, text: true, order: true }, orderBy: { order: 'asc' } },
          resources: { select: { id: true, title: true, url: true, type: true } },
          _count:    { select: { attempts: true } },
        },
      }),
      prisma.task.count({ where }),
    ])

    let solvedIds = new Set<string>()
    if (user) {
      const solved = await prisma.taskAttempt.findMany({
        where: { userId: user.id, isCorrect: true, taskId: { in: tasks.map(t => t.id) } },
        select: { taskId: true },
      })
      solvedIds = new Set(solved.map(s => s.taskId))
    }

    return NextResponse.json({
      success: true,
      data: tasks.map(t => ({ ...t, isSolved: solvedIds.has(t.id), attemptCount: t._count.attempts, tags: [] })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ success: false, error: 'Ошибка сервера' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req)
    if (!user || (user.role !== 'TEACHER' && user.role !== 'ADMIN'))
      return NextResponse.json({ success: false, error: 'Нет доступа' }, { status: 403 })
    const body = await req.json()
    const task = await prisma.task.create({ data: { ...body, authorId: user.id } })
    return NextResponse.json({ success: true, data: task }, { status: 201 })
  } catch (e) {
    return NextResponse.json({ success: false, error: 'Ошибка' }, { status: 500 })
  }
}
