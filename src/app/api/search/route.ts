import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim()
  if (!q || q.length < 2) return NextResponse.json({ success: true, data: [] })

  const tasks = await prisma.task.findMany({
    where: {
      isActive: true,
      OR: [
        { title: { contains: q } },
        { source: { contains: q } },
      ],
    },
    take: 10,
    select: {
      id: true, title: true, difficulty: true,
      subject: { select: { nameRu: true, icon: true } },
      topic:   { select: { name: true } },
    },
  })
  return NextResponse.json({ success: true, data: tasks })
}
