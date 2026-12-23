import { Suspense } from "react";
import { getCachedProjects, getCachedUnits } from "@/lib/data";
import { SiteShell } from "@/components/SiteShell";
import { DestinationsClient } from "@/components/DestinationsClient";

async function DestinationsContent() {
  const [projects, units] = await Promise.all([
    getCachedProjects(),
    getCachedUnits(),
  ]);
  return <DestinationsClient projects={projects} units={units} />;
}

export default function DestinationsPage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm font-semibold text-slate-500">
            جاري تحميل الوجهات والمشاريع...
          </div>
        }
      >
        <DestinationsContent />
      </Suspense>
    </SiteShell>
  );
}
