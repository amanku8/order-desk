import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  createDatabase,
  getOrderDetail,
  HttpError,
  transitionOrderStatus,
} from "../db.js";

let database;

function createTestOrder() {
  database = createDatabase(":memory:", { seed: false });
  const customerId = database
    .prepare(`
      INSERT INTO customers (name, email, phone, address_line, city, state, pincode)
      VALUES ('Test Customer', 'test@example.com', '+91 90000 00000', '1 Test Road', 'Pune', 'Maharashtra', '411001')
    `)
    .run().lastInsertRowid;
  database
    .prepare(`
      INSERT INTO orders (id, customer_id, total_amount, current_status)
      VALUES ('ORD-TEST-1', ?, 100, 'unpaid')
    `)
    .run(customerId);
  database
    .prepare(`
      INSERT INTO order_status_history (order_id, status, changed_by, notes)
      VALUES ('ORD-TEST-1', 'unpaid', 'OrderDesk System', 'Order placed')
    `)
    .run();
}

afterEach(() => {
  database?.close();
  database = undefined;
});

describe("order status transitions", () => {
  it("allows only the next lifecycle step and records the audit event", () => {
    createTestOrder();

    const updated = transitionOrderStatus(
      "ORD-TEST-1",
      { status: "paid", notes: "Payment verified", changedBy: "Support Exec" },
      database,
    );

    assert.equal(updated.currentStatus, "paid");
    assert.equal(updated.history.at(-1).status, "paid");
    assert.equal(updated.history.at(-1).notes, "Payment verified");
    assert.equal(updated.history.at(-1).changedBy, "Support Exec");
  });

  it("rejects skipped and backward transitions without changing the order", () => {
    createTestOrder();

    assert.throws(
      () => transitionOrderStatus("ORD-TEST-1", { status: "shipped" }, database),
      (error) => error instanceof HttpError && error.status === 409,
    );
    assert.equal(getOrderDetail("ORD-TEST-1", database).currentStatus, "unpaid");

    transitionOrderStatus("ORD-TEST-1", { status: "paid" }, database);
    assert.throws(
      () => transitionOrderStatus("ORD-TEST-1", { status: "unpaid" }, database),
      (error) => error instanceof HttpError && error.status === 409,
    );
  });

  it("allows the complete forward lifecycle and keeps delivered orders terminal", () => {
    createTestOrder();
    transitionOrderStatus("ORD-TEST-1", { status: "paid" }, database);
    transitionOrderStatus("ORD-TEST-1", { status: "shipped" }, database);
    const delivered = transitionOrderStatus(
      "ORD-TEST-1",
      { status: "delivered" },
      database,
    );

    assert.equal(delivered.currentStatus, "delivered");
    assert.deepEqual(
      delivered.history.map((event) => event.status),
      ["unpaid", "paid", "shipped", "delivered"],
    );
    assert.throws(
      () => transitionOrderStatus("ORD-TEST-1", { status: "paid" }, database),
      (error) => error instanceof HttpError && error.status === 409,
    );
  });

  it("rejects an invalid status and missing orders", () => {
    createTestOrder();

    assert.throws(
      () => transitionOrderStatus("ORD-TEST-1", { status: "refunded" }, database),
      (error) => error instanceof HttpError && error.status === 400,
    );
    assert.throws(
      () => transitionOrderStatus("ORD-MISSING", { status: "paid" }, database),
      (error) => error instanceof HttpError && error.status === 404,
    );
  });
});
