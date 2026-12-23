"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Star,
  CalendarCheck,
  SlidersHorizontal,
  ArrowUpLeft,
  ArrowUpRight,
  Clock,
  Sparkles,
  KeyRound,
  Building2,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { copy } from "@/lib/i18n";
import type { PublicProject, PublicUnit } from "@/lib/data";
import { usePlatform } from "@/components/PlatformProvider";
import { HeroSection, SearchCriteria } from "@/components/HeroSection";
import { BookingModal } from "@/components/BookingModals";
import { ProjectsSections } from "@/components/ProjectsSections";
import { StatsAndWhyUs } from "@/components/StatsAndWhyUs";
import {
  WhatsAppIcon,
  buildPropertyWhatsAppUrl,
} from "@/components/WhatsAppButton";

interface HomeClientProps {
  projects: PublicProject[];
  units: PublicUnit[];
}

const CITY_SHOWCASE = [
  { key: "Riyadh", ar: "الرياض", en: "Riyadh", subAr: "العليا وكافد والسفارات", subEn: "Al Olaya, KAFD & DQ", img: "/images/project-1.jpg" },
  { key: "Jeddah", ar: "جدة", en: "Jeddah", subAr: "الكورنيش والعزيزية", subEn: "Corniche & Al Aziziya", img: "/images/unit-1.jpg" },
  { key: "Dubai", ar: "دبي", en: "Dubai", subAr: "دبي مارينا وداون تاون", subEn: "Marina & Downtown", img: "/images/project-2.jpg" },
  { key: "London", ar: "لندن", en: "London", subAr: "مايفير ونايتسبريدج", subEn: "Mayfair & Knightsbridge", img: "/images/project-3.jpg" },
  { key: "Paris", ar: "باريس", en: "Paris", subAr: "الشانزليزيه ولو ماريه", subEn: "Champs-Élysées & Marais", img: "/images/unit-3.jpg" },
  { key: "Doha", ar: "الدوحة", en: "Doha", subAr: "جزيرة اللؤلؤة ولوسيل", subEn: "The Pearl & Lusail", img: "/images/unit-2.jpg" },
];

