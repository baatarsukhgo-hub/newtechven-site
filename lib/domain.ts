export type OrderType = "ROUND" | "RECT";

export type PricingMode = "AUTO" | "MANUAL";

export type OrderStatus =
  | "NEW_REQUEST"
  | "PRELIMINARY_QUOTE"
  | "UNDER_FACTORY_REVIEW"
  | "QUOTE_CONFIRMED"
  | "WAITING_CUSTOMER_APPROVAL"
  | "APPROVED_BY_CUSTOMER"
  | "APPROVED_BY_STAFF"
  | "INVOICE_SENT"
  | "WAITING_PAYMENT"
  | "IN_PRODUCTION"
  | "READY_FOR_PICKUP"
  | "RELEASED_FROM_FACTORY"
  | "HANDOVER_COMPLETED"
  | "CLOSED"
  | "REJECTED"
  | "CANCELLED";

export function isOrderStatus(value: string): value is OrderStatus {
  return (
    value === "NEW_REQUEST" ||
    value === "PRELIMINARY_QUOTE" ||
    value === "UNDER_FACTORY_REVIEW" ||
    value === "QUOTE_CONFIRMED" ||
    value === "WAITING_CUSTOMER_APPROVAL" ||
    value === "APPROVED_BY_CUSTOMER" ||
    value === "APPROVED_BY_STAFF" ||
    value === "INVOICE_SENT" ||
    value === "WAITING_PAYMENT" ||
    value === "IN_PRODUCTION" ||
    value === "READY_FOR_PICKUP" ||
    value === "RELEASED_FROM_FACTORY" ||
    value === "HANDOVER_COMPLETED" ||
    value === "CLOSED" ||
    value === "REJECTED" ||
    value === "CANCELLED"
  );
}

export function orderStatusLabel(status: OrderStatus) {
  switch (status) {
    case "NEW_REQUEST":
      return "Шинэ хүсэлт";
    case "PRELIMINARY_QUOTE":
      return "Урьдчилсан үнийн санал";
    case "UNDER_FACTORY_REVIEW":
      return "Үйлдвэр хянаж байна";
    case "QUOTE_CONFIRMED":
      return "Үнийн санал баталгаажсан";
    case "WAITING_CUSTOMER_APPROVAL":
      return "Харилцагчийн зөвшөөрөл хүлээж байна";
    case "APPROVED_BY_CUSTOMER":
      return "Харилцагч зөвшөөрсөн";
    case "APPROVED_BY_STAFF":
      return "Ажилтан өмнөөс зөвшөөрсөн";
    case "INVOICE_SENT":
      return "Нэхэмжлэл илгээгдсэн";
    case "WAITING_PAYMENT":
      return "Төлбөр хүлээж байна";
    case "IN_PRODUCTION":
      return "Үйлдвэрлэлд";
    case "READY_FOR_PICKUP":
      return "Бэлэн болсон";
    case "RELEASED_FROM_FACTORY":
      return "Үйлдвэрээс гарсан";
    case "HANDOVER_COMPLETED":
      return "Хүлээлгэн өгсөн";
    case "CLOSED":
      return "Хаагдсан";
    case "REJECTED":
      return "Татгалзсан";
    case "CANCELLED":
      return "Цуцалсан";
  }
}

export function formatMnt(amountMnt: number) {
  return new Intl.NumberFormat("mn-MN").format(amountMnt) + " ₮";
}

