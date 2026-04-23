import { formatMnt } from "@/lib/domain";
import { publicLink } from "./email";

function baseLayout(title: string, bodyHtml: string) {
  return `
<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial; line-height:1.5; color:#0f172a;">
  <div style="max-width:640px;margin:0 auto;padding:24px;">
    <div style="border:1px solid #e2e8f0;border-radius:12px;padding:18px;">
      <h1 style="margin:0;font-size:18px;">${title}</h1>
      <div style="margin-top:12px;font-size:14px;color:#334155;">
        ${bodyHtml}
      </div>
      <p style="margin-top:16px;font-size:12px;color:#64748b;">
        Нью Тех Вен ХХК
      </p>
    </div>
  </div>
</div>
`;
}

export function requestReceivedEmail(params: { orderToken: string; orderTypeLabel: string }) {
  const link = publicLink(`/order-status/${params.orderToken}`);
  return {
    subject: "Хүсэлт бүртгэгдлээ",
    html: baseLayout(
      "Хүсэлт бүртгэгдлээ",
      `
        <p>Таны <strong>${params.orderTypeLabel}</strong> хүсэлт амжилттай бүртгэгдлээ.</p>
        <p>Төлөв харах: <a href="${link}">${link}</a></p>
      `,
    ),
  };
}

export function quoteReadyEmail(params: { quoteToken: string; totalMnt: number }) {
  const link = publicLink(`/quote/${params.quoteToken}`);
  return {
    subject: "Үнийн санал бэлэн боллоо",
    html: baseLayout(
      "Үнийн санал бэлэн боллоо",
      `
        <p>Үнийн санал: <strong>${formatMnt(params.totalMnt)}</strong></p>
        <p>Дэлгэрэнгүй харах / зөвшөөрөх: <a href="${link}">${link}</a></p>
      `,
    ),
  };
}

export function invoiceSentEmail(params: { invoiceToken: string; amountMnt: number; invoiceNo: string }) {
  const link = publicLink(`/invoice/${params.invoiceToken}`);
  return {
    subject: `Нэхэмжлэл илгээгдлээ (${params.invoiceNo})`,
    html: baseLayout(
      "Нэхэмжлэл илгээгдлээ",
      `
        <p>Нэхэмжлэл № <strong>${params.invoiceNo}</strong></p>
        <p>Дүн: <strong>${formatMnt(params.amountMnt)}</strong></p>
        <p>Нэхэмжлэл харах/хэвлэх: <a href="${link}">${link}</a></p>
      `,
    ),
  };
}

export function goodsReleasedEmail(params: { orderToken: string }) {
  const link = publicLink(`/order-status/${params.orderToken}`);
  return {
    subject: "Бараа үйлдвэрээс гарлаа",
    html: baseLayout(
      "Бараа үйлдвэрээс гарлаа",
      `
        <p>Таны захиалгын бараа үйлдвэрээс гарсан тухай мэдэгдэл.</p>
        <p>Төлөв харах: <a href="${link}">${link}</a></p>
      `,
    ),
  };
}

export function dispatchReadyEmail(params: { dispatchToken: string; docNo: string }) {
  const link = publicLink(`/dispatch/${params.dispatchToken}`);
  return {
    subject: `Зарлагын баримт (${params.docNo})`,
    html: baseLayout(
      "Зарлагын баримт",
      `
        <p>Баримт № <strong>${params.docNo}</strong></p>
        <p>Харах/хэвлэх: <a href="${link}">${link}</a></p>
      `,
    ),
  };
}

