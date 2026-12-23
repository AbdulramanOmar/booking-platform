"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  Briefcase,
  Users,
  Building2,
  KeyRound,
  Sparkles,
  MapPin,
  BedDouble,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";

interface MatchedUnit {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  cityAr: string;
  cityEn: string;
  districtAr: string;
  districtEn: string;
  pricePerNight: number;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  imageUrl: string;
  rating: number;
}

const CITY_OPTIONS = [
  { key: "Riyadh", ar: "الرياض", en: "Riyadh", tagAr: "مركز المال والأعمال", tagEn: "Business Hub" },
  { key: "Jeddah", ar: "جدة", en: "Jeddah", tagAr: "عروس البحر الأحمر", tagEn: "Red Sea Coast" },
  { key: "Dubai", ar: "دبي", en: "Dubai", tagAr: "مارينا وداون تاون", tagEn: "Marina & Downtown" },
  { key: "London", ar: "لندن", en: "London", tagAr: "مايفير ووسط لندن", tagEn: "Mayfair & Central" },
  { key: "Paris", ar: "باريس", en: "Paris", tagAr: "الشانزليزيه", tagEn: "Champs-Élysées" },
  { key: "Doha", ar: "الدوحة", en: "Doha", tagAr: "جزيرة اللؤلؤة", tagEn: "The Pearl Island" },
];

const PURPOSES = [
  { key: "BUSINESS", ar: "سفر أعمال وإدارة", en: "Business & Executive", icon: Briefcase },
  { key: "LEISURE", ar: "إقامة عائلية وسياحة", en: "Family & Leisure", icon: Users },
  { key: "EXTENDED", ar: "إقامة شهرية أو طويلة", en: "Extended Monthly Stay", icon: Building2 },
  { key: "CORPORATE", ar: "عقود شركات وإقامة تنفيذية", en: "Corporate Housing Contract", icon: KeyRound },
];

const UNIT_TYPES = [
  { key: "STUDIO", ar: "استوديو فندقي", en: "Boutique Studio" },
  { key: "ONE_BED", ar: "غرفة وصالة", en: "1-Bedroom Suite" },
  { key: "TWO_BED", ar: "غرفتين وصالة", en: "2-Bedroom Suite" },
  { key: "PENTHOUSE", ar: "بنتهاوس فاخر", en: "Luxury Penthouse" },
];

const CONCIERGE_OPTIONS = [
  { key: "AIRPORT_TRANSFER", ar: "استقبال وتوصيل من المطار", en: "Private Airport Transfer" },
  { key: "QUIET_HIGH_FLOOR", ar: "طابق مرتفع وهادئ", en: "Quiet High Floor" },
  { key: "WORKSPACE_FIBER", ar: "مكتب عمل وإنترنت فائق", en: "Dedicated Workspace & Fiber" },
  { key: "DAILY_HOUSEKEEPING", ar: "تنظيف فندقي يومي", en: "Daily Housekeeping" },
  { key: "FAMILY_CRADLE", ar: "تجهيزات عائلية وإضافية", en: "Family & Extra Bedding" },
  { key: "SPECIALTY_COFFEE", ar: "ركن قهوة مختصة", en: "Specialty Espresso Bar" },
];

