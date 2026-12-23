"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  MapPin,
  Calendar,
  Users,
  ChevronDown,
  Search,
  Check,
  Plus,
  Minus,
} from "lucide-react";
import { copy, Locale } from "@/lib/i18n";
import {
  addDaysToIso,
  diffDaysBetweenIso,
  formatIsoDateLabel,
} from "@/lib/pricing";
import { useTodayIso } from "@/lib/useTodayIso";

export interface SearchCriteria {
  city: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  unitType: string;
}

interface HeroSectionProps {
  locale: Locale;
  onSearch: (criteria: SearchCriteria) => Promise<void>;
  isSearching: boolean;
}

const CITIES = [
  { value: "ALL", ar: "جميع الوجهات (لندن، دبي، الرياض...)", en: "All Destinations (London, Dubai, Riyadh...)" },
  { value: "Riyadh", ar: "الرياض، السعودية", en: "Riyadh, Saudi Arabia" },
  { value: "Jeddah", ar: "جدة، السعودية", en: "Jeddah, Saudi Arabia" },
  { value: "Dubai", ar: "دبي، الإمارات", en: "Dubai, UAE" },
  { value: "London", ar: "لندن، المملكة المتحدة", en: "London, UK" },
  { value: "Paris", ar: "باريس، فرنسا", en: "Paris, France" },
  { value: "Doha", ar: "الدوحة، قطر", en: "Doha, Qatar" },
];

