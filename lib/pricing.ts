export interface StayPriceBreakdown {
  nights: number;
  baseSubtotal: number;
  discountPercent: number;
  discountAmount: number;
  cleaningFee: number;
  totalPrice: number;
}

/**
 * Returns local YYYY-MM-DD for today (timezone-safe for date inputs).
 */
export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns dynamic future default stay dates (tomorrow + defaultNights).
 */
export function getDefaultStayDates(defaultNights = 4): {
  today: string;
  checkIn: string;
  checkOut: string;
  nights: number;
} {
  const today = getTodayIso();
  const checkIn = addDaysToIso(today, 1);
  const checkOut = addDaysToIso(checkIn, defaultNights);
  return { today, checkIn, checkOut, nights: defaultNights };
}

export function addDaysToIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const base = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setUTCDate(base.getUTCDate() + Math.max(1, days));
  return base.toISOString().slice(0, 10);
}

export function diffDaysBetweenIso(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return 0;
  }
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatIsoDateLabel(iso: string, locale: "ar" | "en"): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatDbDate(value: string | Date, locale: "ar" | "en"): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function calculateStayBreakdown(
  pricePerNight: number,
  nights: number
): StayPriceBreakdown {
  const safeNights = Math.max(0, nights);
  const baseSubtotal = safeNights * pricePerNight;

  // Weekly 10% discount (7-29 nights), Monthly 20% discount (30+ nights)
  const discountPercent = safeNights >= 30 ? 20 : safeNights >= 7 ? 10 : 0;
  const discountAmount = Math.round((baseSubtotal * discountPercent) / 100);

  // Hotel preparation/cleaning fee waived on 7+ nights stays
  const cleaningFee = safeNights === 0 ? 0 : safeNights >= 7 ? 0 : 120;
  const totalPrice = Math.max(0, baseSubtotal - discountAmount + cleaningFee);

  return {
    nights: safeNights,
    baseSubtotal,
    discountPercent,
    discountAmount,
    cleaningFee,
    totalPrice,
  };
}
