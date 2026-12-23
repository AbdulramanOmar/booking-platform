import { Suspense } from "react";
import { getCachedProjects, getCachedUnits } from "@/lib/data";
import { SiteShell } from "@/components/SiteShell";
import { HomeClient } from "@/components/HomeClient";

async function HomeContent() {
  const [projects, units] = await Promise.all([
    getCachedProjects(),
    getCachedUnits(),
  ]);

  return (
    <HomeClient
      projects={projects}
      units={units}
    />
  );
}

export default function Home() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#1D4ED8] border-t-transparent" />
          </div>
        }
      >
        <HomeContent />
      </Suspense>
    </SiteShell>
  );
}
