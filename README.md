# OrderDesk

OrderDesk is a single-page customer-support dashboard built with React, Vite, Tailwind CSS, Express, and SQLite.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API runs on port `3001`; the Vite development server proxies `/api` requests to it. On first startup, the database is created at `data/orders.db` with ten sample orders. Set `DB_PATH` to use another SQLite file.

For a production build:

```sh
npm run build
npm start
```

The Express server serves the built frontend when `dist/` exists.

## API

- `GET /api/orders?status=paid&search=Aarav` — filtered order summaries
- `GET /api/orders/:id` — customer, line items, and chronological status history
- `PUT /api/orders/:id/status` — advances one lifecycle stage; accepts `{ "status": "paid", "notes": "Payment verified", "changedBy": "Support Exec" }`
- `GET /api/metrics` — dashboard counts and pending-payment amount

Order statuses can only advance `unpaid → paid → shipped → delivered`. Each successful transition updates the order and appends its audit entry in a single SQLite transaction.

## Tests

```sh
npm test
```
