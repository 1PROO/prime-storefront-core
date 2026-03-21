# Prime Storefront Core - Monorepo

## 🚀 Production Deployment Guide

### 1. Backend (Cloudflare Workers) - ✅ ALREADY DEPLOYED
The backend is live at: `https://api.ahmedakram19.workers.dev`
- **Database:** Cloudflare D1 (Initialized).
- **Storage:** Cloudflare R2 (Requires enabling in dashboard).

### 2. Frontend (Vercel) - ⏳ ACTION REQUIRED
Since the terminal requires a manual Git auth check, please push the code yourself and connect to Vercel:

#### **Push to GitHub:**
```powershell
git add .
git commit -m "Initial production commit: Backend live"
git push -u origin main
```

#### **Connect to Vercel:**
1. Import the repository `prime-storefront-core`.
2. Set the **Root Directory** to `web/`.
3. Add these **Environment Variables**:
   - `NEXT_PUBLIC_API_URL`: `https://api.ahmedakram19.workers.dev`

### 🔧 Configuration Summary
- **Primary Color:** Configurable in Admin Panel `/admin/settings`.
- **Auth:** Username `admin` / Password `Admin@12345`.
- **R2 Storage:** Once enabled in Cloudflare, uncomment the `[[r2_buckets]]` section in `api/wrangler.toml` and redeploy.
