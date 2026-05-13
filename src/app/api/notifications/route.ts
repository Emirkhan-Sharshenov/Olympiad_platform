import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req)
  if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  const notifs = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 30 })
  return NextResponse.json({ success: true, data: notifs.map(n => ({ ...n, data: JSON.parse(n.data) })) })
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser(req)
  if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  const { ids } = await req.json()
  await prisma.notification.updateMany({ where: { userId: user.id, id: ids ? { in: ids } : undefined }, data: { isRead: true } })
  return NextResponse.json({ success: true })
}
