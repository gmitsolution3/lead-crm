import { Suspense } from "react";
import { requireAdminAuth } from "@/lib/auth-guard";
import ModeratorPerformanceDashboard from "@/components/pages/ModeratorPerformanceDashboard";

export const dynamic = "force-dynamic";

export default async function ModeratorDetailPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  await requireAdminAuth();
  const { userId } = await params;

  return (
    <Suspense fallback={null}>
      <ModeratorPerformanceDashboard userId={userId} />
    </Suspense>
  );
}
