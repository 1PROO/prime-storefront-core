import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { jwtAuth } from '../middleware/auth'
import type { Bindings } from '../index'

const orders = new Hono<{ Bindings: Bindings }>()

const orderSchema = z.object({
  customer_details: z.any(),
  total_amount: z.number().min(0).optional(),
  items: z.array(z.any()),
  order_type: z.enum(['purchase', 'service_request']),
  notes: z.string().optional()
})

orders.post('/', zValidator('json', orderSchema), async (c) => {
  const data = c.req.valid('json')
  const db = c.env.DB
  
  const customer_str = JSON.stringify(data.customer_details || {})
  const items_str = JSON.stringify(data.items || [])
  const total = data.total_amount || 0
  const order_type = data.order_type
  const notes = data.notes || null
  
  const query = `
    INSERT INTO orders (customer_details, total_amount, status, items, order_type, notes)
    VALUES (?, ?, 'pending', ?, ?, ?)
    RETURNING *
  `
  
  const { results } = await db.prepare(query).bind(
    customer_str, total, items_str, order_type, notes
  ).all()
  
  const newOrder = results[0]
  
  const settingsResult = await db.prepare('SELECT webhook_url FROM store_settings WHERE id = 1').first()
  const webhookUrl = settingsResult?.webhook_url as string | undefined
  
  if (webhookUrl && webhookUrl.startsWith('http')) {
    const payload = {
      event: order_type === 'purchase' ? 'order.created' : 'lead.created',
      timestamp: new Date().toISOString(),
      data: {
        order: {
          ...newOrder,
          customer_details: JSON.parse(newOrder.customer_details as string),
          items: JSON.parse(newOrder.items as string)
        }
      }
    }
    
    c.executionCtx.waitUntil(
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(err => console.error('Webhook failed:', err))
    )
  }
  
  return c.json({ message: 'Order submitted successfully', order_id: newOrder.id }, 201)
})

orders.get('/', jwtAuth, async (c) => {
  const db = c.env.DB
  const type = c.req.query('order_type')
  const status = c.req.query('status')
  
  let query = 'SELECT * FROM orders'
  let params: any[] = []
  let conditions = []
  
  if (type) { conditions.push('order_type = ?'); params.push(type) }
  if (status) { conditions.push('status = ?'); params.push(status) }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ')
  }
  
  query += ' ORDER BY created_at DESC'
  
  const { results } = await db.prepare(query).bind(...params).all()
  
  const formattedResults = results.map(row => ({
    ...row,
    customer_details: JSON.parse((row.customer_details as string) || '{}'),
    items: JSON.parse((row.items as string) || '[]')
  }))
  
  return c.json(formattedResults)
})

orders.get('/:id', jwtAuth, async (c) => {
  const id = c.req.param('id')
  const db = c.env.DB
  const row = await db.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first()
  
  if (!row) return c.json({ error: 'Not found' }, 404)
  
  return c.json({
    ...row,
    customer_details: JSON.parse((row.customer_details as string) || '{}'),
    items: JSON.parse((row.items as string) || '[]')
  })
})

const updateStatusSchema = z.object({
  status: z.string().min(1)
})

orders.put('/:id/status', jwtAuth, zValidator('json', updateStatusSchema), async (c) => {
  const id = c.req.param('id')
  const { status } = c.req.valid('json')
  const db = c.env.DB
  
  const { results } = await db.prepare('UPDATE orders SET status = ? WHERE id = ? RETURNING *').bind(status, id).all()
  if (results.length === 0) return c.json({ error: 'Not found' }, 404)
  
  const updatedOrder = {
    ...results[0],
    customer_details: JSON.parse((results[0].customer_details as string) || '{}'),
    items: JSON.parse((results[0].items as string) || '[]')
  }

  const settingsResult = await db.prepare('SELECT webhook_url FROM store_settings WHERE id = 1').first()
  const webhookUrl = settingsResult?.webhook_url as string | undefined

  if (webhookUrl && webhookUrl.startsWith('http')) {
    c.executionCtx.waitUntil(
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'order.status_updated',
          timestamp: new Date().toISOString(),
          data: { order: updatedOrder }
        })
      }).catch(err => console.error('Webhook failed:', err))
    )
  }
  
  return c.json(updatedOrder)
})

export default orders
