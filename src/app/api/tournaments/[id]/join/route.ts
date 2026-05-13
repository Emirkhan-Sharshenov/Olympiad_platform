import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser(req)
  if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  const tour = await prisma.tournament.findUnique({ where: { id: params.id }, include: { _count: { select: { players: true } } } })
  if (!tour) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
  if (tour._count.players >= tour.maxPlayers) return NextResponse.json({ success: false, error: 'Full' }, { status: 400 })
  const joined = await prisma.tournamentUser.upsert({
    where: { tournamentId_userId: { tournamentId: params.id, userId: user.id } },
    update: {}, create: { tournamentId: params.id, userId: user.id },
  })
  return NextResponse.json({ success: true, data: joined })
}
