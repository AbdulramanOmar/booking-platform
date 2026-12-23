"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Users,
  Layers,
  Star,
  Check,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Clock,
  ShieldCheck,
  CreditCard,
  Minus,
  Plus,
  Calendar,
  AlertTriangle,
  Copy,
  Sparkles,
} from "lucide-react";
import type { PublicUnitDetail } from "@/lib/data";
import { usePlatform } from "@/components/PlatformProvider";
import {
  WhatsAppIcon,
  buildPropertyWhatsAppUrl,
} from "@/components/WhatsAppButton";
import {
  addDaysToIso,
  calculateStayBreakdown,
  diffDaysBetweenIso,
  formatDbDate,
} from "@/lib/pricing";
import { useTodayIso } from "@/lib/useTodayIso";

const NIGHT_PRESETS = [
  { nights: 1, ar: "ليلة واحدة", en: "1 Night" },
  { nights: 3, ar: "3 ليالٍ", en: "3 Nights" },
  { nights: 5, ar: "5 ليالٍ", en: "5 Nights" },
  { nights: 7, ar: "7 ليالٍ (-10%)", en: "7 Nights (-10%)" },
  { nights: 14, ar: "14 ليلة (-10%)", en: "14 Nights (-10%)" },
  { nights: 30, ar: "30 ليلة (-20%)", en: "30 Nights (-20%)" },
];

