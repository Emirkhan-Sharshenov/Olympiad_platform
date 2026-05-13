// src/app/api/subjects/route.ts
// GET /api/subjects — все предметы с прогрессом пользователя

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req)

    const subjects = await prisma.subject.findMany({
      orderBy: { order: 'asc' },
      include: {
        topics: { orderBy: { order: 'asc' } },
        _count: { select: { tasks: true } },
      },
    })

    // Прогресс пользователя
    let progressMap = new Map<string, { tasksSolved: number; tasksTotal: number }>()
    if (user) {
      const progress = await prisma.userProgress.findMany({
        where: { userId: user.id },
        select: { subjectId: true, tasksSolved: true, tasksTotal: true },
      })
      progressMap = new Map(progress.map(p => [p.subjectId, p]))
    }

    const result = subjects.map(s => {
      const prog = progressMap.get(s.id)
      const total = s._count.tasks
      const solved = prog?.tasksSolved || 0

      return {
        id: s.id,
        slug: s.slug,
        name: s.name,
        nameRu: s.nameRu,
        icon: s.icon,
        description: s.description,
        color: s.color,
        order: s.order,
        totalTasks: total,
        solvedTasks: solved,
        progressPercent: total > 0 ? Math.round((solved / total) * 100) : 0,
        topics: s.topics.map(t => ({ id: t.id, name: t.name, order: t.order })),
      }
    })

    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    console.error('Subjects error:', error)
    return NextResponse.json({ success: false, error: 'Ошибка сервера' }, { status: 500 })
  }
}
