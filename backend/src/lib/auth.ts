import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { env } from '../env.js'

const SALT_ROUNDS = 10
const TOKEN_EXPIRATION = '7d'

interface TokenPayload {
  sub: string
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export function signToken(userId: string) {
  return jwt.sign({ sub: userId } satisfies TokenPayload, env.JWT_SECRET, {
    expiresIn: TOKEN_EXPIRATION,
  })
}

/** Retorna o id do usuario do token ou null quando o token for invalido/expirado. */
export function getUserIdFromToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload
    return payload.sub ?? null
  } catch {
    return null
  }
}
