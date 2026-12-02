import {
  ArrowDownLeft,
  ArrowRight,
  BadgeCheck,
  Box,
  CircleDollarSign,
  PackageCheck,
} from "lucide-react";
import { Card } from "./ui.jsx";
import { formatCurrency } from "../lib/format.js";

const metricsConfig = [
  {
    key: "totalOrders",
    label: "Total orders",
    icon: Box,
    tone: "blue",
    value: (metrics) => metrics.totalOrders,
    detail: "Across all order stages",
  },
  {
    key: "pendingPaymentCount",
    label: "Pending payment",
    icon: CircleDollarSign,
    tone: "amber",
    value: (metrics) => metrics.pendingPaymentCount,
    detail: (metrics) => formatCurrency(metrics.pendingPaymentAmount),
  },
  {
    key: "readyForDispatchCount",
    label: "Ready for dispatch",
    icon: ArrowRight,
    tone: "sky",
    value: (metrics) => metrics.readyForDispatchCount,
    detail: "Paid · awaiting shipment",
  },
  {
    key: "inTransitCount",
    label: "In transit",
    icon: ArrowDownLeft,
    tone: "indigo",
    value: (metrics) => metrics.inTransitCount,
    detail: "On the way to customers",
  },
  {
    key: "deliveredCount",
    label: "Delivered",
    icon: PackageCheck,
    tone: "emerald",
    value: (metrics) => metrics.deliveredCount,
    detail: "Successfully completed",
  },
];

const toneStyles = {
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
  sky: "bg-sky-50 text-sky-600",
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
};

export default function MetricCards({ metrics, loading }) {
  return (
    <section aria-label="Order metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {metricsConfig.map(({ key, label, icon: Icon, tone, value, detail }) => (
        <Card key={key} className="min-h-[142px] p-4 sm:p-[18px]">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[13px] font-medium text-slate-500">{label}</p>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${toneStyles[tone]}`}>
              {loading ? <span className="skeleton h-4 w-4 rounded" /> : <Icon size={17} strokeWidth={1.9} />}
            </span>
          </div>
          {loading ? (
            <div className="skeleton mt-4 h-7 w-16 rounded-md" />
          ) : (
            <p className="mt-2 text-[26px] font-semibold leading-none tracking-tight text-slate-900">
              {value(metrics)}
            </p>
          )}
          {loading ? (
            <div className="skeleton mt-3 h-3 w-28 rounded" />
          ) : (
            <p className="mt-2 text-xs text-slate-400">
              {typeof detail === "function" ? detail(metrics) : detail}
            </p>
          )}
        </Card>
      ))}
    </section>
  );
}
