"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Star,
  CalendarCheck,
  SlidersHorizontal,
  RotateCcw,
  ArrowUpLeft,
  ArrowUpRight,
} from "lucide-react";
import { copy } from "@/lib/i18n";
import type { PublicUnit } from "@/lib/data";
import { usePlatform } from "@/components/PlatformProvider";
import { BookingModal } from "@/components/BookingModals";
import {
  WhatsAppIcon,
  buildPropertyWhatsAppUrl,
} from "@/components/WhatsAppButton";
import { addDaysToIso } from "@/lib/pricing";
import { useTodayIso } from "@/lib/useTodayIso";

interface ApartmentsCatalogClientProps {
  initialUnits: PublicUnit[];
  initialFilters: {
    city: string;
    unitType: string;
    category: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    projectId: string;
  };
}

const CITIES = [
  { value: "ALL", ar: "جميع الوجهات", en: "All Cities" },
  { value: "Riyadh", ar: "الرياض", en: "Riyadh" },
  { value: "Jeddah", ar: "جدة", en: "Jeddah" },
  { value: "Dubai", ar: "دبي", en: "Dubai" },
  { value: "London", ar: "لندن", en: "London" },
  { value: "Paris", ar: "باريس", en: "Paris" },
  { value: "Doha", ar: "الدوحة", en: "Doha" },
];

