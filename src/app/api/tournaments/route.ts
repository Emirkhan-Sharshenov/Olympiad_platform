import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req)
  const tours = await prisma.tournament.findMany({ orderBy: { startAt: 'asc' }, include: { _count: { select: { players: true } } } })
  let joinedSet = new Set<string>()
  if (user) {
    const joined = await prisma.tournamentUser.findMany({ where: { userId: user.id }, select: { tournamentId: true } })
    joinedSet = new Set(joined.map(j => j.tournamentId))
  }
  return NextResponse.json({ success: true, data: tours.map(t => ({ ...t, playerCount: t._count.players, isJoined: joinedSet.has(t.id) })) })
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req)
  if (!user || (user.role !== 'ADMIN' && user.role !== 'TEACHER')) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  const body = await req.json()
  const tour = await prisma.tournament.create({ data: body })
  return NextResponse.json({ success: true, data: tour }, { status: 201 })
}
