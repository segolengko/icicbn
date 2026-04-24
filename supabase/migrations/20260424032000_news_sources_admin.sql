ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS source_name TEXT,
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS source_label TEXT,
  ADD COLUMN IF NOT EXISTS source_region TEXT CHECK (source_region IN ('official', 'italy', 'indonesia')),
  ADD COLUMN IF NOT EXISTS image_alt TEXT,
  ADD COLUMN IF NOT EXISTS editorial_status TEXT DEFAULT 'published' CHECK (editorial_status IN ('draft', 'published', 'archived')),
  ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS managed_by TEXT DEFAULT 'Admin Nerazzurri Hub';

CREATE TABLE IF NOT EXISTS public.news_sources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  base_url TEXT NOT NULL,
  source_label TEXT NOT NULL,
  source_region TEXT NOT NULL CHECK (source_region IN ('official', 'italy', 'indonesia')),
  language TEXT,
  description TEXT,
  trust_note TEXT,
  enabled BOOLEAN DEFAULT true,
  priority INT DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_articles_editorial_status ON public.articles(editorial_status, published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_sources_priority ON public.news_sources(enabled, priority);

ALTER TABLE public.news_sources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read enabled news sources" ON public.news_sources;
CREATE POLICY "Public can read enabled news sources"
ON public.news_sources
FOR SELECT
USING (enabled = true);

INSERT INTO public.news_sources (
  slug,
  name,
  base_url,
  source_label,
  source_region,
  language,
  description,
  trust_note,
  enabled,
  priority
)
VALUES
  (
    'inter-it',
    'Inter.it',
    'https://www.inter.it/en/news',
    'Resmi Inter',
    'official',
    'EN / IT',
    'Sumber resmi klub untuk agenda pertandingan, tiket, dan update tim utama.',
    'Paling aman untuk kabar resmi klub, jadwal, dan pengumuman yang harus presisi.',
    true,
    10
  ),
  (
    'ansa-calcio',
    'ANSA Calcio',
    'https://www.ansa.it/sito/notizie/sport/calcio/calcio.shtml',
    'Italia Tepercaya',
    'italy',
    'IT',
    'Wire service Italia untuk hasil laga, agenda Serie A, dan konteks liga yang lebih netral.',
    'Cocok untuk update hasil, klasemen, dan agenda kompetisi tanpa nada rumor berlebihan.',
    true,
    20
  ),
  (
    'sky-sport-italia',
    'Sky Sport Italia',
    'https://sport.sky.it/calcio/serie-a',
    'Italia Analisis',
    'italy',
    'IT',
    'Coverage pertandingan, skenario klasemen, dan preview matchday Serie A.',
    'Bagus untuk konteks siaran, preview lawan, dan skenario perebutan gelar.',
    true,
    30
  ),
  (
    'bola-com',
    'Bola.com',
    'https://www.bola.com/tag/inter-milan/',
    'Indonesia',
    'indonesia',
    'ID',
    'Ringkasan cepat berbahasa Indonesia untuk hasil laga, pemain, dan momentum klasemen Inter.',
    'Mudah dibaca fan Indonesia dan relatif konsisten untuk update hasil harian.',
    true,
    40
  ),
  (
    'detik-sport',
    'detikSport',
    'https://www.detik.com/tag/inter-milan',
    'Indonesia',
    'indonesia',
    'ID',
    'Feed cepat untuk klasemen, komentar pelatih, dan follow-up berita Inter di Indonesia.',
    'Kuat untuk kecepatan update dan cocok sebagai pembanding narasi dari media Italia.',
    true,
    50
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  base_url = EXCLUDED.base_url,
  source_label = EXCLUDED.source_label,
  source_region = EXCLUDED.source_region,
  language = EXCLUDED.language,
  description = EXCLUDED.description,
  trust_note = EXCLUDED.trust_note,
  enabled = EXCLUDED.enabled,
  priority = EXCLUDED.priority,
  updated_at = now();

INSERT INTO public.articles (
  id,
  author_id,
  team_id,
  title,
  slug,
  body,
  cover_url,
  published,
  created_at,
  source_name,
  source_url,
  source_label,
  source_region,
  image_alt,
  editorial_status,
  featured,
  managed_by
)
VALUES
  (
    '61616161-6161-4616-8616-616161616161',
    NULL,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Inter masuk sprint akhir musim dengan Torino, Parma, dan final Coppa Italia di depan mata',
    'inter-official-final-stretch-fixtures',
    'Halaman resmi Inter untuk rangkaian laga Maret dan April 2026 menegaskan bahwa kalender akhir musim menjadi inti narasi klub: laga tandang ke Torino, lalu San Siro untuk Parma, sambil tetap menatap final Coppa Italia pada 13 Mei.' || E'\n\n' ||
    'Bagi landing page, materi seperti ini paling kuat dijadikan jangkar editorial. Ia resmi, presisi, dan langsung menyambungkan berita, jadwal, serta modul pertandingan tanpa membuat suporter menebak-nebak mana informasi yang final.' || E'\n\n' ||
    'Di produk ini, artikel resmi tetap tampil sebagai prioritas utama. Saat ada sumber eksternal, admin akan memakainya sebagai lapisan konteks tambahan, bukan menggantikan suara resmi klub.',
    NULL,
    true,
    '2026-04-24T09:00:00+07:00',
    'Inter.it',
    'https://www.inter.it/en/news/inters-upcoming-fixtures-schedule-march-april-2026',
    'Resmi Inter',
    'official',
    'Poster editorial untuk agenda akhir musim Inter.',
    'published',
    true,
    'Admin Nerazzurri Hub'
  ),
  (
    '62626262-6262-4626-8626-626262626262',
    NULL,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'ANSA menyorot kemenangan Inter 5-2 atas Roma sebagai dorongan besar menuju akhir musim',
    'ansa-inter-roma-five-two',
    'ANSA memberi sudut pandang yang lebih netral: skor 5-2 atas Roma bukan sekadar pesta gol, tetapi indikator bahwa mesin Inter tetap berjalan kencang saat tekanan musim makin padat.' || E'\n\n' ||
    'Untuk fan hub, sumber seperti ANSA penting sebagai lapisan verifikasi eksternal. Ia membantu admin menyeimbangkan berita resmi klub dengan pembacaan media Italia yang biasanya lebih dingin dan fokus pada implikasi kompetisi.' || E'\n\n' ||
    'Ringkasan seperti ini sebaiknya selalu menaut ke sumber asli. Admin hanya mempublikasikan versi pendeknya di hub agar pembaca tahu konteks, tetapi tetap bisa melanjutkan ke laporan utama dari media asal.',
    NULL,
    true,
    '2026-04-24T08:30:00+07:00',
    'ANSA Calcio',
    'https://www.ansa.it/sito/notizie/sport/calcio/2026/04/05/serie-a-inter-roma-5-2_b5d1fc82-4d22-47c0-99b0-c0e0d91f5e54.html',
    'Italia Tepercaya',
    'italy',
    'Poster editorial untuk sorotan kemenangan besar Inter atas Roma.',
    'published',
    false,
    'Admin Nerazzurri Hub'
  ),
  (
    '63636363-6363-4636-8636-636363636363',
    NULL,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Sky Sport membedah skenario Scudetto Inter dan bagaimana matchday berikutnya bisa mengubah peta',
    'sky-sport-inter-scudetto-scenarios',
    'Sky Sport biasa kuat di sisi skenario: kapan Inter bisa mengunci gelar, hasil apa yang perlu datang dari lawan, dan mengapa satu hasil imbang sekalipun bisa mengubah ritme pekan berikutnya.' || E'\n\n' ||
    'Ringkasan admin di hub ini memanfaatkan pola itu untuk membuat landing page terasa lebih strategis. Fan tidak hanya membaca bahwa Inter menang atau akan bertanding, tetapi juga mengerti dampaknya terhadap jalur juara.' || E'\n\n' ||
    'Dengan kombinasi berita resmi klub dan analisis seperti ini, modul news menjadi lebih bernyawa dan lebih berguna untuk matchday brief di desktop maupun mobile.',
    NULL,
    true,
    '2026-04-24T07:50:00+07:00',
    'Sky Sport Italia',
    'https://sport.sky.it/calcio/serie-a/inter-scudetto-2026-quando-combinazioni',
    'Italia Analisis',
    'italy',
    'Poster editorial untuk analisis skenario Scudetto Inter.',
    'published',
    false,
    'Admin Nerazzurri Hub'
  ),
  (
    '64646464-6464-4646-8646-646464646464',
    NULL,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Bola.com menangkap sisi dramatis kemenangan Inter atas Como dan dampaknya ke puncak klasemen',
    'bola-com-como-thriller',
    'Bola.com menempatkan kemenangan Inter atas Como di jalur yang sangat mudah diterjemahkan untuk fan Indonesia: laga berjalan liar, skor tinggi, dan hasil akhirnya menjaga Inter tetap kokoh di atas.' || E'\n\n' ||
    'Pendekatan seperti ini penting untuk modul news karena membantu landing page tidak terlalu berat ke sisi teknis. Ada pembaca yang datang hanya untuk paham hasil, suasana, dan dampaknya secara cepat.' || E'\n\n' ||
    'Admin di hub ini sebaiknya memakai sumber Indonesia sebagai lapisan distribusi dan keterbacaan, terutama ketika ingin menjangkau pembaca yang tidak selalu mengikuti media Italia atau kanal resmi klub.',
    NULL,
    true,
    '2026-04-23T21:00:00+07:00',
    'Bola.com',
    'https://www.bola.com/dunia/read/6315069/hasil-liga-italia-tadi-malam-kerja-keras-kalahkan-como-inter-milan-kukuh-di-puncak-klasemen',
    'Indonesia',
    'indonesia',
    'Poster editorial untuk sorotan Bola.com atas laga Como vs Inter.',
    'published',
    false,
    'Admin Nerazzurri Hub'
  ),
  (
    '65656565-6565-4656-8656-656565656565',
    NULL,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'detikSport menyorot Inter sebagai tim yang paling siap menjaga jarak di klasemen',
    'detik-inter-title-watch',
    'detikSport biasanya bergerak cepat saat membingkai perubahan klasemen. Untuk Inter, narasi itu cocok dipakai di landing page karena langsung menjawab pertanyaan paling umum pengunjung: seberapa aman posisi tim sekarang.' || E'\n\n' ||
    'Di hub ini, artikel seperti ini berfungsi sebagai jembatan antara halaman pertandingan dan halaman berita. Ia memberi konteks klasemen yang ringkas, tanpa membuat pembaca harus berpindah ke banyak layar lebih dulu.' || E'\n\n' ||
    'Secara editorial, sumber Indonesia seperti detikSport bagus dipakai sebagai pembanding bahasa dan tone. Ia membuat modul news tetap terasa dekat untuk fan lokal, walau sumber resmi dan media Italia tetap menjadi fondasi.',
    NULL,
    true,
    '2026-04-24T06:45:00+07:00',
    'detikSport',
    'https://www.detik.com/tag/inter-milan',
    'Indonesia',
    'indonesia',
    'Poster editorial untuk sorotan detikSport tentang posisi Inter di klasemen.',
    'published',
    false,
    'Admin Nerazzurri Hub'
  )
ON CONFLICT (id) DO UPDATE SET
  team_id = EXCLUDED.team_id,
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  body = EXCLUDED.body,
  published = EXCLUDED.published,
  created_at = EXCLUDED.created_at,
  source_name = EXCLUDED.source_name,
  source_url = EXCLUDED.source_url,
  source_label = EXCLUDED.source_label,
  source_region = EXCLUDED.source_region,
  image_alt = EXCLUDED.image_alt,
  editorial_status = EXCLUDED.editorial_status,
  featured = EXCLUDED.featured,
  managed_by = EXCLUDED.managed_by;
