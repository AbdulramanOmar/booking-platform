"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  Search,
  Trash2,
  MapPin,
  ArrowUpLeft,
  Users,
  CreditCard,
  Clock,
  CalendarClock,
  Copy,
  Check,
  UserCheck,
  LogIn,
  Sparkles,
} from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";
import {
  addDaysToIso,
  diffDaysBetweenIso,
  formatDbDate,
} from "@/lib/pricing";
import { useTodayIso } from "@/lib/useTodayIso";

interface BookingItem {
  id: string;
  bookingCode: string;
  guestName: string;
  guestEmail: string;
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
    slug: string;
    titleAr: string;
    titleEn: string;
    cityAr: string;
    cityEn: string;
    districtAr: string;
    districtEn: string;
    imageUrl: string;
  };
}

export function BookingsPageClient() {
  const { locale, user, openAuth } = usePlatform();
  const isAr = locale === "ar";
  const todayIso = useTodayIso();

  const [query, setQuery] = useState("");
  const [statusTab, setStatusTab] = useState<"ALL" | "CONFIRMED" | "CANCELLED">("ALL");
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Inline reschedule state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCheckIn, setEditCheckIn] = useState("");
  const [editCheckOut, setEditCheckOut] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchBookings = async (lookup?: string) => {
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
    let active = true;
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((d) => {
        if (active) setBookings(d.bookings || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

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

  const startReschedule = (b: BookingItem) => {
    const inIso = b.checkIn.slice(0, 10);
    const outIso = b.checkOut.slice(0, 10);
    setEditingId(b.id);
    setEditCheckIn(inIso < todayIso ? addDaysToIso(todayIso, 1) : inIso);
    setEditCheckOut(
      outIso <= todayIso ? addDaysToIso(todayIso, Math.max(2, b.nights)) : outIso
    );
    setEditError(null);
  };

  const saveReschedule = async (bookingId: string) => {
    setEditError(null);
    if (diffDaysBetweenIso(editCheckIn, editCheckOut) < 1) {
      setEditError(
        isAr
          ? "يجب أن يكون تاريخ المغادرة بعد الوصول."
          : "Check-out must be after check-in."
      );
      return;
    }
    setSavingEdit(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          checkIn: editCheckIn,
          checkOut: editCheckOut,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, ...data.booking } : b))
      );
      setEditingId(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Failed to reschedule");
    } finally {
      setSavingEdit(false);
    }
  };

  const filtered = bookings.filter((b) =>
    statusTab === "ALL" ? true : b.status === statusTab
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
            <Calendar className="h-4 w-4" />
            <span>{isAr ? "بوابة الضيف" : "Guest Portal"}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-slate-900">
            {isAr ? "حجوزاتي وإقاماتي" : "My Bookings & Stays"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {isAr
              ? "عند تسجيل الدخول تظهر كافة حجوزات حسابك تلقائياً، كما يمكنك الاستعلام برمز الحجز أو البريد الإلكتروني."
              : "Signed-in accounts display all bookings automatically, or look up any booking by code or email."}
          </p>
        </div>

        <Link
          href="/apartments"
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#1E40AF] shadow-sm"
        >
          <span>{isAr ? "حجز شقة جديدة" : "Book New Suite"}</span>
          <ArrowUpLeft className="h-4 w-4" />
        </Link>
      </div>

      {/* Account Status Banner */}
      {user ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                {isAr
                  ? `مسجّل الدخول: ${user.name}`
                  : `Signed in as ${user.name}`}
              </p>
              <p className="text-xs text-slate-600">
                {isAr
                  ? `تظهر هنا جميع الحجوزات المرتبطة بحسابك (${user.email}) تلقائياً.`
                  : `Showing all reservations linked to your account (${user.email}).`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              fetchBookings("");
            }}
            className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100/60 cursor-pointer"
          >
            {isAr ? "تحديث حجوزات الحساب" : "Refresh Account Bookings"}
          </button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-[#EFF6FF] px-5 py-4">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-slate-900">
              {isAr
                ? "هل لديك حساب؟ سجّل دخولك لعرض حجوزاتك تلقائياً"
                : "Have an account? Sign in to load your bookings automatically"}
            </p>
            <p className="text-xs text-slate-600">
              {isAr
                ? "بدون حساب: الحجوزات التي تنشئها من هذا المتصفح تظهر هنا تلقائياً، أو ابحث بالرمز / البريد."
                : "Without an account, bookings made from this browser appear here automatically, or search by code/email."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openAuth}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{isAr ? "دخول / تسجيل" : "Sign In"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setQuery("guest@premiumstays.com");
                fetchBookings("guest@premiumstays.com");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 bg-white px-4 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-blue-50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isAr ? "معاينة حجوزات الضيف التجريبي" : "Load Demo Bookings"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Lookup + Status Tabs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchBookings(query);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? "ابحث بالبريد الإلكتروني أو رمز الحجز (مثل PRM-2612-8841)"
                : "Search by email or booking code (e.g. PRM-2612-8841)"
            }
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF] cursor-pointer"
          >
            <Search className="h-4 w-4" />
            <span>{isAr ? "استعلام" : "Lookup"}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          {(["ALL", "CONFIRMED", "CANCELLED"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                statusTab === tab
                  ? "bg-[#1E293B] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab === "ALL"
                ? isAr
                  ? "الكل"
                  : "All"
                : tab === "CONFIRMED"
                ? isAr
                  ? "المؤكدة"
                  : "Confirmed"
                : isAr
                ? "الملغاة"
                : "Cancelled"}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="py-12 text-center text-sm font-semibold text-slate-500">
          {isAr ? "جاري تحميل الحجوزات..." : "Loading bookings..."}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-700">
            {isAr
              ? "لا توجد حجوزات معروضة حالياً."
              : "No reservations displayed yet."}
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {isAr
              ? "سجّل دخولك لعرض حجوزات حسابك، أو أدخل بريدك / رمز الحجز أعلاه، أو احجز شقة جديدة الآن."
              : "Sign in to see your account bookings, search by email or code above, or book a suite now."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/apartments"
              className="rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white"
            >
              {isAr ? "تصفح الشقق المتاحة" : "Browse Available Suites"}
            </Link>
            {!user && (
              <button
                type="button"
                onClick={openAuth}
                className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 cursor-pointer"
              >
                {isAr ? "تسجيل الدخول" : "Sign In"}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row gap-5">
                <Link
                  href={`/apartments/${b.unit.slug}`}
                  className="relative h-36 w-full sm:w-48 shrink-0 overflow-hidden rounded-xl"
                >
                  <Image
                    src={b.unit.imageUrl}
                    alt={isAr ? b.unit.titleAr : b.unit.titleEn}
                    fill
                    className="object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#1D4ED8]">
                          {b.bookingCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(b.bookingCode);
                            setCopiedId(b.id);
                          }}
                          className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
                          title={isAr ? "نسخ الرمز" : "Copy Code"}
                        >
                          {copiedId === b.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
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

                    <Link
                      href={`/apartments/${b.unit.slug}`}
                      className="mt-2 block text-lg font-bold text-slate-900 hover:text-[#1D4ED8]"
                    >
                      {isAr ? b.unit.titleAr : b.unit.titleEn}
                    </Link>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      {isAr
                        ? `${b.unit.cityAr} - ${b.unit.districtAr}`
                        : `${b.unit.cityEn} - ${b.unit.districtEn}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">
                        {formatDbDate(b.checkIn, locale)} →{" "}
                        {formatDbDate(b.checkOut, locale)} ({b.nights}{" "}
                        {isAr ? "ليالٍ" : "nights"})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {b.adults} {isAr ? "بالغين" : "adults"}
                        {b.children > 0
                          ? `، ${b.children} ${isAr ? "أطفال" : "children"}`
                          : ""}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {isAr ? "الدخول 3:00 م" : "Check-in 3 PM"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CreditCard className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {b.paymentMethod === "CARD_ONLINE"
                          ? isAr
                            ? "بطاقة / مدى"
                            : "Card"
                          : b.paymentMethod === "CORPORATE_TRANSFER"
                          ? isAr
                            ? "حوالة شركات"
                            : "Corporate"
                          : isAr
                          ? "عند الوصول"
                          : "At Property"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="text-end">
                        <span className="text-base font-bold text-slate-900">
                          {b.totalPrice.toLocaleString()} {isAr ? "ريال" : "SAR"}
                        </span>
                        {(b.discountAmount ?? 0) > 0 && (
                          <p className="text-[11px] font-semibold text-emerald-700">
                            {isAr
                              ? `وفرّت ${b.discountAmount?.toLocaleString()} ر.س`
                              : `Saved ${b.discountAmount?.toLocaleString()} SAR`}
                          </p>
                        )}
                      </div>

                      {b.status === "CONFIRMED" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              editingId === b.id ? setEditingId(null) : startReschedule(b)
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-blue-100 cursor-pointer"
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                            <span>{isAr ? "تعديل التواريخ" : "Modify Dates"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancel(b.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{isAr ? "إلغاء" : "Cancel"}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Inline Reschedule Panel */}
              {editingId === b.id && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        {isAr ? "تاريخ الوصول الجديد" : "New Check-in"}
                      </label>
                      <input
                        type="date"
                        min={todayIso}
                        value={editCheckIn}
                        onChange={(e) => {
                          const nextIn = e.target.value < todayIso ? todayIso : e.target.value;
                          setEditCheckIn(nextIn);
                          if (editCheckOut <= nextIn) {
                            setEditCheckOut(addDaysToIso(nextIn, 2));
                          }
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        {isAr ? "تاريخ المغادرة الجديد" : "New Check-out"}
                      </label>
                      <input
                        type="date"
                        min={addDaysToIso(editCheckIn, 1)}
                        value={editCheckOut}
                        onChange={(e) => setEditCheckOut(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => saveReschedule(b.id)}
                        className="flex-1 rounded-lg bg-[#1D4ED8] py-2 text-xs font-bold text-white hover:bg-[#1E40AF] cursor-pointer"
                      >
                        {savingEdit
                          ? isAr
                            ? "جاري التحديث..."
                            : "Saving..."
                          : isAr
                          ? "حفظ الموعد الجديد"
                          : "Save Dates"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 cursor-pointer"
                      >
                        {isAr ? "إغلاق" : "Close"}
                      </button>
                    </div>
                  </div>
                  {editError && (
                    <p className="text-xs font-semibold text-rose-600">{editError}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
