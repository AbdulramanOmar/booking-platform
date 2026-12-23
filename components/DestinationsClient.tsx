"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MapPin, ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";
import { ProjectsSections } from "@/components/ProjectsSections";
import type { PublicProject, PublicUnit } from "@/lib/data";

interface DestinationsClientProps {
  projects: PublicProject[];
  units: PublicUnit[];
}

export function DestinationsClient({ projects, units }: DestinationsClientProps) {
  const { locale } = usePlatform();
  const router = useRouter();
  const isAr = locale === "ar";

  const currentProjects = projects.filter((p) => p.status === "CURRENT");
  const soldProjects = projects.filter((p) => p.status !== "CURRENT");

  const destinations = [
    { key: "Riyadh", ar: "الرياض", en: "Riyadh", image: "/images/project-1.jpg" },
    { key: "Jeddah", ar: "جدة", en: "Jeddah", image: "/images/unit-1.jpg" },
    { key: "Dubai", ar: "دبي", en: "Dubai", image: "/images/project-2.jpg" },
    { key: "London", ar: "لندن", en: "London", image: "/images/project-3.jpg" },
    { key: "Paris", ar: "باريس", en: "Paris", image: "/images/unit-3.jpg" },
    { key: "Doha", ar: "الدوحة", en: "Doha", image: "/images/unit-2.jpg" },
  ];

  return (
    <div className="space-y-6">
      {/* Destinations Overview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-4">
        <div className="max-w-2xl mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
            <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
            <span>+ {isAr ? "وجهاتنا العالمية" : "Global Destinations"}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-slate-900">
            {isAr
              ? "مشاريعنا ووجهاتنا حول العالم"
              : "Our Destinations & Managed Developments"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {isAr
              ? "اختر مدينتك المفضلة لاستعراض المجمعات السكنية والشقق الفندقية المتاحة للإيجار المباشر."
              : "Select your preferred city to explore active serviced rental suites and residential complexes."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {destinations.map((dest) => {
            const count = units.filter((u) => u.cityEn === dest.key).length;
            return (
              <Link
                key={dest.key}
                href={`/apartments?city=${dest.key}`}
                className="group relative h-44 overflow-hidden rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all"
              >
                <Image
                  src={dest.image}
                  alt={isAr ? dest.ar : dest.en}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                <div className="absolute bottom-3 inset-x-3 flex items-end justify-between text-white">
                  <div>
                    <p className="text-sm font-bold">{isAr ? dest.ar : dest.en}</p>
                    <p className="text-[11px] text-slate-200 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {count} {isAr ? "وحدات" : "suites"}
                    </p>
                  </div>
                  {isAr ? (
                    <ArrowUpLeft className="h-4 w-4 text-slate-200" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4 text-slate-200" />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <ProjectsSections
        locale={locale}
        currentProjects={currentProjects}
        soldProjects={soldProjects}
        onFilterByProject={(projectId) => router.push(`/apartments?projectId=${projectId}`)}
      />
    </div>
  );
}
