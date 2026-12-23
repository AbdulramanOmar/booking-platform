"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, ArrowUpLeft, ArrowUpRight, Building2, Layers, Maximize2, X } from "lucide-react";
import { copy, Locale } from "@/lib/i18n";
import type { PublicProject } from "@/lib/data";

interface ProjectsSectionsProps {
  locale: Locale;
  currentProjects: PublicProject[];
  soldProjects: PublicProject[];
  onFilterByProject: (projectId: string) => void;
}

export function ProjectsSections({
  locale,
  currentProjects,
  soldProjects,
  onFilterByProject,
}: ProjectsSectionsProps) {
  const t = copy[locale];
  const isAr = locale === "ar";
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | "BOOKING" | "RENT">("ALL");
  const [soldFilter, setSoldFilter] = useState<"ALL" | "BOOKING" | "RENT">("ALL");
  const [selectedProject, setSelectedProject] = useState<PublicProject | null>(null);

  const filteredCurrent = currentProjects.filter((p) =>
    categoryFilter === "ALL" ? true : p.listingCategory === categoryFilter
  );

  const filteredSold = soldProjects.filter((p) =>
    soldFilter === "ALL" ? true : p.listingCategory === soldFilter
  );

  const badgeTone = (cat: string) => {
    if (cat === "RENT") return "bg-slate-800/90 text-white";
    return "bg-[#1D4ED8] text-white";
  };

  return (
    <>
      {/* SECTION 2: CURRENT PROJECTS (المشاريع الحالية) */}
      <section id="projects" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
              <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
              <span>+ {t.projects.eyebrow}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.projects.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Filter Pills */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white p-1 shadow-xs">
              {(["ALL", "BOOKING", "RENT"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-[#1D4ED8] text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {t.categories[cat]}
                </button>
              ))}
            </div>

            <a
              href="#units"
              className="text-xs sm:text-sm font-bold text-[#1D4ED8] hover:text-[#1E40AF] transition-colors"
            >
              {t.projects.viewAll}
            </a>
          </div>
        </div>

        {/* 3-Column Current Projects Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCurrent.map((project) => (
            <div
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className="group relative h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-md hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 cursor-pointer"
            >
              <Image
                src={project.imageUrl}
                alt={isAr ? project.titleAr : project.titleEn}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/10" />

              {/* Top Badge */}
              <div className="absolute top-4 inset-x-4 flex items-center justify-between">
                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-bold shadow-sm ${badgeTone(
                    project.listingCategory
                  )}`}
                >
                  {isAr ? project.badgeAr : project.badgeEn}
                </span>
                <span className="rounded-full bg-white/15 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white">
                  {project.availableUnits} {t.projects.unitsAvailable}
                </span>
              </div>

              {/* Bottom Info & Floating Action Button */}
              <div className="absolute bottom-4 inset-x-4 flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    {isAr ? project.titleAr : project.titleEn}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-200">
                    <MapPin className="h-3.5 w-3.5 text-blue-300" />
                    <span>
                      {isAr
                        ? `${project.cityAr} - ${project.districtAr}`
                        : `${project.cityEn} - ${project.districtEn}`}
                    </span>
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 shadow-md transition-transform group-hover:scale-110 group-hover:bg-[#1D4ED8] group-hover:text-white">
                  {isAr ? (
                    <ArrowUpLeft className="h-4 w-4" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4" />
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: FULLY LEASED DEVELOPMENTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1D4ED8] mb-2">
              <span className="h-1.5 w-5 rounded-full bg-[#1D4ED8]" />
              <span>+ {t.soldProjects.eyebrow}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.soldProjects.title}
            </h2>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white p-1 shadow-xs">
            {(["ALL", "BOOKING", "RENT"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSoldFilter(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  soldFilter === cat
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t.categories[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {filteredSold.map((project) => (
            <div
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 cursor-pointer"
            >
              <div className="relative h-52 w-full overflow-hidden">
                <Image
                  src={project.imageUrl}
                  alt={isAr ? project.titleAr : project.titleEn}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <span className="absolute top-3.5 right-3.5 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                  {isAr ? project.badgeAr : project.badgeEn}
                </span>
                <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800 shadow-xs">
                  <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  {isAr
                    ? `${project.cityAr} - ${project.districtAr}`
                    : `${project.cityEn} - ${project.districtEn}`}
                </span>
              </div>

              <div className="p-5">
                <h3 className="text-base font-extrabold text-slate-900">
                  {isAr ? project.titleAr : project.titleEn}
                </h3>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {project.buildingsCount} {t.soldProjects.buildingsLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {project.totalUnits} {t.soldProjects.unitsLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Maximize2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {project.areaSqm.toLocaleString()} {t.projects.sqm}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Project Quick Preview Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-60 w-full">
              <Image
                src={selectedProject.imageUrl}
                alt={isAr ? selectedProject.titleAr : selectedProject.titleEn}
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="absolute top-4 left-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="absolute bottom-4 right-4 rounded-full bg-[#1D4ED8] px-3.5 py-1 text-xs font-bold text-white">
                {isAr ? selectedProject.badgeAr : selectedProject.badgeEn}
              </span>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs font-bold text-[#1D4ED8]">
                  {isAr
                    ? `${selectedProject.cityAr} - ${selectedProject.districtAr}`
                    : `${selectedProject.cityEn} - ${selectedProject.districtEn}`}
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
                  {isAr ? selectedProject.titleAr : selectedProject.titleEn}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                {isAr ? selectedProject.descriptionAr : selectedProject.descriptionEn}
              </p>
              <div className="grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-3.5 text-center">
                <div>
                  <p className="text-lg font-extrabold text-slate-900">
                    {selectedProject.buildingsCount}
                  </p>
                  <p className="text-xs text-slate-500">{t.projects.buildings}</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-900">
                    {selectedProject.totalUnits}
                  </p>
                  <p className="text-xs text-slate-500">{t.soldProjects.unitsLabel}</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-[#1D4ED8]">
                    {selectedProject.availableUnits}
                  </p>
                  <p className="text-xs text-slate-500">{t.projects.unitsAvailable}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-1">
                {selectedProject.availableUnits > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedProject.id;
                      setSelectedProject(null);
                      onFilterByProject(id);
                    }}
                    className="flex-1 rounded-xl bg-[#1D4ED8] py-3 text-sm font-bold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                  >
                    {t.projects.bookFromProject}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {isAr ? "إغلاق" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
