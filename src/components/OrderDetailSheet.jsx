import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  CreditCard,
  MapPin,
  PackageCheck,
  PackageOpen,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "../lib/format.js";
import StatusBadge from "./StatusBadge.jsx";
import StatusTimeline from "./StatusTimeline.jsx";
import { Button, Separator } from "./ui.jsx";

const nextAction = {
  unpaid: { label: "Mark as paid", icon: CreditCard },
  paid: { label: "Dispatch & ship", icon: Truck },
  shipped: { label: "Confirm delivery", icon: PackageCheck },
  delivered: { label: "Completed", icon: CheckCircle2 },
};

function DetailSkeleton() {
  return (
    <div className="space-y-5 px-5 py-6">
      {[120, 180, 230, 160].map((width, index) => (
        <div key={index} className="space-y-3">
          <div className="skeleton h-4 rounded" style={{ width }} />
          <div className="skeleton h-20 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function SectionTitle({ children, trailing }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-[13px] font-semibold text-slate-800">{children}</h3>
      {trailing && <span className="text-[11px] text-slate-400">{trailing}</span>}
    </div>
  );
}

export default function OrderDetailSheet({
  orderId,
  order,
  loading,
  updating,
  onClose,
  onTransition,
}) {
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setNotes("");
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [orderId, onClose]);

  if (!orderId) return null;

  const displayOrder = order?.id === orderId ? order : null;
  const date = displayOrder ? formatDateTime(displayOrder.orderDate) : null;
  const action = displayOrder ? nextAction[displayOrder.currentStatus] : null;
  const ActionIcon = action?.icon;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close order details"
        className="absolute inset-0 h-full w-full cursor-default bg-slate-950/35 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-sheet-title"
        className="sheet-enter absolute inset-y-0 right-0 flex w-full max-w-[560px] flex-col bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
              Order details
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <h2
                id="order-sheet-title"
                className="font-mono text-[17px] font-bold tracking-tight text-slate-900"
              >
                {orderId}
              </h2>
              {displayOrder && <StatusBadge status={displayOrder.currentStatus} />}
            </div>
            {date && (
              <p className="mt-1.5 text-xs text-slate-400">
                Placed {date.date} at {date.time}
              </p>
            )}
          </div>
          <button
            type="button"
            className="ml-3 grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {loading || !displayOrder ? (
            <DetailSkeleton />
          ) : (
            <div className="space-y-6 px-5 py-5 sm:px-7 sm:py-6">
              <section>
                <SectionTitle trailing={displayOrder.paymentMethod}>
                  <span className="inline-flex items-center gap-2">
                    <UserRound size={15} className="text-slate-400" /> Customer
                  </span>
                </SectionTitle>
                <div className="rounded-xl border border-slate-200/80 p-4">
                  <p className="text-sm font-semibold text-slate-900">{displayOrder.customerName}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
                    <a className="hover:text-blue-700" href={`tel:${displayOrder.customerPhone.replace(/\s/g, "")}`}>
                      {displayOrder.customerPhone}
                    </a>
                    <a className="hover:text-blue-700" href={`mailto:${displayOrder.customerEmail}`}>
                      {displayOrder.customerEmail}
                    </a>
                  </div>
                  <Separator className="my-3" />
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                    <MapPin size={14} className="mt-0.5 shrink-0 text-slate-400" />
                    <span>
                      {displayOrder.addressLine}, {displayOrder.customerCity},{" "}
                      {displayOrder.customerState} – {displayOrder.customerPincode}
                    </span>
                  </p>
                </div>
              </section>

              <section>
                <SectionTitle trailing={`${displayOrder.items.length} line ${displayOrder.items.length === 1 ? "item" : "items"}`}>
                  <span className="inline-flex items-center gap-2">
                    <PackageOpen size={15} className="text-slate-400" /> Items ordered
                  </span>
                </SectionTitle>
                <div className="overflow-hidden rounded-xl border border-slate-200/80">
                  <div className="divide-y divide-slate-100">
                    {displayOrder.items.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-4 px-3.5 py-3">
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium leading-snug text-slate-800">
                            {item.productName}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            SKU {item.sku} <span className="mx-1">·</span> Qty {item.quantity}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-[13px] font-semibold text-slate-800">
                            {formatCurrency(item.subtotal)}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {formatCurrency(item.unitPrice)} each
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3.5 py-3">
                    <span className="text-xs font-medium text-slate-500">Order total</span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(displayOrder.totalAmount)}
                    </span>
                  </div>
                </div>
              </section>

              <section>
                <SectionTitle>Order timeline</SectionTitle>
                <div className="rounded-xl border border-slate-200/80 px-3.5 py-4">
                  <StatusTimeline history={displayOrder.history} />
                </div>
              </section>
            </div>
          )}
        </div>

        {!loading && displayOrder && (
          <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-4 sm:px-7">
            {displayOrder.currentStatus === "delivered" ? (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-sm font-semibold text-emerald-700">
                <Check size={17} strokeWidth={2.5} /> Order completed
              </div>
            ) : (
              <>
                <label htmlFor="order-note" className="mb-1.5 block text-xs font-medium text-slate-600">
                  Add an operational note <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="order-note"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder="e.g. Shipped via Blue Dart · AWB #90214"
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400"
                />
                <Button
                  className="mt-3 w-full"
                  disabled={updating}
                  onClick={() =>
                    onTransition(displayOrder.id, {
                      status:
                        displayOrder.currentStatus === "unpaid"
                          ? "paid"
                          : displayOrder.currentStatus === "paid"
                            ? "shipped"
                            : "delivered",
                      notes,
                    })
                  }
                >
                  {updating ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <ActionIcon size={16} />
                  )}
                  {updating ? "Updating order…" : action?.label}
                  {!updating && <ArrowUpRight size={15} className="ml-auto" />}
                </Button>
              </>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
