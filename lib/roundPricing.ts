export type ProductGroup = "ROUND_DUCT" | "ROUND_FITTING";

export type ProductType =
  | "PIPE"
  | "ELBOW_90"
  | "ELBOW_45"
  | "TEE"
  | "CROSS"
  | "REDUCER"
  | "TEE_CAP"
  | "TRANSITION"
  | "CONNECTOR"
  | "END_CAP"
  | "CLAMP"
  | "HAT";

export type Subtype = "PLUS" | "Y" | "CH" | "TY";

export function productGroupForType(type: ProductType): ProductGroup {
  return type === "PIPE" ? "ROUND_DUCT" : "ROUND_FITTING";
}

export function productTypeLabel(type: ProductType) {
  switch (type) {
    case "PIPE":
      return "Бөөрөнхий хоолой";
    case "ELBOW_90":
      return "Отвод 90°";
    case "ELBOW_45":
      return "Отвод 45°";
    case "TEE":
      return "Гуравлагч";
    case "CROSS":
      return "Дөрөвлөгч";
    case "REDUCER":
      return "Шилжвэр";
    case "TEE_CAP":
      return "Гуравлагч таг";
    case "TRANSITION":
      return "Шилжүүлэгч";
    case "CONNECTOR":
      return "Холбогч";
    case "END_CAP":
      return "Таглагч";
    case "CLAMP":
      return "Бэхэлгээ";
    case "HAT":
      return "Малгай";
  }
}

export function subtypeLabel(subtype: Subtype) {
  switch (subtype) {
    case "PLUS":
      return "+";
    case "Y":
      return "Y";
    case "CH":
      return "Ч";
    case "TY":
      return "T.Y";
  }
}

export function requiredSubtype(type: ProductType) {
  return type === "TEE" || type === "CROSS";
}

export function allowedSubtypes(type: ProductType): Subtype[] {
  if (type === "TEE") return ["PLUS", "Y", "TY"];
  if (type === "CROSS") return ["PLUS", "Y", "CH", "TY"];
  return [];
}

export function displayName(params: { type: ProductType; subtype: Subtype | null; size: number }) {
  const base = productTypeLabel(params.type);
  const sub = params.subtype ? ` ${subtypeLabel(params.subtype)}` : "";
  return `${base}${sub} Ø${params.size}`;
}

