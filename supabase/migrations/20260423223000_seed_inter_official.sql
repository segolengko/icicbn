-- Seed awal ini memakai referensi editorial dan fixture dari situs resmi Inter:
-- https://www.inter.it/en/matches
-- https://www.inter.it/en/news
-- https://www.inter.it/en/discover-inter
--
-- Catatan:
-- Kolom api_football_id dan api_fixture_id di bawah ini memakai placeholder bootstrap
-- yang konsisten untuk pengembangan lokal sampai mapping upstream API-Football final disambungkan.

insert into public.teams (
  id,
  api_football_id,
  name,
  logo_url,
  country,
  league_id,
  updated_at
)
values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 950001, 'Inter', null, 'Italy', 135, '2026-04-23T09:00:00+07:00'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 950002, 'Como', null, 'Italy', 135, '2026-04-23T09:00:00+07:00'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 950003, 'Torino', null, 'Italy', 135, '2026-04-23T09:00:00+07:00'),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', 950004, 'Parma', null, 'Italy', 135, '2026-04-23T09:00:00+07:00'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 950005, 'Hellas Verona', null, 'Italy', 135, '2026-04-23T09:00:00+07:00'),
  ('ffffffff-ffff-4fff-8fff-ffffffffffff', 950006, 'Bologna', null, 'Italy', 135, '2026-04-23T09:00:00+07:00'),
  ('12121212-1212-4212-8212-121212121212', 950007, 'Lazio', null, 'Italy', 135, '2026-04-23T09:00:00+07:00'),
  ('13131313-1313-4131-8131-131313131313', 950008, 'Atalanta', null, 'Italy', 135, '2026-04-23T09:00:00+07:00')
on conflict (api_football_id) do update
set
  name = excluded.name,
  logo_url = excluded.logo_url,
  country = excluded.country,
  league_id = excluded.league_id,
  updated_at = excluded.updated_at;

insert into public.matches (
  id,
  api_fixture_id,
  home_team_id,
  away_team_id,
  home_score,
  away_score,
  status,
  match_date,
  league_id,
  season,
  updated_at
)
values
  (
    '11111111-1111-4111-8111-111111111111',
    960001,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    3,
    2,
    'FT',
    '2026-04-22T21:00:00+02:00',
    950101,
    2025,
    '2026-04-23T09:00:00+07:00'
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    960002,
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    0,
    0,
    'NS',
    '2026-04-26T16:00:00+02:00',
    135,
    2025,
    '2026-04-23T09:00:00+07:00'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    960003,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    0,
    0,
    'NS',
    '2026-05-03T18:45:00+02:00',
    135,
    2025,
    '2026-04-23T09:00:00+07:00'
  ),
  (
    '44444444-4444-4444-8444-444444444444',
    960004,
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    0,
    0,
    'NS',
    '2026-05-17T13:00:00+02:00',
    135,
    2025,
    '2026-04-23T09:00:00+07:00'
  ),
  (
    '55555555-5555-4555-8555-555555555555',
    960005,
    'ffffffff-ffff-4fff-8fff-ffffffffffff',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    0,
    0,
    'NS',
    '2026-05-24T13:00:00+02:00',
    135,
    2025,
    '2026-04-23T09:00:00+07:00'
  )
on conflict (api_fixture_id) do update
set
  home_team_id = excluded.home_team_id,
  away_team_id = excluded.away_team_id,
  home_score = excluded.home_score,
  away_score = excluded.away_score,
  status = excluded.status,
  match_date = excluded.match_date,
  league_id = excluded.league_id,
  season = excluded.season,
  updated_at = excluded.updated_at;

