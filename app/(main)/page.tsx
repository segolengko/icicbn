import Link from "next/link";

import { FavoriteButton } from "@/components/client/FavoriteButton";
import { LiveScoreTicker } from "@/components/client/LiveScoreTicker";
import { MatchCountdown } from "@/components/client/MatchCountdown";
import { ArticleCard } from "@/components/server/ArticleCard";
import { ErrorBoundary } from "@/components/server/common/ErrorBoundary";
import { getNewsRegionLabel } from "@/lib/news/source-registry";
import { getDashboardSnapshot, getForumThreads, getLiveMatchMeta, getNewsSources } from "@/lib/repositories/fan-hub";

export const revalidate = 60;

export default async function HomePage() {
  const [dashboard, threads, newsSources] = await Promise.all([
    getDashboardSnapshot(),
    getForumThreads(),
    getNewsSources(),
  ]);

  if (!dashboard) {
    return <ErrorBoundary />;
  }

  const featuredArticle = dashboard.articles[0];
  const secondaryArticles = dashboard.articles.slice(1, 4);
  const liveMeta = await getLiveMatchMeta(dashboard.liveMatch.id);
  const leadThread = threads[0] ?? null;

  return (
    <div className="landing-shell">
      <section className="landing-main">
        <section className="landing-feature-grid">
          <article className="hero-card">
            <div
              className="hero-media"
              style={
                featuredArticle.coverUrl
                  ? { backgroundImage: `linear-gradient(180deg, rgba(3, 9, 20, 0.08), rgba(3, 9, 20, 0.78)), url("${featuredArticle.coverUrl}")` }
                  : undefined
              }
              aria-label={featuredArticle.imageAlt}
              role="img"
            ></div>
            <div className="hero-copy">
              <div className="hero-tags">
                <span className="tag tag-primary">{featuredArticle.category}</span>
                <span className="tag">{featuredArticle.sourceLabel}</span>
              </div>
              <p className="kicker">Kurasi Admin Matchday</p>
              <h1>{featuredArticle.title}</h1>
              <p>{featuredArticle.excerpt}</p>
              <div className="hero-footer">
                <span>{featuredArticle.publishedAt}</span>
                <span>{featuredArticle.readTime}</span>
                <span>Musim {liveMeta.seasonLabel}</span>
                <span>{getNewsRegionLabel(featuredArticle.sourceRegion)}</span>
              </div>
              <div className="hero-inline">
                <MatchCountdown kickoffAt={dashboard.liveMatch.kickoffAt} status={dashboard.liveMatch.status} />
                <span className="hero-inline-note">{featuredArticle.sourceName}</span>
              </div>
              <div className="hero-actions">
                <Link className="hero-button hero-button-primary" href={`/news/${featuredArticle.slug}`}>
                  Baca ringkasan utama
                </Link>
                {featuredArticle.sourceUrl ? (
                  <a className="hero-button hero-button-secondary" href={featuredArticle.sourceUrl} target="_blank" rel="noreferrer">
                    Lihat sumber asli
                  </a>
                ) : null}
                <Link className="hero-button hero-button-secondary" href={`/matches/${dashboard.liveMatch.routeId}`}>
                  Lihat Statistik Laga
                </Link>
                <FavoriteButton
                  label="Inter"
                  value="Inter"
                  initialActive={dashboard.profile.favoriteTeam.toLowerCase() === "inter"}
                />
              </div>
            </div>

            <div className="hero-side">
              <div className="hero-score-card hero-score-card-news">
                <div className="hero-score-head">
                  <span className="kicker">Radar Sumber</span>
                  <span className="viewer-chip viewer-chip-live">admin</span>
                </div>
                <div className="news-source-stack">
                  {newsSources.slice(0, 5).map((source) => (
                    <a key={source.slug} className="news-source-row" href={source.baseUrl} target="_blank" rel="noreferrer">
                      <div>
                        <strong>{source.name}</strong>
                        <p>{source.description}</p>
                      </div>
                      <span>{source.sourceLabel}</span>
                    </a>
                  ))}
                </div>
                <Link className="text-link" href="/admin/news">
                  Buka ruang admin berita
                </Link>
              </div>

              <div className="hero-mini-grid">
                {secondaryArticles.map((article) => (
                  <Link key={article.slug} className="hero-mini hero-mini-article" href={`/news/${article.slug}`}>
                    <span className="kicker">{article.sourceLabel}</span>
                    <strong>{article.title}</strong>
                    <p>{article.excerpt}</p>
                  </Link>
                ))}
              </div>
            </div>
          </article>

          <LiveScoreTicker
            className="live-widget live-widget-feature"
            initialMatch={dashboard.liveMatch}
            initialMeta={liveMeta}
          />
        </section>

        <section className="news-brief-grid">
          <div className="panel news-brief-panel">
            <div className="panel-body">
              <p className="kicker">Landing News Direction</p>
              <h2>Berita sekarang dibangun sebagai feed editorial, bukan sekadar daftar teks.</h2>
              <p>
                Admin memilih sumber resmi dan media tepercaya, lalu menerbitkan ringkasan singkat yang tetap menaut
                ke artikel asli. Hasilnya lebih hidup di landing page, lebih aman secara editorial, dan lebih jelas
                asal informasinya.
              </p>
              <div className="meta-row">
                <span>Forum komunitas segera hadir</span>
                <span>{liveMeta.sourceLabel}</span>
              </div>
            </div>
          </div>
          <div className="panel news-brief-panel news-brief-panel-alt">
            <div className="panel-body">
              <p className="kicker">Editorial Rule</p>
              <h2>Sumber resmi lebih dulu, media luar sebagai lapisan konteks.</h2>
              <p>
                Kabar dari Inter.it jadi jangkar utama. Media Italia dan Indonesia dipakai untuk membaca momentum,
                klasemen, dan sudut pandang fans lokal.
              </p>
              <div className="news-pulse-list">
                {newsSources.slice(0, 3).map((source) => (
                  <span key={source.slug}>{source.name}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="page-stack">
          <div className="section-header">
            <p className="kicker">News Feed</p>
            <h2>Kurasi sumber resmi, Italia, dan Indonesia</h2>
          </div>
          <div className="article-grid">
            {dashboard.articles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
