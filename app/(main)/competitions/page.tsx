import { CompetitionBoard } from "@/components/server/CompetitionBoard";
import { getCompetitionSnapshots } from "@/lib/repositories/fan-hub";

export const revalidate = 300;

export default async function CompetitionsPage() {
  const competitions = await getCompetitionSnapshots();

  return (
    <div className="page-stack detail-shell">
      <div className="section-header">
        <p className="kicker">Kompetisi</p>
        <h1>Kompetisi yang diikuti klub</h1>
        <p>
          Modul ini menampilkan klasemen liga resmi dan status kompetisi gugur yang sedang diikuti Inter dari cache
          Supabase.
        </p>
      </div>
      <CompetitionBoard competitions={competitions} />
    </div>
  );
}
