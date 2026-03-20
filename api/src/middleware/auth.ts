import { jwt } from 'hono/jwt'
import type { MiddlewareHandler } from 'hono'
import type { Bindings } from '../index'

export const jwtAuth: MiddlewareHandler<{ Bindings: Bindings }> = async (c, next) => {
  const secret = c.env.JWT_SECRET
  if (!secret) {
    return c.json({ error: 'Internal server error: JWT secret not configured' }, 500)
  }
  
  const jwtMiddleware = jwt({
    secret: secret,
    alg: 'HS256',
  })
  return jwtMiddleware(c, next)
}
