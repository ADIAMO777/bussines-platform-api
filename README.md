# bussines-platform-api

A starter Business Platform API built with Express and TypeScript.

The Express server also serves a small browser interface for checking API health and submitting order requests.

## Current functionality

- The web interface is available at `http://localhost:4000`.
- `GET /api/health` returns a status message confirming that the API is running.
- `POST /api/orders` accepts an order request with a `productId` and a positive integer `quantity`.
- `GET /api/orders` returns orders created within the 30-day retention window.
- The dashboard displays API status and recent order history.

Orders are trimmed to the latest 30-day window. Local Express data is retained while the server process runs. Netlify deployments use Netlify Blobs for persistent storage.

For strongly consistent Netlify order history, configure `NETLIFY_BLOBS_API_TOKEN` in the site's environment variables. The function reads the site ID from Netlify's request headers, with `NETLIFY_SITE_ID` as an optional fallback. The token must be a Netlify personal access token and must not be committed to the repository.

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

The server runs at `http://localhost:4000`.

## Deploy on Netlify

The `netlify.toml` configuration publishes the frontend from `public` and routes `/api/health` and `/api/orders` to Netlify Functions. Connect this repository to Netlify and trigger a deploy; Netlify will host the frontend and demo API together.

Order requests are acknowledged but are not stored.
