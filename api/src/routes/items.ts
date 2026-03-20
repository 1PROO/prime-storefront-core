import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { jwtAuth } from '../middleware/auth'
import type { Bindings } from '../index'

const items = new Hono<{ Bindings: Bindings }>()

items.get('/', async (c) => {
  const db = c.env.DB
  const type = c.req.query('type')
  const category_id = c.req.query('category_id')
  
  let query = 'SELECT items.*, categories.name as category_name FROM items LEFT JOIN categories ON items.category_id = categories.id WHERE is_active = 1'
  let params: any[] = []
  
  if (type) {
    query += ' AND type = ?'
    params.push(type)
  }
  if (category_id) {
    query += ' AND category_id = ?'
    params.push(category_id)
  }
  
  query += ' ORDER BY created_at DESC'
  
  const { results } = await db.prepare(query).bind(...params).all()
  
  const formattedResults = results.map(row => ({
    ...row,
    meta_data: JSON.parse((row.meta_data as string) || '{}')
  }))
  
  return c.json(formattedResults)
})

items.get('/:id', async (c) => {
  const id = c.req.param('id')
  const db = c.env.DB
  const row = await db.prepare('SELECT items.*, categories.name as category_name FROM items LEFT JOIN categories ON items.category_id = categories.id WHERE items.id = ?').bind(id).first()
  
  if (!row) return c.json({ error: 'Not found' }, 404)
  
  return c.json({
    ...row,
    meta_data: JSON.parse((row.meta_data as string) || '{}')
  })
})

const itemSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  price: z.number().min(0),
  type: z.enum(['product', 'service']),
  meta_data: z.any().optional(),
  category_id: z.number().nullable().optional(),
  image_url: z.string().optional(),
  is_active: z.number().min(0).max(1).optional()
})

items.post('/', jwtAuth, zValidator('json', itemSchema), async (c) => {
  const data = c.req.valid('json')
  const db = c.env.DB
  
  const meta_data_str = JSON.stringify(data.meta_data || {})
  const is_active = data.is_active !== undefined ? data.is_active : 1
  
  const query = `
    INSERT INTO items (title, description, price, type, meta_data, category_id, image_url, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING *
  `
  
  const { results } = await db.prepare(query).bind(
    data.title, data.description || null, data.price, data.type, 
    meta_data_str, data.category_id || null, data.image_url || null, is_active
  ).all()
  
  return c.json({ ...results[0], meta_data: JSON.parse(results[0].meta_data as string) }, 201)
})

items.put('/:id', jwtAuth, zValidator('json', itemSchema), async (c) => {
  const id = c.req.param('id')
  const data = c.req.valid('json')
  const db = c.env.DB
  
  const meta_data_str = JSON.stringify(data.meta_data || {})
  const is_active = data.is_active !== undefined ? data.is_active : 1
  
  const query = `
    UPDATE items SET 
      title = ?, description = ?, price = ?, type = ?, 
      meta_data = ?, category_id = ?, image_url = ?, is_active = ?
    WHERE id = ?
    RETURNING *
  `
  
  const { results } = await db.prepare(query).bind(
    data.title, data.description || null, data.price, data.type, 
    meta_data_str, data.category_id || null, data.image_url || null, is_active, id
  ).all()
  
  if (results.length === 0) return c.json({ error: 'Not found' }, 404)
  
  return c.json({ ...results[0], meta_data: JSON.parse(results[0].meta_data as string) })
})

items.delete('/:id', jwtAuth, async (c) => {
  const id = c.req.param('id')
  const db = c.env.DB
  const { results } = await db.prepare('DELETE FROM items WHERE id = ? RETURNING *').bind(id).all()
  if (results.length === 0) return c.json({ error: 'Not found' }, 404)
  return c.json({ message: 'Deleted successfully' })
})

export default items
