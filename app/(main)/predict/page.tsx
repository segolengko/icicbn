import { PredictionForm } from "@/components/client/PredictionForm";
import { ErrorBoundary } from "@/components/server/common/ErrorBoundary";
import { getDashboardSnapshot } from "@/lib/repositories/fan-hub";

export default async function PredictPage() {
  const dashboard = await getDashboardSnapshot();

  if (!dashboard.liveMatch) {
    return (
      <ErrorBoundary
        title="Prediksi belum tersedia"
        description="Sinkronisasi pertandingan belum mengisi match utama untuk halaman prediksi."
      />
    );
  }

  return (
    <div className="page-stack detail-shell">
      <div className="section-header">
        <p className="kicker">Prediksi</p>
        <h1>Prediksi komunitas untuk laga berikutnya</h1>
        <p>Masukkan skor pilihan Anda dan lihat sumber persentase prediksi yang sedang dipakai halaman ini.</p>
      </div>
      <PredictionForm match={dashboard.liveMatch} />
    </div>
  );
}
