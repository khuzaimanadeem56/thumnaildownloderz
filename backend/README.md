# Thumbnail API

Express and MongoDB API for YouTube thumbnail URLs, site analytics, blog
management, and protected site configuration.

## Run locally

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` and replace `<db_password>` in `MONGODB_URI` with
the Atlas database user's password. If the password contains reserved URL
characters (such as `@`, `:`, `/`, or `#`), URL-encode it before putting it in
the URI. In Atlas, allow the backend host's IP address under Network Access and
confirm the database user has access to the `thumbly` database.

Set a random `JWT_SECRET` with at least 32 characters and a unique initial
admin email and password (at least 12 characters). Keep `.env` private and do
not commit it. The initial admin account is created once; later password
changes are managed in the dashboard. The API defaults to
`http://localhost:5000`. Video title and channel are
retrieved from YouTube's public oEmbed endpoint. To display video duration, set
`YOUTUBE_API_KEY` to a YouTube Data API v3 key with the Videos endpoint enabled.

### Admin API

Sign in with `POST /api/admin/login` using `{ "email", "password" }`; include the
returned bearer token for all other `/api/admin` endpoints. The admin API
provides `GET /stats`, CRUD endpoints at `/blogs` (draft/published status is
stored per blog), `GET`/`PUT /config`, and `PUT /password`.

`POST /api/analytics/visit` records a site visit, and
`POST /api/analytics/download` records a completed thumbnail download.
Successful thumbnail lookups increment daily search metrics automatically.
`GET /api/site-config` exposes only the public announcement and SEO settings.
AdSense code is stored for administrators but is not dynamically executed by
the frontend.

### `POST /api/thumbnails`

Request:

```json
{ "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
```

Response:

```json
{
  "success": true,
  "videoId": "dQw4w9WgXcQ",
  "metadata": {
    "title": "Video title",
    "channel": "Channel name",
    "duration": "3:33"
  },
  "thumbnails": [
    {
      "quality": "max",
      "label": "Max Resolution",
      "resolution": "1280 × 720",
      "badge": "HD",
      "badgeClass": "purple",
      "filename": "maxresdefault",
      "url": "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg"
    }
  ]
}
```

The response includes max, high, medium, and default thumbnail variants.
Thumbnail image URLs are served through the API, which fetches the image from
YouTube's thumbnail CDN. This lets the browser download/convert images without
cross-origin download restrictions.
`GET /api/health` is available for a basic service check.
