import type {
  Article,
  ArticleEditorialStatus,
  ArticleSourceRegion,
  DashboardSnapshot,
  FixtureSummary,
  GoalEvent,
  MatchLineup,
  MatchPlayerStat,
  NewsSource,
  TeamSummary,
  UserProfile,
} from "@/lib/types";
import { formatDisplayDate, formatMatchDateWib, normalizeDateKey } from "@/lib/utils/date";
import { defaultNewsSources } from "@/lib/news/source-registry";

type SeedTeam = {
  id: string;
  apiFootballId: number;
  name: string;
  slug: string;
  shortName: string;
  initials: string;
  variant: TeamSummary["variant"];
  country: string;
  leagueId: number;
  logoUrl: string | null;
};

type SeedMatch = {
  id: string;
  apiFixtureId: number;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  statusCode: string;
  status: FixtureSummary["status"];
  matchDate: string;
  leagueId: number;
  season: number;
  competition: string;
  venue: string;
  gameLabel: string;
  aggregate?: string;
  goals?: GoalEvent[];
};

type SeedArticle = {
  id: string;
  teamId: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  body: string[];
  readTime: string;
  createdAt: string;
  published: boolean;
  coverUrl: string | null;
  imageAlt: string;
  sourceName: string;
  sourceUrl: string;
  sourceLabel: string;
  sourceRegion: ArticleSourceRegion;
  editorialStatus: ArticleEditorialStatus;
  featured: boolean;
  managedBy: string;
  relatedSlugs: string[];
};

type SeedComment = {
  id: string;
  matchId?: string;
  articleId?: string;
  parentId?: string;
  body: string;
  createdAt: string;
};

export const officialInterReferences = {
  fixtures: "https://www.inter.it/en/matches",
  news: "https://www.inter.it/en/news",
  discover: "https://www.inter.it/en/discover-inter",
} as const;

export const trustedNewsSources: NewsSource[] = defaultNewsSources;

