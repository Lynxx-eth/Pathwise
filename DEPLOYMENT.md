# Deploying Pathwise (Vercel + Render + Neon)

Architecture:

```
Frontend (React/Vite)  ->  Vercel        (static site)
Backend  (Fastify)     ->  Render        (Node web service, free plan)
Database (Postgres)    ->  Neon          (free, used by prod AND local dev)
```

Do the steps **in order** — each one produces a value the next step needs.

---

## 1. Create the database (Neon)

1. Go to **https://neon.tech** and sign up (GitHub login is easiest).
2. Create a project — name it `pathwise`. Any region is fine (pick one near you).
3. On the project dashboard, find the **connection string** and copy the
   **pooled** one. It looks like:
   ```
   postgresql://user:pass@ep-xxx-pooler.REGION.aws.neon.tech/pathwise?sslmode=require
   ```

Keep this string handy — you'll use it in steps 2 and 4.

---

## 2. Point local dev at Neon and sync the schema

1. Open `backend/.env` and set:
   ```
   DATABASE_URL="<your Neon connection string>"
   ```
2. From the `backend/` folder, create the tables in Neon:
   ```
   npm run db:push
   ```
3. Start it locally to confirm it works against Postgres:
   ```
   npm run dev          # backend
   # in another terminal:
   cd ../frontend && npm run dev
   ```
   Sign up and add a course — it now reads/writes Neon instead of SQLite.

---

## 3. Push your latest code to GitHub

```
git add -A
git commit -m "Configure for deployment (Postgres, Vercel, Render)"
git push
```

---

## 4. Deploy the backend (Render)

1. Go to **https://render.com** and sign up (GitHub login).
2. **New + → Web Service**, connect your `Lynxx-eth/Pathwise` repo.
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build && npx prisma db push`
   - **Start Command:** `npm start`
   - **Plan:** Free
4. Add **Environment Variables**:
   | Key | Value |
   |---|---|
   | `DATABASE_URL` | your Neon connection string |
   | `JWT_SECRET` | any long random string (e.g. mash the keyboard) |
   | `AI_PROVIDER` | `mock` |
   | `FREE_COURSE_CAP` | `3` |
   | `CORS_ORIGIN` | leave blank for now — you'll set it in step 6 |
   *(Don't set `PORT` — Render provides it automatically.)*
5. Click **Create Web Service** and wait for the first deploy.
6. Copy your backend URL — it looks like `https://pathwise-backend.onrender.com`.
   Test it: open `https://pathwise-backend.onrender.com/api/health` — you should
   see `{"status":"ok","aiProvider":"mock"}`.

> Free-plan note: Render spins the service down after ~15 min idle, so the
> **first request after a nap takes ~30–50 seconds** to wake up. Normal for free.

---

## 5. Deploy the frontend (Vercel)

1. Go to **https://vercel.com** and sign up (GitHub login).
2. **Add New → Project**, import your `Lynxx-eth/Pathwise` repo.
3. Configure:
   - **Root Directory:** `frontend`
   - Framework preset: **Vite** (auto-detected)
4. Add an **Environment Variable**:
   | Key | Value |
   |---|---|
   | `VITE_API_URL` | your Render backend URL from step 4 (e.g. `https://pathwise-backend.onrender.com`) |
5. Click **Deploy**. When it finishes, copy your site URL, e.g.
   `https://pathwise-xxxx.vercel.app`.

---

## 6. Connect the two (CORS)

The backend must allow requests from your Vercel domain.

1. Back in **Render → your service → Environment**, set:
   ```
   CORS_ORIGIN = https://pathwise-xxxx.vercel.app
   ```
   (Use your real Vercel URL. Multiple allowed, comma-separated.)
2. Render redeploys automatically. Done.

---

## 7. Test the live app

Open your Vercel URL and run the full flow: sign up → privacy → add a course →
upload a PDF/DOCX/PPTX → see the knowledge map.

(Remember the first backend call may take ~30s if Render was asleep.)

---

## Turning on real AI later

In Render → Environment: set `AI_PROVIDER=openai` and add `OPENAI_API_KEY`.
Redeploy. Nothing else changes.

## Updating after code changes

Just `git push`. Render and Vercel both auto-deploy from the repo on every push.
