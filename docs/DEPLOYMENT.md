# Deployment: MongoDB Atlas + Render (backend) + Vercel (frontend)

## 0. GitHub
```bash
cd servicelink
git init
git add .
git commit -m "ServiceLink MERN project"
# create an empty repo on github.com, then:
git remote add origin https://github.com/YOUR_USER/servicelink.git
git branch -M main
git push -u origin main
```
Check on GitHub that `.env` is NOT uploaded (`.gitignore` blocks it). If you ever pushed a secret, rotate it.

## 1. Database
Atlas -> Network Access -> allow `0.0.0.0/0` (Render IPs change). Keep the same `MONGO_URI`. Run `npm run seed` once locally (already done if your admin exists).

## 2. Backend on Render
1. render.com -> New -> Web Service -> connect the GitHub repo.
2. Root Directory: `server`. Build Command: `npm install`. Start Command: `npm start`.
3. Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`, `CLIENT_URL` (add after step 3), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
4. Deploy and open `https://YOUR-APP.onrender.com/api/health`. It should show the success message.
Free plan sleeps after inactivity, so the first request can take about a minute.

## 3. Frontend on Vercel
1. vercel.com -> Add New Project -> import the repo.
2. Root Directory: `client`. Framework: Vite.
3. Environment variable: `VITE_API_URL=https://YOUR-APP.onrender.com` (no trailing slash, no `/api`).
4. Deploy. Copy the Vercel URL.

## 4. Connect them
Render -> Environment -> set `CLIENT_URL=https://YOUR-APP.vercel.app` (no trailing slash) -> redeploy.

## 5. Final checks
Register, log in, book and complete a service on the live URL. Refresh `/dashboard` (should stay logged in).

## Known limits
- Cookies between two different domains can be blocked by Safari and some privacy browsers. For a production launch, use one custom domain (for example `app.yoursite.com` and `api.yoursite.com`).
- Add rate limiting on login before a real launch.