function buildEditorialCoverDataUri(title: string, kicker: string, accent: "blue" | "green" | "amber") {
  const palettes = {
    blue: {
      glow: "#4bb6ff",
      stripe: "#0f7bd8",
      panel: "#071728",
    },
    green: {
      glow: "#1ddf90",
      stripe: "#11a864",
      panel: "#071d1a",
    },
    amber: {
      glow: "#ffcc66",
      stripe: "#c58d17",
      panel: "#201608",
    },
  } as const;
  const palette = palettes[accent];
  const words = title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8);
  const firstLine = words.slice(0, 3).join(" ").toUpperCase();
  const secondLine = words.slice(3, 6).join(" ").toUpperCase();
  const thirdLine = words.slice(6, 8).join(" ").toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-label="${title}">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#020711" />
          <stop offset="55%" stop-color="${palette.panel}" />
          <stop offset="100%" stop-color="#030914" />
        </linearGradient>
        <radialGradient id="glow" cx="72%" cy="18%" r="48%">
          <stop offset="0%" stop-color="${palette.glow}" stop-opacity="0.35" />
          <stop offset="100%" stop-color="${palette.glow}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="720" fill="url(#bg)" />
      <rect width="1200" height="720" fill="url(#glow)" />
      <rect x="60" y="64" width="340" height="46" rx="23" fill="${palette.glow}" fill-opacity="0.18" stroke="${palette.glow}" stroke-opacity="0.38" />
      <text x="88" y="95" fill="#f7fbff" font-family="Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="4">${kicker.toUpperCase()}</text>
      <rect x="60" y="150" width="12" height="480" rx="6" fill="${palette.stripe}" />
      <rect x="1040" y="0" width="36" height="720" fill="${palette.stripe}" fill-opacity="0.55" />
      <rect x="1090" y="0" width="20" height="720" fill="#f7fbff" fill-opacity="0.08" />
      <text x="112" y="285" fill="#f7fbff" font-family="Arial, sans-serif" font-size="96" font-weight="800" letter-spacing="-2">${firstLine}</text>
      <text x="112" y="390" fill="#f7fbff" font-family="Arial, sans-serif" font-size="96" font-weight="800" letter-spacing="-2">${secondLine}</text>
      <text x="112" y="495" fill="#f7fbff" font-family="Arial, sans-serif" font-size="96" font-weight="800" letter-spacing="-2">${thirdLine}</text>
      <text x="112" y="610" fill="#9fc6ef" font-family="Arial, sans-serif" font-size="26" font-weight="600" letter-spacing="2">CURATED FOR NERAZZURRI HUB</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const officialInterSeedTeams: SeedTeam[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    apiFootballId: 950001,
    name: "Inter",
    slug: "inter",
    shortName: "INT",
    initials: "IF",
    variant: "inter",
    country: "Italy",
    leagueId: 135,
    logoUrl: null,
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    apiFootballId: 950002,
    name: "Como",
    slug: "como",
    shortName: "COM",
    initials: "CO",
    variant: "neutral",
    country: "Italy",
    leagueId: 135,
    logoUrl: null,
  },
  {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    apiFootballId: 950003,
    name: "Torino",
    slug: "torino",
    shortName: "TOR",
    initials: "TO",
    variant: "neutral",
    country: "Italy",
    leagueId: 135,
    logoUrl: null,
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    apiFootballId: 950004,
    name: "Parma",
    slug: "parma",
    shortName: "PAR",
    initials: "PA",
    variant: "neutral",
    country: "Italy",
    leagueId: 135,
    logoUrl: null,
  },
  {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    apiFootballId: 950005,
    name: "Hellas Verona",
    slug: "hellas-verona",
    shortName: "VER",
    initials: "HV",
    variant: "neutral",
    country: "Italy",
    leagueId: 135,
    logoUrl: null,
  },
  {
    id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
    apiFootballId: 950006,
    name: "Bologna",
    slug: "bologna",
    shortName: "BOL",
    initials: "BO",
    variant: "neutral",
    country: "Italy",
    leagueId: 135,
    logoUrl: null,
  },
  {
    id: "12121212-1212-4212-8212-121212121212",
    apiFootballId: 950007,
    name: "Lazio",
    slug: "lazio",
    shortName: "LAZ",
    initials: "LA",
    variant: "neutral",
    country: "Italy",
    leagueId: 135,
    logoUrl: null,
  },
  {
    id: "13131313-1313-4131-8131-131313131313",
    apiFootballId: 950008,
    name: "Atalanta",
    slug: "atalanta",
    shortName: "ATA",
    initials: "AT",
    variant: "neutral",
    country: "Italy",
    leagueId: 135,
    logoUrl: null,
  },
];

const teamSummaryMap = new Map<string, TeamSummary>(
  officialInterSeedTeams.map((team) => [
    team.id,
    {
      slug: team.slug,
      name: team.name,
      shortName: team.shortName,
      initials: team.initials,
      variant: team.variant,
    },
  ])
);

function readTeamSummary(teamId: string) {
  const team = teamSummaryMap.get(teamId);

  if (!team) {
    throw new Error(`Unknown team seed id: ${teamId}`);
  }

  return team;
}

