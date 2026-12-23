import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCachedUnitBySlug, getCachedUnits } from "@/lib/data";
import { SiteShell } from "@/components/SiteShell";
import { UnitDetailClient } from "@/components/UnitDetailClient";

export async function generateStaticParams() {
  const units = await getCachedUnits();
  return units.map((u) => ({ slug: u.slug }));
}

interface UnitPageProps {
  params: Promise<{ slug: string }>;
}

async function UnitDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const unit = await getCachedUnitBySlug(slug);
  if (!unit) notFound();
  return <UnitDetailClient unit={unit} />;
}

export default function UnitDetailPage({ params }: UnitPageProps) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm font-semibold text-slate-500">
            جاري تحميل تفاصيل الشقة...
          </div>
        }
      >
        <UnitDetailContent params={params} />
      </Suspense>
    </SiteShell>
  );
}
