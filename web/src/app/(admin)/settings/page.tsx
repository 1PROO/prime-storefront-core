"use client"

import { useEffect, useState } from "react"
import { fetchApi } from "@/lib/api"
import { Save } from "lucide-react"

interface StoreSettings {
  store_name: string
  logo_url: string | null
  theme_config: {
    primary_color: string
    secondary_color: string
    layout_style: 'modern' | 'classic' | 'minimal'
  }
  contact_info: Record<string, any>
  webhook_url?: string
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [webhookUrl, setWebhookUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchApi<StoreSettings>('/settings')
        setSettings(data)
        setWebhookUrl((data as any).webhook_url || '')
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSave = async () => {
    if (!settings) return
    setSaving(true)
    setMessage('')
    try {
      await fetchApi('/settings', {
        method: 'PUT',
        body: JSON.stringify({
          store_name: settings.store_name,
          logo_url: settings.logo_url,
          theme_config: settings.theme_config,
          contact_info: settings.contact_info,
          webhook_url: webhookUrl
        })
      })
      setMessage('Settings saved successfully!')
    } catch (err: any) {
      setMessage('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading || !settings) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Store Settings</h2>
        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-blue-400">
          <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
      {message && <div className={`rounded p-3 ${message.startsWith('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{message}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* General */}
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">General</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Store Name</label>
              <input type="text" value={settings.store_name}
                onChange={e => setSettings({...settings, store_name: e.target.value})}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Logo URL</label>
              <input type="text" value={settings.logo_url || ''}
                onChange={e => setSettings({...settings, logo_url: e.target.value})}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            </div>
          </div>
        </div>

        {/* Theme */}
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Theme</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Primary Color</label>
              <div className="mt-1 flex items-center gap-3">
                <input type="color" value={settings.theme_config.primary_color}
                  onChange={e => setSettings({...settings, theme_config: {...settings.theme_config, primary_color: e.target.value}})}
                  className="h-10 w-14 cursor-pointer rounded border" />
                <input type="text" value={settings.theme_config.primary_color}
                  onChange={e => setSettings({...settings, theme_config: {...settings.theme_config, primary_color: e.target.value}})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Secondary Color</label>
              <div className="mt-1 flex items-center gap-3">
                <input type="color" value={settings.theme_config.secondary_color}
                  onChange={e => setSettings({...settings, theme_config: {...settings.theme_config, secondary_color: e.target.value}})}
                  className="h-10 w-14 cursor-pointer rounded border" />
                <input type="text" value={settings.theme_config.secondary_color}
                  onChange={e => setSettings({...settings, theme_config: {...settings.theme_config, secondary_color: e.target.value}})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Layout Style</label>
              <select value={settings.theme_config.layout_style}
                onChange={e => setSettings({...settings, theme_config: {...settings.theme_config, layout_style: e.target.value as any}})}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none">
                <option value="modern">Modern</option>
                <option value="classic">Classic</option>
                <option value="minimal">Minimal</option>
              </select>
            </div>
          </div>

          {/* Mini Preview */}
          <div className="mt-6">
            <h4 className="text-sm font-medium text-gray-500 mb-2">Preview</h4>
            <div className="rounded-md border p-4" style={{ background: '#f9fafb' }}>
              <div className="rounded p-3 text-white text-sm font-medium" style={{ background: settings.theme_config.primary_color }}>
                Primary: {settings.theme_config.primary_color}
              </div>
              <div className="mt-2 rounded p-3 text-white text-sm font-medium" style={{ background: settings.theme_config.secondary_color }}>
                Secondary: {settings.theme_config.secondary_color}
              </div>
              <div className="mt-2 text-xs text-gray-500">Layout: {settings.theme_config.layout_style}</div>
            </div>
          </div>
        </div>

        {/* Webhook */}
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Webhook & Automation</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700">Webhook URL</label>
            <input type="url" value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)} placeholder="https://..."
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            <p className="mt-1 text-xs text-gray-500">Triggered on new orders and service leads. Connect to n8n, Make.com, or a WhatsApp gateway.</p>
          </div>
        </div>

        {/* Contact */}
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Contact Info</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <input type="text" value={settings.contact_info?.phone || ''}
                onChange={e => setSettings({...settings, contact_info: {...settings.contact_info, phone: e.target.value}})}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input type="email" value={settings.contact_info?.email || ''}
                onChange={e => setSettings({...settings, contact_info: {...settings.contact_info, email: e.target.value}})}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <input type="text" value={settings.contact_info?.address || ''}
                onChange={e => setSettings({...settings, contact_info: {...settings.contact_info, address: e.target.value}})}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