export const officialInterSeedMatches: SeedMatch[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    apiFixtureId: 960001,
    homeTeamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    awayTeamId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    homeScore: 3,
    awayScore: 2,
    statusCode: "FT",
    status: "FT",
    matchDate: "2026-04-21T21:00:00+02:00",
    leagueId: 950101,
    season: 2025,
    competition: "Coppa Italia",
    venue: "San Siro",
    gameLabel: "Semifinal Coppa Italia",
    aggregate: "Aggregate 3-2",
    goals: [
      {
        id: "goal-baturina",
        minute: "32'",
        team: "Como",
        scorer: "Martin Baturina",
        detail: "Baturina membawa Como unggul lebih dulu lewat serangan cepat di babak pertama.",
      },
      {
        id: "goal-da-cunha",
        minute: "48'",
        team: "Como",
        scorer: "Lucas Da Cunha",
        detail: "Da Cunha menggandakan keunggulan Como sesaat setelah jeda.",
      },
      {
        id: "goal-calha-1",
        minute: "69'",
        team: "Inter",
        scorer: "Hakan Calhanoglu",
        detail: "Sucic memberi umpan matang dan Calhanoglu memperkecil kedudukan untuk Inter.",
        assist: "Petar Sucic",
      },
      {
        id: "goal-calha-2",
        minute: "86'",
        team: "Inter",
        scorer: "Hakan Calhanoglu",
        detail: "Calhanoglu menyamakan skor setelah menerima assist keduanya dari Sucic.",
        assist: "Petar Sucic",
      },
      {
        id: "goal-sucic",
        minute: "89'",
        team: "Inter",
        scorer: "Petar Sucic",
        detail: "Sucic menutup comeback Inter melalui kombinasi cepat dengan Calhanoglu.",
        assist: "Hakan Calhanoglu",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    apiFixtureId: 960002,
    homeTeamId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    awayTeamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    homeScore: 0,
    awayScore: 0,
    statusCode: "NS",
    status: "UPCOMING",
    matchDate: "2026-04-26T18:00:00+02:00",
    leagueId: 135,
    season: 2025,
    competition: "Serie A",
    venue: "Stadio Olimpico Grande Torino",
    gameLabel: "Pekan Serie A",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    apiFixtureId: 960003,
    homeTeamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    awayTeamId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    homeScore: 0,
    awayScore: 0,
    statusCode: "NS",
    status: "UPCOMING",
    matchDate: "2026-05-03T20:45:00+02:00",
    leagueId: 135,
    season: 2025,
    competition: "Serie A",
    venue: "San Siro",
    gameLabel: "Pekan Serie A",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    apiFixtureId: 960004,
    homeTeamId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    awayTeamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    homeScore: 0,
    awayScore: 0,
    statusCode: "NS",
    status: "UPCOMING",
    matchDate: "2026-05-17T13:00:00+02:00",
    leagueId: 135,
    season: 2025,
    competition: "Serie A",
    venue: "Stadio Marcantonio Bentegodi",
    gameLabel: "Pekan Serie A",
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    apiFixtureId: 960005,
    homeTeamId: "ffffffff-ffff-4fff-8fff-ffffffffffff",
    awayTeamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    homeScore: 0,
    awayScore: 0,
    statusCode: "NS",
    status: "UPCOMING",
    matchDate: "2026-05-24T13:00:00+02:00",
    leagueId: 135,
    season: 2025,
    competition: "Serie A",
    venue: "Stadio Renato Dall'Ara",
    gameLabel: "Pekan Serie A",
  },
];

export const officialInterSeedArticles: SeedArticle[] = [
  {
    id: "61616161-6161-4616-8616-616161616161",
    teamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    slug: "inter-official-final-stretch-fixtures",
    category: "Resmi Inter",
    title: "Inter masuk sprint akhir musim dengan Torino, Parma, dan final Coppa Italia di depan mata",
    excerpt:
      "Kanal resmi Inter merangkum rangkaian laga akhir musim, dari Torino sampai Parma, sambil menjaga sorotan penuh ke final Coppa Italia.",
    body: [
      "Halaman resmi Inter untuk rangkaian laga Maret dan April 2026 menegaskan bahwa kalender akhir musim menjadi inti narasi klub: laga tandang ke Torino, lalu San Siro untuk Parma, sambil tetap menatap final Coppa Italia pada 13 Mei.",
      "Bagi landing page, materi seperti ini paling kuat dijadikan jangkar editorial. Ia resmi, presisi, dan langsung menyambungkan berita, jadwal, serta modul pertandingan tanpa membuat suporter menebak-nebak mana informasi yang final.",
      "Di produk ini, artikel resmi tetap tampil sebagai prioritas utama. Saat ada sumber eksternal, admin akan memakainya sebagai lapisan konteks tambahan, bukan menggantikan suara resmi klub.",
    ],
    readTime: "3 menit baca",
    createdAt: "2026-04-24T09:00:00+07:00",
    published: true,
    coverUrl: buildEditorialCoverDataUri("Sprint akhir musim Inter", "Resmi Inter", "blue"),
    imageAlt: "Poster editorial untuk agenda akhir musim Inter.",
    sourceName: "Inter.it",
    sourceUrl: "https://www.inter.it/en/news/inters-upcoming-fixtures-schedule-march-april-2026",
    sourceLabel: "Resmi Inter",
    sourceRegion: "official",
    editorialStatus: "published",
    featured: true,
    managedBy: "Admin ICI Cirebon",
    relatedSlugs: ["ansa-inter-roma-five-two", "sky-sport-inter-scudetto-scenarios"],
  },
  {
    id: "62626262-6262-4626-8626-626262626262",
    teamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    slug: "ansa-inter-roma-five-two",
    category: "Italia",
    title: "ANSA menyorot kemenangan Inter 5-2 atas Roma sebagai dorongan besar menuju akhir musim",
    excerpt:
      "Dari sudut pandang wire Italia, kemenangan besar atas Roma dibaca sebagai pesan tegas bahwa Inter masih punya tenaga penuh dalam perebutan gelar dan trofi domestik.",
    body: [
      "ANSA memberi sudut pandang yang lebih netral: skor 5-2 atas Roma bukan sekadar pesta gol, tetapi indikator bahwa mesin Inter tetap berjalan kencang saat tekanan musim makin padat.",
      "Untuk fan hub, sumber seperti ANSA penting sebagai lapisan verifikasi eksternal. Ia membantu admin menyeimbangkan berita resmi klub dengan pembacaan media Italia yang biasanya lebih dingin dan fokus pada implikasi kompetisi.",
      "Ringkasan seperti ini sebaiknya selalu menaut ke sumber asli. Admin hanya mempublikasikan versi pendeknya di hub agar pembaca tahu konteks, tetapi tetap bisa melanjutkan ke laporan utama dari media asal.",
    ],
    readTime: "4 menit baca",
    createdAt: "2026-04-24T08:30:00+07:00",
    published: true,
    coverUrl: buildEditorialCoverDataUri("Inter 5 2 Roma", "ANSA Calcio", "amber"),
    imageAlt: "Poster editorial untuk sorotan kemenangan besar Inter atas Roma.",
    sourceName: "ANSA Calcio",
    sourceUrl: "https://www.ansa.it/sito/notizie/sport/calcio/2026/04/05/serie-a-inter-roma-5-2_b5d1fc82-4d22-47c0-99b0-c0e0d91f5e54.html",
    sourceLabel: "Italia Tepercaya",
    sourceRegion: "italy",
    editorialStatus: "published",
    featured: false,
    managedBy: "Admin ICI Cirebon",
    relatedSlugs: ["inter-official-final-stretch-fixtures", "bola-com-como-thriller"],
  },
  {
    id: "63636363-6363-4636-8636-636363636363",
    teamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    slug: "sky-sport-inter-scudetto-scenarios",
    category: "Italia",
    title: "Sky Sport membedah skenario Scudetto Inter dan bagaimana matchday berikutnya bisa mengubah peta",
    excerpt:
      "Media siaran Italia membawa konteks yang sangat cocok untuk landing page: bukan hanya hasil, tetapi juga kombinasi poin, tekanan lawan, dan arti tiap laga tersisa.",
    body: [
      "Sky Sport biasa kuat di sisi skenario: kapan Inter bisa mengunci gelar, hasil apa yang perlu datang dari lawan, dan mengapa satu hasil imbang sekalipun bisa mengubah ritme pekan berikutnya.",
      "Ringkasan admin di hub ini memanfaatkan pola itu untuk membuat landing page terasa lebih strategis. Fan tidak hanya membaca bahwa Inter menang atau akan bertanding, tetapi juga mengerti dampaknya terhadap jalur juara.",
      "Dengan kombinasi berita resmi klub dan analisis seperti ini, modul news menjadi lebih bernyawa dan lebih berguna untuk matchday brief di desktop maupun mobile.",
    ],
    readTime: "4 menit baca",
    createdAt: "2026-04-24T07:50:00+07:00",
    published: true,
    coverUrl: buildEditorialCoverDataUri("Skenario Scudetto Inter", "Sky Sport Italia", "green"),
    imageAlt: "Poster editorial untuk analisis skenario Scudetto Inter.",
    sourceName: "Sky Sport Italia",
    sourceUrl: "https://sport.sky.it/calcio/serie-a/inter-scudetto-2026-quando-combinazioni",
    sourceLabel: "Italia Analisis",
    sourceRegion: "italy",
    editorialStatus: "published",
    featured: false,
    managedBy: "Admin ICI Cirebon",
    relatedSlugs: ["inter-official-final-stretch-fixtures", "detik-inter-title-watch"],
  },
  {
    id: "64646464-6464-4646-8646-646464646464",
    teamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    slug: "bola-com-como-thriller",
    category: "Indonesia",
    title: "Bola.com menangkap sisi dramatis kemenangan Inter atas Como dan dampaknya ke puncak klasemen",
    excerpt:
      "Di layer Indonesia, narasi yang paling mudah dicerna adalah pertandingan liar, comeback, dan konsekuensinya di papan atas Serie A.",
    body: [
      "Bola.com menempatkan kemenangan Inter atas Como di jalur yang sangat mudah diterjemahkan untuk fan Indonesia: laga berjalan liar, skor tinggi, dan hasil akhirnya menjaga Inter tetap kokoh di atas.",
      "Pendekatan seperti ini penting untuk modul news karena membantu landing page tidak terlalu berat ke sisi teknis. Ada pembaca yang datang hanya untuk paham hasil, suasana, dan dampaknya secara cepat.",
      "Admin di hub ini sebaiknya memakai sumber Indonesia sebagai lapisan distribusi dan keterbacaan, terutama ketika ingin menjangkau pembaca yang tidak selalu mengikuti media Italia atau kanal resmi klub.",
    ],
    readTime: "3 menit baca",
    createdAt: "2026-04-23T21:00:00+07:00",
    published: true,
    coverUrl: buildEditorialCoverDataUri("Thriller Como Inter", "Bola.com", "blue"),
    imageAlt: "Poster editorial untuk sorotan Bola.com atas laga Como vs Inter.",
    sourceName: "Bola.com",
    sourceUrl: "https://www.bola.com/dunia/read/6315069/hasil-liga-italia-tadi-malam-kerja-keras-kalahkan-como-inter-milan-kukuh-di-puncak-klasemen",
    sourceLabel: "Indonesia",
    sourceRegion: "indonesia",
    editorialStatus: "published",
    featured: false,
    managedBy: "Admin ICI Cirebon",
    relatedSlugs: ["ansa-inter-roma-five-two", "detik-inter-title-watch"],
  },
  {
    id: "65656565-6565-4656-8656-656565656565",
    teamId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    slug: "detik-inter-title-watch",
    category: "Indonesia",
    title: "detikSport menyorot Inter sebagai tim yang paling siap menjaga jarak di klasemen",
    excerpt:
      "Sudut pandang Indonesia lainnya menekankan satu hal yang sangat cocok untuk widget desktop: Inter sedang menjaga ritme juara, bukan sekadar mengejar kemenangan pekanan.",
    body: [
      "detikSport biasanya bergerak cepat saat membingkai perubahan klasemen. Untuk Inter, narasi itu cocok dipakai di landing page karena langsung menjawab pertanyaan paling umum pengunjung: seberapa aman posisi tim sekarang.",
      "Di hub ini, artikel seperti ini berfungsi sebagai jembatan antara halaman pertandingan dan halaman berita. Ia memberi konteks klasemen yang ringkas, tanpa membuat pembaca harus berpindah ke banyak layar lebih dulu.",
      "Secara editorial, sumber Indonesia seperti detikSport bagus dipakai sebagai pembanding bahasa dan tone. Ia membuat modul news tetap terasa dekat untuk fan lokal, walau sumber resmi dan media Italia tetap menjadi fondasi.",
    ],
    readTime: "3 menit baca",
    createdAt: "2026-04-24T06:45:00+07:00",
    published: true,
    coverUrl: buildEditorialCoverDataUri("Inter jaga jarak", "detikSport", "green"),
    imageAlt: "Poster editorial untuk sorotan detikSport tentang posisi Inter di klasemen.",
    sourceName: "detikSport",
    sourceUrl: "https://www.detik.com/tag/inter-milan",
    sourceLabel: "Indonesia",
    sourceRegion: "indonesia",
    editorialStatus: "published",
    featured: false,
    managedBy: "Admin ICI Cirebon",
    relatedSlugs: ["sky-sport-inter-scudetto-scenarios", "bola-com-como-thriller"],
  },
];

export const officialInterSeedComments: SeedComment[] = [
  {
    id: "71717171-7171-4717-8717-717171717171",
    matchId: "11111111-1111-4111-8111-111111111111",
    body: "San Siro berubah total setelah gol pertama Calhanoglu. Momentum itu terasa banget buat seluruh tim.",
    createdAt: "2026-04-23T10:00:00+07:00",
  },
  {
    id: "72727272-7272-4727-8727-727272727272",
    matchId: "11111111-1111-4111-8111-111111111111",
    parentId: "71717171-7171-4717-8717-717171717171",
    body: "Setuju, dan Sucic menutup malam itu dengan momen yang pas banget untuk dijadikan thread utama forum.",
    createdAt: "2026-04-23T10:05:00+07:00",
  },
  {
    id: "73737373-7373-4737-8737-737373737373",
    matchId: "22222222-2222-4222-8222-222222222222",
    body: "Laga lawan Torino jadi ujian penting setelah euforia semifinal. Prediksi saya Inter tetap bisa ambil poin penuh.",
    createdAt: "2026-04-23T11:00:00+07:00",
  },
];

export const officialInterFixtures: FixtureSummary[] = officialInterSeedMatches.map((match) => ({
  id: match.id,
  routeId: String(match.apiFixtureId),
  dateKey: normalizeDateKey(match.matchDate),
  dateLabel: formatMatchDateWib(match.matchDate),
  competition: match.competition,
  venue: match.venue,
  status: match.status,
  kickoffAt: match.matchDate,
  homeTeam: readTeamSummary(match.homeTeamId),
  awayTeam: readTeamSummary(match.awayTeamId),
  homeScore: match.homeScore,
  awayScore: match.awayScore,
}));

export const officialInterSeedLineupsByMatchId: Record<string, MatchLineup[]> = {
  "11111111-1111-4111-8111-111111111111": [
    {
      id: "lineup-inter-seed",
      team: "Inter",
      coach: "Cristian Chivu",
      formation: "3-5-2",
      startXI: [
        { id: "inter-j-martinez", name: "Josep Martinez", number: "13", position: "GK" },
        { id: "inter-akanji", name: "Akanji", number: "25", position: "DF" },
        { id: "inter-acerbi", name: "Francesco Acerbi", number: "15", position: "DF" },
        { id: "inter-carlos-augusto", name: "Carlos Augusto", number: "30", position: "DF" },
        { id: "inter-luis-henrique", name: "Luis Henrique", number: "11", position: "MF" },
        { id: "inter-barella", name: "Nicolo Barella", number: "23", position: "MF" },
        { id: "inter-calhanoglu", name: "Hakan Calhanoglu", number: "20", position: "MF" },
        { id: "inter-zielinski", name: "Piotr Zielinski", number: "7", position: "MF" },
        { id: "inter-dimarco", name: "Federico Dimarco", number: "32", position: "MF" },
        { id: "inter-bonny", name: "Bonny", number: "14", position: "FW" },
        { id: "inter-thuram", name: "Marcus Thuram", number: "9", position: "FW" },
      ],
      substitutes: [
        { id: "inter-sucic", name: "Petar Sucic", number: "8", position: "MF" },
        { id: "inter-diouf", name: "Diouf", number: "17", position: "FW" },
        { id: "inter-bisseck", name: "Yann Bisseck", number: "31", position: "DF" },
        { id: "inter-esposito", name: "Esposito", number: "94", position: "FW" },
        { id: "inter-dumfries", name: "Denzel Dumfries", number: "2", position: "MF" },
      ],
    },
    {
      id: "lineup-como-seed",
      team: "Como",
      coach: "Cesc Fabregas",
      formation: "4-2-3-1",
      startXI: [
        { id: "como-butez", name: "Jean Butez", number: "1", position: "GK" },
        { id: "como-ramon", name: "Ramon", number: "14", position: "DF" },
        { id: "como-diego-carlos", name: "Diego Carlos", number: "34", position: "DF" },
        { id: "como-kempf", name: "Marc Oliver Kempf", number: "2", position: "DF" },
        { id: "como-van-der-brempt", name: "Van der Brempt", number: "77", position: "MF" },
        { id: "como-perrone", name: "Maximo Perrone", number: "23", position: "MF" },
        { id: "como-da-cunha", name: "Lucas Da Cunha", number: "33", position: "MF" },
        { id: "como-valle", name: "Alex Valle", number: "3", position: "MF" },
        { id: "como-paz", name: "Nico Paz", number: "10", position: "MF" },
        { id: "como-baturina", name: "Martin Baturina", number: "20", position: "MF" },
        { id: "como-douvikas", name: "Anastasios Douvikas", number: "11", position: "FW" },
      ],
      substitutes: [
        { id: "como-caqueret", name: "Maxence Caqueret", number: "80", position: "MF" },
        { id: "como-diao", name: "Assane Diao", number: "38", position: "FW" },
        { id: "como-rodriguez", name: "Ivan Azon Rodriguez", number: "99", position: "FW" },
        { id: "como-smolcic", name: "Ivan Smolcic", number: "28", position: "DF" },
        { id: "como-morata", name: "Alvaro Morata", number: "9", position: "FW" },
      ],
    },
  ],
};

export const officialInterSeedPlayerStatsByMatchId: Record<string, MatchPlayerStat[]> = {
  "11111111-1111-4111-8111-111111111111": [
    {
      id: "player-calhanoglu",
      team: "Inter",
      name: "Hakan Calhanoglu",
      number: "20",
      position: "MF",
      rating: "8.9",
      minutes: "90",
      goals: "2",
      assists: "0",
      passes: "62",
      shots: "4 / 2",
      cards: "-",
    },
    {
      id: "player-sucic",
      team: "Inter",
      name: "Petar Sucic",
      number: "8",
      position: "MF",
      rating: "8.7",
      minutes: "30",
      goals: "1",
      assists: "2",
      passes: "18",
      shots: "2 / 1",
      cards: "-",
    },
    {
      id: "player-barella",
      team: "Inter",
      name: "Nicolo Barella",
      number: "23",
      position: "MF",
      rating: "7.6",
      minutes: "90",
      goals: "0",
      assists: "0",
      passes: "61",
      shots: "2 / 1",
      cards: "-",
    },
    {
      id: "player-baturina",
      team: "Como",
      name: "Martin Baturina",
      number: "20",
      position: "MF",
      rating: "7.8",
      minutes: "70",
      goals: "1",
      assists: "0",
      passes: "24",
      shots: "2 / 1",
      cards: "-",
    },
    {
      id: "player-da-cunha",
      team: "Como",
      name: "Lucas Da Cunha",
      number: "33",
      position: "MF",
      rating: "7.7",
      minutes: "90",
      goals: "1",
      assists: "0",
      passes: "39",
      shots: "3 / 1",
      cards: "-",
    },
    {
      id: "player-perrone",
      team: "Como",
      name: "Maximo Perrone",
      number: "23",
      position: "MF",
      rating: "7.1",
      minutes: "70",
      goals: "0",
      assists: "0",
      passes: "42",
      shots: "1 / 0",
      cards: "1Y",
    },
    {
      id: "player-douvikas",
      team: "Como",
      name: "Anastasios Douvikas",
      number: "11",
      position: "FW",
      rating: "6.9",
      minutes: "90",
      goals: "0",
      assists: "0",
      passes: "14",
      shots: "2 / 1",
      cards: "-",
    },
  ],
};

export const officialInterArticles: Article[] = officialInterSeedArticles.map((article) => ({
  slug: article.slug,
  category: article.category,
  title: article.title,
  excerpt: article.excerpt,
  body: article.body,
  readTime: article.readTime,
  publishedAt: formatDisplayDate(article.createdAt),
  relatedSlugs: article.relatedSlugs,
  coverUrl: article.coverUrl,
  imageAlt: article.imageAlt,
  sourceName: article.sourceName,
  sourceUrl: article.sourceUrl,
  sourceLabel: article.sourceLabel,
  sourceRegion: article.sourceRegion,
  editorialStatus: article.editorialStatus,
  featured: article.featured,
  managedBy: article.managedBy,
}));

const featuredMatch = officialInterSeedMatches[0];

export const officialInterDashboard: DashboardSnapshot = {
  ticker: [
    {
      id: "ticker-official",
      label: "Inter.it merangkum sprint akhir musim: Torino, Parma, lalu final Coppa Italia.",
    },
    {
      id: "ticker-ansa",
      label: "ANSA menilai kemenangan besar Inter atas Roma menjaga tekanan gelar tetap hidup.",
    },
    {
      id: "ticker-sky",
      label: "Sky Sport membahas skenario Scudetto Inter di matchday berikutnya.",
    },
    {
      id: "ticker-bola",
      label: "Bola.com menyorot thriller Inter atas Como sebagai penguat posisi puncak.",
    },
    {
      id: "ticker-detik",
      label: "detikSport menjaga sudut pandang Indonesia untuk ritme klasemen Nerazzurri.",
    },
  ],
  myTeams: [readTeamSummary("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"), readTeamSummary("cccccccc-cccc-4ccc-8ccc-cccccccccccc")],
  trends: ["#ForzaInter", "#CoppaItalia", "#TorinoInter"],
  liveMatch: {
    id: featuredMatch.id,
    routeId: String(featuredMatch.apiFixtureId),
    league: featuredMatch.competition,
    gameweek: featuredMatch.gameLabel,
    status: featuredMatch.status,
    elapsed: featuredMatch.status === "LIVE" ? 72 : featuredMatch.status === "FT" ? 90 : null,
    updatedAt: "2026-04-24T09:12:00+07:00",
    startedAt: featuredMatch.matchDate,
    kickoffAt: featuredMatch.matchDate,
    kickoffLabel: formatMatchDateWib(featuredMatch.matchDate),
    homeTeam: readTeamSummary(featuredMatch.homeTeamId),
    awayTeam: readTeamSummary(featuredMatch.awayTeamId),
    homeScore: featuredMatch.homeScore,
    awayScore: featuredMatch.awayScore,
    aggregate: featuredMatch.aggregate ?? "",
    possessionHome: 57,
    venue: featuredMatch.venue,
    prediction: {
      home: 68,
      draw: 14,
      away: 18,
      votes: 9684,
      sourceLabel: "Voting komunitas ICI Cirebon",
      sourceNote: "Persentase prediksi berasal dari voting komunitas internal yang dikurasi lewat cache aplikasi.",
      sourceUrl: null,
    },
    goals: featuredMatch.goals ?? [],
    timeline: (featuredMatch.goals ?? []).map((goal) => ({
      id: goal.id,
      minute: goal.minute,
      team: goal.team,
      player: goal.scorer,
      detail: goal.detail,
      kind: "goal" as const,
      assist: goal.assist ?? null,
    })),
    stats: [
      {
        id: "stat-possession",
        label: "Ball Possession",
        home: "57%",
        away: "43%",
      },
      {
        id: "stat-total-shots",
        label: "Total Shots",
        home: "14",
        away: "10",
      },
      {
        id: "stat-shots-on-goal",
        label: "Shots on Goal",
        home: "7",
        away: "4",
      },
      {
        id: "stat-corner-kicks",
        label: "Corner Kicks",
        home: "6",
        away: "3",
      },
      {
        id: "stat-yellow-cards",
        label: "Yellow Cards",
        home: "0",
        away: "1",
      },
    ],
    lineups: officialInterSeedLineupsByMatchId[featuredMatch.id] ?? [],
    playerStats: officialInterSeedPlayerStatsByMatchId[featuredMatch.id] ?? [],
  },
  articles: officialInterArticles,
  fixtures: officialInterFixtures,
  threads: [],
  leaderboard: [
    { id: "leader-1", name: "Gio", handle: "@gio", points: 1840, streak: "5 beruntun" },
    { id: "leader-2", name: "Lina", handle: "@lina", points: 1765, streak: "3 beruntun" },
    { id: "leader-3", name: "Rafa", handle: "@rafa", points: 1690, streak: "2 beruntun" },
  ],
  profile: {
    id: "profile-demo",
    name: "Suporter Inter",
    username: "nerazzurri",
    handle: "@nerazzurri",
    email: "fan@example.com",
    favoriteTeam: "Inter",
    points: 1285,
    loggedIn: false,
  },
};

export const officialInterProfiles: UserProfile[] = [
  officialInterDashboard.profile,
  {
    id: "profile-gio",
    name: "Gio Bianchi",
    username: "gio",
    handle: "@gio",
    email: "gio@example.com",
    favoriteTeam: "Inter",
    points: 1840,
    loggedIn: true,
  },
];
