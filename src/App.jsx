import { Component, useCallback, useEffect, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  CircleAlert,
  ClipboardList,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import MetricCards from "./components/MetricCards.jsx";
import OrderDetailSheet from "./components/OrderDetailSheet.jsx";
import OrderTable from "./components/OrderTable.jsx";
import { Card, Separator } from "./components/ui.jsx";
import { fetchMetrics, fetchOrder, fetchOrders, updateOrderStatus } from "./lib/api.js";

const initialMetrics = {
  totalOrders: 0,
  pendingPaymentCount: 0,
  pendingPaymentAmount: 0,
  readyForDispatchCount: 0,
  inTransitCount: 0,
  deliveredCount: 0,
};

const statusTabs = [
  { label: "All", value: "all" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Paid", value: "paid" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
];

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("OrderDesk interface error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center bg-slate-50 px-6">
          <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
            <CircleAlert className="mx-auto text-rose-500" size={30} />
            <h1 className="mt-4 text-lg font-semibold text-slate-900">We hit an unexpected error</h1>
            <p className="mt-2 text-sm text-slate-500">Refresh the page to reload your order workspace.</p>
            <button
              type="button"
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              onClick={() => window.location.reload()}
            >
              Refresh workspace
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(onDismiss, 3800);
    return () => window.clearTimeout(timeout);
  }, [toast, onDismiss]);

  if (!toast) return null;
  const isError = toast.type === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`toast-enter fixed bottom-5 right-5 z-[70] flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${
        isError ? "bg-rose-600" : "bg-slate-900"
      }`}
    >
      <span className={`grid h-6 w-6 place-items-center rounded-full ${isError ? "bg-white/15" : "bg-emerald-500"}`}>
        {isError ? <CircleAlert size={14} /> : <Check size={14} strokeWidth={2.5} />}
      </span>
      <span>{toast.message}</span>
      <button type="button" className="ml-1 text-white/70 hover:text-white" onClick={onDismiss} aria-label="Dismiss notification">
        <X size={15} />
      </button>
    </div>
  );
}

function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [metrics, setMetrics] = useState(initialMetrics);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState(null);
  const [listError, setListError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query.trim()), 220);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setListError("");
    fetchOrders({ status, search: debouncedQuery, signal: controller.signal })
      .then(setOrders)
      .catch((error) => {
        if (error.name !== "AbortError") setListError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [status, debouncedQuery, refreshKey]);

  useEffect(() => {
    const controller = new AbortController();
    setMetricsLoading(true);
    fetchMetrics({ signal: controller.signal })
      .then(setMetrics)
      .catch((error) => {
        if (error.name !== "AbortError") setToast({ type: "error", message: error.message });
      })
      .finally(() => {
        if (!controller.signal.aborted) setMetricsLoading(false);
      });
    return () => controller.abort();
  }, [refreshKey]);

  useEffect(() => {
    if (!selectedOrderId) {
      setSelectedOrder(null);
      setDetailLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    setDetailLoading(true);
    fetchOrder(selectedOrderId, { signal: controller.signal })
      .then(setSelectedOrder)
      .catch((error) => {
        if (error.name !== "AbortError") setToast({ type: "error", message: error.message });
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailLoading(false);
      });
    return () => controller.abort();
  }, [selectedOrderId, refreshKey]);

  const dismissToast = useCallback(() => setToast(null), []);

  const handleTransition = async (id, payload) => {
    setUpdating(true);
    try {
      const updated = await updateOrderStatus(id, payload);
      setSelectedOrder(updated);
      setRefreshKey((key) => key + 1);
      setToast({
        type: "success",
        message:
          updated.currentStatus === "paid"
            ? "Order marked as paid successfully."
            : updated.currentStatus === "shipped"
              ? "Order dispatched successfully."
              : "Delivery confirmed successfully.",
      });
    } catch (error) {
      setToast({ type: "error", message: error.message });
    } finally {
      setUpdating(false);
    }
  };

  const selectedTab = statusTabs.find((tab) => tab.value === status)?.label.toLowerCase();

  return (
    <div className="min-h-screen bg-[#f6f8fc] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1500px] items-center justify-between px-4 sm:px-7 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-200">
              <ClipboardList size={19} strokeWidth={2.2} />
            </div>
            <div>
              <p className="text-[15px] font-bold tracking-tight text-slate-900">OrderDesk</p>
              <p className="-mt-0.5 text-[10px] font-medium tracking-wide text-slate-400">SUPPORT WORKSPACE</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> All systems operational
            </span>
            <button
              type="button"
              className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute right-[7px] top-[7px] h-1.5 w-1.5 rounded-full bg-blue-600 ring-2 ring-white" />
            </button>
            <Separator className="hidden h-7 w-px sm:block" />
            <button type="button" className="flex items-center gap-2 rounded-xl p-1.5 pr-2 transition hover:bg-slate-50">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700">
                AS
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold text-slate-700">Ananya S.</span>
                <span className="block text-[10px] text-slate-400">Support executive</span>
              </span>
              <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 lg:px-10">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-7 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-blue-600">
              <Sparkles size={13} /> Support overview
            </div>
            <h1 className="text-[26px] font-bold tracking-[-0.04em] text-slate-900 sm:text-[30px]">
              Order management
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Track payments, dispatches, and deliveries in one place.
            </p>
          </div>
          <div className="flex w-fit items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-sm">
            <ShieldCheck size={15} className="text-emerald-600" />
            Secure workspace
          </div>
        </div>

        <MetricCards metrics={metrics} loading={metricsLoading} />

        <Card className="mt-6 overflow-hidden">
          <div className="flex flex-col gap-4 px-4 pb-4 pt-5 sm:px-5 sm:pb-0">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">All orders</h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Search, review, and move orders through their lifecycle.
                </p>
              </div>
              <label className="relative block w-full sm:max-w-[300px]">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search order, customer, phone…"
                  aria-label="Search order ID, customer, or phone"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>
            <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pt-1 scrollbar-none" role="tablist" aria-label="Filter orders by status">
              {statusTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={status === tab.value}
                  onClick={() => setStatus(tab.value)}
                  className={`relative shrink-0 rounded-t-lg px-3 py-2.5 text-xs font-semibold transition-colors ${
                    status === tab.value
                      ? "text-blue-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  {tab.label}
                  {status === tab.value && (
                    <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-blue-600" />
                  )}
                </button>
              ))}
            </div>
          </div>
          <Separator />
          {listError ? (
            <div className="px-6 py-14 text-center">
              <CircleAlert className="mx-auto text-rose-500" size={22} />
              <p className="mt-3 text-sm font-semibold text-slate-700">Couldn’t load orders</p>
              <p className="mt-1 text-xs text-slate-500">{listError}</p>
              <button
                type="button"
                className="mt-4 text-xs font-semibold text-blue-700 hover:text-blue-800"
                onClick={() => setRefreshKey((key) => key + 1)}
              >
                Try again
              </button>
            </div>
          ) : (
            <OrderTable orders={orders} loading={loading} onSelectOrder={setSelectedOrderId} />
          )}
        </Card>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck size={12} /> Order updates are recorded in the status history.
          <span className="hidden sm:inline">Viewing {selectedTab} orders.</span>
        </p>
      </main>

      <OrderDetailSheet
        orderId={selectedOrderId}
        order={selectedOrder}
        loading={detailLoading}
        updating={updating}
        onClose={() => setSelectedOrderId(null)}
        onTransition={handleTransition}
      />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}
