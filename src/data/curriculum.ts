export type ShiftKey = 'pagi' | 'siang' | 'off' | 'ujian';
export type TabKey = 'home' | 'roadmap' | 'lab' | 'english' | 'ai';
export type ScheduleStatus = 'kerja_shift' | 'kerja_reguler' | 'kuliah' | 'kerja_kuliah' | 'full_belajar';
export { DEFAULT_VOCAB } from './vocabData';
export type { VocabItem, VocabCategory } from './vocabData';

export interface ScheduleProfileInfo {
  id: ScheduleStatus;
  label: string;
  shortLabel: string;
  defaultShift: ShiftKey;
  mentorContext: string;
}

export const SCHEDULE_PROFILES: Record<ScheduleStatus, ScheduleProfileInfo> = {
  kerja_shift: {
    id: 'kerja_shift',
    label: 'Kerja Shift',
    shortLabel: 'Kerja Shift',
    defaultShift: 'pagi',
    mentorContext: 'pekerja dengan jadwal shift yang sedang transisi karier ke Data Analyst',
  },
  kerja_reguler: {
    id: 'kerja_reguler',
    label: 'Kerja Reguler (9–5)',
    shortLabel: 'Kerja 9–5',
    defaultShift: 'pagi',
    mentorContext: 'karyawan jadwal kerja reguler yang belajar Data Analyst di luar jam kerja',
  },
  kuliah: {
    id: 'kuliah',
    label: 'Mahasiswa / Kuliah',
    shortLabel: 'Mahasiswa',
    defaultShift: 'siang',
    mentorContext: 'mahasiswa yang sedang mempersiapkan skill dan portofolio Junior Data Analyst',
  },
  kerja_kuliah: {
    id: 'kerja_kuliah',
    label: 'Kerja + Kuliah',
    shortLabel: 'Kerja & Kuliah',
    defaultShift: 'pagi',
    mentorContext: 'pekerja sekaligus mahasiswa yang membagi waktu untuk belajar Data Analyst',
  },
  full_belajar: {
    id: 'full_belajar',
    label: 'Fokus Belajar Penuh',
    shortLabel: 'Full-Time Study',
    defaultShift: 'off',
    mentorContext: 'pembelajar penuh waktu yang fokus menyelesaikan sprint portofolio Data Analyst',
  },
};

export interface LevelInfo {
  lv: number;
  minXp: number;
  title: string;
}

export interface PhaseInfo {
  id: number;
  code: string;
  title: string;
}

export interface ResourceLink {
  name: string;
  tag: string;
  why: string;
  url: string;
}

export interface WeekItem {
  id: number;
  ph: number;
  skill: string;
  title: string;
  goal: string;
  estHours: string;
  summary: string;
  resources: ResourceLink[];
  tasks: string[];
  deliverable: string;
}

