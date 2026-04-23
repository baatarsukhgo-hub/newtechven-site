# Захиалга / Үнийн санал / Нэхэмжлэл / Зарлага (нэмэлт хөгжүүлэлт)

Энэ шинэчлэл нь одоо байгаа `newtechven-site` (Next.js App Router) веб дээр **тусдаа шинэ төсөл босголгүйгээр** захиалгын урсгал + дотоод админ хэсгийг нэмсэн.

## Технологи / Архитектур

- Frontend: Next.js App Router (`app/*`), TailwindCSS.
- Admin хамгаалалт: Next.js `middleware.ts` дээр HTTP Basic Auth (`/admin/*`, `/api/admin/*`).
- RBAC: Basic Auth хэрэглэгч бүр role-той (`ADMIN|SALES|FACTORY|MANAGER`), API дээр permission check хийдэг.
- DB: SQLite (`node:sqlite`) файл DB — `data/app.db` (автоматаар үүснэ).
- Public access: token-based (`/quote/[token]`, `/invoice/[token]`, `/order-status/[token]`, `/dispatch/[token]`) — шууд ID expose хийхгүй.
- Notification: `notifications` хүснэгт + email abstraction (`EMAIL_PROVIDER=console|resend`).
  - `console` үед `data/outbox.ndjson` файлд “илгээсэн” лог бичигдэнэ.

## ENV тохиргоо

`.env.local` (эсвэл production env) дээр:

```bash
# Admin Basic Auth + Role (заавал)
# Формат: user=password:ROLE;user2=password2:ROLE
ADMIN_BASIC_USERS=admin=admin123:ADMIN;sales=sales123:SALES;factory=factory123:FACTORY;manager=manager123:MANAGER

# Public links (email доторх линк зөв гарах)
PUBLIC_BASE_URL=http://localhost:3000

# Email provider
EMAIL_PROVIDER=console
EMAIL_FROM="Нью Тех Вен ХХК <no-reply@example.com>"

# Хэрэв Resend ашиглах бол:
# EMAIL_PROVIDER=resend
# RESEND_API_KEY=...

# Demo seed (сонголттой)
SEED_DEMO_DATA=1
```

## DB / Seed / Migration

- Schema + seed нь `lib/db.ts` дээр **эхний request дээр автоматаар** хийгдэнэ.
- Demo seed (`SEED_DEMO_DATA=1`) үед:
  - 4 хэрэглэгч (DB дээр) + 3 харилцагч + 3 demo захиалга үүснэ.
- Reset хийх бол `data/app.db`-г устгаад серверээ дахин асаахад schema/seed дахин сууна.

## Үнэ (price_table) — чухал логик

Бөөрөнхий төрлийн үнэ нь дараах нийлмэл түлхүүрээр тодорхойлогдоно:

- `product_group` (`ROUND_DUCT|ROUND_FITTING`)
- `product_type` (PIPE, ELBOW_90, …)
- `subtype` (nullable, PLUS/Y/CH/TY)
- `size` (Ø хэмжээ)

Admin дээр `/admin/prices` хуудсаар `price_table`-г удирдана. Public round захиалга дээр үнэ lookup хийхдээ `product_group + product_type + subtype + size`-аар хамгийн сүүлийн (`effective_from` хамгийн их, `<= today`) active үнийг сонгоно.

## Нэмэгдсэн route-ууд

Public:
- `/order` — захиалгын landing
- `/order/round` — бөөрөнхий хоолойн захиалга (auto price)
- `/order/rect` — дөрвөлжин хоолойн үнийн хүсэлт
- `/order-status/[token]` — төлөв + түүх
- `/quote/[token]` — үнийн санал харах + approve/decline
- `/invoice/[token]` — нэхэмжлэл (print/PDF-ready)
- `/dispatch/[token]` — зарлагын баримт (print/PDF-ready)

Admin (Basic Auth шаардлагатай):
- `/admin` — dashboard (KPI + widgets)
- `/admin/orders` — захиалгын жагсаалт (filter/search)
- `/admin/orders/[id]` — дэлгэрэнгүй + actions + audit log + notification history
- `/admin/prices` — price_table удирдлага (filter/add/edit/deactivate)
- `/admin/customers` — харилцагчийн жагсаалт
- `/admin/customers/[id]` — харилцагчийн дэлгэрэнгүй + internal note
- `/admin/products` — products (минимал CRUD)
- `/admin/quotes` — quote list
- `/admin/invoices` — invoice list
- `/admin/dispatch` — dispatch list
- `/admin/settings` — company info / payment settings (минимал)

API:
- `GET /api/public/catalog/round`
- `POST /api/public/orders/round`
- `POST /api/public/orders/rect`
- `POST /api/public/quote/[token]/respond`
- `POST /api/admin/orders/[id]/confirm-quote`
- `POST /api/admin/orders/[id]/send-quote`
- `POST /api/admin/orders/[id]/approve-on-behalf`
- `POST /api/admin/orders/[id]/generate-invoice`
- `POST /api/admin/orders/[id]/mark-released`
- `POST /api/admin/orders/[id]/generate-dispatch`
- `POST /api/admin/prices` (create/update/deactivate)
- `POST /api/admin/products` (create)
- `POST /api/admin/products/[id]` (update)
- `POST /api/admin/customers/[id]` (internal note update)
- `POST /api/admin/settings` (company settings)

## Demo flow (гар ажиллагаатай шалгалт)

1) Customer (round):
- `/order/round` → мөр нэмэх → submit
- submit-ийн дараа `/quote/...` (PRELIMINARY) + `/order-status/...` линк гарна

2) Admin:
- `/admin` эсвэл `/admin/orders` (Basic Auth prompt гарна)
- order detail дээр:
  - `Quote баталгаажуулах` → status өөрчлөгдөнө
  - `Quote линк илгээх` → email илгээгдэнэ (console provider үед `data/outbox.ndjson`)
  - `Ажилтан өмнөөс зөвшөөрөх` → reason шаарддаг + audit log үлдэнэ
  - `Нэхэмжлэл үүсгэх/илгээх` → `/invoice/[token]` үүснэ
  - `Бараа гарсан` / `Зарлагын баримт үүсгэх/илгээх` → `/dispatch/[token]`

3) Customer approve/decline:
- Admin явуулсан `/quote/[token]` линкээр орж approve/decline хийнэ.

## Анхаарах

- `node:sqlite` нь Node дээр experimental warning өгч магадгүй.
- `middleware.ts` нь Next 16 дээр “deprecated” warning гарч магадгүй (дараа нь шинэ convention рүү шилжүүлж болно).

