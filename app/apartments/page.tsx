import { Suspense } from "react";
import { getCachedUnits } from "@/lib/data";
import { SiteShell } from "@/components/SiteShell";
import { ApartmentsCatalogClient } from "@/components/ApartmentsCatalogClient";

interface ApartmentsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function ApartmentsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [units, sp] = await Promise.all([getCachedUnits(), searchParams]);
  const str = (key: string, fallback = "") => {
    const val = sp[key];
    return typeof val === "string" ? val : fallback;
  };

  return (
    <ApartmentsCatalogClient
      initialUnits={units}
      initialFilters={{
        city: str("city", "ALL"),
        unitType: str("unitType", "ALL"),
        category: str("category", "ALL"),
        checkIn: str("checkIn"),
        checkOut: str("checkOut"),
        guests: Number(str("guests", "0")) || 0,
        projectId: str("projectId"),
      }}
    />
  );
}

export default function ApartmentsPage({ searchParams }: ApartmentsPageProps) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm font-semibold text-slate-500">
            جاري تحميل الشقق الفندقية...
          </div>
        }
      >
        <ApartmentsContent searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
