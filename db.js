import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const VALID_STATUSES = ["unpaid", "paid", "shipped", "delivered"];
const NEXT_STATUS = {
  unpaid: "paid",
  paid: "shipped",
  shipped: "delivered",
  delivered: null,
};

const customers = [
  {
    name: "Aarav Sharma",
    email: "aarav.sharma@gmail.com",
    phone: "+91 98201 44521",
    addressLine: "Flat 402, Shanti Heights, Powai",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400076",
  },
  {
    name: "Priya Venkatesh",
    email: "priya.venkat@outlook.com",
    phone: "+91 97410 88234",
    addressLine: "#14/B, 3rd Cross, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
  },
  {
    name: "Rajesh Nair",
    email: "rajesh.nair@rediffmail.com",
    phone: "+91 94470 12890",
    addressLine: "12-A, Marine Drive Residences",
    city: "Kochi",
    state: "Kerala",
    pincode: "682011",
  },
  {
    name: "Ananya Deshmukh",
    email: "ananya.deshmukh@yahoo.in",
    phone: "+91 99225 33411",
    addressLine: "B-603, Green Meadows, Baner",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411045",
  },
  {
    name: "Vikram Singh Rathore",
    email: "vikram.rathore@gmail.com",
    phone: "+91 91160 55672",
    addressLine: "88, Civil Lines, Near Circuit House",
    city: "Jaipur",
    state: "Rajasthan",
    pincode: "302006",
  },
  {
    name: "Neha Gupta",
    email: "neha.gupta@corp.in",
    phone: "+91 98112 99014",
    addressLine: "Tower 4, Apt 1102, Sector 54",
    city: "Gurugram",
    state: "Haryana",
    pincode: "122002",
  },
];

