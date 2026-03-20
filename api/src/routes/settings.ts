import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { jwtAuth } from '../middleware/auth'
import type { Bindings } from '../index'

const settings = new Hono<{ Bindings: Bindings }>()

settings.get('/', async (c) => {
  const db = c.env.DB
  const result = await db.prepare('SELECT store_name, logo_url, theme_config, contact_info FROM store_settings WHERE id = 1').first()
  if (!result) return c.json({ error: 'Settings not found' }, 404)
  
  return c.json({
    store_name: result.store_name,
    logo_url: result.logo_url,
    theme_config: JSON.parse(result.theme_config as string),
    contact_info: JSON.parse(result.contact_info as string)
  })
})

const updateSettingsSchema = z.object({
  store_name: z.string().optional(),
  logo_url: z.string().optional(),
  theme_config: z.any().optional(),
  contact_info: z.any().optional(),
  webhook_url: z.string().optional()
})

settings.put('/', jwtAuth, zValidator('json', updateSettingsSchema), async (c) => {
  const updates = c.req.valid('json')
  const db = c.env.DB
  
  let setClauses = []
  let values = []
  
  if (updates.store_name) { setClauses.push('store_name = ?'); values.push(updates.store_name) }
  if (updates.logo_url !== undefined) { setClauses.push('logo_url = ?'); values.push(updates.logo_url) }
  if (updates.theme_config) { setClauses.push('theme_config = ?'); values.push(JSON.stringify(updates.theme_config)) }
  if (updates.contact_info) { setClauses.push('contact_info = ?'); values.push(JSON.stringify(updates.contact_info)) }
  if (updates.webhook_url !== undefined) { setClauses.push('webhook_url = ?'); values.push(updates.webhook_url) }
  
  if (setClauses.length === 0) {
    return c.json({ message: 'No updates provided' })
  }
  
  setClauses.push('updated_at = datetime("now")')
  
  const query = `UPDATE store_settings SET ${setClauses.join(', ')} WHERE id = 1 RETURNING *`
  const { results } = await db.prepare(query).bind(...values).all()
  
  if (results.length === 0) {
     return c.json({ error: 'Failed to update settings' }, 500)
  }
  
  return c.json({ message: 'Settings updated successfully', settings: results[0] })
})

export default settings
