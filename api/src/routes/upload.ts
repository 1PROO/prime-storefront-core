import { Hono } from 'hono'
import { jwtAuth } from '../middleware/auth'
import type { Bindings } from '../index'

const upload = new Hono<{ Bindings: Bindings }>()

upload.post('/', jwtAuth, async (c) => {
  const bucket = c.env.BUCKET
  
  if (!bucket) {
    return c.json({ error: 'R2 Storage is not enabled yet. Please enable it in the Cloudflare Dashboard and update wrangler.toml.' }, 403)
  }
  
  const formData = await c.req.formData()
  const file = formData.get('file') as File | null
  
  if (!file) {
    return c.json({ error: 'No file provided' }, 400)
  }
  
  const ext = file.name.split('.').pop()
  const key = `uploads/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`
  
  await bucket.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type }
  })
  
  const url = `/cdn/${key}`
  
  return c.json({ url, key })
})

export default upload