export function ApartmentsCatalogClient({
  initialUnits,
  initialFilters,
}: ApartmentsCatalogClientProps) {
  const { locale, user, onboarding } = usePlatform();
  const t = copy[locale];
  const isAr = locale === "ar";
  const todayIso = useTodayIso();

  const [city, setCity] = useState(initialFilters.city || "ALL");
  const [unitType, setUnitType] = useState(initialFilters.unitType || "ALL");
  const [category, setCategory] = useState(initialFilters.category || "ALL");
  const [checkIn, setCheckIn] = useState(initialFilters.checkIn || "");
  const [checkOut, setCheckOut] = useState(initialFilters.checkOut || "");
  const [guests, setGuests] = useState(initialFilters.guests || 0);
  const [projectId, setProjectId] = useState(initialFilters.projectId || "");
  const [maxPrice, setMaxPrice] = useState(2500);
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc" | "rating">(
    "default"
  );

  const [units, setUnits] = useState<PublicUnit[]>(initialUnits);
  const [loading, setLoading] = useState(false);
  const [bookingUnit, setBookingUnit] = useState<PublicUnit | null>(null);

  useEffect(() => {
    const {
      city: initCity,
      unitType: initType,
      category: initCat,
      checkIn: initIn,
      checkOut: initOut,
      guests: initGuests,
    } = initialFilters;

    if (
      initCity !== "ALL" ||
      initType !== "ALL" ||
      (initIn && initOut) ||
      initGuests > 0
    ) {
      let active = true;
      const sp = new URLSearchParams();
      if (initCity !== "ALL") sp.set("city", initCity);
      if (initType !== "ALL") sp.set("unitType", initType);
      if (initCat !== "ALL") sp.set("category", initCat);
      if (initGuests > 0) sp.set("guests", String(initGuests));
      if (initIn && initOut) {
        sp.set("checkIn", initIn);
        sp.set("checkOut", initOut);
      }
      fetch(`/api/units?${sp.toString()}`)
        .then((r) => r.json())
        .then((data) => {
          if (active && Array.isArray(data.units)) {
            setUnits(data.units);
          }
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }
  }, [initialFilters]);

  async function runFilterQuery(paramsObj: {
    city: string;
    unitType: string;
    category: string;
    checkIn: string;
    checkOut: string;
    guests: number;
  }) {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (paramsObj.city !== "ALL") sp.set("city", paramsObj.city);
      if (paramsObj.unitType !== "ALL") sp.set("unitType", paramsObj.unitType);
      if (paramsObj.category !== "ALL") sp.set("category", paramsObj.category);
      if (paramsObj.guests > 0) sp.set("guests", String(paramsObj.guests));
      if (paramsObj.checkIn && paramsObj.checkOut) {
        sp.set("checkIn", paramsObj.checkIn);
        sp.set("checkOut", paramsObj.checkOut);
      }
      const res = await fetch(`/api/units?${sp.toString()}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.units)) {
        setUnits(data.units);
      }
    } finally {
      setLoading(false);
    }
  }

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    runFilterQuery({ city, unitType, category, checkIn, checkOut, guests });
  };

  const handleReset = () => {
    setCity("ALL");
    setUnitType("ALL");
    setCategory("ALL");
    setCheckIn("");
    setCheckOut("");
    setGuests(0);
    setProjectId("");
    setMaxPrice(2500);
    setSortBy("default");
    setUnits(initialUnits);
  };

  const displayed = units
    .filter((u) => (projectId ? u.projectId === projectId : true))
    .filter((u) => (category === "ALL" ? true : u.listingType === category))
    .filter((u) => u.pricePerNight <= maxPrice)
    .slice()
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.pricePerNight - b.pricePerNight;
      if (sortBy === "price_desc") return b.pricePerNight - a.pricePerNight;
      if (sortBy === "rating") return b.rating - a.rating;
      return 0;
    });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
            <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
            <span>+ {t.units.eyebrow}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-slate-900">
            {isAr ? "استكشف الشقق الفندقية المتاحة" : "Explore Serviced Residences"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {isAr
              ? "تحقق من التوفر اللحظي واحجز مباشرة دون وسطاء."
              : "Browse live availability and book directly with zero broker fees."}
          </p>
        </div>

        {onboarding?.completed && onboarding.preferredCities.length > 0 && (
          <button
            type="button"
            onClick={() => {
              const favCity = onboarding.preferredCities[0];
              setCity(favCity);
              setUnitType(onboarding.preferredUnitType || "ALL");
              setMaxPrice(onboarding.budgetPerNightMax || 2500);
              runFilterQuery({
                city: favCity,
                unitType: onboarding.preferredUnitType || "ALL",
                category,
                checkIn,
                checkOut,
                guests,
              });
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1D4ED8]/30 bg-[#EFF6FF] px-4 py-2.5 text-xs font-bold text-[#1D4ED8] hover:bg-[#E2EBF5] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              {isAr
                ? `تطبيق تفضيلاتك (${onboarding.preferredCities.join("، ")})`
                : `Apply Your Onboarding (${onboarding.preferredCities.join(", ")})`}
            </span>
          </button>
        )}
      </div>

      <form
        onSubmit={handleApply}
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "الوجهة" : "City"}
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {isAr ? c.ar : c.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "نوع الشقة" : "Suite Type"}
            </label>
            <select
              value={unitType}
              onChange={(e) => setUnitType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="ALL">{t.unitTypes.ALL}</option>
              <option value="STUDIO">{t.unitTypes.STUDIO}</option>
              <option value="ONE_BED">{t.unitTypes.ONE_BED}</option>
              <option value="TWO_BED">{t.unitTypes.TWO_BED}</option>
              <option value="PENTHOUSE">{t.unitTypes.PENTHOUSE}</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "تاريخ الوصول" : "Check-in"}
            </label>
            <input
              type="date"
              min={todayIso}
              value={checkIn}
              onChange={(e) => {
                const nextIn = e.target.value;
                setCheckIn(nextIn);
                if (nextIn && (!checkOut || checkOut <= nextIn)) {
                  setCheckOut(addDaysToIso(nextIn, 4));
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "تاريخ المغادرة" : "Check-out"}
            </label>
            <input
              type="date"
              value={checkOut}
              min={checkIn ? addDaysToIso(checkIn, 1) : addDaysToIso(todayIso, 1)}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "الترتيب" : "Sort By"}
            </label>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "default" | "price_asc" | "price_desc" | "rating")
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm font-medium focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="default">{isAr ? "الافتراضي" : "Featured"}</option>
              <option value="price_asc">{isAr ? "الأقل سعراً" : "Price: Low to High"}</option>
              <option value="price_desc">{isAr ? "الأعلى سعراً" : "Price: High to Low"}</option>
              <option value="rating">{isAr ? "الأعلى تقييماً" : "Highest Rated"}</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-[#1D4ED8] py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              {loading ? (isAr ? "جاري البحث..." : "Loading...") : isAr ? "تطبيق" : "Apply"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              title={t.units.clearFilter}
              className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3">
          <div className="inline-flex items-center gap-1.5">
            {(["ALL", "BOOKING", "RENT"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                  category === cat
                    ? "bg-[#1E293B] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t.categories[cat]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600">
              {isAr ? "الحد الأقصى لليلة:" : "Max night rate:"}{" "}
              <strong className="text-[#1D4ED8]">{maxPrice}</strong> {t.units.sar}
            </span>
            <input
              type="range"
              min={400}
              max={2500}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-32 accent-[#1D4ED8] cursor-pointer"
            />
          </div>
        </div>
      </form>

      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>
          {isAr
            ? `عرض ${displayed.length} وحدة مطابقة`
            : `Showing ${displayed.length} matching suites`}
        </span>
      </div>

      {displayed.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-600">{t.units.noResults}</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            {t.units.clearFilter}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((unit) => (
            <article
              key={unit.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
            >
              <Link href={`/apartments/${unit.slug}`} className="relative h-56 w-full overflow-hidden block">
                <Image
                  src={unit.imageUrl}
                  alt={isAr ? unit.titleAr : unit.titleEn}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
                <span className="absolute top-3.5 right-3.5 rounded-full bg-[#1D4ED8]/95 px-3 py-1 text-xs font-bold text-white">
                  {unit.listingType === "RENT"
                    ? isAr
                      ? "إيجار شهري"
                      : "Monthly Rent"
                    : isAr
                    ? "إيجار يومي"
                    : "Daily Stay"}
                </span>

                <div className="absolute bottom-3 inset-x-3.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800">
                    <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {isAr ? `${unit.cityAr} - ${unit.districtAr}` : `${unit.cityEn} - ${unit.districtEn}`}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-white">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {unit.rating.toFixed(1)}
                  </span>
                </div>
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <Link href={`/apartments/${unit.slug}`} className="hover:text-[#1D4ED8] transition-colors">
                  <h3 className="text-lg font-bold text-slate-900 line-clamp-1">
                    {isAr ? unit.titleAr : unit.titleEn}
                  </h3>
                </Link>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-2">
                  {isAr ? unit.descriptionAr : unit.descriptionEn}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-4 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="h-4 w-4 text-[#1D4ED8]" />
                    {unit.bedrooms} {t.units.bedrooms}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Bath className="h-4 w-4 text-[#1D4ED8]" />
                    {unit.bathrooms} {t.units.bathrooms}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Maximize2 className="h-4 w-4 text-[#1D4ED8]" />
                    {unit.areaSqm} {t.units.area}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 pt-1">
                  <div>
                    <p className="text-lg font-bold text-slate-950">
                      {unit.pricePerNight.toLocaleString()}{" "}
                      <span className="text-xs font-medium text-slate-500">
                        {t.units.perNight}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={buildPropertyWhatsAppUrl({
                        title: isAr ? unit.titleAr : unit.titleEn,
                        city: isAr ? unit.cityAr : unit.cityEn,
                        pricePerNight: unit.pricePerNight,
                        locale,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={isAr ? "واتساب مباشر" : "WhatsApp"}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-600/25 bg-emerald-50 text-[#128C7E] hover:bg-[#128C7E] hover:text-white transition-colors"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                    </a>
                    <Link
                      href={`/apartments/${unit.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <span>{t.units.details}</span>
                      {isAr ? <ArrowUpLeft className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setBookingUnit(unit)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" />
                      <span>{t.units.bookNow}</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <BookingModal
        key={bookingUnit?.id ?? "none"}
        locale={locale}
        unit={bookingUnit}
        user={user}
        initialCheckIn={checkIn || undefined}
        initialCheckOut={checkOut || undefined}
        onClose={() => setBookingUnit(null)}
        onBooked={() => runFilterQuery({ city, unitType, category, checkIn, checkOut, guests })}
      />
    </div>
  );
}