export function HeroSection({ locale, onSearch, isSearching }: HeroSectionProps) {
  const t = copy[locale];
  const isRtl = locale === "ar";

  const todayIso = useTodayIso();

  const [city, setCity] = useState("ALL");
  const [customCheckIn, setCustomCheckIn] = useState<string | null>(null);
  const [nights, setNights] = useState(6);
  const [customCheckOut, setCustomCheckOut] = useState<string | null>(null);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [unitType, setUnitType] = useState("ALL");

  const checkIn = customCheckIn ?? (todayIso ? addDaysToIso(todayIso, 1) : "");
  const checkOut =
    customCheckOut ?? (checkIn ? addDaysToIso(checkIn, nights) : "");

  const handleHeroCheckIn = (val: string) => {
    const safeIn = todayIso && val < todayIso ? todayIso : val;
    setCustomCheckIn(safeIn);
    if (safeIn) setCustomCheckOut(addDaysToIso(safeIn, nights));
  };

  const handleHeroNights = (next: number) => {
    const safe = Math.min(90, Math.max(1, next));
    setNights(safe);
    if (checkIn) setCustomCheckOut(addDaysToIso(checkIn, safe));
  };

  const handleHeroCheckOut = (val: string) => {
    setCustomCheckOut(val);
    const diff = diffDaysBetweenIso(checkIn, val);
    if (diff >= 1) setNights(diff);
  };

  const [openPopover, setOpenPopover] = useState<"dates" | "guests" | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const formatDateShort = (iso: string) => formatIsoDateLabel(iso, locale);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOpenPopover(null);
    await onSearch({ city, checkIn, checkOut, adults, children, unitType });
  };

  return (
    <section id="hero" className="relative w-full bg-[#F1F5F9] pb-16 sm:pb-20">
      {/* Main Hero Image Frame */}
      <div className="relative mx-auto max-w-[1440px] px-0 sm:px-4 lg:px-6 pt-0 sm:pt-3">
        <div className="relative h-[500px] sm:h-[540px] lg:h-[570px] w-full overflow-hidden sm:rounded-3xl shadow-xl">
          <Image
            src="/images/hero-apartment.jpg"
            alt={t.brandName}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />

          {/* Directional scrim matching Image 1 so right/start copy has crisp contrast while keeping bright living space visible */}
          <div
            className={`absolute inset-0 ${
              isRtl
                ? "bg-gradient-to-l from-slate-950/88 via-slate-950/55 to-slate-950/15"
                : "bg-gradient-to-r from-slate-950/88 via-slate-950/55 to-slate-950/15"
            }`}
          />

          {/* Hero Text Container */}
          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-6 sm:px-10 lg:px-14 pb-12">
            <div className="max-w-2xl space-y-5">
              {/* Green-tinted translucent pill badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-950/45 px-4 py-1.5 text-xs sm:text-sm font-semibold text-emerald-200 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{t.hero.badge}</span>
              </div>

              {/* Bold Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.18]">
                {t.hero.titleLine1}
                <br />
                {t.hero.titleLine2}
              </h1>

              {/* Subheadline */}
              <p className="max-w-xl text-sm sm:text-[17px] leading-relaxed text-slate-200/95 font-normal">
                {t.hero.subtitle}
              </p>

              {/* 3 Trust Features */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs sm:text-sm font-medium text-slate-100">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-400" />
                  {t.hero.trust1}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-400" />
                  {t.hero.trust2}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-400" />
                  {t.hero.trust3}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Overlapping Search Bar */}
        <div
          ref={barRef}
          className="relative z-30 mx-auto -mt-14 max-w-6xl px-4 sm:px-6"
        >
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-[0_22px_55px_rgba(15,23,42,0.16)]"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
              {/* Destination / City */}
              <div className="md:col-span-4">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t.hero.search.cityLabel}
                </label>
                <div className="relative flex items-center rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 focus-within:border-[#1D4ED8] focus-within:bg-white transition-colors">
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full appearance-none bg-transparent px-2.5 text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
                  >
                    {CITIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {locale === "ar" ? c.ar : c.en}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Dates */}
              <div className="relative md:col-span-3">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t.hero.search.datesLabel}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setOpenPopover(openPopover === "dates" ? null : "dates")
                  }
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-white hover:border-slate-300 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {formatDateShort(checkIn)} - {formatDateShort(checkOut)} ({nights}{" "}
                      {locale === "ar" ? "ل" : "N"})
                    </span>
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                </button>

                {openPopover === "dates" && (
                  <div className="absolute top-full mt-2 inset-x-0 z-50 min-w-[285px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        {locale === "ar" ? "تاريخ الوصول" : "Check-in"}
                      </label>
                      <input
                        type="date"
                        min={todayIso}
                        value={checkIn}
                        onChange={(e) => handleHeroCheckIn(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-800 focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        {locale === "ar" ? "تاريخ المغادرة" : "Check-out"}
                      </label>
                      <input
                        type="date"
                        value={checkOut}
                        min={addDaysToIso(checkIn, 1)}
                        onChange={(e) => handleHeroCheckOut(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-800 focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                      <span className="text-xs font-bold text-slate-700">
                        {locale === "ar" ? "عدد الليالي" : "Nights"}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleHeroNights(nights - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold text-[#1D4ED8]">
                          {nights}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleHeroNights(nights + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[1, 3, 7, 14, 30].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => handleHeroNights(n)}
                          className={`rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                            nights === n
                              ? "bg-[#1D4ED8] text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {n} {locale === "ar" ? "ل" : "N"}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenPopover(null)}
                      className="w-full rounded-lg bg-[#1D4ED8] py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      {locale === "ar" ? "تطبيق التواريخ" : "Apply Dates"}
                    </button>
                  </div>
                )}
              </div>

              {/* Guests */}
              <div className="relative md:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t.hero.search.guestsLabel}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setOpenPopover(openPopover === "guests" ? null : "guests")
                  }
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-white hover:border-slate-300 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Users className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {adults} {t.hero.search.adults}، {children} {t.hero.search.children}
                    </span>
                  </span>
                </button>

                {openPopover === "guests" && (
                  <div className="absolute top-full mt-2 inset-x-0 z-50 min-w-[230px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-800">
                        {t.hero.search.adults}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAdults((v) => Math.max(1, v - 1))}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-bold">{adults}</span>
                        <button
                          type="button"
                          onClick={() => setAdults((v) => Math.min(8, v + 1))}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-800">
                        {t.hero.search.children}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setChildren((v) => Math.max(0, v - 1))}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-bold">{children}</span>
                        <button
                          type="button"
                          onClick={() => setChildren((v) => Math.min(6, v + 1))}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Suite Type */}
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t.hero.search.typeLabel}
                </label>
                <div className="relative flex items-center rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 focus-within:border-[#1D4ED8] focus-within:bg-white transition-colors">
                  <select
                    value={unitType}
                    onChange={(e) => setUnitType(e.target.value)}
                    className="w-full appearance-none bg-transparent text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">{t.hero.search.typeAll}</option>
                    <option value="STUDIO">{t.unitTypes.STUDIO}</option>
                    <option value="ONE_BED">{t.unitTypes.ONE_BED}</option>
                    <option value="TWO_BED">{t.unitTypes.TWO_BED}</option>
                    <option value="PENTHOUSE">{t.unitTypes.PENTHOUSE}</option>
                  </select>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Search CTA */}
              <div className="md:col-span-1">
                <button
                  type="submit"
                  disabled={isSearching}
                  className="flex h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-slate-900/15 hover:bg-[#1E40AF] active:scale-[0.98] disabled:opacity-70 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span className="md:hidden lg:inline">
                    {isSearching ? "..." : locale === "ar" ? "ابحث" : "Search"}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