export function UnitDetailClient({ unit }: { unit: PublicUnitDetail }) {
  const { locale, user } = usePlatform();
  const isAr = locale === "ar";

  const gallery = unit.galleryUrls?.length ? unit.galleryUrls : [unit.imageUrl];
  const [activeImg, setActiveImg] = useState(gallery[0]);

  const todayIso = useTodayIso();

  const [customCheckIn, setCustomCheckIn] = useState<string | null>(null);
  const [nights, setNights] = useState(4);
  const [customCheckOut, setCustomCheckOut] = useState<string | null>(null);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<
    "PAY_AT_PROPERTY" | "CARD_ONLINE" | "CORPORATE_TRANSFER"
  >("PAY_AT_PROPERTY");
  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState("+9665");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingCode, setBookingCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const checkIn = customCheckIn ?? (todayIso ? addDaysToIso(todayIso, 1) : "");
  const checkOut =
    customCheckOut ?? (checkIn ? addDaysToIso(checkIn, nights) : "");

  const handleCheckInChange = (newCheckIn: string) => {
    const safeIn =
      todayIso && newCheckIn && newCheckIn < todayIso ? todayIso : newCheckIn;
    setCustomCheckIn(safeIn);
    if (safeIn) {
      setCustomCheckOut(addDaysToIso(safeIn, nights));
    }
  };

  const handleNightsChange = (nextNights: number) => {
    const safe = Math.min(90, Math.max(1, nextNights));
    setNights(safe);
    if (checkIn) {
      setCustomCheckOut(addDaysToIso(checkIn, safe));
    }
  };

  const handleCheckOutChange = (newCheckOut: string) => {
    setCustomCheckOut(newCheckOut);
    const diff = diffDaysBetweenIso(checkIn, newCheckOut);
    if (diff >= 1) {
      setNights(diff);
    }
  };

  const breakdown = calculateStayBreakdown(unit.pricePerNight, nights);

  // Check if selected window overlaps an active reservation from Neon
  const hasDateConflict = (() => {
    const start = new Date(`${checkIn}T00:00:00Z`).getTime();
    const end = new Date(`${checkOut}T00:00:00Z`).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return false;
    return (unit.bookings || []).some((b) => {
      const bStart = new Date(b.checkIn).getTime();
      const bEnd = new Date(b.checkOut).getTime();
      return bStart < end && bEnd > start;
    });
  })();

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (nights < 1) {
      setError(
        isAr
          ? "يرجى اختيار عدد ليالٍ وتواريخ صحيحة."
          : "Please choose valid stay dates and nights."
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
      if (!res.ok) throw new Error(data.error || "Booking failed");
      setBookingCode(data.booking.bookingCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete booking");
    } finally {
      setSubmitting(false);
    }
  };

  const amenities = isAr ? unit.amenitiesAr : unit.amenitiesEn;
  const whatsappUrl = buildPropertyWhatsAppUrl({
    title: isAr ? unit.titleAr : unit.titleEn,
    city: isAr ? unit.cityAr : unit.cityEn,
    pricePerNight: unit.pricePerNight,
    locale,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link href="/apartments" className="inline-flex items-center gap-1 hover:text-[#1D4ED8]">
          {isAr ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
          <span>{isAr ? "العودة إلى الشقق" : "Back to Suites"}</span>
        </Link>
        <span>/</span>
        <span className="text-slate-900">{isAr ? unit.titleAr : unit.titleEn}</span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Details */}
        <div className="lg:col-span-7 space-y-6">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative h-[320px] sm:h-[420px] w-full overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
              <Image
                src={activeImg}
                alt={isAr ? unit.titleAr : unit.titleEn}
                fill
                priority
                className="object-cover"
              />
              <span className="absolute top-4 right-4 rounded-full bg-slate-900/80 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                <Star className="inline h-3.5 w-3.5 fill-amber-400 text-amber-400 me-1" />
                {unit.rating.toFixed(2)}
              </span>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {gallery.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImg(img)}
                    className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      activeImg === img
                        ? "border-[#1D4ED8] ring-2 ring-[#1D4ED8]/20"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt="Gallery" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Overview & Specs */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                <MapPin className="h-4 w-4" />
                {isAr
                  ? `${unit.cityAr} - ${unit.districtAr}`
                  : `${unit.cityEn} - ${unit.districtEn}`}
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
                {isAr ? unit.titleAr : unit.titleEn}
              </h1>
              {unit.project && (
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  {isAr ? "ضمن مشروع:" : "Part of:"}{" "}
                  <Link href="/destinations" className="text-[#1D4ED8] underline">
                    {isAr ? unit.project.titleAr : unit.project.titleEn}
                  </Link>
                </p>
              )}
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              {isAr ? unit.descriptionAr : unit.descriptionEn}
            </p>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { icon: BedDouble, val: unit.bedrooms, label: isAr ? "غرف نوم" : "Beds" },
                { icon: Bath, val: unit.bathrooms, label: isAr ? "حمامات" : "Baths" },
                { icon: Maximize2, val: `${unit.areaSqm} م²`, label: isAr ? "المساحة" : "Area" },
                { icon: Users, val: unit.maxGuests, label: isAr ? "أقصى ضيوف" : "Max Guests" },
                { icon: Layers, val: unit.floor, label: isAr ? "الطابق" : "Floor" },
              ].map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center"
                  >
                    <Icon className="mx-auto h-4 w-4 text-[#1D4ED8]" />
                    <p className="mt-1.5 text-sm font-bold text-slate-900">{spec.val}</p>
                    <p className="text-[11px] text-slate-500">{spec.label}</p>
                  </div>
                );
              })}
            </div>

            {/* Amenities */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-3">
                {isAr ? "المرافق والخدمات المشمولة" : "Included Amenities & Services"}
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {amenities.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-700"
                  >
                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stay Policies, Times & Reserved Dates */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {isAr ? "تفاصيل الإقامة، المواعيد وسياسة الإلغاء" : "Stay Policies, Check-in & Cancellation"}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                  <Clock className="h-4 w-4" />
                  {isAr ? "تسجيل الوصول" : "Check-in Time"}
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {isAr ? "03:00 مساءً - ذاتي 24/7" : "03:00 PM — Smart 24/7"}
                </p>
                <p className="text-[11px] text-slate-500">
                  {isAr ? "دخول ذكي أو استقبال كونسيرج" : "Keyless lock or concierge meet"}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                  <Clock className="h-4 w-4" />
                  {isAr ? "تسجيل المغادرة" : "Check-out Time"}
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {isAr ? "حتى 12:00 ظهراً" : "Until 12:00 PM"}
                </p>
                <p className="text-[11px] text-slate-500">
                  {isAr ? "إمكانية مغادرة متأخرة عند التوفر" : "Late check-out upon availability"}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  {isAr ? "سياسة الإلغاء المرن" : "Flexible Cancellation"}
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {isAr ? "إلغاء مجاني (48 ساعة)" : "Free up to 48h prior"}
                </p>
                <p className="text-[11px] text-slate-500">
                  {isAr ? "بدون تأمين نقدي عند الحجز المباشر" : "Zero cash deposit for direct booking"}
                </p>
              </div>
            </div>

            {/* Active Booked Ranges from Neon */}
            {unit.bookings && unit.bookings.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Calendar className="h-4 w-4 text-[#1D4ED8]" />
                  {isAr ? "التواريخ المحجوزة حالياً لهذه الوحدة:" : "Currently Reserved Dates:"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {unit.bookings.map((b) => (
                    <span
                      key={b.id}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      {formatDbDate(b.checkIn, locale)} → {formatDbDate(b.checkOut, locale)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right / Interactive Direct Booking Sidebar */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-2xl font-bold text-slate-900">
                  {unit.pricePerNight.toLocaleString()} {isAr ? "ريال" : "SAR"}
                </span>
                <span className="text-xs text-slate-500 ms-1">
                  / {isAr ? "ليلة" : "night"}
                </span>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {isAr ? "تأكيد فوري مباشر" : "Instant Confirmation"}
              </span>
            </div>

            {bookingCode ? (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {isAr ? "تم تأكيد حجزك بنجاح!" : "Booking Confirmed!"}
                </h3>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <p className="text-xs font-semibold text-slate-500">
                    {isAr ? "رمز الحجز المرجعي" : "Booking Reference"}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-2xl font-bold tracking-wider text-[#1D4ED8]">
                      {bookingCode}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(bookingCode);
                        setCopiedCode(true);
                      }}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      title={isAr ? "نسخ الرمز" : "Copy code"}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {copiedCode && (
                    <p className="text-[11px] font-bold text-emerald-600">
                      {isAr ? "تم نسخ رمز الحجز" : "Code copied"}
                    </p>
                  )}
                  <p className="text-xs text-slate-600">
                    {nights} {isAr ? "ليالٍ" : "nights"} •{" "}
                    {breakdown.totalPrice.toLocaleString()} {isAr ? "ريال" : "SAR"}
                  </p>
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    href="/bookings"
                    className="rounded-xl bg-[#1D4ED8] py-3 text-sm font-bold text-white hover:bg-[#1E40AF]"
                  >
                    {isAr ? "عرض في حجوزاتي" : "View in My Bookings"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setBookingCode(null)}
                    className="rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    {isAr ? "حجز فترة أخرى" : "Book Another Stay"}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-5 space-y-4">
                {/* Check-in + Nights Stepper */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-700">
                        {isAr ? "تاريخ الوصول" : "Check-in Date"}
                      </label>
                      <input
                        type="date"
                        required
                        min={todayIso}
                        value={checkIn}
                        onChange={(e) => handleCheckInChange(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-700">
                        {isAr ? "تاريخ المغادرة" : "Check-out Date"}
                      </label>
                      <input
                        type="date"
                        required
                        min={addDaysToIso(checkIn, 1)}
                        value={checkOut}
                        onChange={(e) => handleCheckOutChange(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Interactive Nights Stepper */}
                  <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {isAr ? "كم ليلة تود الإقامة؟" : "Number of Nights"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {isAr ? "خصم تلقائي لـ 7+ و30+ ليلة" : "Auto discount on 7+ & 30+ nights"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleNightsChange(nights - 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[60px] text-center text-sm font-bold text-[#1D4ED8]">
                        {nights} {isAr ? (nights === 1 ? "ليلة" : "ليالٍ") : "nights"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleNightsChange(nights + 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Night Presets */}
                  <div className="flex flex-wrap gap-1.5">
                    {NIGHT_PRESETS.map((preset) => (
                      <button
                        key={preset.nights}
                        type="button"
                        onClick={() => handleNightsChange(preset.nights)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          nights === preset.nights
                            ? "bg-[#1D4ED8] text-white"
                            : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {isAr ? preset.ar : preset.en}
                      </button>
                    ))}
                  </div>
                </div>

                {hasDateConflict && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      {isAr
                        ? "التواريخ المختارة تتعارض مع حجز قائم أعلاه. اختر تاريخ وصول أو عدداً مختلفاً من الليالي."
                        : "Selected dates overlap with an existing reservation shown on the left."}
                    </span>
                  </div>
                )}

                {/* Guests */}
                <div className="grid grid-cols-2 gap-3">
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
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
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
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Guest Details */}
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "الاسم الكامل" : "Full Name"}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder={isAr ? "البريد الإلكتروني" : "Email Address"}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+9665..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <CreditCard className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    <span>{isAr ? "طريقة الدفع المفضلة" : "Payment Method"}</span>
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value as "PAY_AT_PROPERTY" | "CARD_ONLINE" | "CORPORATE_TRANSFER"
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs sm:text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="PAY_AT_PROPERTY">
                      {isAr ? "الدفع عند الوصول (نقداً أو مدى/بطاقة)" : "Pay at Property (Cash or Card)"}
                    </option>
                    <option value="CARD_ONLINE">
                      {isAr ? "تأكيد ببطاقة ائتمانية / مدى" : "Credit Card / Mada Authorization"}
                    </option>
                    <option value="CORPORATE_TRANSFER">
                      {isAr ? "فاتورة وحوالة بنكية للشركات" : "Corporate Invoice & Bank Transfer"}
                    </option>
                  </select>
                </div>

                <input
                  type="text"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder={isAr ? "طلبات خاصة (وصول مبكر، طابق هادئ...)" : "Special Requests (optional)"}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />

                {error && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {error}
                  </p>
                )}

                {/* Transparent Price Breakdown */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>
                      {nights} {isAr ? (nights === 1 ? "ليلة" : "ليالٍ") : "nights"} ×{" "}
                      {unit.pricePerNight.toLocaleString()} {isAr ? "ر.س" : "SAR"}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {breakdown.baseSubtotal.toLocaleString()} {isAr ? "ريال" : "SAR"}
                    </span>
                  </div>

                  {breakdown.discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-700 font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" />
                        {isAr
                          ? `خصم الإقامة الطويلة (${breakdown.discountPercent}%)`
                          : `Long-stay discount (${breakdown.discountPercent}%)`}
                      </span>
                      <span>
                        -{breakdown.discountAmount.toLocaleString()} {isAr ? "ريال" : "SAR"}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-slate-600">
                    <span>{isAr ? "تجهيز وتنظيف فندقي" : "Hotel Prep & Cleaning"}</span>
                    <span className="font-semibold text-slate-900">
                      {breakdown.cleaningFee === 0
                        ? isAr
                          ? "مجاناً (7+ ليالٍ)"
                          : "Free (7+ nights)"
                        : `${breakdown.cleaningFee} ${isAr ? "ريال" : "SAR"}`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
                    <span>{isAr ? "الإجمالي النهائي (شامل الضريبة)" : "Total (VAT Included)"}</span>
                    <span className="text-[#1D4ED8]">
                      {breakdown.totalPrice.toLocaleString()} {isAr ? "ريال" : "SAR"}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || nights < 1 || hasDateConflict}
                  className="w-full rounded-xl bg-[#1D4ED8] py-3.5 text-sm font-bold text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? isAr
                      ? "جاري التأكيد..."
                      : "Confirming..."
                    : isAr
                    ? `تأكيد الحجز المباشر (${nights} ${nights === 1 ? "ليلة" : "ليالٍ"})`
                    : `Confirm Direct Booking (${nights} nights)`}
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="mx-3 text-[11px] font-semibold text-slate-400">
                    {isAr ? "أو احجز واستفسر فوراً" : "or inquire directly"}
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex w-full items-center justify-center gap-2.5 rounded-xl border border-emerald-600/25 bg-emerald-50/80 py-3 text-sm font-bold text-emerald-800 hover:bg-[#128C7E] hover:text-white hover:border-[#128C7E] transition-all shadow-xs"
                >
                  <WhatsAppIcon className="h-5 w-5 text-[#128C7E] group-hover:text-white transition-colors" />
                  <span>
                    {isAr
                      ? "تواصل عبر واتساب لهذه الوحدة"
                      : "WhatsApp Concierge for This Suite"}
                  </span>
                </a>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Floating Refined WhatsApp Concierge Pill */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={isAr ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
        className={`fixed bottom-5 ${
          isAr ? "left-5" : "right-5"
        } z-40 inline-flex items-center gap-2.5 rounded-full bg-[#128C7E] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-[0_10px_30px_rgba(18,140,126,0.35)] hover:bg-[#0E7266] hover:scale-105 active:scale-95 transition-all`}
      >
        <WhatsAppIcon className="h-5 w-5" />
        <span className="hidden sm:inline">
          {isAr ? "واتساب مباشر" : "WhatsApp Direct"}
        </span>
      </a>
    </div>
  );
}
