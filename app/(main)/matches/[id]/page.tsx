import { MatchLiveCenter } from "@/components/client/MatchLiveCenter";
import { ErrorBoundary } from "@/components/server/common/ErrorBoundary";
import { getLiveMatchMeta, getMatchById } from "@/lib/repositories/fan-hub";

export const revalidate = 60;

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const match = await getMatchById(id);

  if (!match) {
    return <ErrorBoundary title="Pertandingan tidak ditemukan" description="Cache pertandingan belum tersinkron sepenuhnya." />;
  }

  const liveMeta = await getLiveMatchMeta(match.id);

  return (
    <div className="page-stack match-detail-shell">
      <MatchLiveCenter initialMatch={match} initialMeta={liveMeta} />
    </div>
  );
}
