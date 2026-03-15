export const formatCurrency = (value: string | number | null | undefined, currency = "USD") => {
  const num = typeof value === "string" ? Number(value) : value ?? 0;
  const safe = Number.isFinite(num) ? num : 0;
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(safe);
};

