import Link from "next/link";

import { FavoriteButton } from "@/components/client/FavoriteButton";
import { getNewsRegionLabel } from "@/lib/news/source-registry";
import type { Article } from "@/lib/types";

type ArticleCardProps = {
  article: Article;
};

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <article className="panel article-card">
      <div
        className="article-cover"
        style={article.coverUrl ? { backgroundImage: `linear-gradient(180deg, rgba(2, 7, 17, 0.08), rgba(2, 7, 17, 0.74)), url("${article.coverUrl}")` } : undefined}
        aria-label={article.imageAlt}
        role="img"
      >
        <div className="article-cover-topline">
          <span className="article-source-chip">{article.sourceLabel}</span>
          <span className="article-region-chip">{getNewsRegionLabel(article.sourceRegion)}</span>
        </div>
      </div>
      <div className="panel-body">
        <div className="card-topline">
          <p className="kicker">{article.category}</p>
          <FavoriteButton label={article.title} value="Inter" />
        </div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
        <div className="meta-row">
          <span>{article.publishedAt}</span>
          <span>{article.readTime}</span>
          <span>{article.sourceName}</span>
        </div>
        <div className="article-actions">
          <Link className="text-link" href={`/news/${article.slug}`}>
            Baca ringkasan
          </Link>
          {article.sourceUrl ? (
            <a className="text-link text-link-subtle" href={article.sourceUrl} target="_blank" rel="noreferrer">
              Sumber asli
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
