import { Difficulty, Role, MessageRole, TournamentStatus } from '@prisma/client'
export { Difficulty, Role, MessageRole, TournamentStatus }

export interface ApiResponse<T = unknown> { success: boolean; data?: T; error?: string; meta?: Record<string, unknown> }

export interface UserPublic { id: string; name: string; email: string; avatar: string | null; role: Role; xp: number; streak: number; school?: string | null; grade?: number | null; bio?: string | null; createdAt: Date }

export interface UserStats { xp: number; streak: number; totalSolved: number; totalAttempts: number; accuracy: number; rank: number; avgTimeMs: number; subjectBreakdown: { subjectId: string; nameRu: string; icon: string; solved: number; total: number }[] }

export interface SubjectWithProgress { id: string; slug: string; name: string; nameRu: string; icon: string; description: string; color: string; order: number; totalTasks: number; solvedTasks: number; progressPercent: number; topics: TopicBasic[] }

export interface TopicBasic { id: string; name: string; order: number }

export interface TaskPublic { id: string; title: string; body: string; difficulty: Difficulty; points: number; source: string | null; year: number | null; subjectId: string; topicId: string | null; isVerified: boolean; viewCount: number; subject: { slug: string; nameRu: string; icon: string; color: string }; topic: { name: string } | null; hints: { id: string; text: string; order: number }[]; isSolved?: boolean; attemptCount?: number; tags: string[] }

export interface AttemptResult { isCorrect: boolean; xpEarned: number; newXp: number; explanation: string | null; newAchievements: AchievementPublic[]; timeSpentMs: number }

export interface ChatMessagePublic { id: string; role: MessageRole; content: string; createdAt: Date }

export interface LeaderboardEntry { rank: number; userId: string; name: string; avatar: string | null; xp: number; streak: number; solvedCount: number; school?: string | null; isCurrentUser?: boolean }

export interface AchievementPublic { id: string; slug: string; title: string; description: string; icon: string; xpReward: number; rarity: string; earnedAt?: Date }

export interface Tournament { id: string; title: string; description: string; status: TournamentStatus; startAt: Date; endAt: Date; maxPlayers: number; prizeXp: number; playerCount: number; isJoined?: boolean }

export interface Notification { id: string; type: string; title: string; body: string; isRead: boolean; data: Record<string, unknown>; createdAt: Date }

export interface DailyChallenge { taskId: string; date: string; bonusXp: number; task: TaskPublic; isCompleted: boolean }

export interface AdminStats { totalUsers: number; totalTasks: number; totalAttempts: number; activeToday: number; newUsersWeek: number; solveRate: number; topSubjects: { nameRu: string; count: number }[] }

export const DIFFICULTY_LABELS: Record<Difficulty, string> = { EASY: 'Лёгкая', MEDIUM: 'Средняя', HARD: 'Сложная', OLYMPIAD: 'Олимпийский' }
export const DIFFICULTY_POINTS: Record<Difficulty, number> = { EASY: 30, MEDIUM: 50, HARD: 100, OLYMPIAD: 200 }
export const RARITY_COLORS: Record<string, string> = { common: '#6b7280', rare: '#534AB7', epic: '#D85A30', legendary: '#BA7517' }
