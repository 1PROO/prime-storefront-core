import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { jwtAuth } from '../middleware/auth'
import type { Bindings } from '../index'

const categories = new Hono<{ Bindings: Bindings }>()

categories.get('/', async (c) => {
  const db = c.env.DB
  const { results } = await db.prepare('SELECT * FROM categories ORDER BY name ASC').all()
  return c.json(results)
})

const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1)
})

categories.post('/', jwtAuth, zValidator('json', categorySchema), async (c) => {
  const { name, slug } = c.req.valid('json')
  const db = c.env.DB
  
  try {
    const { results } = await db.prepare('INSERT INTO categories (name, slug) VALUES (?, ?) RETURNING *')
      .bind(name, slug).all()
    return c.json(results[0], 201)
  } catch (e: any) {
    if (e.message.includes('UNIQUE constraint failed')) {
      return c.json({ error: 'Slug already exists' }, 409)
    }
    return c.json({ error: 'Internal error' }, 500)
  }
})

categories.put('/:id', jwtAuth, zValidator('json', categorySchema), async (c) => {
  const id = c.req.param('id')
  const { name, slug } = c.req.valid('json')
  const db = c.env.DB
  
  try {
    const { results } = await db.prepare('UPDATE categories SET name = ?, slug = ? WHERE id = ? RETURNING *')
      .bind(name, slug, id).all()
    if (results.length === 0) return c.json({ error: 'Not found' }, 404)
    return c.json(results[0])
  } catch (e: any) {
    if (e.message.includes('UNIQUE constraint failed')) {
      return c.json({ error: 'Slug already exists' }, 409)
    }
    return c.json({ error: 'Internal error' }, 500)
  }
})

categories.delete('/:id', jwtAuth, async (c) => {
  const id = c.req.param('id')
  const db = c.env.DB
  const { results } = await db.prepare('DELETE FROM categories WHERE id = ? RETURNING *').bind(id).all()
  if (results.length === 0) return c.json({ error: 'Not found' }, 404)
  return c.json({ message: 'Deleted successfully' })
})

export default categories
