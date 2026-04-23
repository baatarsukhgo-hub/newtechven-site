import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  allowedSubtypes,
  productTypeLabel,
  requiredSubtype,
  subtypeLabel,
  type ProductType,
  type Subtype,
} from "@/lib/roundPricing";

export const runtime = "nodejs";

type RoundCatalog = {
  productTypes: Array<{
    type: ProductType;
    label: string;
    requiresSubtype: boolean;
    subtypes: Array<{ value: Subtype; label: string }>;
  }>;
  sizes: number[];
  prices: Array<{
    productGroup: string;
    productType: ProductType;
    subtype: Subtype | null;
    size: number;
    unitPriceMnt: number;
    effectiveFrom: string;
  }>;
};

const PRODUCT_TYPES: ProductType[] = [
  "PIPE",
  "ELBOW_90",
  "ELBOW_45",
  "TEE",
  "CROSS",
  "REDUCER",
  "TEE_CAP",
  "TRANSITION",
  "CONNECTOR",
  "END_CAP",
  "CLAMP",
  "HAT",
];

export async function GET() {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);

  const rows = db
    .prepare(
      `
SELECT p1.product_group as productGroup,
       p1.product_type as productType,
       p1.subtype as subtype,
       p1.size as size,
       p1.unit_price_mnt as unitPriceMnt,
       p1.effective_from as effectiveFrom
FROM price_table p1
JOIN (
  SELECT product_group, product_type, subtype, size, MAX(effective_from) as maxEff
  FROM price_table
  WHERE is_active = 1 AND effective_from <= ?
  GROUP BY product_group, product_type, subtype, size
) latest
ON latest.product_group = p1.product_group
AND latest.product_type = p1.product_type
AND ( (latest.subtype IS NULL AND p1.subtype IS NULL) OR latest.subtype = p1.subtype )
AND latest.size = p1.size
AND latest.maxEff = p1.effective_from
WHERE p1.is_active = 1
ORDER BY p1.product_type ASC, p1.subtype ASC, p1.size ASC
      `,
    )
    .all(today) as Array<{
    productGroup: string;
    productType: ProductType;
    subtype: string | null;
    size: number;
    unitPriceMnt: number;
    effectiveFrom: string;
  }>;

  const sizes = Array.from(new Set(rows.map((r) => Number(r.size)).filter((v) => Number.isFinite(v)))).sort(
    (a, b) => a - b,
  );

  const payload: RoundCatalog = {
    productTypes: PRODUCT_TYPES.map((t) => ({
      type: t,
      label: productTypeLabel(t),
      requiresSubtype: requiredSubtype(t),
      subtypes: allowedSubtypes(t).map((s) => ({ value: s, label: subtypeLabel(s) })),
    })),
    sizes,
    prices: rows.map((r) => ({
      productGroup: r.productGroup,
      productType: r.productType,
      subtype: (r.subtype as Subtype | null) ?? null,
      size: Number(r.size),
      unitPriceMnt: Number(r.unitPriceMnt),
      effectiveFrom: r.effectiveFrom,
    })),
  };

  return NextResponse.json(payload, { headers: { "cache-control": "no-store" } });
}

