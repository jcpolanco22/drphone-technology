export function formatPrice(value: number, currency = "RD$"): string {
  return `${currency} ${Number(value || 0).toLocaleString("es-DO")}`;
}

export function discountPercent(price: number, original?: number | null): number | null {
  if (!original || original <= price) return null;
  return Math.round(((original - price) / original) * 100);
}

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function whatsappLink(phone: string, message: string): string {
  const clean = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function isValidUrl(value: string): boolean {
  if (!value) return false;
  if (value.startsWith("/") || value.startsWith("data:")) return true;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
