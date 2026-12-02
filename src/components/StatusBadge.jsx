import { Check } from "lucide-react";

const statusStyles = {
  unpaid: "bg-amber-50 text-amber-700 ring-amber-200/70",
  paid: "bg-sky-50 text-sky-700 ring-sky-200/70",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
};

const statusLabels = {
  unpaid: "Unpaid",
  paid: "Paid",
  shipped: "Shipped",
  delivered: "Delivered",
};

export default function StatusBadge({ status, compact = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${statusStyles[status] || "bg-slate-100 text-slate-700 ring-slate-200"} ${compact ? "px-2 py-0.5" : ""}`}
    >
      {status === "delivered" && <Check size={12} strokeWidth={2.5} />}
      {statusLabels[status] || status}
    </span>
  );
}
