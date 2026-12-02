export const PRODUCT_CATEGORIES = [
  "Electrical",
  "HVAC",
  "Plumbing",
  "Fire safety",
  "Construction materials",
  "Fixtures",
  "Tools and equipment",
  "Other",
] as const;

export const PRODUCT_UNITS = ["Piece", "Set", "Box", "Metre", "Square metre", "Cubic metre", "Kilogram", "Lot"] as const;

export const LEAD_STATUSES = ["new", "contacted", "qualified", "quoted", "won", "lost"] as const;

export type ProductInput = {
  sku: string | null;
  name: string;
  category: (typeof PRODUCT_CATEGORIES)[number];
  unit: (typeof PRODUCT_UNITS)[number];
  description: string;
  priceFils: number | null;
  stockQuantity: number | null;
  isPublished: boolean;
  isArchived: boolean;
};

const boundedText = (value: unknown, limit: number) =>
  typeof value === "string" ? value.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, limit) : "";

export function parseProduct(value: unknown): ProductInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const skuText = boundedText(row.sku, 64).toUpperCase();
  const name = boundedText(row.name, 140);
  const category = row.category;
  const unit = row.unit;
  const description = boundedText(row.description, 1600);
  const priceFils = row.priceFils;
  const stockQuantity = row.stockQuantity;

  if (name.length < 2 || !PRODUCT_CATEGORIES.includes(category as ProductInput["category"])) return null;
  if (!PRODUCT_UNITS.includes(unit as ProductInput["unit"])) return null;
  if (skuText && !/^[A-Z0-9][A-Z0-9._/-]{0,63}$/.test(skuText)) return null;
  if (priceFils !== null && (!Number.isSafeInteger(priceFils) || Number(priceFils) < 0 || Number(priceFils) > 9_999_999_999)) return null;
  if (stockQuantity !== null && (!Number.isSafeInteger(stockQuantity) || Number(stockQuantity) < 0 || Number(stockQuantity) > 2_000_000_000)) return null;
  if (typeof row.isPublished !== "boolean" || typeof row.isArchived !== "boolean") return null;

  return {
    sku: skuText || null,
    name,
    category: category as ProductInput["category"],
    unit: unit as ProductInput["unit"],
    description,
    priceFils: priceFils as number | null,
    stockQuantity: stockQuantity as number | null,
    isPublished: row.isPublished,
    isArchived: row.isArchived,
  };
}

export function isLeadStatus(value: unknown): value is (typeof LEAD_STATUSES)[number] {
  return typeof value === "string" && LEAD_STATUSES.includes(value as (typeof LEAD_STATUSES)[number]);
}
