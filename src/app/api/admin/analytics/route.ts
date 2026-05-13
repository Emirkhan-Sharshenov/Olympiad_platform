import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req)
  if (!user || (user.role !== 'ADMIN' && user.role !== 'TEACHER'))
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })

  const weekAgo    = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const todayStart = new Date(new Date().toISOString().split('T')[0])

  const [totalUsers, totalTasks, totalAttempts, newUsersWeek, activeToday, correctAttempts, topUsers] =
    await Promise.all([
      prisma.user.count(),
      prisma.task.count({ where: { isActive: true } }),
      prisma.taskAttempt.count(),
      prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
      prisma.user.count({ where: { lastActiveAt: { gte: todayStart } } }),
      prisma.taskAttempt.count({ where: { isCorrect: true } }),
      prisma.user.findMany({ orderBy: { xp: 'desc' }, take: 5, select: { id: true, name: true, xp: true, streak: true } }),
    ])

  return NextResponse.json({
    success: true,
    data: {
      totalUsers, totalTasks, totalAttempts, newUsersWeek, activeToday, topUsers,
      solveRate: totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0,
    },
  })
}
