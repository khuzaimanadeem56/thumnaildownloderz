# Thumbly

A React and Vite frontend for fetching and downloading YouTube thumbnails.

## Run locally

1. Start the API from `backend/` with `npm install` and `npm run dev`.
2. Start the frontend from `frontend/` with `npm install` and `npm run dev`.
3. Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

The frontend sends requests to `http://localhost:5000/api/thumbnails` by
default through the Vite `/api` development proxy. Run the backend on port 5000
and restart Vite after changing its configuration. Set `VITE_API_URL` in a
frontend `.env` file to an API base URL (or the `/api/thumbnails` endpoint) to
use a different API host. Thumbnail image requests go through the API to avoid
browser cross-origin download restrictions. The backend uses YouTube oEmbed for the title and channel; configure
`YOUTUBE_API_KEY` in the backend `.env` to show the video duration as well.

Recent searches are kept only in temporary page memory and are not saved to localStorage or sessionStorage.

The protected admin dashboard is available at `/admin/dashboard`. Configure
MongoDB and the initial administrator credentials in `backend/.env` before
starting the API. The dashboard supports analytics, blog drafting and
publishing, global site settings, and administrator password changes.
