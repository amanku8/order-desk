import express from "express";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  db,
  getMetrics,
  getOrderDetail,
  HttpError,
  listOrders,
  transitionOrderStatus,
} from "./db.js";

const app = express();
const port = Number(process.env.PORT || 3001);
const projectRoot = dirname(fileURLToPath(import.meta.url));

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

app.get("/api/orders", (req, res, next) => {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;
    res.json(listOrders(db, { status, search }));
  } catch (error) {
    next(error);
  }
});

app.get("/api/metrics", (_req, res, next) => {
  try {
    res.json(getMetrics(db));
  } catch (error) {
    next(error);
  }
});

app.get("/api/orders/:id", (req, res, next) => {
  try {
    const order = getOrderDetail(req.params.id, db);
    if (!order) throw new HttpError(404, "Order not found.");
    res.json(order);
  } catch (error) {
    next(error);
  }
});

app.put("/api/orders/:id/status", (req, res, next) => {
  try {
    const { status, notes, changedBy } = req.body ?? {};
    res.json(transitionOrderStatus(req.params.id, { status, notes, changedBy }, db));
  } catch (error) {
    next(error);
  }
});

const builtClient = resolve(projectRoot, "dist");
if (existsSync(builtClient)) {
  app.use(express.static(builtClient));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api/")) return next();
    res.sendFile(resolve(builtClient, "index.html"));
  });
}

app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((error, _req, res, _next) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  console.error(error);
  return res.status(500).json({ error: "An unexpected server error occurred." });
});

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`OrderDesk API listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
