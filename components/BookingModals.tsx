"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  X,
  CheckCircle2,
  Calendar,
  MapPin,
  Search,
  Trash2,
  Sparkles,
  Lock,
  Minus,
  Plus,
} from "lucide-react";
import { Locale } from "@/lib/i18n";
import type { PublicUnit } from "@/lib/data";
import type { ClientUser } from "@/components/PlatformProvider";
import {
  addDaysToIso,
  calculateStayBreakdown,
  diffDaysBetweenIso,
  formatDbDate,
} from "@/lib/pricing";
import { useTodayIso } from "@/lib/useTodayIso";

interface BookingRecord {
  id: string;
  bookingCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  discountAmount?: number;
  cleaningFee?: number;
  paymentMethod?: string;
  totalPrice: number;
  status: "CONFIRMED" | "PENDING" | "CANCELLED";
  unit: {
    titleAr: string;
    titleEn: string;
    cityAr: string;
    cityEn: string;
    districtAr: string;
    districtEn: string;
    imageUrl: string;
  };
}

interface BookingModalProps {
  locale: Locale;
  unit: PublicUnit | null;
  user: ClientUser | null;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialChildren?: number;
  onClose: () => void;
  onBooked: () => void;
}

export function BookingModal({
  locale,
  unit,
  user,
  initialCheckIn,
  initialCheckOut,
  initialAdults = 2,
  initialChildren = 0,
  onClose,
  onBooked,
}: BookingModalProps) {
  const isAr = locale === "ar";
  const todayIso = useTodayIso();

  const [customCheckIn, setCustomCheckIn] = useState<string | null>(
    initialCheckIn || null
  );
  const [nights, setNights] = useState<number>(() =>
    initialCheckIn && initialCheckOut
      ? Math.max(1, diffDaysBetweenIso(initialCheckIn, initialCheckOut) || 4)
      : 4
  );
  const [customCheckOut, setCustomCheckOut] = useState<string | null>(
    initialCheckOut || null
  );
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(initialChildren);
  const [paymentMethod, setPaymentMethod] = useState("PAY_AT_PROPERTY");
  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState("+9665");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  if (!unit) return null;

  const defaultIn = todayIso ? addDaysToIso(todayIso, 1) : "";
  const checkIn =
    customCheckIn && (!todayIso || customCheckIn >= todayIso)
      ? customCheckIn
      : defaultIn;
  const checkOut =
    customCheckOut && customCheckOut > checkIn
      ? customCheckOut
      : checkIn
      ? addDaysToIso(checkIn, nights)
      : "";

  const handleCheckIn = (val: string) => {
    const safeIn = todayIso && val && val < todayIso ? todayIso : val;
    setCustomCheckIn(safeIn);
    if (safeIn) setCustomCheckOut(addDaysToIso(safeIn, nights));
  };

  const handleNights = (next: number) => {
    const safe = Math.min(90, Math.max(1, next));
    setNights(safe);
    if (checkIn) setCustomCheckOut(addDaysToIso(checkIn, safe));
  };

  const handleCheckOut = (val: string) => {
    setCustomCheckOut(val);
    const diff = diffDaysBetweenIso(checkIn, val);
    if (diff >= 1) setNights(diff);
  };

  const breakdown = calculateStayBreakdown(unit.pricePerNight, nights);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (nights < 1) {
      setError(
        isAr
          ? "يرجى اختيار عدد ليالٍ وتواريخ صحيحة."
          : "Please choose valid stay dates."
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId: unit.id,
          guestName,
          guestEmail,
          guestPhone,
          checkIn,
          checkOut,
          adults,
          children,
          paymentMethod,
          specialRequests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Booking failed");
      }
      setConfirmedBooking(data.booking);
      onBooked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete booking");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur-md">
          <div>
            <span className="text-xs font-bold text-[#1D4ED8]">
              {isAr ? "حجز مباشر مؤكد" : "Instant Direct Booking"}
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              {isAr ? unit.titleAr : unit.titleEn}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-8 text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div>
              <h4 className="text-2xl font-extrabold text-slate-900">
                {isAr ? "تم تأكيد حجزك بنجاح!" : "Your Reservation is Confirmed!"}
              </h4>
              <p className="mt-1 text-sm text-slate-600">
                {isAr
                  ? "تم تسجيل الحجز مباشرة في نظامنا وإصدار المرجع الفوري."
                  : "Your reservation is saved directly in our system."}
              </p>
            </div>
            <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="text-xs font-bold text-slate-500">
                {isAr ? "رمز الحجز المرجعي" : "Booking Reference Code"}
              </p>
              <p className="text-2xl font-extrabold tracking-wider text-[#1D4ED8]">
                {confirmedBooking.bookingCode}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                {confirmedBooking.nights} {isAr ? "ليالٍ" : "nights"} •{" "}
                {confirmedBooking.totalPrice.toLocaleString()}{" "}
                {isAr ? "ريال" : "SAR"}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#1D4ED8] px-8 py-3 text-sm font-bold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              {isAr ? "تم" : "Done"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Unit Mini Summary */}
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src={unit.imageUrl}
                  alt={isAr ? unit.titleAr : unit.titleEn}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#1D4ED8] flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {isAr
                    ? `${unit.cityAr} - ${unit.districtAr}`
                    : `${unit.cityEn} - ${unit.districtEn}`}
                </p>
                <p className="text-sm font-extrabold text-slate-900 truncate">
                  {isAr ? unit.titleAr : unit.titleEn}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {unit.pricePerNight.toLocaleString()} {isAr ? "ريال / ليلة" : "SAR / night"} •{" "}
                  {isAr ? `حد أقصى ${unit.maxGuests} ضيوف` : `Max ${unit.maxGuests} guests`}
                </p>
              </div>
            </div>

            {/* Dates + Nights Stepper */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {isAr ? "تاريخ الوصول" : "Check-in Date"}
                  </label>
                  <input
                    type="date"
                    required
                    min={todayIso}
                    value={checkIn}
                    onChange={(e) => handleCheckIn(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {isAr ? "تاريخ المغادرة" : "Check-out Date"}
                  </label>
                  <input
                    type="date"
                    required
                    min={addDaysToIso(checkIn, 1)}
                    value={checkOut}
                    onChange={(e) => handleCheckOut(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3">
                <span className="text-xs font-bold text-slate-800">
                  {isAr ? "عدد الليالي المطلوبة:" : "Select Nights:"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleNights(nights - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[65px] text-center text-sm font-bold text-[#1D4ED8]">
                    {nights} {isAr ? (nights === 1 ? "ليلة" : "ليالٍ") : "nights"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleNights(nights + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[1, 3, 7, 14, 30].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleNights(n)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        nights === n
                          ? "bg-[#1D4ED8] text-white"
                          : "border border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      {n} {isAr ? "ل" : "N"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isAr ? "البالغون" : "Adults"}
                </label>
                <input
                  type="number"
                  min={1}
                  max={unit.maxGuests}
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isAr ? "الأطفال" : "Children"}
                </label>
                <input
                  type="number"
                  min={0}
                  max={Math.max(0, unit.maxGuests - 1)}
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isAr ? "طريقة الدفع" : "Payment"}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs sm:text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
                >
                  <option value="PAY_AT_PROPERTY">
                    {isAr ? "عند الوصول" : "At Property"}
                  </option>
                  <option value="CARD_ONLINE">
                    {isAr ? "بطاقة / مدى" : "Card / Mada"}
                  </option>
                  <option value="CORPORATE_TRANSFER">
                    {isAr ? "حوالة شركات" : "Corporate"}
                  </option>
                </select>
              </div>
            </div>

            {/* Guest Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isAr ? "الاسم الكامل" : "Full Name"}
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={isAr ? "أحمد السالم" : "Guest Name"}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isAr ? "البريد الإلكتروني" : "Email"}
                </label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isAr ? "رقم الجوال" : "Phone"}
                </label>
                <input
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  dir="ltr"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isAr ? "طلبات خاصة (اختياري)" : "Special Requests (Optional)"}
              </label>
              <input
                type="text"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder={
                  isAr ? "مثال: تسجيل وصول مبكر، سرير إضافي..." : "Early check-in, quiet floor..."
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700">
                {error}
              </div>
            )}

            {/* Price Breakdown & Submit */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#1E293B] p-4 text-white">
              <div className="space-y-0.5">
                <p className="text-xs text-slate-300">
                  {nights} {isAr ? "ليالٍ" : "nights"} × {unit.pricePerNight.toLocaleString()} {isAr ? "ر.س" : "SAR"}
                  {breakdown.discountPercent > 0 &&
                    ` • ${isAr ? `خصم ${breakdown.discountPercent}%` : `${breakdown.discountPercent}% off`}`}
                  {breakdown.cleaningFee > 0 &&
                    ` + ${breakdown.cleaningFee} ${isAr ? "تنظيف" : "cleaning"}`}
                </p>
                <p className="text-xl font-extrabold text-white">
                  {breakdown.totalPrice.toLocaleString()} {isAr ? "ريال سعودي" : "SAR"}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting || nights < 1}
                className="rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-all cursor-pointer"
              >
                {submitting
                  ? isAr
                    ? "جاري تأكيد الحجز..."
                    : "Confirming..."
                  : isAr
                  ? "تأكيد الحجز المباشر"
                  : "Confirm Direct Booking"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface MyBookingsModalProps {
  locale: Locale;
  isOpen: boolean;
  user: ClientUser | null;
  onClose: () => void;
}

export function MyBookingsModal({
  locale,
  isOpen,
  user,
  onClose,
}: MyBookingsModalProps) {
  const isAr = locale === "ar";
  const [query, setQuery] = useState("");
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const loadBookings = async (lookup?: string) => {
    setLoading(true);
    try {
      const target = (lookup ?? query).trim();
      let url = "/api/bookings";
      if (target) {
        url += target.toUpperCase().startsWith("PRM-")
          ? `?code=${encodeURIComponent(target)}`
          : `?email=${encodeURIComponent(target)}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch("/api/bookings")
      .then((res) => res.json())
      .then((data) => {
        if (active) setBookings(data.bookings || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, user]);

  const handleCancel = async (bookingId: string) => {
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, status: "CANCELLED" }),
    });
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "CANCELLED" } : b))
      );
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-[#1D4ED8]" />
            <h3 className="text-lg font-extrabold text-slate-900">
              {isAr ? "حجوزاتي" : "My Bookings"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadBookings(query);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث بالبريد الإلكتروني أو رمز الحجز (PRM-...)"
                  : "Search by email or booking code (PRM-...)"
              }
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>{isAr ? "بحث" : "Find"}</span>
            </button>
          </form>

          {loading ? (
            <div className="py-10 text-center text-sm font-semibold text-slate-500">
              {isAr ? "جاري تحميل الحجوزات..." : "Loading reservations..."}
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              {isAr
                ? "لا توجد حجوزات مطابقة لهذا البريد أو الرمز."
                : "No reservations found for this email or code."}
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-slate-200 p-4 bg-slate-50/50"
                >
                  <div className="relative h-24 w-full sm:w-32 shrink-0 overflow-hidden rounded-xl">
                    <Image
                      src={b.unit.imageUrl}
                      alt={isAr ? b.unit.titleAr : b.unit.titleEn}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-extrabold text-[#1D4ED8]">
                        {b.bookingCode}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          b.status === "CONFIRMED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {b.status === "CONFIRMED"
                          ? isAr
                            ? "مؤكد"
                            : "Confirmed"
                          : isAr
                          ? "ملغي"
                          : "Cancelled"}
                      </span>
                    </div>
                    <h4 className="font-extrabold text-slate-900">
                      {isAr ? b.unit.titleAr : b.unit.titleEn}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {formatDbDate(b.checkIn, locale)} →{" "}
                      {formatDbDate(b.checkOut, locale)} ({b.nights}{" "}
                      {isAr ? "ليالٍ" : "nights"})
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-extrabold text-slate-900">
                        {b.totalPrice.toLocaleString()} {isAr ? "ريال" : "SAR"}
                      </span>
                      {b.status === "CONFIRMED" && (
                        <button
                          type="button"
                          onClick={() => handleCancel(b.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{isAr ? "إلغاء الحجز" : "Cancel"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface AuthModalProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: ClientUser, isNewRegistration?: boolean) => void;
}

export function AuthModal({
  locale,
  isOpen,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const isAr = locale === "ar";
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const fillDemo = () => {
    setMode("login");
    setEmail("guest@premiumstays.com");
    setPassword("Guest123!");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login" ? { email, password } : { name, email, phone, password }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }
      onAuthenticated(data.user, mode === "register");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 left-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8]">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">
            {mode === "login"
              ? isAr
                ? "تسجيل الدخول"
                : "Sign In"
              : isAr
              ? "إنشاء حساب ضيف جديد"
              : "Create Guest Account"}
          </h3>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
              mode === "login" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
            }`}
          >
            {isAr ? "دخول" : "Sign In"}
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
              mode === "register" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
            }`}
          >
            {isAr ? "حساب جديد" : "Register"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isAr ? "الاسم الكامل" : "Full Name"}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={isAr ? "رقم الجوال (اختياري)" : "Phone (optional)"}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
            </>
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isAr ? "البريد الإلكتروني" : "Email address"}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isAr ? "كلمة المرور" : "Password"}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
          />

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1D4ED8] py-3 text-sm font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            {loading
              ? isAr
                ? "جاري المعالجة..."
                : "Please wait..."
              : mode === "login"
              ? isAr
                ? "دخول"
                : "Sign In"
              : isAr
              ? "إنشاء الحساب"
              : "Create Account"}
          </button>
        </form>

        <button
          type="button"
          onClick={fillDemo}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#EFF6FF] py-2.5 text-xs font-bold text-[#1D4ED8] hover:bg-slate-200/70 transition-colors cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {isAr
              ? "تعبئة حساب الضيف التجريبي (guest@premiumstays.com)"
              : "Fill Demo Guest (guest@premiumstays.com)"}
          </span>
        </button>
      </div>
    </div>
  );
}
