// src/app/api/leaderboard/route.ts
// GET /api/leaderboard?limit=20

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req)
    const { searchParams } = new URL(req.url)
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)

    const users = await prisma.user.findMany({
      orderBy: { xp: 'desc' },
      take: limit,
      select: {
        id: true, name: true, avatar: true, xp: true, streak: true,
        _count: { select: { attempts: true } },
      },
    })

    // Считаем решённые задачи для каждого
    const solvedCounts = await prisma.taskAttempt.groupBy({
      by: ['userId'],
      where: {
        userId: { in: users.map(u => u.id) },
        isCorrect: true,
      },
      _count: true,
    })
    const solvedMap = new Map(solvedCounts.map(s => [s.userId, s._count]))

    const result = users.map((u, index) => ({
      rank: index + 1,
      userId: u.id,
      name: u.name,
      avatar: u.avatar,
      xp: u.xp,
      streak: u.streak,
      solvedCount: solvedMap.get(u.id) || 0,
      isCurrentUser: u.id === user?.id,
    }))

    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    console.error('Leaderboard error:', error)
    return NextResponse.json({ success: false, error: 'Ошибка сервера' }, { status: 500 })
  }
}
