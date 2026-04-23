import { orderStatusLabel, type OrderStatus } from "@/lib/domain";

function badgeClass(status: OrderStatus) {
  switch (status) {
    case "NEW_REQUEST":
      return "border-sky-200 bg-sky-50 text-sky-900";
    case "PRELIMINARY_QUOTE":
      return "border-indigo-200 bg-indigo-50 text-indigo-900";
    case "UNDER_FACTORY_REVIEW":
      return "border-amber-200 bg-amber-50 text-amber-900";
    case "QUOTE_CONFIRMED":
      return "border-blue-200 bg-blue-50 text-blue-900";
    case "WAITING_CUSTOMER_APPROVAL":
      return "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-900";
    case "APPROVED_BY_CUSTOMER":
    case "APPROVED_BY_STAFF":
      return "border-emerald-200 bg-emerald-50 text-emerald-900";
    case "INVOICE_SENT":
    case "WAITING_PAYMENT":
      return "border-violet-200 bg-violet-50 text-violet-900";
    case "IN_PRODUCTION":
      return "border-orange-200 bg-orange-50 text-orange-900";
    case "READY_FOR_PICKUP":
      return "border-teal-200 bg-teal-50 text-teal-900";
    case "RELEASED_FROM_FACTORY":
    case "HANDOVER_COMPLETED":
    case "CLOSED":
      return "border-slate-200 bg-slate-50 text-slate-900";
    case "REJECTED":
    case "CANCELLED":
      return "border-rose-200 bg-rose-50 text-rose-900";
  }
}

export function StatusBadge(props: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeClass(props.status)}`}
      title={props.status}
    >
      {orderStatusLabel(props.status)}
    </span>
  );
}

