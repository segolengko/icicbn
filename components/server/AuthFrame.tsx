import Link from "next/link";
import type { ReactNode } from "react";

import { BrandLockup } from "@/components/server/BrandLockup";

type AuthFrameProps = {
  kicker: string;
  title: string;
  description: string;
  spotlight: string;
  spotlightLabel: string;
  highlights: string[];
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthFrame({
  kicker,
  title,
  description,
  spotlight,
  spotlightLabel,
  highlights,
  children,
  footer,
}: AuthFrameProps) {
  return (
    <main className="auth-layout">
      <div className="auth-stage">
        <header className="auth-topbar">
          <Link className="auth-topbar-brand" href="/">
            <BrandLockup compact />
          </Link>
          <div className="auth-topbar-links">
            <Link href="/">Kembali ke hub</Link>
            <Link href="/news">Berita</Link>
            <span className="auth-topbar-chip">Akses aman</span>
          </div>
        </header>

        <div className="auth-shell">
          <section className="auth-showcase">
            <div className="auth-showcase-panel">
              <div className="auth-showcase-topline">
                <div className="auth-crest-mark" aria-hidden="true">
                  <span className="auth-crest-core">ICI</span>
                </div>
                <div>
                  <p className="kicker">ICI Cirebon</p>
                  <strong className="auth-brand-name">Inter club access</strong>
                </div>
              </div>

              <div className="auth-showcase-art" aria-hidden="true">
                <div className="auth-orbit">
                  <div className="auth-orbit-core">
                    <span className="auth-orbit-core-inner">ICI</span>
                  </div>
                  <span className="auth-orbit-wordmark">Cirebon Chapter</span>
                </div>
                <div className="auth-floating-tag">Prediksi + forum</div>
                <div className="auth-floating-tag auth-floating-tag-alt">Cache-first access</div>
              </div>

              <div className="auth-showcase-copy">
                <span className="auth-chip">{spotlightLabel}</span>
                <h2>{spotlight}</h2>
                <p>
                  Ruang autentikasi sekarang dibuat lebih terarah untuk prediksi, forum, dan profil suporter
                  Inter yang tersimpan lintas sesi.
                </p>
              </div>

              <div className="auth-highlight-grid">
                {highlights.map((item) => (
                  <div key={item} className="auth-highlight-card">
                    <span className="auth-highlight-dot" aria-hidden="true"></span>
                    <p>{item}</p>
                  </div>
                ))}
              </div>

              <div className="auth-showcase-footer">
                <div className="auth-mini-stat">
                  <span>Mode</span>
                  <strong>Cache-first</strong>
                </div>
                <div className="auth-mini-stat">
                  <span>Auth</span>
                  <strong>Supabase</strong>
                </div>
                <div className="auth-mini-stat">
                  <span>Nuansa</span>
                  <strong>Inter fans</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="panel auth-card auth-form-card">
            <div className="panel-body auth-form-body">
              <div className="auth-form-head">
                <p className="kicker">{kicker}</p>
                <h1>{title}</h1>
                <p className="auth-lead">{description}</p>
              </div>
              {children}
              {footer ? <div className="auth-footer-links">{footer}</div> : null}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
