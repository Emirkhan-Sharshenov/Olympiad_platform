import prisma from './prisma'
import { Difficulty } from '@prisma/client'

export const XP_REWARDS: Record<Difficulty, number> = { EASY: 30, MEDIUM: 50, HARD: 100, OLYMPIAD: 200 }
export const FIRST_SOLVE_BONUS = 25
export const SPEED_BONUS_MS = 120000 // 2 min

export async function awardXP(userId: string, amount: number) {
  return prisma.user.update({ where: { id: userId }, data: { xp: { increment: amount }, lastActiveAt: new Date() } })
}

export async function updateStreak(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { lastActiveAt: true, streak: true } })
  if (!user) return
  const now = new Date()
  const last = user.lastActiveAt
  if (!last) { await prisma.user.update({ where: { id: userId }, data: { streak: 1, lastActiveAt: now } }); return }
  const diffMs   = now.getTime() - last.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return
  if (diffDays === 1) { await prisma.user.update({ where: { id: userId }, data: { streak: { increment: 1 }, lastActiveAt: now } }) }
  else                { await prisma.user.update({ where: { id: userId }, data: { streak: 1, lastActiveAt: now } }) }
}

export async function checkAndGrantAchievements(userId: string): Promise<string[]> {
  const [user, allAchs, userAchs] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { xp: true, streak: true } }),
    prisma.achievement.findMany(),
    prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } }),
  ])
  if (!user) return []
  const earned = new Set(userAchs.map(ua => ua.achievementId))
  const newOnes: string[] = []
  const solvedCount = await prisma.taskAttempt.count({ where: { userId, isCorrect: true } })

  for (const ach of allAchs) {
    if (earned.has(ach.id)) continue
    const cond = JSON.parse(ach.condition)
    let grant = false
    if (cond.type === 'tasks_solved' && solvedCount >= cond.count) grant = true
    else if (cond.type === 'streak' && user.streak >= cond.count) grant = true
    else if (cond.type === 'xp' && user.xp >= cond.count) grant = true
    else if (cond.type === 'difficulty') {
      const has = await prisma.taskAttempt.findFirst({ where: { userId, isCorrect: true, task: { difficulty: cond.value } } })
      if (has) grant = true
    } else if (cond.type === 'all_subjects') {
      const subjects = await prisma.taskAttempt.findMany({ where: { userId, isCorrect: true }, select: { task: { select: { subjectId: true } } }, distinct: ['taskId'] })
      const uniqueSubjects = new Set(subjects.map(s => s.task.subjectId))
      if (uniqueSubjects.size >= cond.count) grant = true
    }
    if (grant) {
      await prisma.userAchievement.create({ data: { userId, achievementId: ach.id } })
      await awardXP(userId, ach.xpReward)
      await createNotification(userId, 'achievement', `Достижение разблокировано!`, `${ach.icon} ${ach.title} — ${ach.description}`, { achievementId: ach.id })
      newOnes.push(ach.slug)
    }
  }
  return newOnes
}

export async function updateSubjectProgress(userId: string, subjectId: string) {
  const [total, solved] = await Promise.all([
    prisma.task.count({ where: { subjectId, isActive: true } }),
    prisma.taskAttempt.groupBy({ by: ['taskId'], where: { userId, isCorrect: true, task: { subjectId } } }),
  ])
  await prisma.userProgress.upsert({
    where: { userId_subjectId: { userId, subjectId } },
    update: { tasksTotal: total, tasksSolved: solved.length, lastStudied: new Date() },
    create: { userId, subjectId, tasksTotal: total, tasksSolved: solved.length },
  })
}

export async function createNotification(userId: string, type: string, title: string, body: string, data: Record<string, unknown> = {}) {
  return prisma.notification.create({ data: { userId, type, title, body, data: JSON.stringify(data) } })
}

export async function getDailyChallenge(userId: string) {
  const today = new Date().toISOString().split('T')[0]
  const dc = await prisma.dailyChallenge.findUnique({ where: { date: today }, include: { } })
  if (!dc) return null
  const task = await prisma.task.findUnique({
    where: { id: dc.taskId },
    include: { subject: { select: { slug: true, nameRu: true, icon: true, color: true } }, topic: { select: { name: true } }, hints: { orderBy: { order: 'asc' } } },
  })
  if (!task) return null
  const completed = await prisma.taskAttempt.findFirst({ where: { userId, taskId: dc.taskId, isCorrect: true, createdAt: { gte: new Date(today) } } })
  return { ...dc, task: { ...task, tags: JSON.parse(task.tags || '[]'), isSolved: !!completed }, isCompleted: !!completed }
}
