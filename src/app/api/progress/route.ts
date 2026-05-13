import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req)
  if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  const [progress, attempts, rank] = await Promise.all([
    prisma.userProgress.findMany({ where: { userId: user.id }, include: { subject: { select: { nameRu: true, icon: true, slug: true } } } }),
    prisma.taskAttempt.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 20, include: { task: { select: { title: true, difficulty: true, subject: { select: { nameRu: true, icon: true } } } } } }),
    prisma.user.count({ where: { xp: { gt: user.xp } } }),
  ])
  const totalSolved   = await prisma.taskAttempt.count({ where: { userId: user.id, isCorrect: true } })
  const totalAttempts = await prisma.taskAttempt.count({ where: { userId: user.id } })
  return NextResponse.json({ success: true, data: { progress, recentAttempts: attempts, stats: { totalSolved, totalAttempts, accuracy: totalAttempts > 0 ? Math.round(totalSolved/totalAttempts*100) : 0, rank: rank+1 } } })
}
