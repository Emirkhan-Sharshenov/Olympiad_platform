// src/lib/auth.ts

import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import prisma from './prisma'

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'dev-secret'
const JWT_EXPIRES = '7d'

// ─── ТОКЕН ───────────────────────────────────────────────
export interface JWTPayload {
  userId: string
  email: string
  role: string
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch {
    return null
  }
}

// ─── ПОЛУЧИТЬ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ ─────────────────────
export async function getCurrentUser(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  const cookieToken = req.cookies.get('token')?.value

  const token = authHeader?.replace('Bearer ', '') || cookieToken
  if (!token) return null

  const payload = verifyToken(token)
  if (!payload) return null

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true, email: true, name: true,
      avatar: true, role: true, xp: true, streak: true,
    },
  })

  return user
}

// ─── ХЭШИРОВАНИЕ ПАРОЛЕЙ ─────────────────────────────────
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash)
}
