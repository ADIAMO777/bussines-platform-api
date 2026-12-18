# bussines-platform-api

A starter Business Platform API built with Express and TypeScript.

## Current functionality

- `GET /api/health` returns a status message confirming that the API is running.
- `POST /api/orders` accepts an order request with a `productId` and a positive integer `quantity`.

Orders are currently validated and acknowledged by the API; they are not saved to a database.

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

The server runs at `http://localhost:4000`.
