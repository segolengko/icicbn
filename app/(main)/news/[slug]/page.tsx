import { ArticleCard } from "@/components/server/ArticleCard";
import { ErrorBoundary } from "@/components/server/common/ErrorBoundary";
import { getNewsRegionLabel } from "@/lib/news/source-registry";
import { getArticleBySlug, getRelatedArticles } from "@/lib/repositories/fan-hub";

export const revalidate = 300;

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return <ErrorBoundary title="Artikel tidak ditemukan" description="Detail berita ini masih menunggu data dari layer cache." />;
  }

  const related = await getRelatedArticles(article.relatedSlugs);

  return (
    <div className="page-stack detail-shell">
      <article className="panel article-detail">
        <div
          className="article-cover article-cover-detail"
          style={article.coverUrl ? { backgroundImage: `linear-gradient(180deg, rgba(3, 9, 20, 0.08), rgba(3, 9, 20, 0.78)), url("${article.coverUrl}")` } : undefined}
          aria-label={article.imageAlt}
          role="img"
        >
          <div className="article-cover-topline">
            <span className="article-source-chip">{article.sourceLabel}</span>
            <span className="article-region-chip">{getNewsRegionLabel(article.sourceRegion)}</span>
          </div>
        </div>
        <div className="panel-body">
          <p className="kicker">{article.category}</p>
          <h1>{article.title}</h1>
          <div className="meta-row">
            <span>{article.publishedAt}</span>
            <span>{article.readTime}</span>
            <span>{article.sourceName}</span>
          </div>
          <p className="lead-copy">{article.excerpt}</p>
          <div className="article-detail-callout">
            <strong>Dikelola admin</strong>
            <p>
              Artikel ini adalah ringkasan editorial untuk landing page ICI Cirebon. Sumber asli tetap jadi rujukan
              utama.
            </p>
            {article.sourceUrl ? (
              <a className="text-link" href={article.sourceUrl} target="_blank" rel="noreferrer">
                Buka sumber asli
              </a>
            ) : null}
          </div>
          <div className="prose-block">
            {article.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </article>

      <section className="page-stack">
        <div className="section-header">
          <p className="kicker">Terkait</p>
          <h2>Baca berikutnya</h2>
        </div>
        <div className="article-grid">
          {related.map((relatedArticle) => (
            <ArticleCard key={relatedArticle.slug} article={relatedArticle} />
          ))}
        </div>
      </section>
    </div>
  );
}
