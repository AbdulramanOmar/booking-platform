import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getCachedProjects() {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");

  return prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getCachedUnits() {
  "use cache";
  cacheLife("minutes");
  cacheTag("units");

  return prisma.unit.findMany({
    include: {
      project: {
        select: {
          id: true,
          slug: true,
          titleAr: true,
          titleEn: true,
        },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getCachedUnitBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("units", `unit-${slug}`);

  return prisma.unit.findUnique({
    where: { slug },
    include: {
      project: {
        select: {
          id: true,
          slug: true,
          titleAr: true,
          titleEn: true,
          cityAr: true,
          cityEn: true,
          districtAr: true,
          districtEn: true,
        },
      },
      bookings: {
        where: { status: { not: "CANCELLED" } },
        select: {
          id: true,
          checkIn: true,
          checkOut: true,
        },
        orderBy: { checkIn: "asc" },
      },
    },
  });
}

export type PublicProject = Awaited<ReturnType<typeof getCachedProjects>>[number];
export type PublicUnit = Awaited<ReturnType<typeof getCachedUnits>>[number];
export type PublicUnitDetail = NonNullable<Awaited<ReturnType<typeof getCachedUnitBySlug>>>;