insert into public.articles (
  id,
  author_id,
  team_id,
  title,
  slug,
  body,
  cover_url,
  published,
  views,
  created_at
)
values
  (
    '61616161-6161-4616-8616-616161616161',
    null,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Inter bangkit lawan Como dan melaju ke final Coppa Italia',
    'inter-comeback-como-coppa-italia-final',
    E'Liputan resmi Inter untuk semifinal kontra Como menggambarkan sebuah kebangkitan dramatis yang menjaga Nerazzurri tetap hidup, baik secara emosi maupun peluang trofi. Inter bangkit dari ketertinggalan dua gol lalu membalikkan laga di fase akhir.\n\nBenang merah paling kuat dari laporan resmi itu adalah pengaruh Hakan Calhanoglu dan percikan penentu dari Petar Sucic. Kombinasi itu mengubah malam yang rumit menjadi tiket menuju partai final.\n\nUntuk fan hub ini, artikel tersebut cocok jadi cerita utama karena menghubungkan hasil, atmosfer stadion, dan momentum menuju jadwal liga berikutnya.',
    null,
    true,
    0,
    '2026-04-23T09:30:00+07:00'
  ),
  (
    '62626262-6262-4626-8626-626262626262',
    null,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Tanggal final Coppa Italia dipastikan pada 13 Mei',
    'coppa-italia-final-may-13',
    E'Alur berita resmi klub sudah memastikan 13 Mei sebagai tanggal final Coppa Italia. Itu memberi suporter satu penanda besar di kalender, sementara pertandingan liga terus membentuk ujung musim.\n\nKanal resmi yang sama juga mengarahkan perhatian fans ke pemberhentian penting berikutnya: tandang ke Torino, menjamu Parma di San Siro, lalu menutup rangkaian melawan Hellas Verona dan Bologna.\n\nDi level produk, seed ini memberi situs satu artikel resmi yang stabil dan langsung terhubung ke daftar jadwal serta fitur prediksi.',
    null,
    true,
    0,
    '2026-04-23T08:10:00+07:00'
  ),
  (
    '63636363-6363-4636-8636-636363636363',
    null,
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Lahir sebagai Internazionale: identitas klub sejak 1908',
    'born-internazionale-since-1908',
    E'Profil resmi klub menggambarkan Inter sebagai tim yang lahir di Milano pada 1908 dan dibangun di atas gagasan keterbukaan terhadap dunia. Identitas internasional itu bukan sekadar narasi sejarah; itu inti cerita klub.\n\nMateri resmi yang sama juga mengaitkan identitas itu dengan daftar prestasi besar, mulai dari gelar liga, piala domestik, trofi Eropa, sampai penghargaan dunia. Ini memberi hub satu artikel pengantar klub yang kuat, menyeimbangkan sejarah dan fan culture masa kini.\n\nMenanam satu artikel budaya klub di samping berita pertandingan membuat halaman depan terasa lebih hidup dan lebih khas Inter.',
    null,
    true,
    0,
    '2026-04-22T15:00:00+07:00'
  )
on conflict (slug) do update
set
  team_id = excluded.team_id,
  title = excluded.title,
  body = excluded.body,
  cover_url = excluded.cover_url,
  published = excluded.published,
  created_at = excluded.created_at;

insert into public.comments (
  id,
  user_id,
  article_id,
  match_id,
  parent_id,
  body,
  created_at
)
values
  (
    '71717171-7171-4717-8717-717171717171',
    null,
    null,
    '11111111-1111-4111-8111-111111111111',
    null,
    'San Siro berubah total setelah gol pertama Calhanoglu. Momentum itu terasa banget buat seluruh tim.',
    '2026-04-23T10:00:00+07:00'
  ),
  (
    '72727272-7272-4727-8727-727272727272',
    null,
    null,
    '11111111-1111-4111-8111-111111111111',
    '71717171-7171-4717-8717-717171717171',
    'Setuju, dan Sucic menutup malam itu dengan momen yang pas banget untuk dijadikan thread utama forum.',
    '2026-04-23T10:05:00+07:00'
  ),
  (
    '73737373-7373-4737-8737-737373737373',
    null,
    null,
    '22222222-2222-4222-8222-222222222222',
    null,
    'Laga lawan Torino jadi ujian penting setelah euforia semifinal. Prediksi saya Inter tetap bisa ambil poin penuh.',
    '2026-04-23T11:00:00+07:00'
  )
on conflict (id) do update
set
  article_id = excluded.article_id,
  match_id = excluded.match_id,
  parent_id = excluded.parent_id,
  body = excluded.body,
  created_at = excluded.created_at;
