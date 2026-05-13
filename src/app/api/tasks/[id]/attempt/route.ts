// src/app/api/tasks/[id]/attempt/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import {
  awardXP, updateStreak, checkAndGrantAchievements,
  updateSubjectProgress, XP_REWARDS, FIRST_SOLVE_BONUS,
} from '@/lib/gamification'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(req)

    const task = await prisma.task.findUnique({
      where: { id: params.id },
      select: {
        id: true, answer: true, difficulty: true,
        explanation: true, points: true, subjectId: true,
      },
    })

    if (!task) {
      return NextResponse.json({ success: false, error: 'Задача не найдена' }, { status: 404 })
    }

    const body = await req.json()
    const answer      = (body.answer || '').trim()
    const timeSpentMs = body.timeSpentMs || 0

    if (!answer) {
      return NextResponse.json({ success: false, error: 'Ответ не указан' }, { status: 400 })
    }

    // Нормализация и проверка ответа
    const normalize = (s: string) =>
      s.toLowerCase().replace(/\s+/g, ' ').trim()

    const isCorrect = normalize(answer).includes(normalize(task.answer))

    // Если пользователь не авторизован — просто возвращаем результат без XP
    if (!user) {
      return NextResponse.json({
        success: true,
        data: {
          isCorrect,
          xpEarned: 0,
          newXp: 0,
          explanation: isCorrect ? task.explanation : null,
          newAchievements: [],
        },
      })
    }

    // Проверяем, решал ли уже
    const prevCorrect = await prisma.taskAttempt.findFirst({
      where: { userId: user.id, taskId: task.id, isCorrect: true },
    })

    const xpEarned = isCorrect && !prevCorrect
      ? (XP_REWARDS[task.difficulty as keyof typeof XP_REWARDS] ?? 50) + FIRST_SOLVE_BONUS
      : 0

    // Сохраняем попытку
    await prisma.taskAttempt.create({
      data: { userId: user.id, taskId: task.id, answer, isCorrect, xpEarned, timeSpentMs },
    })

    // Начисляем XP
    let newXp = user.xp
    if (xpEarned > 0) {
      const updated = await awardXP(user.id, xpEarned)
      await updateStreak(user.id)
      await updateSubjectProgress(user.id, task.subjectId)
      newXp = updated.xp
    }

    const newAchievements = isCorrect
      ? await checkAndGrantAchievements(user.id)
      : []

    return NextResponse.json({
      success: true,
      data: {
        isCorrect,
        xpEarned,
        newXp,
        explanation: isCorrect ? task.explanation : null,
        newAchievements,
      },
    })
  } catch (error) {
    console.error('Attempt error:', error)
    return NextResponse.json({ success: false, error: 'Ошибка сервера' }, { status: 500 })
  }
}
