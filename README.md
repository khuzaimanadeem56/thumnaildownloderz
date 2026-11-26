# Thumbly — YouTube Thumbnail Downloader (MERN + Single-Project Vercel)

Full-stack YouTube Thumbnail Downloader built with **React + Vite + Tailwind CSS** (`frontend/`) and **Node.js + Express 5 + MongoDB Atlas** (`backend/`), configured for **single-project deployment on Vercel** under one domain (`/` for React frontend, `/api/*` for Express API).

## Project Structure

- `frontend/` — React + Vite + Tailwind CSS application (outputs to `frontend/dist`)
- `backend/` — Express 5 API, Mongoose models, controllers, routes, and serverless-cached MongoDB connector (`backend/config/db.js`, `backend/app.js`, `backend/server.js`)
- `api/index.js` — Vercel Node.js Serverless Function entry point exporting `backend/app.js`
- `vercel.json` — Single-project Vercel build, static output, API rewrite, and SPA fallback rules
- `package.json` — Root build & development orchestration scripts
- `.env.example` — Environment variable template (safe placeholders only)

## Local Development

1. Copy `.env.example` values into `backend/.env` with your real MongoDB Atlas URI, `JWT_SECRET` (32+ chars), and initial `ADMIN_EMAIL` / `ADMIN_PASSWORD` (12+ chars).
2. Install dependencies:
   ```sh
   npm run install:all
   ```
3. Run the backend (port `5000`) and frontend (port `5173` with `/api` proxy) in separate terminals:
   ```sh
   npm run dev:backend
   npm run dev:frontend
   ```

## Production Build & Tests

```sh
npm run lint
npm test
npm run build
```

## Vercel Deployment

Import this repository into **one** Vercel project with Root Directory `.` (repository root). `vercel.json` automatically installs frontend & backend dependencies, runs `npm run build`, serves `frontend/dist` from Vercel's CDN, and routes `/api/*` to `api/index.js`.
