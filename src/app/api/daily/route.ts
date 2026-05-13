import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDailyChallenge } from '@/lib/gamification'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req)
  if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  const dc = await getDailyChallenge(user.id)
  return NextResponse.json({ success: true, data: dc })
}
