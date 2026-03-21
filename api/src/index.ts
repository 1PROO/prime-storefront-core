import { Hono } from 'hono'
import { cors } from 'hono/cors'
import auth from './routes/auth'
import settings from './routes/settings'
import categories from './routes/categories'
import items from './routes/items'
import orders from './routes/orders'
import upload from './routes/upload'

export type Bindings = {
  DB: D1Database
  BUCKET: R2Bucket
  JWT_SECRET: string
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}))

app.route('/auth', auth)
app.route('/settings', settings)
app.route('/categories', categories)
app.route('/items', items)
app.route('/orders', orders)
app.route('/upload', upload)

// R2 image serving route
app.get('/cdn/*', async (c) => {
  const bucket = c.env.BUCKET
  if (!bucket) return c.text('R2 Storage currently disabled.', 403)
  const key = c.req.path.replace('/cdn/', '')
  const object = await bucket.get(key)
  if (!object) return c.text('Not Found', 404)
  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('Cache-Control', 'public, max-age=31536000')
  return new Response(object.body, { headers })
})

app.get('/', (c) => {
  return c.text('API is running.')
})

export default app
