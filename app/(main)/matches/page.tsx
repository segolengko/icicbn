import { MatchCard } from "@/components/server/MatchCard";
import { getFixturesByDate } from "@/lib/repositories/fan-hub";

export const revalidate = 120;

export default async function MatchesPage({
  searchParams,
}: {
  searchParams?: Promise<{ date?: string }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const fixtures = await getFixturesByDate(resolvedSearchParams?.date);

  return (
    <div className="page-stack detail-shell">
      <div className="section-header">
        <p className="kicker">Pertandingan</p>
        <h1>Jadwal pertandingan Inter</h1>
      </div>
      <div className="match-grid">
        {fixtures.map((fixture) => (
          <MatchCard key={fixture.id} fixture={fixture} />
        ))}
      </div>
    </div>
  );
}
