import { ArticleCard } from "@/components/server/ArticleCard";
import { getNewsSources } from "@/lib/repositories/fan-hub";
import { getArticles } from "@/lib/repositories/fan-hub";

export const revalidate = 300;

export default async function NewsPage() {
  const [articles, sources] = await Promise.all([getArticles(), getNewsSources()]);

  return (
    <div className="page-stack detail-shell">
      <section className="news-page-hero">
        <div className="section-header">
          <p className="kicker">Berita / Artikel</p>
          <h1>Feed berita Inter yang lebih visual, bersumber jelas, dan tetap dikurasi admin.</h1>
        </div>
        <p className="news-page-lead">
          Modul berita sekarang diarahkan ke model editorial: sumber resmi klub lebih dulu, lalu media Italia dan
          Indonesia dipakai sebagai konteks tambahan. Setiap kartu menampilkan asal berita dan tetap menaut ke sumber
          asli.
        </p>
        <div className="news-source-pills">
          {sources.map((source) => (
            <a key={source.slug} href={source.baseUrl} target="_blank" rel="noreferrer">
              {source.name}
            </a>
          ))}
        </div>
      </section>
      <div className="article-grid">
        {articles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>
    </div>
  );
}
