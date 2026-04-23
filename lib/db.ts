import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { newPublicToken } from "./tokens";

type DbState = {
  db: DatabaseSync;
  initialized: boolean;
};

declare global {
  // eslint-disable-next-line no-var
  var __NTV_DB_STATE__: DbState | undefined;
}

function getDbPath() {
  return path.join(process.cwd(), "data", "app.db");
}

function initSchema(db: DatabaseSync) {
  db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  company_name TEXT,
  contact_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  internal_note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS product_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  code TEXT,
  product_type TEXT,
  unit TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  description TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS product_prices (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size_key TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'ш',
  unit_price_mnt INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(product_id, size_key)
);

-- New price table (required key: group + type + subtype + size)
CREATE TABLE IF NOT EXISTS price_table (
  id TEXT PRIMARY KEY,
  product_group TEXT NOT NULL,
  product_type TEXT NOT NULL,
  subtype TEXT,
  size INTEGER NOT NULL,
  unit_price_mnt INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'MNT',
  effective_from TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(product_group, product_type, subtype, size, effective_from, is_active)
);

CREATE INDEX IF NOT EXISTS idx_price_table_lookup ON price_table(product_type, subtype, size, is_active, effective_from);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  public_token TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  status TEXT NOT NULL,
  customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  customer_company_name TEXT,
  customer_contact_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  customer_address TEXT,
  customer_note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_type ON orders(type);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  item_type TEXT NOT NULL,
  pricing_mode TEXT NOT NULL,

  category_name TEXT,
  product_name TEXT,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,

  diameter_mm INTEGER,
  qty REAL NOT NULL,
  unit TEXT NOT NULL,
  unit_price_mnt INTEGER,
  line_total_mnt INTEGER,

  -- Snapshot fields (new pricing model)
  product_type_snapshot TEXT,
  subtype_snapshot TEXT,
  size_snapshot INTEGER,
  display_name_snapshot TEXT,
  preliminary_unit_price_mnt INTEGER,
  final_unit_price_mnt INTEGER,
  preliminary_line_total_mnt INTEGER,
  final_line_total_mnt INTEGER,

  rect_type TEXT,
  width_mm INTEGER,
  height_mm INTEGER,
  length_mm INTEGER,
  thickness_mm REAL,
  material TEXT,
  insulated INTEGER,

  item_note TEXT,
  attachments_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

CREATE TABLE IF NOT EXISTS quotes (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  public_token TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'MNT',
  subtotal_mnt INTEGER NOT NULL,
  total_mnt INTEGER NOT NULL,
  lead_time_days INTEGER,
  note TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_quotes_order_id ON quotes(order_id);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  public_token TEXT NOT NULL UNIQUE,
  invoice_no TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'MNT',
  amount_mnt INTEGER NOT NULL,
  note TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invoices_order_id ON invoices(order_id);

CREATE TABLE IF NOT EXISTS dispatch_documents (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  public_token TEXT NOT NULL UNIQUE,
  doc_no TEXT NOT NULL,
  note TEXT,
  sent_at TEXT,
  handover_name TEXT,
  handover_phone TEXT,
  handover_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_dispatch_order_id ON dispatch_documents(order_id);

CREATE TABLE IF NOT EXISTS order_status_logs (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL,
  changed_by TEXT NOT NULL,
  changed_at TEXT NOT NULL,
  note TEXT
);

CREATE INDEX IF NOT EXISTS idx_order_status_logs_order_id ON order_status_logs(order_id);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL,
  action TEXT NOT NULL,
  actor TEXT NOT NULL,
  created_at TEXT NOT NULL,
  metadata_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_scope ON audit_logs(scope);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE SET NULL,
  channel TEXT NOT NULL,
  recipient TEXT NOT NULL,
  subject TEXT,
  provider TEXT NOT NULL,
  status TEXT NOT NULL,
  error TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notifications_order_id ON notifications(order_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

CREATE TABLE IF NOT EXISTS company_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`);
}

function hasColumn(db: DatabaseSync, table: string, column: string) {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return rows.some((r) => r.name === column);
}

function ensureColumns(db: DatabaseSync) {
  if (!hasColumn(db, "order_items", "product_type_snapshot")) {
    db.exec("ALTER TABLE order_items ADD COLUMN product_type_snapshot TEXT");
  }
  if (!hasColumn(db, "order_items", "subtype_snapshot")) {
    db.exec("ALTER TABLE order_items ADD COLUMN subtype_snapshot TEXT");
  }
  if (!hasColumn(db, "order_items", "size_snapshot")) {
    db.exec("ALTER TABLE order_items ADD COLUMN size_snapshot INTEGER");
  }
  if (!hasColumn(db, "order_items", "display_name_snapshot")) {
    db.exec("ALTER TABLE order_items ADD COLUMN display_name_snapshot TEXT");
  }
  if (!hasColumn(db, "order_items", "preliminary_unit_price_mnt")) {
    db.exec("ALTER TABLE order_items ADD COLUMN preliminary_unit_price_mnt INTEGER");
  }
  if (!hasColumn(db, "order_items", "final_unit_price_mnt")) {
    db.exec("ALTER TABLE order_items ADD COLUMN final_unit_price_mnt INTEGER");
  }
  if (!hasColumn(db, "order_items", "preliminary_line_total_mnt")) {
    db.exec("ALTER TABLE order_items ADD COLUMN preliminary_line_total_mnt INTEGER");
  }
  if (!hasColumn(db, "order_items", "final_line_total_mnt")) {
    db.exec("ALTER TABLE order_items ADD COLUMN final_line_total_mnt INTEGER");
  }

  if (!hasColumn(db, "dispatch_documents", "handover_name")) {
    db.exec("ALTER TABLE dispatch_documents ADD COLUMN handover_name TEXT");
  }
  if (!hasColumn(db, "dispatch_documents", "handover_phone")) {
    db.exec("ALTER TABLE dispatch_documents ADD COLUMN handover_phone TEXT");
  }
  if (!hasColumn(db, "dispatch_documents", "handover_at")) {
    db.exec("ALTER TABLE dispatch_documents ADD COLUMN handover_at TEXT");
  }

  if (!hasColumn(db, "customers", "internal_note")) {
    db.exec("ALTER TABLE customers ADD COLUMN internal_note TEXT");
  }

  if (!hasColumn(db, "products", "code")) {
    db.exec("ALTER TABLE products ADD COLUMN code TEXT");
  }
  if (!hasColumn(db, "products", "product_type")) {
    db.exec("ALTER TABLE products ADD COLUMN product_type TEXT");
  }
  if (!hasColumn(db, "products", "unit")) {
    db.exec("ALTER TABLE products ADD COLUMN unit TEXT");
  }
  if (!hasColumn(db, "products", "sort_order")) {
    db.exec("ALTER TABLE products ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0");
  }
  if (!hasColumn(db, "products", "description")) {
    db.exec("ALTER TABLE products ADD COLUMN description TEXT");
  }
  if (!hasColumn(db, "products", "updated_at")) {
    db.exec("ALTER TABLE products ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''");
  }
}

function ensureSeedLegacyProducts(db: DatabaseSync) {
  const now = new Date().toISOString();
  const hasSeed = db
    .prepare("SELECT value FROM schema_meta WHERE key = ?")
    .get("seed_v1") as { value?: string } | undefined;
  if (hasSeed?.value === "1") return;

  const insertCategory = db.prepare(
    "INSERT INTO product_categories (id, name, slug, created_at) VALUES (?, ?, ?, ?)",
  );
  const insertProduct = db.prepare(
    "INSERT INTO products (id, category_id, name, slug, active, created_at) VALUES (?, ?, ?, ?, 1, ?)",
  );
  const insertPrice = db.prepare(
    "INSERT INTO product_prices (id, product_id, size_key, unit, unit_price_mnt, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  );

  const categories = [
    { slug: "round-duct", name: "Бөөрөнхий хоолой" },
    { slug: "elbow-90", name: "Отвод 90°" },
    { slug: "elbow-45", name: "Отвод 45°" },
    { slug: "tee", name: "Гуравлагч" },
    { slug: "cross", name: "Дөрөвлөгч" },
    { slug: "reducer", name: "Шилжвэр" },
    { slug: "adapter", name: "Шилжүүлэгч" },
    { slug: "connector", name: "Холбогч" },
    { slug: "cap", name: "Таглагч" },
    { slug: "hanger", name: "Бэхэлгээ" },
    { slug: "chimney-cap", name: "Малгай" },
  ] as const;

  const categoryIds = new Map<string, string>();
  for (const c of categories) {
    const id = `cat_${c.slug}`;
    categoryIds.set(c.slug, id);
    insertCategory.run(id, c.name, c.slug, now);
  }

  const products = [
    { slug: "round-duct-standard", name: "Бөөрөнхий хоолой (стандарт)", category: "round-duct" },
    { slug: "elbow-90-standard", name: "Отвод 90° (стандарт)", category: "elbow-90" },
    { slug: "elbow-45-standard", name: "Отвод 45° (стандарт)", category: "elbow-45" },
    { slug: "tee-standard", name: "Гуравлагч (стандарт)", category: "tee" },
    { slug: "cross-standard", name: "Дөрөвлөгч (стандарт)", category: "cross" },
    { slug: "reducer-standard", name: "Шилжвэр (стандарт)", category: "reducer" },
    { slug: "adapter-standard", name: "Шилжүүлэгч (стандарт)", category: "adapter" },
    { slug: "connector-standard", name: "Холбогч (стандарт)", category: "connector" },
    { slug: "cap-standard", name: "Таглагч (стандарт)", category: "cap" },
    { slug: "hanger-standard", name: "Бэхэлгээ (стандарт)", category: "hanger" },
    { slug: "chimney-cap-standard", name: "Малгай (стандарт)", category: "chimney-cap" },
  ] as const;

  const productIds = new Map<string, string>();
  for (const p of products) {
    const categoryId = categoryIds.get(p.category);
    if (!categoryId) continue;
    const id = `prd_${p.slug}`;
    productIds.set(p.slug, id);
    insertProduct.run(id, categoryId, p.name, p.slug, now);
  }

  const sizes = ["100", "125", "150", "160", "200", "250", "315", "400"] as const;
  for (const size of sizes) {
    const base = Number(size);
    for (const [slug, productId] of productIds) {
      const multiplier =
        slug.startsWith("round-duct") ? 35 : slug.startsWith("elbow-") ? 28 : 22;
      insertPrice.run(`price_${slug}_${size}`, productId, size, "ш", Math.round(base * multiplier), now, now);
    }
  }

  db.prepare("INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)").run("seed_v1", "1");
}

function ensureSeedRoundPriceTable(db: DatabaseSync) {
  const now = new Date().toISOString();
  const hasSeed = db
    .prepare("SELECT value FROM schema_meta WHERE key = ?")
    .get("seed_round_prices_v1") as { value?: string } | undefined;
  if (hasSeed?.value === "1") return;

  const insert = db.prepare(
    "INSERT INTO price_table (id, product_group, product_type, subtype, size, unit_price_mnt, currency, effective_from, is_active, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'MNT', ?, 1, ?, ?, ?)",
  );

  const sizes = [100, 125, 150, 200, 250, 315, 400] as const;
  const effectiveFrom = now.slice(0, 10);

  const rows: Array<{ group: string; type: string; subtype: string | null; size: number; price: number }> = [];
  for (const size of sizes) {
    rows.push({ group: "ROUND_DUCT", type: "PIPE", subtype: null, size, price: size * 35 });
    rows.push({ group: "ROUND_FITTING", type: "ELBOW_90", subtype: null, size, price: size * 28 });
    rows.push({ group: "ROUND_FITTING", type: "ELBOW_45", subtype: null, size, price: size * 26 });
    rows.push({ group: "ROUND_FITTING", type: "CONNECTOR", subtype: null, size, price: size * 12 });
    rows.push({ group: "ROUND_FITTING", type: "END_CAP", subtype: null, size, price: size * 14 });
    rows.push({ group: "ROUND_FITTING", type: "CLAMP", subtype: null, size, price: size * 10 });
    rows.push({ group: "ROUND_FITTING", type: "HAT", subtype: null, size, price: size * 18 });

    rows.push({ group: "ROUND_FITTING", type: "TEE", subtype: "PLUS", size, price: size * 40 });
    rows.push({ group: "ROUND_FITTING", type: "TEE", subtype: "Y", size, price: size * 42 });
    rows.push({ group: "ROUND_FITTING", type: "TEE", subtype: "TY", size, price: size * 44 });

    rows.push({ group: "ROUND_FITTING", type: "CROSS", subtype: "PLUS", size, price: size * 55 });
    rows.push({ group: "ROUND_FITTING", type: "CROSS", subtype: "Y", size, price: size * 58 });
    rows.push({ group: "ROUND_FITTING", type: "CROSS", subtype: "CH", size, price: size * 60 });
    rows.push({ group: "ROUND_FITTING", type: "CROSS", subtype: "TY", size, price: size * 62 });
  }

  for (const r of rows) {
    insert.run(
      `pt_${r.type}_${r.subtype ?? "NA"}_${r.size}`,
      r.group,
      r.type,
      r.subtype,
      r.size,
      Math.round(r.price),
      effectiveFrom,
      null,
      now,
      now,
    );
  }

  db.prepare("INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)").run("seed_round_prices_v1", "1");
}

function ensureSeedCompanySettings(db: DatabaseSync) {
  const now = new Date().toISOString();
  const hasSeed = db
    .prepare("SELECT value FROM schema_meta WHERE key = ?")
    .get("seed_company_settings_v1") as { value?: string } | undefined;
  if (hasSeed?.value === "1") return;

  const upsert = db.prepare(
    "INSERT INTO company_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
  );

  upsert.run("company_name", "Нью Тех Вен ХХК", now);
  upsert.run(
    "company_address",
    "Монгол улс, Улаанбаатар хот, Хан-Уул дүүрэг, 2-р хороо, Чингисийн өргөн чөлөө, 85Б байр",
    now,
  );
  upsert.run("company_phone", "99194123, 99278374", now);
  upsert.run("company_email", "Sales@newtechven.com", now);

  db.prepare("INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)").run("seed_company_settings_v1", "1");
}

function shouldSeedDemoData() {
  return (process.env.SEED_DEMO_DATA ?? "").trim() === "1";
}

function ensureSeedDemoData(db: DatabaseSync) {
  if (!shouldSeedDemoData()) return;

  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const hasSeed = db
    .prepare("SELECT value FROM schema_meta WHERE key = ?")
    .get("seed_demo_v1") as { value?: string } | undefined;
  if (hasSeed?.value === "1") return;

  const insertUser = db.prepare("INSERT OR REPLACE INTO users (id, name, role, created_at) VALUES (?, ?, ?, ?)");
  insertUser.run("usr_admin", "Admin", "ADMIN", now);
  insertUser.run("usr_sales", "Sales", "SALES", now);
  insertUser.run("usr_factory", "Factory", "FACTORY", now);
  insertUser.run("usr_manager", "Manager", "MANAGER", now);

  const insertCustomer = db.prepare(
    "INSERT OR REPLACE INTO customers (id, company_name, contact_name, phone, email, address, internal_note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  insertCustomer.run(
    "cus_demo_1",
    "А компани",
    "Баяраа",
    "99191234",
    "bayaraa@example.com",
    "УБ, ХУД",
    "Demo харилцагч 1",
    now,
    now,
  );
  insertCustomer.run(
    "cus_demo_2",
    "Б компани",
    "Төгөлдөр",
    "99001122",
    "tuguldur@example.com",
    "УБ, БГД",
    "Demo харилцагч 2",
    now,
    now,
  );
  insertCustomer.run(
    "cus_demo_3",
    null,
    "Мөнхөө",
    "99998877",
    null,
    "УБ, СБД",
    "Demo харилцагч 3",
    now,
    now,
  );

  const insertOrder = db.prepare(
    "INSERT OR REPLACE INTO orders (id, public_token, type, status, customer_id, customer_company_name, customer_contact_name, customer_phone, customer_email, customer_address, customer_note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const insertItem = db.prepare(
    `INSERT OR REPLACE INTO order_items (
      id, order_id, sort_order, item_type, pricing_mode,
      category_name, product_name,
      diameter_mm, qty, unit,
      unit_price_mnt, line_total_mnt,
      product_type_snapshot, subtype_snapshot, size_snapshot, display_name_snapshot,
      preliminary_unit_price_mnt, preliminary_line_total_mnt,
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  const priceStmt = db.prepare(
    `
SELECT unit_price_mnt as unitPriceMnt
FROM price_table
WHERE is_active = 1
  AND effective_from <= ?
  AND product_group = ?
  AND product_type = ?
  AND size = ?
  AND ( (? IS NULL AND subtype IS NULL) OR subtype = ? )
ORDER BY effective_from DESC
LIMIT 1
    `,
  );

  // Order 1: ROUND (under factory review)
  const ord1 = "ord_demo_round_1";
  insertOrder.run(
    ord1,
    newPublicToken(),
    "ROUND",
    "UNDER_FACTORY_REVIEW",
    "cus_demo_1",
    "А компани",
    "Баяраа",
    "99191234",
    "bayaraa@example.com",
    "УБ, ХУД",
    "Demo round order",
    now,
    now,
  );
  const p1 = priceStmt.get(today, "ROUND_DUCT", "PIPE", 200, null, null) as { unitPriceMnt: number } | undefined;
  const p2 = priceStmt.get(today, "ROUND_FITTING", "ELBOW_90", 200, null, null) as { unitPriceMnt: number } | undefined;
  const pipePrice = Number(p1?.unitPriceMnt ?? 7000);
  const elbowPrice = Number(p2?.unitPriceMnt ?? 5600);
  insertItem.run(
    "item_demo_1",
    ord1,
    0,
    "ROUND_ITEM",
    "AUTO",
    "Бөөрөнхий хоолой",
    "Бөөрөнхий хоолой Ø200",
    200,
    5,
    "ш",
    pipePrice,
    5 * pipePrice,
    "PIPE",
    null,
    200,
    "Бөөрөнхий хоолой Ø200",
    pipePrice,
    5 * pipePrice,
    now,
  );
  insertItem.run(
    "item_demo_2",
    ord1,
    1,
    "ROUND_ITEM",
    "AUTO",
    "Отвод 90°",
    "Отвод 90° Ø200",
    200,
    2,
    "ш",
    elbowPrice,
    2 * elbowPrice,
    "ELBOW_90",
    null,
    200,
    "Отвод 90° Ø200",
    elbowPrice,
    2 * elbowPrice,
    now,
  );

  db.prepare(
    "INSERT OR REPLACE INTO quotes (id, order_id, public_token, kind, subtotal_mnt, total_mnt, created_at) VALUES (?, ?, ?, 'PRELIMINARY', ?, ?, ?)",
  ).run("qte_demo_1", ord1, newPublicToken(), 5 * pipePrice + 2 * elbowPrice, 5 * pipePrice + 2 * elbowPrice, now);

  db.prepare(
    "INSERT OR REPLACE INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, NULL, ?, ?, ?, ?)",
  ).run("log_demo_1", ord1, "UNDER_FACTORY_REVIEW", "system", now, "Demo seed");

  // Order 2: RECT (new request)
  const ord2 = "ord_demo_rect_1";
  insertOrder.run(
    ord2,
    newPublicToken(),
    "RECT",
    "NEW_REQUEST",
    "cus_demo_2",
    "Б компани",
    "Төгөлдөр",
    "99001122",
    "tuguldur@example.com",
    "УБ, БГД",
    "Demo rect request",
    now,
    now,
  );
  insertItem.run(
    "item_demo_3",
    ord2,
    0,
    "RECT_ITEM",
    "MANUAL",
    "Дөрвөлжин",
    "Дөрвөлжин хоолой (жишээ)",
    null,
    3,
    "ш",
    null,
    null,
    null,
    null,
    null,
    "Дөрвөлжин хоолой (жишээ)",
    null,
    null,
    now,
  );
  db.prepare(
    "INSERT OR REPLACE INTO order_status_logs (id, order_id, old_status, new_status, changed_by, changed_at, note) VALUES (?, ?, NULL, ?, ?, ?, ?)",
  ).run("log_demo_2", ord2, "NEW_REQUEST", "system", now, "Demo seed");

  // Order 3: APPROVED + invoice + dispatch
  const ord3 = "ord_demo_round_2";
  insertOrder.run(
    ord3,
    newPublicToken(),
    "ROUND",
    "INVOICE_SENT",
    "cus_demo_3",
    null,
    "Мөнхөө",
    "99998877",
    null,
    "УБ, СБД",
    "Demo invoice sent",
    now,
    now,
  );
  insertItem.run(
    "item_demo_4",
    ord3,
    0,
    "ROUND_ITEM",
    "AUTO",
    "Бөөрөнхий хоолой",
    "Бөөрөнхий хоолой Ø250",
    250,
    4,
    "ш",
    8750,
    4 * 8750,
    "PIPE",
    null,
    250,
    "Бөөрөнхий хоолой Ø250",
    8750,
    4 * 8750,
    now,
  );
  const confirmedToken = newPublicToken();
  db.prepare(
    "INSERT OR REPLACE INTO quotes (id, order_id, public_token, kind, subtotal_mnt, total_mnt, created_at) VALUES (?, ?, ?, 'CONFIRMED', ?, ?, ?)",
  ).run("qte_demo_2", ord3, confirmedToken, 4 * 8750, 4 * 8750, now);
  db.prepare(
    "INSERT OR REPLACE INTO invoices (id, order_id, public_token, invoice_no, amount_mnt, note, sent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  ).run("inv_demo_1", ord3, newPublicToken(), "INV-DEMO-001", 4 * 8750, "Demo invoice", now, now);
  db.prepare(
    "INSERT OR REPLACE INTO dispatch_documents (id, order_id, public_token, doc_no, note, sent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run("dsp_demo_1", ord3, newPublicToken(), "DSP-DEMO-001", "Demo dispatch", now, now);

  db.prepare("INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)").run("seed_demo_v1", "1");
}

export function getDb() {
  if (!globalThis.__NTV_DB_STATE__) {
    const dbPath = getDbPath();
    mkdirSync(path.dirname(dbPath), { recursive: true });
    globalThis.__NTV_DB_STATE__ = { db: new DatabaseSync(dbPath), initialized: false };
  }

  const state = globalThis.__NTV_DB_STATE__;
  initSchema(state.db);
  ensureColumns(state.db);

  if (!state.initialized) {
    ensureSeedLegacyProducts(state.db);
    ensureSeedRoundPriceTable(state.db);
    ensureSeedCompanySettings(state.db);
    ensureSeedDemoData(state.db);
    state.initialized = true;
  }

  return state.db;
}