const orderSeeds = [
  {
    id: "ORD-IN-2026-001",
    customerEmail: "aarav.sharma@gmail.com",
    date: "2026-12-01 10:42:00",
    status: "unpaid",
    paymentMethod: "UPI",
    items: [
      ["Pulse Smartwatch Pro", "EL-WAT-204", 1, 5999],
      ["Tempered Glass Guard", "EL-ACC-031", 1, 399],
    ],
    history: [["unpaid", "2026-12-01 10:42:00", "Order placed"]],
  },
  {
    id: "ORD-IN-2026-002",
    customerEmail: "priya.venkat@outlook.com",
    date: "2026-11-30 09:14:00",
    status: "paid",
    paymentMethod: "Credit Card",
    items: [
      ["Hand-thrown Ceramic Coffee Set", "HM-KIT-118", 2, 1299],
      ["Arc LED Desk Lamp", "HM-LGT-042", 1, 1899],
    ],
    history: [
      ["unpaid", "2026-11-30 09:14:00", "Order placed"],
      ["paid", "2026-11-30 09:18:00", "Payment captured successfully"],
    ],
  },
  {
    id: "ORD-IN-2026-003",
    customerEmail: "rajesh.nair@rediffmail.com",
    date: "2026-11-28 11:20:00",
    status: "shipped",
    paymentMethod: "UPI",
    items: [
      ["AeroFlex Running Shoes", "SP-FTW-077", 1, 4299],
      ["Everyday Sport Socks", "SP-ACC-019", 2, 399],
    ],
    history: [
      ["unpaid", "2026-11-28 11:20:00", "Order placed"],
      ["paid", "2026-11-28 11:23:00", "UPI payment confirmed"],
      ["shipped", "2026-11-29 08:05:00", "Shipped via Blue Dart · AWB 90214"],
    ],
  },
  {
    id: "ORD-IN-2026-004",
    customerEmail: "ananya.deshmukh@yahoo.in",
    date: "2026-11-25 16:32:00",
    status: "delivered",
    paymentMethod: "Net Banking",
    items: [
      ["Handwoven Mulmul Saree", "FA-ETH-204", 1, 5499],
      ["Chanderi Silk Stole", "FA-ACC-087", 1, 1899],
    ],
    history: [
      ["unpaid", "2026-11-25 16:32:00", "Order placed"],
      ["paid", "2026-11-25 16:35:00", "Net banking payment received"],
      ["shipped", "2026-11-26 10:12:00", "Packed and handed to carrier"],
      ["delivered", "2026-11-29 14:26:00", "Delivery confirmed by recipient"],
    ],
  },
  {
    id: "ORD-IN-2026-005",
    customerEmail: "vikram.rathore@gmail.com",
    date: "2026-11-23 13:06:00",
    status: "unpaid",
    paymentMethod: "UPI",
    items: [["Trailblazer Hiking Backpack", "SP-BAG-116", 1, 3299]],
    history: [["unpaid", "2026-11-23 13:06:00", "Order placed"]],
  },
  {
    id: "ORD-IN-2026-006",
    customerEmail: "neha.gupta@corp.in",
    date: "2026-11-20 08:54:00",
    status: "paid",
    paymentMethod: "Credit Card",
    items: [["ErgoMesh Office Chair", "HM-FUR-060", 1, 12499]],
    history: [
      ["unpaid", "2026-11-20 08:54:00", "Order placed"],
      ["paid", "2026-11-20 08:58:00", "Card payment approved"],
    ],
  },
  {
    id: "ORD-IN-2026-007",
    customerEmail: "aarav.sharma@gmail.com",
    date: "2026-11-18 17:10:00",
    status: "shipped",
    paymentMethod: "UPI",
    items: [["SwiftStore Portable SSD 1TB", "EL-STO-032", 1, 6999]],
    history: [
      ["unpaid", "2026-11-18 17:10:00", "Order placed"],
      ["paid", "2026-11-18 17:12:00", "UPI payment confirmed"],
      ["shipped", "2026-11-19 09:32:00", "Shipped via Delhivery"],
    ],
  },
  {
    id: "ORD-IN-2026-008",
    customerEmail: "priya.venkat@outlook.com",
    date: "2026-11-15 12:48:00",
    status: "delivered",
    paymentMethod: "Credit Card",
    items: [["Stainless Steel Pressure Cooker 5L", "HM-KIT-225", 1, 2899]],
    history: [
      ["unpaid", "2026-11-15 12:48:00", "Order placed"],
      ["paid", "2026-11-15 12:52:00", "Card payment approved"],
      ["shipped", "2026-11-16 07:40:00", "Dispatched via India Post"],
      ["delivered", "2026-11-18 15:10:00", "Delivery confirmed by recipient"],
    ],
  },
  {
    id: "ORD-IN-2026-009",
    customerEmail: "rajesh.nair@rediffmail.com",
    date: "2026-11-12 10:16:00",
    status: "paid",
    paymentMethod: "Net Banking",
    items: [["Coastline Weekender Duffel", "TR-BAG-041", 1, 2199]],
    history: [
      ["unpaid", "2026-11-12 10:16:00", "Order placed"],
      ["paid", "2026-11-12 10:21:00", "Net banking payment received"],
    ],
  },
  {
    id: "ORD-IN-2026-010",
    customerEmail: "neha.gupta@corp.in",
    date: "2026-11-08 09:03:00",
    status: "delivered",
    paymentMethod: "Credit Card",
    items: [["BreatheEasy Air Purifier", "HM-APP-113", 1, 9999]],
    history: [
      ["unpaid", "2026-11-08 09:03:00", "Order placed"],
      ["paid", "2026-11-08 09:06:00", "Card payment approved"],
      ["shipped", "2026-11-09 11:44:00", "Shipped via Blue Dart"],
      ["delivered", "2026-11-12 16:30:00", "Delivery confirmed by recipient"],
    ],
  },
];

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createDatabase(
  filename = resolve(process.env.DB_PATH || "data/orders.db"),
  { seed = true } = {},
) {
  if (filename !== ":memory:") {
    mkdirSync(dirname(filename), { recursive: true });
  }
  const database = new Database(filename);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      address_line TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_id INTEGER NOT NULL,
      order_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      total_amount REAL NOT NULL,
      current_status TEXT CHECK(current_status IN ('unpaid', 'paid', 'shipped', 'delivered'))
        NOT NULL DEFAULT 'unpaid',
      payment_method TEXT DEFAULT 'UPI',
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      sku TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      unit_price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE TABLE IF NOT EXISTS order_status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      status TEXT CHECK(status IN ('unpaid', 'paid', 'shipped', 'delivered')) NOT NULL,
      changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      changed_by TEXT NOT NULL DEFAULT 'Support Exec',
      notes TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(order_date DESC);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(current_status);
    CREATE INDEX IF NOT EXISTS idx_history_order_date
      ON order_status_history(order_id, changed_at);
  `);

  if (seed && database.prepare("SELECT COUNT(*) AS count FROM orders").get().count === 0) {
    seedDatabase(database);
  }
  return database;
}

function seedDatabase(database) {
  const insertCustomer = database.prepare(`
    INSERT OR IGNORE INTO customers
      (name, email, phone, address_line, city, state, pincode)
    VALUES (@name, @email, @phone, @addressLine, @city, @state, @pincode)
  `);
  const getCustomer = database.prepare("SELECT id FROM customers WHERE email = ?");
  const insertOrder = database.prepare(`
    INSERT INTO orders (id, customer_id, order_date, total_amount, current_status, payment_method)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertItem = database.prepare(`
    INSERT INTO order_items (order_id, product_name, sku, quantity, unit_price)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertHistory = database.prepare(`
    INSERT INTO order_status_history (order_id, status, changed_at, changed_by, notes)
    VALUES (?, ?, ?, ?, ?)
  `);

  const seed = database.transaction(() => {
    for (const customer of customers) insertCustomer.run(customer);
    for (const order of orderSeeds) {
      const customerId = getCustomer.get(order.customerEmail).id;
      const totalAmount = order.items.reduce(
        (total, [, , quantity, unitPrice]) => total + quantity * unitPrice,
        0,
      );
      insertOrder.run(
        order.id,
        customerId,
        order.date,
        totalAmount,
        order.status,
        order.paymentMethod,
      );
      for (const item of order.items) insertItem.run(order.id, ...item);
      for (const [status, changedAt, notes] of order.history) {
        insertHistory.run(order.id, status, changedAt, "OrderDesk System", notes);
      }
    }
  });
  seed();
}

export const db = createDatabase();

export function listOrders(database = db, { status, search } = {}) {
  const conditions = [];
  const params = {};
  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      throw new HttpError(400, "Status filter is not valid.");
    }
    conditions.push("o.current_status = @status");
    params.status = status;
  }
  if (search) {
    conditions.push(`(
      o.id LIKE @search COLLATE NOCASE
      OR c.name LIKE @search COLLATE NOCASE
      OR c.phone LIKE @search COLLATE NOCASE
    )`);
    params.search = `%${search}%`;
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  return database
    .prepare(`
      SELECT
        o.id,
        o.order_date AS orderDate,
        o.total_amount AS totalAmount,
        o.current_status AS currentStatus,
        o.payment_method AS paymentMethod,
        c.name AS customerName,
        c.city AS customerCity,
        c.phone AS customerPhone,
        COALESCE(SUM(oi.quantity), 0) AS itemCount
      FROM orders o
      JOIN customers c ON c.id = o.customer_id
      LEFT JOIN order_items oi ON oi.order_id = o.id
      ${where}
      GROUP BY o.id
      ORDER BY o.order_date DESC
    `)
    .all(params);
}

export function getOrderDetail(id, database = db) {
  const order = database
    .prepare(`
      SELECT
        o.id,
        o.order_date AS orderDate,
        o.total_amount AS totalAmount,
        o.current_status AS currentStatus,
        o.payment_method AS paymentMethod,
        c.id AS customerId,
        c.name AS customerName,
        c.email AS customerEmail,
        c.phone AS customerPhone,
        c.address_line AS addressLine,
        c.city AS customerCity,
        c.state AS customerState,
        c.pincode AS customerPincode
      FROM orders o
      JOIN customers c ON c.id = o.customer_id
      WHERE o.id = ?
    `)
    .get(id);
  if (!order) return null;

  const items = database
    .prepare(`
      SELECT
        id,
        product_name AS productName,
        sku,
        quantity,
        unit_price AS unitPrice,
        quantity * unit_price AS subtotal
      FROM order_items
      WHERE order_id = ?
      ORDER BY id
    `)
    .all(id);
  const history = database
    .prepare(`
      SELECT
        id,
        status,
        changed_at AS changedAt,
        changed_by AS changedBy,
        notes
      FROM order_status_history
      WHERE order_id = ?
      ORDER BY changed_at, id
    `)
    .all(id);

  return { ...order, items, history };
}

export function getMetrics(database = db) {
  const rows = database
    .prepare(`
      SELECT
        current_status AS status,
        COUNT(*) AS count,
        COALESCE(SUM(total_amount), 0) AS amount
      FROM orders
      GROUP BY current_status
    `)
    .all();
  const byStatus = Object.fromEntries(rows.map((row) => [row.status, row]));
  return {
    totalOrders: rows.reduce((total, row) => total + row.count, 0),
    pendingPaymentCount: byStatus.unpaid?.count ?? 0,
    pendingPaymentAmount: byStatus.unpaid?.amount ?? 0,
    readyForDispatchCount: byStatus.paid?.count ?? 0,
    inTransitCount: byStatus.shipped?.count ?? 0,
    deliveredCount: byStatus.delivered?.count ?? 0,
  };
}

export function transitionOrderStatus(
  id,
  { status, notes = "", changedBy = "Support Exec" },
  database = db,
) {
  if (!VALID_STATUSES.includes(status)) {
    throw new HttpError(400, "A valid order status is required.");
  }
  if (typeof notes !== "string" || notes.length > 500) {
    throw new HttpError(400, "Notes must be 500 characters or fewer.");
  }
  if (typeof changedBy !== "string" || !changedBy.trim() || changedBy.length > 80) {
    throw new HttpError(400, "A valid changedBy value of 80 characters or fewer is required.");
  }

  const update = database.transaction(() => {
    const order = database
      .prepare("SELECT current_status AS currentStatus FROM orders WHERE id = ?")
      .get(id);
    if (!order) throw new HttpError(404, "Order not found.");
    if (NEXT_STATUS[order.currentStatus] !== status) {
      throw new HttpError(
        409,
        order.currentStatus === "delivered"
          ? "Delivered orders are already complete."
          : `This order can only move from ${order.currentStatus} to ${NEXT_STATUS[order.currentStatus]}.`,
      );
    }

    database
      .prepare("UPDATE orders SET current_status = ? WHERE id = ?")
      .run(status, id);
    database
      .prepare(`
        INSERT INTO order_status_history (order_id, status, changed_by, notes)
        VALUES (?, ?, ?, ?)
      `)
      .run(id, status, changedBy.trim(), notes.trim() || null);
    return getOrderDetail(id, database);
  });

  return update();
}
