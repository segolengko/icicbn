import Link from "next/link";

import { FavoriteButton } from "@/components/client/FavoriteButton";
import { Avatar } from "@/components/server/common/Avatar";
import { ErrorBoundary } from "@/components/server/common/ErrorBoundary";
import { getProfileByUsername } from "@/lib/repositories/fan-hub";

export const revalidate = 120;

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);

  if (!profile) {
    return <ErrorBoundary title="Profil tidak ditemukan" description="Profil suporter ini belum masuk ke cache." />;
  }

  return (
    <div className="page-stack profile-grid">
      <section className="panel profile-hero-card">
        <div className="panel-body profile-hero-body">
          <div className="profile-hero-head">
            <div className="profile-identity">
              <Avatar name={profile.name} />
              <div className="profile-identity-copy">
                <p className="kicker">{profile.loggedIn ? "Profil Anda" : "Profil Suporter"}</p>
                <h1>{profile.name}</h1>
                <p className="profile-handle">{profile.handle}</p>
              </div>
            </div>

            <div className="profile-badges">
              <span className="profile-chip">{profile.loggedIn ? "Pemilik akun" : "Tampilan publik"}</span>
              <span className="profile-chip profile-chip-soft">
                {profile.favoriteTeam || "Favorit belum dipilih"}
              </span>
            </div>
          </div>

          <p className="profile-lead">
            {profile.loggedIn
              ? "Pusat identitas Anda untuk prediksi, forum, dan tim favorit Inter. Dari sini gaya visualnya dibuat satu bahasa dengan auth screen yang baru."
              : "Halaman publik suporter ini menampilkan identitas dasar, poin prediksi, dan tim favorit yang sudah tersimpan."}
          </p>

          <div className="profile-stat-grid">
            <article className="profile-stat-card">
              <span>Email</span>
              <strong>{profile.email || "Disembunyikan untuk publik"}</strong>
            </article>
            <article className="profile-stat-card">
              <span>Poin Prediksi</span>
              <strong>{profile.points.toLocaleString("id-ID")}</strong>
            </article>
            <article className="profile-stat-card">
              <span>Tim Favorit</span>
              <strong>{profile.favoriteTeam || "Belum dipilih"}</strong>
            </article>
          </div>

          <div className="profile-action-row">
            {profile.loggedIn ? (
              <FavoriteButton
                label={profile.name}
                value="Inter"
                initialActive={profile.favoriteTeam.toLowerCase() === "inter"}
              />
            ) : null}
            <Link className="hero-button hero-button-secondary" href="/competitions">
              Lihat kompetisi
            </Link>
            <Link className="hero-button hero-button-secondary" href="/predict">
              Buka prediksi
            </Link>
          </div>
        </div>
      </section>

      <div className="profile-detail-grid">
        <section className="panel">
          <div className="panel-body profile-card profile-note-card">
            <p className="kicker">Ringkasan</p>
            <h2>Identitas suporter</h2>
            <div className="brief-list">
              <div className="brief-item">
                <strong>Handle komunitas</strong>
                <p>{profile.handle}</p>
              </div>
              <div className="brief-item">
                <strong>Status visibilitas</strong>
                <p>
                  {profile.loggedIn
                    ? "Anda sedang melihat profil milik sendiri dengan kontrol personal yang aktif."
                    : "Anda sedang melihat profil publik. Detail sensitif seperti email tetap disembunyikan."}
                </p>
              </div>
              <div className="brief-item">
                <strong>Alur favorit tim</strong>
                <p>
                  {profile.loggedIn
                    ? "Gunakan tombol favorit untuk menjadikan Inter sebagai tim utama Anda di dashboard."
                    : "Kontrol favorit hanya tersedia untuk pemilik akun agar aksi personal tidak membingungkan pengunjung lain."}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-body profile-card profile-note-card">
            <p className="kicker">Arah Berikutnya</p>
            <h2>Hubungkan ke modul lain</h2>
            <div className="brief-list">
              <div className="brief-item">
                <strong>Kompetisi</strong>
                <p>Halaman kompetisi sekarang merangkum klasemen liga dan status turnamen yang diikuti Inter.</p>
              </div>
              <div className="brief-item">
                <strong>Forum</strong>
                <p>Identitas profil yang sama dipakai untuk komentar match thread dan diskusi artikel.</p>
              </div>
              <div className="brief-item">
                <strong>Matchday flow</strong>
                <p>Sesudah auth, user sekarang masuk ke pengalaman yang visualnya lebih selaras dari halaman akses sampai halaman profil.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
