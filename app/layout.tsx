import type { Metadata } from "next";
import type { ReactNode } from "react";

import "../styles.css";

export const metadata: Metadata = {
  title: "ICI Cirebon",
  description: "Hub Inter Club Indonesia Cirebon dengan skor langsung, berita kurasi admin, prediksi, dan forum komunitas berbasis cache.",
};

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
