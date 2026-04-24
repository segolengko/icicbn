import type { ArticleSourceRegion, NewsAdminAccess, NewsSource } from "@/lib/types";

export const defaultNewsSources: NewsSource[] = [
  {
    slug: "inter-it",
    name: "Inter.it",
    baseUrl: "https://www.inter.it/en/news",
    sourceLabel: "Resmi Inter",
    region: "official",
    language: "EN / IT",
    description: "Sumber resmi klub untuk agenda pertandingan, tiket, dan update tim utama.",
    trustNote: "Paling aman untuk kabar resmi klub, jadwal, dan pengumuman yang harus presisi.",
    enabled: true,
    priority: 10,
  },
  {
    slug: "ansa-calcio",
    name: "ANSA Calcio",
    baseUrl: "https://www.ansa.it/sito/notizie/sport/calcio/calcio.shtml",
    sourceLabel: "Italia Tepercaya",
    region: "italy",
    language: "IT",
    description: "Wire service Italia untuk hasil laga, agenda Serie A, dan konteks liga yang lebih netral.",
    trustNote: "Cocok untuk update hasil, klasemen, dan agenda kompetisi tanpa nada rumor berlebihan.",
    enabled: true,
    priority: 20,
  },
  {
    slug: "sky-sport-italia",
    name: "Sky Sport Italia",
    baseUrl: "https://sport.sky.it/calcio/serie-a",
    sourceLabel: "Italia Analisis",
    region: "italy",
    language: "IT",
    description: "Coverage pertandingan, skenario klasemen, dan preview matchday Serie A.",
    trustNote: "Bagus untuk konteks siaran, preview lawan, dan skenario perebutan gelar.",
    enabled: true,
    priority: 30,
  },
  {
    slug: "bola-com",
    name: "Bola.com",
    baseUrl: "https://www.bola.com/tag/inter-milan/",
    sourceLabel: "Indonesia",
    region: "indonesia",
    language: "ID",
    description: "Ringkasan cepat berbahasa Indonesia untuk hasil laga, pemain, dan momentum klasemen Inter.",
    trustNote: "Mudah dibaca fan Indonesia dan relatif konsisten untuk update hasil harian.",
    enabled: true,
    priority: 40,
  },
  {
    slug: "detik-sport",
    name: "detikSport",
    baseUrl: "https://www.detik.com/tag/inter-milan",
    sourceLabel: "Indonesia",
    region: "indonesia",
    language: "ID",
    description: "Feed cepat untuk klasemen, komentar pelatih, dan follow-up berita Inter di Indonesia.",
    trustNote: "Kuat untuk kecepatan update dan cocok sebagai pembanding narasi dari media Italia.",
    enabled: true,
    priority: 50,
  },
];

export function getNewsRegionLabel(region: ArticleSourceRegion) {
  if (region === "official") {
    return "Resmi Klub";
  }

  if (region === "italy") {
    return "Media Italia";
  }

  return "Media Indonesia";
}

export function resolveNewsAdminAccess(username?: string | null): NewsAdminAccess {
  if (!username) {
    return {
      allowed: false,
      mode: "denied",
      note: "Masuk dulu untuk membuka ruang admin berita.",
    };
  }

  const allowlist = (process.env.NEWS_ADMIN_USERNAMES ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  if (!allowlist.length) {
    return {
      allowed: true,
      mode: "preview",
      note: "Mode preview admin aktif karena NEWS_ADMIN_USERNAMES belum diisi.",
    };
  }

  if (allowlist.includes(username.toLowerCase())) {
    return {
      allowed: true,
      mode: "allowlist",
      note: "Akses admin aktif lewat allowlist username.",
    };
  }

  return {
    allowed: false,
    mode: "denied",
    note: "Akun ini belum ada di allowlist admin berita.",
  };
}