export interface QuizItem {
  cat: string;
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

export interface CheatItem {
  cat: 'Excel' | 'SQL' | 'Metrik Retail';
  title: string;
  desc: string;
  code: string;
}

export const LEVELS: LevelInfo[] = [
  { lv: 1, minXp: 0, title: 'Retail Rookie' },
  { lv: 2, minXp: 150, title: 'Excel Explorer' },
  { lv: 3, minXp: 350, title: 'Formula Builder' },
  { lv: 4, minXp: 600, title: 'SQL Detective' },
  { lv: 5, minXp: 900, title: 'BI Designer' },
  { lv: 6, minXp: 1250, title: 'Portfolio Maker' },
  { lv: 7, minXp: 1650, title: 'Job-Ready Analyst' },
];

export const PHASES: PhaseInfo[] = [
  { id: 1, code: 'BULAN 1 · FASE 1', title: 'Excel Mastery' },
  { id: 2, code: 'BULAN 2 · FASE 2', title: 'SQL Fundamental' },
  { id: 3, code: 'BULAN 3 · FASE 3', title: 'Dashboard & Siap Lamar' },
];

export const SHIFTS: Record<ShiftKey, { lbl: string; slot: string; hour: number; min: number; note: string }> = {
  pagi: { lbl: 'Shift Pagi', slot: '20:00 – 20:45 WIB', hour: 20, min: 0, note: 'Pulang kerja istirahat dulu, lalu tuntaskan 1 langkah misi.' },
  siang: { lbl: 'Shift Siang', slot: '08:30 – 09:30 WIB', hour: 8, min: 30, note: 'Belajar pagi saat pikiran segar sebelum berangkat kerja.' },
  off: { lbl: 'Hari Off', slot: '09:00 – 11:00 WIB', hour: 9, min: 0, note: 'Waktu ideal garap mini-proyek portofolio atau cicil modul Coursera.' },
  ujian: { lbl: 'Ujian', slot: '15 Menit Santai', hour: 20, min: 30, note: 'Prioritaskan ujian kampus; cukup 1 kuis atau 3 flashcard agar streak terjaga.' },
};

export const DAILY_QUESTS = [
  { id: 'q_step', name: 'Selesaikan 1 langkah di Roadmap', xp: 25 },
  { id: 'q_quiz', name: 'Jawab benar 1 kuis kasus di Lab', xp: 25 },
  { id: 'q_vocab', name: 'Hafalkan 1 kosakata Inggris kerja', xp: 15 },
];

export const ROADMAP: WeekItem[] = [
  {
    id: 1, ph: 1, skill: 'Excel',
    title: 'Data Cleaning & Merapikan Data Retail',
    goal: 'Mengubah data mentah penuh duplikat & spasi acak menjadi tabel bersih siap olah.',
    estHours: '5–6 jam',
    summary: 'Membersihkan data mentah (duplikat, spasi berantakan, format tanggal salah) sebelum dianalisis.',
    resources: [
      { name: 'Alex The Analyst — Excel Playlist', tag: 'YouTube', why: 'Tonton bagian Data Cleaning in Excel (±20 menit)', url: 'https://www.youtube.com/@AlexTheAnalyst/playlists' },
      { name: 'Excel Practice Online', tag: 'Web Gratis', why: 'Latihan rumus langsung di browser tanpa install', url: 'https://excel-practice-online.com/' },
      { name: 'Kaggle — Retail Sales Dataset', tag: 'Dataset', why: 'Unduh 1 dataset Superstore / Retail Sales untuk latihan', url: 'https://www.kaggle.com/datasets?search=retail+sales' },
    ],
    tasks: [
      'Unduh 1 file CSV penjualan retail (mis. Superstore) dari Kaggle.',
      'Ubah data jadi Excel Table (Ctrl+T) lalu hapus baris duplikat (Remove Duplicates).',
      'Rapikan nama produk pakai =TRIM() dan =PROPER(), samakan format tanggal & Rupiah.',
    ],
    deliverable: '1 file Excel data retail bersih 100% tanpa duplikat dan tanpa error format.',
  },
  {
    id: 2, ph: 1, skill: 'Excel',
    title: 'Rumus Wajib: IF, SUMIFS & XLOOKUP',
    goal: 'Menghubungkan Master Produk ke Transaksi dan menghitung rekap omzet multi-kriteria otomatis.',
    estHours: '5–6 jam',
    summary: 'Menggabungkan tabel transaksi dengan master produk serta menghitung rekap omzet bersyarat.',
    resources: [
      { name: 'Excel Practice Online — Functions', tag: 'Interaktif', why: 'Latihan XLOOKUP, SUMIFS, dan logika IF di browser', url: 'https://excel-practice-online.com/functions/' },
      { name: 'ExcelIsFun', tag: 'YouTube', why: 'Penjelasan sistematis soal logika rumus spreadsheet', url: 'https://www.youtube.com/@excelisfun' },
    ],
    tasks: [
      'Pisahkan 2 sheet (Transaksi & Master Produk), lalu tarik kolom Harga/Kategori dengan XLOOKUP.',
      'Hitung total penjualan per kategori dan per bulan memakai SUMIFS dan COUNTIFS.',
      'Tambahkan kolom kategori struk ("Besar" vs "Kecil") memakai IF dan bungkus dengan IFERROR.',
    ],
    deliverable: 'Sheet rekap otomatis yang langsung terhitung ulang setiap data baru masuk.',
  },
  {
    id: 3, ph: 1, skill: 'Excel',
    title: 'Pivot Table, Pivot Chart & Slicer',
    goal: 'Meringkas ribuan transaksi toko menjadi 3 grafik interaktif dengan filter 1 klik.',
    estHours: '5–6 jam',
    summary: 'Meringkas ribuan transaksi toko menjadi laporan visual interaktif dalam beberapa klik.',
    resources: [
      { name: 'Alex The Analyst — Pivot Tables', tag: 'YouTube', why: 'Tutorial membuat Pivot Table dan Slicer interaktif', url: 'https://www.youtube.com/@AlexTheAnalyst/playlists' },
      { name: 'Kaggle Learn — Data Visualization', tag: 'Gratis', why: 'Memahami kapan memilih Line Chart vs Bar Chart', url: 'https://www.kaggle.com/learn' },
    ],
    tasks: [
      'Buat 3 Pivot Table: Omzet Bulanan, Top 10 Produk Terlaris, dan Persentase per Kategori.',
      'Tambahkan Pivot Chart (Line untuk tren bulanan, Bar horizontal untuk ranking produk).',
      'Pasang Slicer Cabang/Bulan dan sambungkan ke semua grafik lewat Report Connections.',
    ],
    deliverable: '3 grafik Pivot interaktif yang langsung berubah saat filter Slicer diklik.',
  },
  {
    id: 4, ph: 1, skill: 'Proyek 1',
    title: 'Mini-Proyek 1: Dashboard Retail Excel',
    goal: 'Menyatukan seluruh skill Excel Bulan 1 menjadi karya portofolio pertama siap pamer.',
    estHours: '6 jam',
    summary: 'Gabungkan seluruh skill Bulan 1 menjadi karya portofolio pertama yang siap ditunjukkan ke rekruter.',
    resources: [
      { name: 'Alex The Analyst — Full Excel Project', tag: 'Panduan', why: 'Contoh alur lengkap dari data mentah jadi dashboard 1 halaman', url: 'https://www.youtube.com/@AlexTheAnalyst/playlists' },
      { name: 'Notion Gratis', tag: 'Portofolio', why: 'Siapkan halaman draf untuk memajang hasil proyekmu', url: 'https://www.notion.so/' },
    ],
    tasks: [
      'Rancang 1 halaman Dashboard rapi: 4 kartu KPI di atas (Omzet, Struk, Basket Size, Margin) + 3 grafik.',
      'Tulis 3 temuan bisnis nyata (contoh: kategori penyumbang omzet terbesar dan hari paling sepi).',
      'Ambil tangkapan layar rapi dan unggah file ke Google Drive sebagai Proyek #1.',
    ],
    deliverable: 'PORTOFOLIO #1: Dashboard Penjualan Retail Excel + 3 Insight Bisnis.',
  },
  {
    id: 5, ph: 2, skill: 'SQL',
    title: 'Fondasi SQL: SELECT, WHERE & ORDER BY',
    goal: 'Mengambil, menyaring, dan mengurutkan data transaksi langsung dari database SQL.',
    estHours: '5–6 jam',
    summary: 'Mulai mengambil dan menyaring data langsung dari database — skill inti setiap Data Analyst.',
    resources: [
      { name: 'SQLBolt (Lesson 1–5)', tag: 'Wajib', why: 'Ketik kueri langsung di browser HP/laptop dan cek hasil instan', url: 'https://sqlbolt.com/' },
      { name: 'W3Schools SQL Reference', tag: 'Referensi', why: 'Kamus cepat sintaks SQL lengkap dengan editor uji coba', url: 'https://www.w3schools.com/sql/' },
    ],
    tasks: [
      'Tuntaskan SQLBolt Lesson 1 sampai 5 (SELECT, WHERE, AND/OR, LIKE, LIMIT).',
      'Pahami perbedaan filter angka (=, >, BETWEEN) dan pola teks (LIKE, IN).',
      'Tulis 3 kueri mandiri: 10 transaksi terbesar, barang stok menipis (<20), dan penjualan bulan ini.',
    ],
    deliverable: 'Lulus SQLBolt Lesson 1–5 dan hafal urutan SELECT → FROM → WHERE → ORDER BY → LIMIT.',
  },
  {
    id: 6, ph: 2, skill: 'SQL',
    title: 'Agregasi Bisnis: GROUP BY, HAVING & CASE',
    goal: 'Menghitung total omzet, basket size, dan segmentasi nilai belanja per cabang di SQL.',
    estHours: '5–6 jam',
    summary: 'Menghitung total omzet, rata-rata nilai struk, dan segmentasi pelanggan lewat satu kueri.',
    resources: [
      { name: 'SQLBolt (Lesson 10–11)', tag: 'Interaktif', why: 'Latihan SUM, COUNT, AVG, GROUP BY, dan HAVING', url: 'https://sqlbolt.com/lesson/select_queries_with_aggregates' },
      { name: 'Kaggle Learn — Intro to SQL', tag: 'Sertifikat', why: 'Praktik gratis langsung di database Google BigQuery', url: 'https://www.kaggle.com/learn/intro-to-sql' },
    ],
    tasks: [
      'Selesaikan SQLBolt Lesson 10 dan 11 (Agregasi dan klausa HAVING).',
      'Pahami beda WHERE (filter sebelum GROUP BY) dibanding HAVING (filter setelah GROUP BY).',
      'Latihan membuat kelompok nilai belanja (High/Medium/Low) menggunakan CASE WHEN.',
    ],
    deliverable: 'Mampu menulis kueri omzet & rata-rata basket size per cabang tanpa melihat contekan.',
  },
  {
    id: 7, ph: 2, skill: 'SQL',
    title: 'Menggabungkan Tabel: JOIN & CTE (WITH)',
    goal: 'Menggabungkan banyak tabel transaksi/produk/cabang dan mendeteksi dead stock dengan LEFT JOIN.',
    estHours: '5–6 jam',
    summary: 'Data perusahaan selalu tersebar di banyak tabel (sales, products, stores). JOIN menyatukannya.',
    resources: [
      { name: 'SQLBolt (Lesson 6–8)', tag: 'Interaktif', why: 'Latihan INNER JOIN, LEFT JOIN, dan nilai NULL', url: 'https://sqlbolt.com/lesson/select_queries_with_joins' },
      { name: 'DataLemur — SQL Tutorial', tag: 'Gratis', why: 'Panduan CTE (WITH) dan logika kueri standar interview', url: 'https://datalemur.com/sql-tutorial' },
    ],
    tasks: [
      'Tuntaskan SQLBolt Lesson 6, 7, dan 8 (INNER JOIN, LEFT JOIN, NULL).',
      'Pahami kasus nyata LEFT JOIN: menemukan produk yang sama sekali belum terjual (dead stock).',
      'Tulis 1 kueri terstruktur memakai CTE: WITH rekap AS (...) SELECT ...',
    ],
    deliverable: 'Menguasai penggabungan 2–3 tabel dan struktur CTE yang mudah dibaca.',
  },
  {
    id: 8, ph: 2, skill: 'Proyek 2',
    title: 'Mini-Proyek 2: Analisis Bisnis Retail SQL',
    goal: 'Menyelesaikan 5 soal teknis SQL dan menerbitkan studi kasus analisis bisnis berbasis SQL.',
    estHours: '6 jam',
    summary: 'Uji nyali dengan soal interview sungguhan dan susun 5 kueri bisnis untuk portofolio kedua.',
    resources: [
      { name: 'DataLemur — SQL Questions', tag: 'Interview', why: 'Kerjakan soal level Easy dari perusahaan teknologi', url: 'https://datalemur.com/questions' },
      { name: 'HackerRank — SQL Domain', tag: 'Badge', why: 'Selesaikan minimal 5 soal Easy untuk mengasah kecepatan', url: 'https://www.hackerrank.com/domains/sql' },
    ],
    tasks: [
      'Selesaikan minimal 5 soal SQL level Easy di DataLemur atau HackerRank.',
      'Susun 5 kueri retail: tren bulanan, top 5 produk, produk dead-stock, cabang terbaik, dan kategori penyusutan tertinggi.',
      'Dokumentasikan pertanyaan bisnis, kode SQL, dan kesimpulan di Notion sebagai Proyek #2.',
    ],
    deliverable: 'PORTOFOLIO #2: Studi Kasus Analisis Retail Berbasis SQL (5 Kueri + Insight).',
  },
  {
    id: 9, ph: 3, skill: 'BI Tools',
    title: 'Visualisasi: Looker Studio / Power BI',
    goal: 'Membangun draf dashboard online interaktif yang terhubung ke dataset bersih.',
    estHours: '5–6 jam',
    summary: 'Mengubah data bersih menjadi dashboard web interaktif yang bisa dibuka HRD lewat satu tautan.',
    resources: [
      { name: 'Google Looker Studio', tag: 'Web Gratis', why: 'Ringan 100% di browser, tidak memberatkan laptop dan mudah dibagikan', url: 'https://lookerstudio.google.com/' },
      { name: 'Microsoft Learn — Power BI', tag: 'Resmi', why: 'Modul resmi Power BI bila perangkat mendukung Power BI Desktop', url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi' },
      { name: 'Guy in a Cube', tag: 'YouTube', why: 'Referensi praktik terbaik tata letak dashboard', url: 'https://www.youtube.com/@GuyInACube' },
    ],
    tasks: [
      'Unggah dataset retail bersih ke Google Sheets, lalu hubungkan sebagai sumber data Looker Studio.',
      'Susun 4 Scorecard KPI di bagian atas (Omzet, Total Order, Avg Basket Size, Total Profit).',
      'Tambahkan filter Rentang Tanggal (Date Range) dan Dropdown Kategori/Cabang.',
    ],
    deliverable: 'Draf dashboard online interaktif yang berjalan lancar di browser.',
  },
  {
    id: 10, ph: 3, skill: 'Proyek 3',
    title: 'Mini-Proyek 3: Executive Retail Dashboard',
    goal: 'Memoles dashboard BI agar profesional, terbaca di HP, dan memuat rekomendasi aksi bisnis.',
    estHours: '6 jam',
    summary: 'Poles visualisasi seperti konsultan bisnis dan lengkapi dengan rekomendasi keputusan nyata.',
    resources: [
      { name: 'Looker Studio Gallery', tag: 'Inspirasi', why: 'Pelajari struktur, tipografi, dan hierarki warna dashboard profesional', url: 'https://lookerstudio.google.com/gallery' },
      { name: 'Coursera — Google Data Analytics', tag: 'Sertifikat', why: 'Lanjutkan modul visualisasi saat Financial Aid sudah disetujui', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
    ],
    tasks: [
      'Batasi palet warna (maksimal 2 warna aksen), pastikan setiap angka punya satuan jelas (Rp / %).',
      'Tambahkan ringkasan "Temuan Utama & Rekomendasi Aksi" langsung di halaman dashboard.',
      'Atur akses "Anyone with the link can view" dan uji tampilannya di Chrome HP.',
    ],
    deliverable: 'PORTOFOLIO #3: Link Dashboard Interaktif siap klik untuk CV dan LinkedIn.',
  },
  {
    id: 11, ph: 3, skill: 'Branding',
    title: 'Portofolio Notion, CV ATS & LinkedIn',
    goal: 'Mengemas 3 proyek dan pengalaman lapangan menjadi profil siap rekrut yang kuat.',
    estHours: '5–6 jam',
    summary: 'Mengemas 3 proyek, pengalaman lapangan, dan skill data jadi profil siap rekrut.',
    resources: [
      { name: 'Notion', tag: 'Portofolio', why: 'Gabungkan 3 proyekmu dalam 1 halaman rapi lengkap dengan tautan dashboard', url: 'https://www.notion.so/' },
      { name: 'LinkedIn', tag: 'Karier', why: 'Perbarui headline: Aspiring Data Analyst (Excel, SQL, BI Dashboard)', url: 'https://www.linkedin.com/' },
    ],
    tasks: [
      'Terbitkan 1 halaman Notion Portofolio: Profil singkat, 3 Proyek (Masalah → Tools → Hasil), dan Kontak.',
      'Susun CV ATS 1 halaman (tulis pengalaman dengan angka: kelola X SKU, akurasi stok X%, tekan susut X%).',
      'Perbarui profil LinkedIn dan publikasikan 1 ringkasan singkat proyek dashboard pertamamu.',
    ],
    deliverable: 'Tautan Portofolio Notion publik + CV ATS PDF 1 halaman + Profil LinkedIn aktif.',
  },
  {
    id: 12, ph: 3, skill: 'Lamar Kerja',
    title: 'Simulasi Interview & Sebar Lamaran',
    goal: 'Mulai mengirim lamaran tertarget dan berlatih menjawab studi kasus wawancara.',
    estHours: '5–6 jam',
    summary: 'Tahap akhir Sprint: mulai melamar posisi Junior Data Analyst, Reporting Staff, atau Retail Analyst.',
    resources: [
      { name: 'LinkedIn Jobs', tag: 'Loker', why: 'Cari: Junior Data Analyst, Reporting Analyst, Sales Data Admin, Merchandising Analyst', url: 'https://www.linkedin.com/jobs/' },
      { name: 'DataLemur Blog', tag: 'Persiapan HR', why: 'Latihan menjawab pertanyaan perilaku dan studi kasus bisnis', url: 'https://datalemur.com/blog' },
    ],
    tasks: [
      'Lakukan 3 sesi simulasi interview di tab Mentor (cerita transisi karier + 1 studi kasus data).',
      'Kirim 5–10 lamaran tertarget ke perusahaan retail, FMCG, atau e-commerce.',
      'Catat setiap lamaran di Job Tracker (Perusahaan, Posisi, Tanggal, Status) untuk evaluasi mingguan.',
    ],
    deliverable: '5–10 lamaran terkirim dan siap menghadapi tes teknis serta interview.',
  },
];

export const QUIZ_DATA: QuizItem[] = [
  {
    cat: 'EXCEL',
    q: 'Dari 5.000 baris transaksi toko, kamu ingin menjumlahkan TOTAL OMZET khusus kategori "Fresh" pada bulan "Desember". Rumus paling tepat adalah:',
    opts: ['=VLOOKUP("Fresh", A:D, 4, FALSE)', '=SUMIFS(Omzet, Kategori, "Fresh", Bulan, "Desember")', '=COUNTIF(Kategori, "Fresh")', '=AVERAGE(Omzet)'],
    ans: 1,
    exp: 'SUMIFS dipakai untuk menjumlahkan angka dengan dua kriteria atau lebih sekaligus (Kategori = Fresh DAN Bulan = Desember).',
  },
  {
    cat: 'SQL',
    q: 'Kamu ingin menampilkan kategori produk yang total omzetnya di atas Rp50.000.000 setelah di-GROUP BY. Klausa SQL mana yang wajib digunakan?',
    opts: ['WHERE SUM(sales) > 50000000', 'FILTER BY SUM(sales) > 50000000', 'HAVING SUM(sales) > 50000000', 'ORDER BY SUM(sales) > 50000000'],
    ans: 2,
    exp: 'WHERE menyaring baris mentah sebelum pengelompokan. Untuk menyaring hasil agregasi (SUM, COUNT, AVG), wajib memakai HAVING.',
  },
  {
    cat: 'METRIK RETAIL',
    q: 'Total omzet harian toko Rp24.000.000 dari 300 struk transaksi. Berapa Average Basket Size (rata-rata nilai per struk)?',
    opts: ['Rp60.000', 'Rp80.000', 'Rp120.000', 'Rp72.000'],
    ans: 1,
    exp: 'Basket Size = Total Omzet ÷ Jumlah Struk = Rp24.000.000 ÷ 300 = Rp80.000.',
  },
  {
    cat: 'SQL',
    q: 'Ada tabel "products" (semua produk) dan "sales" (transaksi). Cara menemukan produk yang belum pernah laku (dead stock) adalah:',
    opts: ['INNER JOIN antara products dan sales', 'LEFT JOIN dari products ke sales lalu WHERE sales.product_id IS NULL', 'CROSS JOIN kedua tabel', 'UNION ALL kedua tabel'],
    ans: 1,
    exp: 'LEFT JOIN mempertahankan seluruh produk di tabel kiri. Produk tanpa transaksi akan memiliki nilai NULL di tabel kanan.',
  },
  {
    cat: 'EXCEL',
    q: 'Apa keunggulan utama XLOOKUP dibanding VLOOKUP untuk pekerjaan laporan harian?',
    opts: ['Bisa mencari ke kiri/kanan dan tidak rusak saat ada kolom baru disisipkan', 'VLOOKUP tidak bisa membaca angka desimal', 'XLOOKUP otomatis membuat Pivot Chart', 'VLOOKUP terbatas maksimal 100 baris'],
    ans: 0,
    exp: 'VLOOKUP hanya mencari ke kanan dan nomor indeks kolomnya rentan bergeser jika struktur tabel berubah. XLOOKUP menyelesaikan keduanya.',
  },
  {
    cat: 'METRIK RETAIL',
    q: 'Stok daging tercatat 100 kg di sistem, namun hasil stock opname fisik 94 kg karena susut/rusak. Berapa persentase Shrinkage-nya?',
    opts: ['4%', '6%', '9,4%', '16%'],
    ans: 1,
    exp: 'Shrinkage (%) = ((Stok Sistem - Stok Fisik) ÷ Stok Sistem) × 100% = (6 ÷ 100) × 100% = 6%.',
  },
  {
    cat: 'VISUALISASI',
    q: 'Jenis grafik paling tepat untuk membaca tren penjualan bulanan dari Januari hingga Desember adalah:',
    opts: ['Pie Chart', 'Line Chart', 'Scatter Plot', 'Radar Chart'],
    ans: 1,
    exp: 'Line Chart adalah standar utama untuk data deret waktu (time series) agar pola naik, turun, dan musiman terbaca instan.',
  },
  {
    cat: 'SQL',
    q: 'Urutan penulisan klausa SQL yang benar secara sintaks adalah:',
    opts: ['SELECT → WHERE → FROM → GROUP BY → ORDER BY', 'SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY', 'FROM → SELECT → GROUP BY → WHERE', 'SELECT → FROM → GROUP BY → WHERE → ORDER BY'],
    ans: 1,
    exp: 'Urutan penulisan SQL yang valid selalu: SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT.',
  },
  {
    cat: 'EXCEL',
    q: 'Nama produk di file CSV memiliki spasi ganda acak seperti "  Daging   Sapi  " yang membuat lookup gagal. Fungsi pembersihnya adalah:',
    opts: ['=CLEAN()', '=TRIM()', '=LEFT()', '=LEN()'],
    ans: 1,
    exp: 'TRIM() menghapus spasi berlebih di awal, akhir, dan menormalkan spasi ganda di tengah teks menjadi satu spasi.',
  },
  {
    cat: 'INTERVIEW',
    q: 'Saat HRD bertanya "Mengapa ingin pindah dari operasional retail ke Data Analyst?", jawaban paling meyakinkan adalah:',
    opts: [
      'Ingin kerja di depan laptop saja karena capek berdiri.',
      'Karena gaji bidang data lebih tinggi.',
      'Di retail saya paham langsung masalah stok, shrinkage, dan pola belanja; saya mendalami Excel, SQL, BI, dan membuat 3 proyek retail untuk memecahkan masalah bisnis itu dengan data.',
      'Sekadar ingin mencoba bidang baru.',
    ],
    ans: 2,
    exp: 'Gabungan domain knowledge (paham lapangan bisnis) + bukti teknis nyata (proyek portofolio) membuat kandidat jauh lebih menonjol.',
  },
];

export const CHEATS: CheatItem[] = [
  { cat: 'Excel', title: 'XLOOKUP (Pengganti VLOOKUP)', desc: 'Ambil harga atau kategori dari Master Produk tanpa risiko kolom geser.', code: '=XLOOKUP(A2, Master!A:A, Master!C:C, "Tidak Ditemukan")' },
  { cat: 'Excel', title: 'SUMIFS (Omzet Multi-Kriteria)', desc: 'Hitung total omzet berdasarkan kategori dan cabang secara bersamaan.', code: '=SUMIFS(Sales!E:E, Sales!C:C, "Fresh", Sales!B:B, "Depok")' },
  { cat: 'Excel', title: 'IFERROR untuk Margin Aman', desc: 'Mencegah tampilan error #DIV/0! saat menghitung persentase margin.', code: '=IFERROR((Omzet - HPP) / Omzet, 0)' },
  { cat: 'SQL', title: 'Omzet & Basket Size per Cabang', desc: 'Kueri agregasi inti untuk laporan performa toko.', code: "SELECT cabang,\n  COUNT(DISTINCT id_struk) AS total_trx,\n  SUM(total_harga) AS omzet,\n  ROUND(SUM(total_harga) / COUNT(DISTINCT id_struk), 0) AS basket_size\nFROM transaksi\nWHERE tanggal >= '2026-01-01'\nGROUP BY cabang\nHAVING SUM(total_harga) > 10000000\nORDER BY omzet DESC;" },
  { cat: 'SQL', title: 'Deteksi Produk Dead-Stock (LEFT JOIN)', desc: 'Menemukan SKU di master produk yang nol penjualan.', code: 'SELECT p.kode_produk, p.nama_produk\nFROM produk p\nLEFT JOIN transaksi t ON p.kode_produk = t.kode_produk\nWHERE t.kode_produk IS NULL;' },
  { cat: 'SQL', title: 'Segmentasi Nilai Belanja (CASE WHEN)', desc: 'Mengelompokkan struk ke segmen Low, Medium, dan High.', code: "SELECT id_struk, total_harga,\n  CASE\n    WHEN total_harga >= 250000 THEN 'High'\n    WHEN total_harga >= 100000 THEN 'Medium'\n    ELSE 'Low'\n  END AS segmen\nFROM transaksi;" },
  { cat: 'Metrik Retail', title: 'Rumus KPI Utama Retail Analyst', desc: 'Referensi cepat untuk dashboard dan wawancara user.', code: 'Gross Margin (%) = (Omzet - HPP) / Omzet * 100\nBasket Size      = Total Omzet / Total Struk\nUPT (Unit/Trx)   = Total Qty Terjual / Total Struk\nShrinkage (%)    = (Stok Sistem - Stok Fisik) / Stok Sistem * 100\nYoY Growth (%)   = (Tahun Ini - Tahun Lalu) / Tahun Lalu * 100' },
];

export const INTERVIEWS = [
  {
    q: 'Ceritakan tentang diri kamu',
    a: 'Gunakan alur Sekarang → Pengalaman → Tujuan: "Saat ini saya fokus mendalami analisis data menggunakan Excel, SQL, dan BI dashboard. Dari pengalaman operasional dan proyek yang saya kerjakan, saya terbiasa membaca pola transaksi, stok, dan efisiensi proses. Saya telah menyusun 3 proyek portofolio data untuk siap berkontribusi sebagai Junior Data Analyst."',
  },
  {
    q: 'Belum ada pengalaman kerja Data Analyst, kenapa kami harus memilih kamu?',
    a: 'Tekankan keunggulan domain bisnis: "Selain menguasai Excel, SQL, dan visualisasi data yang saya buktikan lewat portofolio, saya sudah paham realita operasional toko — mulai dari alur barang masuk, penyebab penyusutan, sampai jam puncak pelanggan. Jadi saya bisa menerjemahkan angka menjadi rekomendasi yang benar-benar bisa dijalankan tim lapangan."',
  },
  {
    q: 'Jelaskan 1 proyek data yang paling berkesan (STAR)',
    a: 'Situation: Data transaksi retail masih mentah sehingga manajemen sulit melihat kategori yang kurang efisien. Task: Membangun laporan KPI bulanan yang mudah dipantau. Action: Membersihkan dataset di Excel/SQL lalu merancang dashboard interaktif di Looker Studio. Result: Teridentifikasi 3 kategori penyumbang 60% omzet dan daftar item lambat laku untuk promo clearance.',
  },
];

export const SKRIPSI_IDEAS = [
  {
    title: '01. Market Basket Analysis (Algoritma Apriori)',
    desc: 'Analisis keranjang belanja retail untuk rekomendasi tata letak rak dan promo bundel produk.',
  },
  {
    title: '02. Dashboard BI Pengendalian Shrinkage Produk Segar',
    desc: 'Sistem pemantauan barang susut/kedaluwarsa pada departemen fresh menggunakan Looker Studio / Power BI.',
  },
  {
    title: '03. Segmentasi Pelanggan Retail dengan Model RFM',
    desc: 'Klasterisasi pelanggan berdasarkan Recency, Frequency, dan Monetary untuk program retensi member.',
  },
];
