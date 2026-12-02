import { ArrowUpRight, ChevronRight, PackageSearch } from "lucide-react";
import { formatCurrency, formatDateTime } from "../lib/format.js";
import StatusBadge from "./StatusBadge.jsx";

function TableSkeleton() {
  return Array.from({ length: 5 }, (_, index) => (
    <tr key={index} className="border-t border-slate-100">
      {Array.from({ length: 6 }, (_cell, cellIndex) => (
        <td key={cellIndex} className="px-5 py-[18px]">
          <div className={`skeleton h-4 rounded ${cellIndex === 0 ? "w-28" : "w-20"}`} />
        </td>
      ))}
    </tr>
  ));
}

export default function OrderTable({ orders, loading, onSelectOrder }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[790px] border-collapse text-left">
        <thead>
          <tr className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-[0.07em] text-slate-400">
            <th className="px-5 py-3.5">Order</th>
            <th className="px-5 py-3.5">Customer</th>
            <th className="px-5 py-3.5">Date &amp; time</th>
            <th className="px-5 py-3.5 text-center">Items</th>
            <th className="px-5 py-3.5">Amount</th>
            <th className="px-5 py-3.5">Status</th>
            <th className="px-5 py-3.5"><span className="sr-only">View details</span></th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <TableSkeleton />
          ) : orders.length ? (
            orders.map((order) => {
              const date = formatDateTime(order.orderDate);
              return (
                <tr
                  key={order.id}
                  className="group cursor-pointer border-t border-slate-100 transition-colors hover:bg-blue-50/35"
                  onClick={() => onSelectOrder(order.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelectOrder(order.id);
                    }
                  }}
                  tabIndex={0}
                  aria-label={`View order ${order.id} for ${order.customerName}`}
                >
                  <td className="px-5 py-[17px]">
                    <span className="font-mono text-[12px] font-semibold tracking-tight text-slate-800">
                      {order.id}
                    </span>
                  </td>
                  <td className="px-5 py-[17px]">
                    <p className="text-[13px] font-semibold text-slate-800">{order.customerName}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{order.customerCity}</p>
                  </td>
                  <td className="px-5 py-[17px]">
                    <p className="text-[13px] text-slate-700">{date.date}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{date.time}</p>
                  </td>
                  <td className="px-5 py-[17px] text-center text-[13px] text-slate-600">
                    {order.itemCount}
                  </td>
                  <td className="px-5 py-[17px] text-[13px] font-semibold text-slate-800">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="px-5 py-[17px]"><StatusBadge status={order.currentStatus} /></td>
                  <td className="px-5 py-[17px] text-right">
                    <button
                      type="button"
                      className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-white hover:text-blue-700 group-hover:text-blue-700"
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectOrder(order.id);
                      }}
                      aria-label={`View details for ${order.id}`}
                    >
                      View <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={7} className="px-5 py-16 text-center">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                  <PackageSearch size={20} />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-700">No orders found</p>
                <p className="mt-1 text-xs text-slate-400">Try another search or status filter.</p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {!loading && orders.length > 0 && (
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
          <p className="text-xs text-slate-400">
            Showing <span className="font-semibold text-slate-600">{orders.length}</span> orders
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
            Latest first <ArrowUpRight size={13} />
          </span>
        </div>
      )}
    </div>
  );
}
