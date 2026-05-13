// src/app/api/users/me/route.ts
// GET — профиль текущего пользователя

import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req)
    if (!user) {
      return NextResponse.json({ success: false, error: 'Не авторизован' }, { status: 401 })
    }

    const [fullUser, solvedCount, totalAttempts, achievements] = await Promise.all([
      prisma.user.findUnique({
        where: { id: user.id },
        select: { id: true, name: true, email: true, avatar: true, role: true, xp: true, streak: true, createdAt: true },
      }),
      prisma.taskAttempt.count({ where: { userId: user.id, isCorrect: true } }),
      prisma.taskAttempt.count({ where: { userId: user.id } }),
      prisma.userAchievement.findMany({
        where: { userId: user.id },
        include: { achievement: true },
        orderBy: { earnedAt: 'desc' },
      }),
    ])

    // Ранг пользователя
    const rank = await prisma.user.count({
      where: { xp: { gt: fullUser!.xp } },
    })

    return NextResponse.json({
      success: true,
      data: {
        ...fullUser,
        stats: {
          totalSolved: solvedCount,
          totalAttempts,
          accuracy: totalAttempts > 0 ? Math.round((solvedCount / totalAttempts) * 100) : 0,
          rank: rank + 1,
        },
        achievements: achievements.map(ua => ({
          ...ua.achievement,
          earnedAt: ua.earnedAt,
        })),
      },
    })
  } catch (error) {
    console.error('Profile error:', error)
    return NextResponse.json({ success: false, error: 'Ошибка сервера' }, { status: 500 })
  }
}

// PATCH — обновить профиль
export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser(req)
    if (!user) {
      return NextResponse.json({ success: false, error: 'Не авторизован' }, { status: 401 })
    }

    const { name, avatar } = await req.json()
    const update: Record<string, string> = {}
    if (name)   update.name   = name
    if (avatar) update.avatar = avatar

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: update,
      select: { id: true, name: true, email: true, avatar: true },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('Profile PATCH error:', error)
    return NextResponse.json({ success: false, error: 'Ошибка сервера' }, { status: 500 })
  }
}