export function HomeClient({ projects, units }: HomeClientProps) {
  const router = useRouter();
  const { locale, user, onboarding } = usePlatform();
  const t = copy[locale];
  const isAr = locale === "ar";
  const [bookingUnit, setBookingUnit] = useState<PublicUnit | null>(null);

  const featuredUnits = units.slice(0, 6);
  const currentProjects = projects.filter((p) => p.status === "CURRENT");
  const leasedProjects = projects.filter((p) => p.status !== "CURRENT");

  const handleHeroSearch = async (criteria: SearchCriteria) => {
    const sp = new URLSearchParams();
    if (criteria.city !== "ALL") sp.set("city", criteria.city);
    if (criteria.unitType !== "ALL") sp.set("unitType", criteria.unitType);
    if (criteria.checkIn) sp.set("checkIn", criteria.checkIn);
    if (criteria.checkOut) sp.set("checkOut", criteria.checkOut);
    sp.set("guests", String(criteria.adults + criteria.children));
    router.push(`/apartments?${sp.toString()}`);
  };

  return (
    <>
      <HeroSection
        locale={locale}
        onSearch={handleHeroSearch}
        isSearching={false}
      />

      {/* SECTION 2: Integrated Onboarding Callout Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-blue-200/80 bg-gradient-to-r from-[#0F172A] via-[#172554] to-[#1E3A8A] px-6 py-5 text-white shadow-md">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-blue-200 backdrop-blur-xs">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                {onboarding?.completed
                  ? isAr
                    ? `أهلاً ${onboarding.fullName} — ملف تفضيلات الإيجار جاهز (${onboarding.preferredCities.join("، ")})`
                    : `Welcome back, ${onboarding.fullName} — Rental profile active`
                  : isAr
                  ? "ابدأ إعداد إقامتك المخصص في 60 ثانية"
                  : "Complete your 60-second stay onboarding"}
              </h2>
              <p className="text-xs text-blue-100/90 mt-0.5">
                {onboarding?.completed
                  ? isAr
                    ? "يمكنك تعديل وجهاتك وتفضيلات الوصول في أي وقت."
                    : "Update your preferred cities and concierge settings anytime."
                  : isAr
                  ? "اختر مدنك المفضلة وأسلوب الوصول لنرشّح لك شقق الإيجار الأنسب فوراً."
                  : "Choose your preferred destinations and check-in style for curated rental suites."}
              </p>
            </div>
          </div>

          <Link
            href="/onboarding"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-[#1E3A8A] shadow-sm hover:bg-blue-50 transition-colors shrink-0"
          >
            <span>
              {onboarding?.completed
                ? isAr
                  ? "تعديل التفضيلات"
                  : "Edit Preferences"
                : isAr
                ? "ابدأ الإعداد الآن"
                : "Start Onboarding"}
            </span>
            {isAr ? <ArrowUpLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
          </Link>
        </div>
      </section>

      {/* SECTION 3: Explore by Global Destination */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-1.5">
              <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
              <span>+ {isAr ? "وجهاتنا العالمية" : "Global Destinations"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {isAr ? "استكشف شقق الإيجار حسب المدينة" : "Browse Rental Suites by City"}
            </h2>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:text-[#1E40AF]"
          >
            <span>{isAr ? "عرض جميع الوجهات" : "All Destinations"}</span>
            {isAr ? <ArrowUpLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CITY_SHOWCASE.map((city) => {
            const count = units.filter((u) => u.cityEn === city.key).length;
            return (
              <Link
                key={city.key}
                href={`/apartments?city=${city.key}`}
                className="group relative h-72 sm:h-80 lg:h-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
              >
                <Image
                  src={city.img}
                  alt={isAr ? city.ar : city.en}
                  fill
                  sizes="(max-width: 768px) 50vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                <div className="absolute top-3.5 right-3.5 rounded-full bg-white/15 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white">
                  {count} {isAr ? "وحدات" : "suites"}
                </div>
                <div className="absolute bottom-4 inset-x-3.5 text-white">
                  <p className="text-base font-bold">{isAr ? city.ar : city.en}</p>
                  <p className="mt-0.5 text-xs text-slate-200/95 line-clamp-1">
                    {isAr ? city.subAr : city.subEn}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>


      {/* SECTION 5: Top Requested Rental Suites (6 Cards) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-1.5">
              <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
              <span>+ {t.units.eyebrow}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t.units.title}
            </h2>
          </div>
          <Link
            href="/apartments"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:text-[#1E40AF]"
          >
            <span>
              {t.units.viewAll} ({units.length})
            </span>
            {isAr ? <ArrowUpLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredUnits.map((unit) => (
            <article
              key={unit.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
            >
              <Link href={`/apartments/${unit.slug}`} className="relative h-52 w-full overflow-hidden block">
                <Image
                  src={unit.imageUrl}
                  alt={isAr ? unit.titleAr : unit.titleEn}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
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
                <Link href={`/apartments/${unit.slug}`} className="hover:text-[#1D4ED8]">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-1">
                    {isAr ? unit.titleAr : unit.titleEn}
                  </h3>
                </Link>
                <div className="mt-3 flex items-center gap-4 border-b border-slate-100 pb-3.5 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {unit.bedrooms} {t.units.bedrooms}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Bath className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {unit.bathrooms} {t.units.bathrooms}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Maximize2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {unit.areaSqm} {t.units.area}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <p className="text-base font-bold text-slate-900">
                    {unit.pricePerNight.toLocaleString()}{" "}
                    <span className="text-xs font-medium text-slate-500">
                      {t.units.perNight}
                    </span>
                  </p>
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
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-600/25 bg-emerald-50 text-[#128C7E] hover:bg-[#128C7E] hover:text-white transition-colors"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                    </a>
                    <Link
                      href={`/apartments/${unit.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      {t.units.details}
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
      </section>

      {/* SECTION 6 & 7: Rental Complexes & Fully Leased Portfolio */}
      <ProjectsSections
        locale={locale}
        currentProjects={currentProjects}
        soldProjects={leasedProjects}
        onFilterByProject={(projectId) => router.push(`/apartments?projectId=${projectId}`)}
      />
      
      {/* SECTION 4: Flexible Rental Packages (Daily / Weekly -10% / Monthly -20%) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-1.5">
            <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
            <span>+ {isAr ? "خطط الإيجار المرنة" : "Flexible Rental Plans"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {isAr ? "اختر مدة الإيجار التي تناسبك" : "Rental Durations Tailored to Your Stay"}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: Clock,
              badge: isAr ? "حجز فوري" : "Instant Stay",
              title: isAr ? "إيجار يومي وقصير المدى" : "Daily & Short-Term Stays",
              desc: isAr
                ? "مثالي لرحلات العمل وعطلات نهاية الأسبوع مع دخول ذاتي ذكي وإلغاء مرن قبل 48 ساعة."
                : "Ideal for business trips and weekend getaways with smart keyless entry and 48h free cancellation.",
              href: "/apartments?category=BOOKING",
              cta: isAr ? "استكشف الإيجار اليومي" : "Explore Daily Stays",
              highlight: false,
            },
            {
              icon: CalendarDays,
              badge: isAr ? "خصم تلقائي 10%" : "10% Auto Discount",
              title: isAr ? "إيجار أسبوعي (7 إلى 29 ليلة)" : "Weekly Stays (7–29 Nights)",
              desc: isAr
                ? "احصل تلقائياً على خصم 10% مع إعفاء كامل من رسوم التجهيز والتنظيف الفندقي وتنظيف دوري شامل."
                : "Unlock an automatic 10% discount plus zero hotel preparation fees and scheduled housekeeping.",
              href: "/apartments?category=BOOKING",
              cta: isAr ? "احجز إقامة أسبوعية" : "Book Weekly Stay",
              highlight: true,
            },
            {
              icon: Building2,
              badge: isAr ? "خصم تلقائي 20%" : "20% Auto Discount",
              title: isAr ? "إيجار شهري وعقود شركات" : "Monthly & Corporate Leasing",
              desc: isAr
                ? "خصم 20% على الإقامات الشهرية (30+ ليلة) مع فواتير ضريبية للشركات وأولوية ترقية الغرف."
                : "Save 20% on 30+ night rentals with corporate invoicing, priority upgrades, and dedicated concierge.",
              href: "/apartments?category=RENT",
              cta: isAr ? "استكشف الإيجار الشهري" : "Explore Monthly Rentals",
              highlight: false,
            },
          ].map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.title}
                className={`flex flex-col justify-between rounded-2xl p-6 transition-all duration-300 ${
                  plan.highlight
                    ? "bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white shadow-xl"
                    : "border border-slate-200 bg-white text-slate-900 shadow-sm hover:-translate-y-0.5 hover:shadow-md"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        plan.highlight
                          ? "bg-white/15 text-white"
                          : "bg-[#EFF6FF] text-[#1D4ED8]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        plan.highlight
                          ? "bg-white/20 text-white"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold">{plan.title}</h3>
                  <p
                    className={`mt-2 text-xs sm:text-sm leading-relaxed ${
                      plan.highlight ? "text-blue-100" : "text-slate-600"
                    }`}
                  >
                    {plan.desc}
                  </p>
                </div>

                <Link
                  href={plan.href}
                  className={`mt-6 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-colors ${
                    plan.highlight
                      ? "bg-white text-[#1E3A8A] hover:bg-blue-50"
                      : "bg-[#EFF6FF] text-[#1D4ED8] hover:bg-blue-100"
                  }`}
                >
                  <span>{plan.cta}</span>
                  {isAr ? <ArrowUpLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 8 & 9: Milestones Bento Grid & Why Choose Us */}
      <StatsAndWhyUs locale={locale} />

      {/* SECTION 10: How Direct Rental Works in 3 Steps */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-1.5">
            <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
            <span>+ {isAr ? "خطوات بسيطة" : "Simple Process"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {isAr ? "استأجر شقتك الفندقية في 3 خطوات" : "Rent Your Serviced Suite in 3 Steps"}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: Sparkles,
              title: isAr ? "اختر المدينة وعدد الليالي" : "Pick City & Exact Nights",
              desc: isAr
                ? "استخدم البحث الفوري أو معالج الإعداد لاختيار الشقة المتاحة بتاريخ الوصول وعدد الليالي المطلوبة."
                : "Use instant search or Stay Setup to select available suites by arrival date and exact nights.",
            },
            {
              step: "02",
              icon: CheckCircle2,
              title: isAr ? "تأكيد مباشر بخصم الإقامة" : "Direct Confirmation & Auto Savings",
              desc: isAr
                ? "احصل على تأكيد فوري برمز حجز مرجعي مع احتساب خصم الأسبوعي (10%) والشهري (20%) تلقائياً."
                : "Get instant booking confirmation with automatic 10% weekly and 20% monthly rental discounts.",
            },
            {
              step: "03",
              icon: KeyRound,
              title: isAr ? "استلام ذكي وضيافة 24/7" : "Smart Keyless Check-in & 24/7 Care",
              desc: isAr
                ? "تصل شقتك مجهزة بالكامل حسب تفضيلاتك مع دخول ذاتي بدون انتظار ودعم كونسيرج على مدار الساعة."
                : "Arrive to a tailored suite with keyless smart access and round-the-clock hospitality care.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <span className="absolute top-5 left-5 text-3xl font-extrabold text-slate-100 select-none">
                  {item.step}
                </span>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 11: Corporate & Long-Stay Concierge CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#1E3A8A] p-8 sm:p-12 text-white shadow-xl">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-blue-200">
              {isAr ? "عقود الشركات والإيجار الشهري" : "Corporate & Monthly Leasing"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              {isAr
                ? "هل تبحث عن إقامة شهرية أو عقود سكنية لفريق عملك؟"
                : "Looking for Monthly Rentals or Corporate Team Housing?"}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {isAr
                ? "نوفر باقات إيجار مرنة للشركات والوفود والعائلات مع فواتير رسمية وإدارة موحدة في 6 عواصم عالمية."
                : "Flexible monthly contracts, corporate billing, and unified management across 6 global capitals."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/apartments"
              className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#1E3A8A] hover:bg-blue-50 transition-colors"
            >
              {isAr ? "تصفح وحدات الإيجار" : "Browse Rental Suites"}
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
            >
              {isAr ? "تواصل مع المبيعات والضيافة" : "Contact Concierge"}
            </Link>
          </div>
        </div>
      </section>

      <BookingModal
        key={bookingUnit?.id ?? "none"}
        locale={locale}
        unit={bookingUnit}
        user={user}
        onClose={() => setBookingUnit(null)}
        onBooked={() => router.push("/bookings")}
      />
    </>
  );
}
