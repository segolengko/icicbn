export const revalidate = 30;

export default async function TeamForumPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;

  return (
    <div className="page-stack detail-shell">
      <section className="panel">
        <div className="panel-body empty-state">
          <div className="section-header">
            <p className="kicker">Forum / {teamId}</p>
            <h1>Coming Soon</h1>
            <p>Thread tim akan kami aktifkan lagi setelah modul forum selesai dirapikan.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
