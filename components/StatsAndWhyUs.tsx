"use client";

import Image from "next/image";
import { Building2, ShieldCheck, Globe2, Headphones } from "lucide-react";
import { copy, Locale } from "@/lib/i18n";

interface StatsAndWhyUsProps {
  locale: Locale;
}

export function StatsAndWhyUs({ locale }: StatsAndWhyUsProps) {
  const t = copy[locale];

  const icons = [Building2, ShieldCheck, Globe2, Headphones];

  return (
    <>
      {/* SECTION 5: STATS & ACHIEVEMENTS BENTO GRID */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Narrative & Key Metrics */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
                <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
                <span>+ {t.stats.eyebrow}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                {t.stats.title}
              </h2>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              {t.stats.description}
            </p>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#1D4ED8]">
                  12+
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {t.stats.metric1Label}
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  48+
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {t.stats.metric2Label}
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  10+
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {t.stats.metric3Label}
                </p>
              </div>
            </div>
          </div>

          {/* 2x2 Architectural Photo Bento Grid */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="relative h-48 sm:h-56 overflow-hidden rounded-2xl shadow-md">
              <Image
                src="/images/project-1.jpg"
                alt={t.stats.card1}
                fill
                sizes="(max-width: 768px) 50vw, 30vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-slate-950/60" />
              <div className="relative z-10 flex h-full flex-col items-center justify-center p-4 text-center text-white">
                <span className="text-3xl sm:text-4xl font-extrabold text-blue-300">
                  1,159+
                </span>
                <span className="mt-1.5 text-xs sm:text-sm font-bold text-slate-100">
                  {t.stats.card1}
                </span>
              </div>
            </div>

            <div className="relative h-48 sm:h-56 overflow-hidden rounded-2xl shadow-md">
              <Image
                src="/images/unit-2.jpg"
                alt={t.stats.card2}
                fill
                sizes="(max-width: 768px) 50vw, 30vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-slate-950/65" />
              <div className="relative z-10 flex h-full flex-col items-center justify-center p-4 text-center text-white">
                <span className="text-2xl sm:text-4xl font-extrabold text-emerald-300">
                  1,200,000+
                </span>
                <span className="mt-1.5 text-xs sm:text-sm font-bold text-slate-100">
                  {t.stats.card2}
                </span>
              </div>
            </div>

            <div className="relative h-48 sm:h-56 overflow-hidden rounded-2xl shadow-md">
              <Image
                src="/images/unit-1.jpg"
                alt={t.stats.card3}
                fill
                sizes="(max-width: 768px) 50vw, 30vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-slate-950/60" />
              <div className="relative z-10 flex h-full flex-col items-center justify-center p-4 text-center text-white">
                <span className="text-3xl sm:text-4xl font-extrabold text-blue-300">
                  472+
                </span>
                <span className="mt-1.5 text-xs sm:text-sm font-bold text-slate-100">
                  {t.stats.card3}
                </span>
              </div>
            </div>

            <div className="relative h-48 sm:h-56 overflow-hidden rounded-2xl shadow-md">
              <Image
                src="/images/project-3.jpg"
                alt={t.stats.card4}
                fill
                sizes="(max-width: 768px) 50vw, 30vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-slate-950/60" />
              <div className="relative z-10 flex h-full flex-col items-center justify-center p-4 text-center text-white">
                <span className="text-3xl sm:text-4xl font-extrabold text-amber-300">
                  148+
                </span>
                <span className="mt-1.5 text-xs sm:text-sm font-bold text-slate-100">
                  {t.stats.card4}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: WHY CHOOSE US (4 Feature Cards) */}
      <section id="why-us" className="bg-white border-y border-slate-200/70 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
              <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
              <span>+ {t.whyUs.eyebrow}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              {t.whyUs.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              {t.whyUs.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.whyUs.cards.map((card, index) => {
              const Icon = icons[index];
              const isHighlighted = index === 0;
              return (
                <div
                  key={card.title}
                  className={`flex flex-col justify-between rounded-2xl p-6 transition-all duration-300 ${
                    isHighlighted
                      ? "bg-gradient-to-br from-[#1D4ED8] to-[#1E293B] text-white shadow-xl shadow-slate-900/12"
                      : "border border-slate-200/90 bg-[#F1F5F9] text-slate-900 hover:bg-white hover:shadow-lg"
                  }`}
                >
                  <div>
                    <div
                      className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl ${
                        isHighlighted
                          ? "bg-white/15 text-white"
                          : "bg-blue-50 text-[#1D4ED8]"
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3
                      className={`text-lg font-extrabold ${
                        isHighlighted ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`mt-2.5 text-sm leading-relaxed ${
                        isHighlighted ? "text-blue-100" : "text-slate-600"
                      }`}
                    >
                      {card.description}
                    </p>
                  </div>

                  <a
                    href="#contact"
                    className={`mt-6 inline-flex items-center gap-1.5 text-xs font-bold ${
                      isHighlighted
                        ? "text-white hover:text-blue-100"
                        : "text-[#1D4ED8] hover:text-[#1E40AF]"
                    }`}
                  >
                    <span>{t.whyUs.readMore}</span>
                    <span>+</span>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