export function OnboardingWizard() {
  const { locale, setLocale, user, onboarding, setOnboarding } = usePlatform();
  const isAr = locale === "ar";

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState("+9665");

  const effectiveName = fullName ?? onboarding?.fullName ?? user?.name ?? "";
  const effectiveEmail = email ?? user?.email ?? "";
  const [stayPurpose, setStayPurpose] = useState(onboarding?.stayPurpose || "BUSINESS");
  const [preferredLanguage, setPreferredLanguage] = useState<"ar" | "en">(
    (onboarding?.preferredLanguage as "ar" | "en") || locale
  );
  const [preferredCities, setPreferredCities] = useState<string[]>(
    onboarding?.preferredCities?.length ? onboarding.preferredCities : ["Riyadh", "Dubai"]
  );
  const [preferredUnitType, setPreferredUnitType] = useState(
    onboarding?.preferredUnitType || "ONE_BED"
  );
  const [budgetPerNightMax, setBudgetPerNightMax] = useState(
    onboarding?.budgetPerNightMax || 1200
  );
  const [checkInPreference, setCheckInPreference] = useState(
    onboarding?.checkInPreference || "SMART_LOCK"
  );
  const [conciergeNeeds, setConciergeNeeds] = useState<string[]>(
    onboarding?.conciergeNeeds?.length
      ? onboarding.conciergeNeeds
      : ["WORKSPACE_FIBER", "DAILY_HOUSEKEEPING"]
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchedUnits, setMatchedUnits] = useState<MatchedUnit[]>([]);

  const toggleCity = (city: string) => {
    setPreferredCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  const toggleNeed = (need: string) => {
    setConciergeNeeds((prev) =>
      prev.includes(need) ? prev.filter((n) => n !== need) : [...prev, need]
    );
  };

  const handleFinish = async () => {
    setError(null);
    if (!effectiveName.trim()) {
      setError(isAr ? "يرجى إدخال اسمك الكامل في الخطوة الأولى." : "Please enter your full name.");
      setStep(1);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: effectiveName,
          email: effectiveEmail,
          phone,
          stayPurpose,
          preferredCities,
          preferredUnitType,
          budgetPerNightMax,
          checkInPreference,
          conciergeNeeds,
          preferredLanguage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save onboarding");
      }
      setOnboarding(data.profile);
      setMatchedUnits(data.matchedUnits || []);
      setLocale(preferredLanguage);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error saving onboarding");
    } finally {
      setSaving(false);
    }
  };

  const stepsMeta = [
    { num: 1, ar: "ملفك وهدف الإقامة", en: "Profile & Purpose" },
    { num: 2, ar: "الوجهات والميزانية", en: "Cities & Suite" },
    { num: 3, ar: "تجربة الوصول والضيافة", en: "Check-in & Care" },
    { num: 4, ar: "التوصيات المخصصة", en: "Curated Matches" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-[#1D4ED8] shadow-xs mb-4">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>
            {isAr
              ? "تجربة إعداد الإقامة المتكاملة • محفوظة في ملفك"
              : "Complete Stay Onboarding • Synced to Your Profile"}
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-slate-900">
          {isAr ? "خصّص تجربتك الفندقية في دقائق" : "Tailor Your Hospitality Experience"}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600">
          {isAr
            ? "حدّد وجهاتك المفضلة ونمط إقامتك لنرشّح لك الشقق الأنسب ونجهّز إقامتك قبل وصولك."
            : "Tell us your preferred destinations, suite style, and concierge preferences for instant tailored stays."}
        </p>
      </div>

      {/* Step Indicator */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stepsMeta.map((item) => {
          const active = step === item.num;
          const done = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num < 4 || matchedUnits.length > 0) setStep(item.num);
              }}
              className={`flex items-center gap-3 rounded-2xl border p-3.5 text-start transition-all cursor-pointer ${
                active
                  ? "border-[#1D4ED8] bg-[#EFF6FF] shadow-xs"
                  : done
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-slate-200 bg-white opacity-80"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  active
                    ? "bg-[#1D4ED8] text-white"
                    : done
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : item.num}
              </span>
              <span className="text-xs font-bold text-slate-800 leading-snug">
                {isAr ? item.ar : item.en}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Card */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-sm">
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-8">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {isAr ? "1. معلومات الضيف وهدف الإقامة" : "1. Guest Info & Stay Purpose"}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {isAr
                  ? "تساعدنا هذه التفاصيل في تجهيز الحجز السريع وتفضيلات التواصل."
                  : "Used to personalize your quick booking profile and communication."}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {isAr ? "الاسم الكامل *" : "Full Name *"}
                </label>
                <input
                  type="text"
                  value={effectiveName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isAr ? "مثال: محمد العتيبي" : "e.g. Sarah Ahmed"}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {isAr ? "البريد الإلكتروني" : "Email Address"}
                </label>
                <input
                  type="email"
                  value={effectiveEmail}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {isAr ? "رقم الجوال" : "Phone Number"}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-3 block text-xs font-bold text-slate-700">
                {isAr ? "ما هو هدف إقامتك الأساسي؟" : "Primary Purpose of Stay"}
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PURPOSES.map((p) => {
                  const Icon = p.icon;
                  const selected = stayPurpose === p.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setStayPurpose(p.key)}
                      className={`flex flex-col items-start gap-2.5 rounded-2xl border p-4 text-start transition-all cursor-pointer ${
                        selected
                          ? "border-[#1D4ED8] bg-[#EFF6FF] ring-1 ring-[#1D4ED8]"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          selected
                            ? "bg-[#1D4ED8] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-bold text-slate-900">
                        {isAr ? p.ar : p.en}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-700">
                {isAr ? "اللغة المفضلة للواجهة والتنبيهات" : "Preferred Language"}
              </label>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setPreferredLanguage("ar");
                    setLocale("ar");
                  }}
                  className={`rounded-lg px-5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    preferredLanguage === "ar"
                      ? "bg-[#1D4ED8] text-white shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreferredLanguage("en");
                    setLocale("en");
                  }}
                  className={`rounded-lg px-5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    preferredLanguage === "en"
                      ? "bg-[#1D4ED8] text-white shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-8">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {isAr ? "2. الوجهات المفضلة ونوع الشقة" : "2. Preferred Destinations & Suite Style"}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {isAr
                  ? "اختر مدينة أو أكثر وسيقوم النظام بمطابقة الشقق المتاحة تلقائياً."
                  : "Pick one or more cities and your ideal suite layout."}
              </p>
            </div>

            <div>
              <label className="mb-3 block text-xs font-bold text-slate-700">
                {isAr ? "المدن المفضلة" : "Favorite Cities"}
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {CITY_OPTIONS.map((city) => {
                  const selected = preferredCities.includes(city.key);
                  return (
                    <button
                      key={city.key}
                      type="button"
                      onClick={() => toggleCity(city.key)}
                      className={`flex items-center justify-between rounded-2xl border p-4 text-start transition-all cursor-pointer ${
                        selected
                          ? "border-[#1D4ED8] bg-[#EFF6FF] ring-1 ring-[#1D4ED8]"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {isAr ? city.ar : city.en}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {isAr ? city.tagAr : city.tagEn}
                        </p>
                      </div>
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          selected
                            ? "bg-[#1D4ED8] text-white"
                            : "border border-slate-300 bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-3 block text-xs font-bold text-slate-700">
                  {isAr ? "حجم الشقة المفضل" : "Preferred Suite Size"}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {UNIT_TYPES.map((ut) => {
                    const selected = preferredUnitType === ut.key;
                    return (
                      <button
                        key={ut.key}
                        type="button"
                        onClick={() => setPreferredUnitType(ut.key)}
                        className={`rounded-xl border px-3.5 py-3 text-xs font-bold transition-all cursor-pointer ${
                          selected
                            ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {isAr ? ut.ar : ut.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    {isAr ? "الحد الأقصى للسعر الليلي" : "Max Nightly Budget"}
                  </label>
                  <span className="rounded-lg bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#1D4ED8]">
                    {budgetPerNightMax.toLocaleString()} {isAr ? "ريال / ليلة" : "SAR / night"}
                  </span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={2500}
                  step={50}
                  value={budgetPerNightMax}
                  onChange={(e) => setBudgetPerNightMax(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
                  <span>400 {isAr ? "ريال" : "SAR"}</span>
                  <span>2,500 {isAr ? "ريال" : "SAR"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-8">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {isAr ? "3. تفضيلات الوصول والخدمات الفندقية" : "3. Check-in Style & Concierge Care"}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {isAr
                  ? "نقوم بتجهيز وحدتك وفق اختياراتك قبل موعد وصولك مباشرة."
                  : "We prepare your residence prior to arrival based on your selections."}
              </p>
            </div>

            <div>
              <label className="mb-3 block text-xs font-bold text-slate-700">
                {isAr ? "أسلوب تسجيل الوصول المفضل" : "Preferred Check-in Method"}
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    key: "SMART_LOCK",
                    ar: "دخول ذاتي ذكي بدون انتظار (Smart Keyless)",
                    en: "Smart Keyless Self Check-in (Zero Wait)",
                  },
                  {
                    key: "CONCIERGE_MEET",
                    ar: "استقبال شخصي من فريق الكونسيرج عند الوصول",
                    en: "Personal Concierge Welcome on Arrival",
                  },
                ].map((opt) => {
                  const selected = checkInPreference === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setCheckInPreference(opt.key)}
                      className={`flex items-center justify-between rounded-2xl border p-4 text-start transition-all cursor-pointer ${
                        selected
                          ? "border-[#1D4ED8] bg-[#EFF6FF] ring-1 ring-[#1D4ED8]"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <span className="text-sm font-bold text-slate-800">
                        {isAr ? opt.ar : opt.en}
                      </span>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          selected
                            ? "bg-[#1D4ED8] text-white"
                            : "border border-slate-300"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-3 block text-xs font-bold text-slate-700">
                {isAr ? "الخدمات والتجهيزات الإضافية" : "Tailored Amenities & Concierge Requests"}
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {CONCIERGE_OPTIONS.map((opt) => {
                  const selected = conciergeNeeds.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => toggleNeed(opt.key)}
                      className={`flex items-center gap-3 rounded-xl border p-3.5 text-start transition-all cursor-pointer ${
                        selected
                          ? "border-[#1D4ED8] bg-[#EFF6FF]"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
                          selected
                            ? "bg-[#1D4ED8] text-white"
                            : "border border-slate-300"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-800">
                        {isAr ? opt.ar : opt.en}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: CURATED MATCHES */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600 mt-0.5" />
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {isAr
                      ? `أهلاً بك ${effectiveName}، تم حفظ إعدادات إقامتك بنجاح!`
                      : `Welcome ${effectiveName}, your stay profile is saved!`}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600">
                    {isAr
                      ? "بناءً على وجهاتك وميزانيتك، هذه أفضل الشقق المطابقة لك الآن:"
                      : "Based on your destinations and budget, here are your top matched suites:"}
                  </p>
                </div>
              </div>
              <Link
                href={`/apartments${
                  preferredCities[0] ? `?city=${encodeURIComponent(preferredCities[0])}` : ""
                }`}
                className="shrink-0 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#1E40AF]"
              >
                {isAr ? "استكشف كل الشقق المطابقة" : "Explore All Matches"}
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {matchedUnits.map((unit) => (
                <Link
                  key={unit.id}
                  href={`/apartments/${unit.slug}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-lg transition-all"
                >
                  <div className="relative h-44 w-full">
                    <Image
                      src={unit.imageUrl}
                      alt={isAr ? unit.titleAr : unit.titleEn}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-800">
                      <MapPin className="h-3 w-3 text-[#1D4ED8]" />
                      {isAr ? unit.cityAr : unit.cityEn}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                      {isAr ? unit.titleAr : unit.titleEn}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {unit.bedrooms} {isAr ? "غرف" : "Beds"} • {unit.areaSqm} {isAr ? "م²" : "sqm"}
                      </span>
                      <span className="font-bold text-slate-900">
                        {unit.pricePerNight} {isAr ? "ر.س" : "SAR"}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* Footer Controls */}
        {step < 4 && (
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              {isAr ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
              <span>{isAr ? "السابق" : "Back"}</span>
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 1 && !effectiveName.trim()) {
                    setError(isAr ? "يرجى إدخال اسمك الكامل للمتابعة." : "Please enter your full name.");
                    return;
                  }
                  setError(null);
                  setStep((s) => s + 1);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                <span>{isAr ? "التالي" : "Next Step"}</span>
                {isAr ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E293B] px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-slate-800 disabled:opacity-60 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-emerald-300" />
                <span>
                  {saving
                    ? isAr
                      ? "جاري الحفظ..."
                      : "Saving..."
                    : isAr
                    ? "حفظ التفضيلات وعرض الشقق المناسبة"
                    : "Save & Show My Matches"}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
