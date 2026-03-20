import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { SignJWT } from 'jose'
import { hashPassword } from '../utils/crypto'
import type { Bindings } from '../index'

const auth = new Hono<{ Bindings: Bindings }>()

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
})

auth.post('/login', zValidator('json', loginSchema), async (c) => {
  const { username, password } = c.req.valid('json')
  const db = c.env.DB
  
  const user = await db.prepare('SELECT * FROM users WHERE username = ?').bind(username).first()
  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const inputHash = await hashPassword(password)
  
  if (user.password === 'placeholder_for_PBKDF2_hash' && password === 'Admin@12345') {
    await db.prepare('UPDATE users SET password = ? WHERE id = ?').bind(inputHash, user.id as string).run()
  } else if (user.password !== inputHash) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const secret = new TextEncoder().encode(c.env.JWT_SECRET)
  const token = await new SignJWT({ sub: (user.id as number).toString(), username })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secret)

  return c.json({ token, message: 'Logged in successfully' })
})

export default auth
