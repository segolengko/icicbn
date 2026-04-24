import { Suspense, type ReactNode } from "react";

import Link from "next/link";

import { AuthNoticeToast } from "@/components/client/AuthNoticeToast";
import { SignOutButton } from "@/components/client/SignOutButton";
import { BrandLockup } from "@/components/server/BrandLockup";
import { getDashboardSnapshot } from "@/lib/repositories/fan-hub";

export default async function MainLayout({ children }: { children: ReactNode }) {
  const dashboard = await getDashboardSnapshot();
  const profile = dashboard.profile;
  const spotlightTicker = dashboard.ticker.slice(0, 4);
  const siteBackdropUrl =
    process.env.NEXT_PUBLIC_SITE_BACKDROP_URL || "/brand/ici-cirebon-backdrop.svg";
  const profileHref = profile.loggedIn ? `/profile/${profile.username}` : "/login";
  const avatarLabel = profile.loggedIn ? profile.username.slice(0, 2).toUpperCase() : "";

  return (
    <>
      <div
        className="brand-backdrop"
        style={
          siteBackdropUrl
            ? {
                backgroundImage: `linear-gradient(180deg, rgba(3, 9, 20, 0.52), rgba(3, 9, 20, 0.92)), url("${siteBackdropUrl}")`,
              }
            : undefined
        }
        aria-hidden="true"
      ></div>
      <div className="noise-layer" aria-hidden="true"></div>

      <header className="topbar">
        <div className="topbar-brand">
          <Link className="brand-link" href="/">
            <BrandLockup />
          </Link>
          <nav className="topnav" aria-label="Primary">
            <Link href="/news">Berita</Link>
            <Link href="/matches">Pertandingan</Link>
            <Link href="/predict">Prediksi</Link>
            <Link href="/competitions">Kompetisi</Link>
            <Link href="/forum">Forum</Link>
          </nav>
        </div>

        <div className="topbar-tools">
          <label className="search-field" aria-label="Cari pertandingan">
            <input type="search" placeholder="Cari jadwal, tim, atau forum..." />
          </label>
          {profile.loggedIn ? (
            <div className="auth-toolbar">
              <div className="auth-toolbar-copy">
                <span>Akun aktif</span>
                <strong>{profile.handle}</strong>
              </div>
              <SignOutButton />
              <Link className="avatar-button" href={profileHref}>
                {avatarLabel}
              </Link>
            </div>
          ) : (
            <div className="auth-toolbar auth-toolbar-guest">
              <Link className="auth-link-button" href="/login">
                Masuk
              </Link>
              <Link className="auth-link-button auth-link-button-primary" href="/register">
                Daftar
              </Link>
            </div>
          )}
        </div>
      </header>

      <div className="ticker" aria-label="Ticker langsung">
        <div className="ticker-shell">
          <span className="ticker-label">Pulse Matchday</span>
          <div className="ticker-list">
            {spotlightTicker.map((item, index) => (
              <span key={item.id} className={index === 0 ? "is-live" : undefined}>
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <AuthNoticeToast />
      </Suspense>

      <main className="main-shell">{children}</main>

      <nav className="mobile-nav" aria-label="Navigasi mobile">
        <Link href="/news">Berita</Link>
        <Link href="/matches">Pertandingan</Link>
        <Link href="/competitions">Kompetisi</Link>
        <Link href="/forum">Forum</Link>
        <Link href={profileHref}>{profile.loggedIn ? "Profil" : "Masuk"}</Link>
      </nav>
    </>
  );
}
