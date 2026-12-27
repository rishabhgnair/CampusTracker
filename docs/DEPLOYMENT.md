# Deployment Guide – CampusTrack

CampusTrack is designed for split production deployment:
- **Database**: MongoDB Atlas (M0 free tier or dedicated cluster)
- **Backend API**: Render, Railway, Fly.io, or Docker
- **Frontend SPA**: Vercel or Netlify

---

## 1. Database Setup (MongoDB Atlas)
1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access and allow network access (`0.0.0.0/0` or your backend's egress IPs).
3. Copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/campus_track?retryWrites=true&w=majority
   ```

---

## 2. Backend Deployment (Render)
A `render.yaml` blueprint is included at the repository root.
1. Connect your GitHub repository to Render.
2. Select **Web Service** with Root Directory `server`:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/v1/health`
3. Configure Environment Variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<random-32+-character-secret>`
   - `CLIENT_URL=https://your-frontend.vercel.app`
   - `ENABLE_REMINDER_SCHEDULER=true`
   - Optional SMTP: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`

---

## 3. Frontend Deployment (Vercel)
A `client/vercel.json` rewrite config is included for client-side routing.
1. Import the repository into Vercel and set **Root Directory** to `client`.
2. Framework Preset: **Vite**.
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set Environment Variable:
   - `VITE_API_URL=https://your-backend.onrender.com/api/v1`
4. Deploy and update `CLIENT_URL` on the backend to match your live Vercel URL.

---

## 4. Docker Compose (Self-Hosted)
```bash
docker compose up --build -d
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- MongoDB: `localhost:27017`
