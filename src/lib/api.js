async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    ...options,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.error || `Request failed (${response.status}).`);
  }
  return payload;
}

export function fetchOrders({ status, search, signal } = {}) {
  const params = new URLSearchParams();
  if (status && status !== "all") params.set("status", status);
  if (search) params.set("search", search);
  const query = params.toString();
  return request(`/api/orders${query ? `?${query}` : ""}`, { signal });
}

export function fetchMetrics({ signal } = {}) {
  return request("/api/metrics", { signal });
}

export function fetchOrder(id, { signal } = {}) {
  return request(`/api/orders/${encodeURIComponent(id)}`, { signal });
}

export function updateOrderStatus(id, body) {
  return request(`/api/orders/${encodeURIComponent(id)}/status`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}
