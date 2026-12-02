import { Check, Circle, Clock3 } from "lucide-react";
import { formatDateTime } from "../lib/format.js";

const stages = [
  { key: "unpaid", title: "Order placed", pending: "Awaiting payment" },
  { key: "paid", title: "Payment confirmed", pending: "Payment pending" },
  { key: "shipped", title: "Order shipped", pending: "Not dispatched yet" },
  { key: "delivered", title: "Order delivered", pending: "Awaiting delivery" },
];

export default function StatusTimeline({ history }) {
  const eventsByStatus = new Map(history.map((event) => [event.status, event]));

  return (
    <ol className="relative ml-1">
      {stages.map((stage, index) => {
        const event = eventsByStatus.get(stage.key);
        const completed = Boolean(event);
        const date = event ? formatDateTime(event.changedAt) : null;
        const isLast = index === stages.length - 1;
        return (
          <li key={stage.key} className="relative flex gap-3.5 pb-6 last:pb-0">
            {!isLast && (
              <span
                className={`absolute left-[11px] top-6 h-[calc(100%-5px)] w-px ${
                  completed && eventsByStatus.has(stages[index + 1].key)
                    ? "bg-blue-200"
                    : "bg-slate-200"
                }`}
              />
            )}
            <span
              className={`relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                completed
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                  : "border border-slate-200 bg-white text-slate-300"
              }`}
            >
              {completed ? <Check size={12} strokeWidth={2.8} /> : <Circle size={7} fill="currentColor" />}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-start justify-between gap-2">
                <p className={`text-[13px] font-semibold ${completed ? "text-slate-800" : "text-slate-400"}`}>
                  {completed ? stage.title : stage.pending}
                </p>
                {completed && (
                  <span className="shrink-0 text-[10px] font-medium text-slate-400">{date.time}</span>
                )}
              </div>
              {completed ? (
                <>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {date.date} <span className="mx-1">·</span> {event.changedBy}
                  </p>
                  {event.notes && (
                    <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-2 text-xs leading-relaxed text-slate-500">
                      {event.notes}
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <Clock3 size={11} /> Stage pending
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
