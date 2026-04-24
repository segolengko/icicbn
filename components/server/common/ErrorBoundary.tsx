type ErrorBoundaryProps = {
  title?: string;
  description?: string;
};

export function ErrorBoundary({
  title = "Data belum tersedia",
  description = "Layer cache belum mengembalikan payload yang bisa dipakai.",
}: ErrorBoundaryProps) {
  return (
    <section className="panel empty-state">
      <div className="panel-body">
        <p className="kicker">Status fallback</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </section>
  );
}
