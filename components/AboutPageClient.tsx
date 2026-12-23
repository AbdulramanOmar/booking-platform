"use client";

import Link from "next/link";
import { usePlatform } from "@/components/PlatformProvider";
import { StatsAndWhyUs } from "@/components/StatsAndWhyUs";

export function AboutPageClient() {
  const { locale } = usePlatform();
  const isAr = locale === "ar";

  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block rounded-full bg-[#EFF6FF] px-3.5 py-1 text-xs font-bold text-[#1D4ED8]">
              {isAr ? "عن بريميوم للشقق الفندقية" : "About Premium Stays"}
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
              {isAr
                ? "شركة واحدة تمتلك وتدير إقامتك بأعلى معايير الضيافة"
                : "One Company Owning & Managing Your Global Stays"}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {isAr
                ? "نؤمن بأن الضيافة الفاخرة لا تحتاج إلى وسطاء. لذلك ندير محفظة شققنا الفندقية بشكل مباشر من التصميم والتأثيث وحتى الاستقبال وخدمة الضيوف."
                : "We believe refined hospitality thrives without middlemen—managing every residence directly from architecture and furnishing to 24/7 concierge."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/onboarding"
              className="rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-bold text-white hover:bg-[#1E40AF] transition-colors"
            >
              {isAr ? "خصص إقامتك الآن" : "Start Stay Setup"}
            </Link>
            <Link
              href="/apartments"
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {isAr ? "استكشف الشقق" : "Explore Suites"}
            </Link>
          </div>
        </div>
      </section>

      <StatsAndWhyUs locale={locale} />
    </div>
  );
}
