import Link from "next/link";

import { getNewsRegionLabel } from "@/lib/news/source-registry";
import { getNewsAdminSnapshot } from "@/lib/repositories/fan-hub";

export const revalidate = 300;
export const dynamic = "force-dynamic";

export default async function NewsAdminPage() {
  const snapshot = await getNewsAdminSnapshot();

  if (!snapshot.access.allowed) {
    return (
      <div className="page-stack detail-shell">
        <section className="panel admin-news-panel">
          <div className="panel-body">
            <p className="kicker">Admin Berita</p>
            <h1>Ruang admin news butuh akun yang tepat.</h1>
            <p className="news-page-lead">{snapshot.access.note}</p>
            <Link className="hero-button hero-button-primary" href="/login?next=/admin/news">
              Masuk untuk lanjut
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack detail-shell">
      <section className="panel admin-news-panel">
        <div className="panel-body">
          <div className="card-topline">
            <p className="kicker">Admin Berita</p>
            <span className="article-source-chip">
              {snapshot.access.mode === "preview" ? "Preview admin" : "Allowlist aktif"}
            </span>
          </div>
          <h1>Kurasi sumber, atur publish, dan jaga kualitas feed news dari satu ruang editorial.</h1>
          <p className="news-page-lead">{snapshot.access.note}</p>
          <div className="admin-news-stats">
            <div className="hero-mini">
              <span className="kicker">Sumber aktif</span>
              <strong>{snapshot.sources.filter((source) => source.enabled).length}</strong>
              <p>Resmi klub, media Italia, dan media Indonesia yang dipakai untuk intake berita.</p>
            </div>
            <div className="hero-mini">
              <span className="kicker">Artikel publik</span>
              <strong>{snapshot.articles.filter((article) => article.editorialStatus === "published").length}</strong>
              <p>Semua artikel publik tampil sebagai ringkasan editorial dan tetap menaut ke sumber asli.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="page-stack">
        <div className="section-header">
          <p className="kicker">Official Intake</p>
          <h2>Queue review otomatis dari Inter.it</h2>
        </div>
        <div className="news-editorial-grid">
          {snapshot.ingestQueue.length ? (
            snapshot.ingestQueue.map((candidate) => (
              <article key={candidate.id} className="panel news-editorial-card news-ingest-card">
                <div className="panel-body">
                  <div className="card-topline">
                    <p className="kicker">{candidate.category}</p>
                    <span className={`source-status-chip ${candidate.reviewStatus === "ready" ? "is-enabled" : "is-disabled"}`}>
                      {candidate.reviewStatus === "ready" ? "siap review" : "cek manual"}
                    </span>
                  </div>
                  <h3>{candidate.title}</h3>
                  <p>{candidate.excerpt}</p>
                  <div className="meta-row">
                    <span>{candidate.sourceName}</span>
                    <span>{getNewsRegionLabel(candidate.sourceRegion)}</span>
                    <span>{candidate.discoveredAt}</span>
                  </div>
                  <div className="article-actions">
                    <a className="text-link" href={candidate.sourceUrl} target="_blank" rel="noreferrer">
                      Buka artikel resmi
                    </a>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <article className="panel news-editorial-card">
              <div className="panel-body">
                <p className="kicker">Official Intake</p>
                <h3>Queue resmi belum terbaca dari Inter.it</h3>
                <p>
                  Parser aman sudah disiapkan, tapi fetch ke situs resmi belum mengembalikan kandidat saat request ini.
                  Halaman admin tetap aman dan akan menampilkan queue otomatis begitu feed resmi berhasil dipindai.
                </p>
                <a className="text-link" href="https://www.inter.it/en/news" target="_blank" rel="noreferrer">
                  Buka halaman news resmi
                </a>
              </div>
            </article>
          )}
        </div>
      </section>

      <section className="page-stack">
        <div className="section-header">
          <p className="kicker">Source Registry</p>
          <h2>Sumber tepercaya untuk modul berita</h2>
        </div>
        <div className="news-source-admin-grid">
          {snapshot.sources.map((source) => (
            <article key={source.slug} className="panel news-source-admin-card">
              <div className="panel-body">
                <div className="card-topline">
                  <p className="kicker">{source.sourceLabel}</p>
                  <span className={`source-status-chip ${source.enabled ? "is-enabled" : "is-disabled"}`}>
                    {source.enabled ? "aktif" : "nonaktif"}
                  </span>
                </div>
                <h3>{source.name}</h3>
                <p>{source.description}</p>
                <div className="meta-row">
                  <span>{getNewsRegionLabel(source.region)}</span>
                  <span>{source.language}</span>
                </div>
                <p className="helper-copy">{source.trustNote}</p>
                <a className="text-link" href={source.baseUrl} target="_blank" rel="noreferrer">
                  Buka sumber
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="page-stack">
        <div className="section-header">
          <p className="kicker">Editorial Queue</p>
          <h2>Artikel yang sedang tayang di landing page</h2>
        </div>
        <div className="news-editorial-grid">
          {snapshot.articles.map((article) => (
            <article key={article.slug} className="panel news-editorial-card">
              <div className="panel-body">
                <div className="card-topline">
                  <p className="kicker">{article.category}</p>
                  <span className="article-region-chip">{article.editorialStatus}</span>
                </div>
                <h3>{article.title}</h3>
                <p>{article.excerpt}</p>
                <div className="meta-row">
                  <span>{article.sourceName}</span>
                  <span>{article.publishedAt}</span>
                  <span>{article.managedBy}</span>
                </div>
                <div className="article-actions">
                  <Link className="text-link" href={`/news/${article.slug}`}>
                    Lihat ringkasan
                  </Link>
                  {article.sourceUrl ? (
                    <a className="text-link text-link-subtle" href={article.sourceUrl} target="_blank" rel="noreferrer">
                      Sumber asli
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
