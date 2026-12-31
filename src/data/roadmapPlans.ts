import { PhaseInfo, ROADMAP, WeekItem } from './curriculum';

export type TargetMonths = 2 | 3 | 4 | 6;

export interface SprintPlanInfo {
  months: TargetMonths;
  weeks: number;
  days: number;
  label: string;
  shortLabel: string;
  badge: string;
  dailyPace: string;
  tasksPerWeek: string;
  estHoursPerWeek: string;
}

export const SPRINT_PLANS: Record<TargetMonths, SprintPlanInfo> = {
  2: {
    months: 2,
    weeks: 8,
    days: 60,
    label: '2 Bulan (Intensif / 8 Minggu)',
    shortLabel: '2 Bln · 8 Mgg',
    badge: 'Intensif',
    dailyPace: '60–90 mnt/hari',
    tasksPerWeek: '4–5 langkah/minggu',
    estHoursPerWeek: '7–9 jam/minggu',
  },
  3: {
    months: 3,
    weeks: 12,
    days: 90,
    label: '3 Bulan (Standar / 12 Minggu)',
    shortLabel: '3 Bln · 12 Mgg',
    badge: 'Standar',
    dailyPace: '45–60 mnt/hari',
    tasksPerWeek: '3 langkah/minggu',
    estHoursPerWeek: '5–6 jam/minggu',
  },
  4: {
    months: 4,
    weeks: 16,
    days: 120,
    label: '4 Bulan (Seimbang — Pekerja Shift / 16 Minggu)',
    shortLabel: '4 Bln · 16 Mgg',
    badge: 'Seimbang',
    dailyPace: '30–45 mnt/hari',
    tasksPerWeek: '2–3 langkah/minggu',
    estHoursPerWeek: '3,5–4,5 jam/minggu',
  },
  6: {
    months: 6,
    weeks: 24,
    days: 180,
    label: '6 Bulan (Santai / 24 Minggu)',
    shortLabel: '6 Bln · 24 Mgg',
    badge: 'Santai',
    dailyPace: '20–30 mnt/hari',
    tasksPerWeek: '1–2 langkah/minggu',
    estHoursPerWeek: '2–3 jam/minggu',
  },
};

export const SPRINT_MONTH_OPTIONS: TargetMonths[] = [2, 3, 4, 6];

const PHASES_16: PhaseInfo[] = [
  { id: 1, code: 'BULAN 1 · MINGGU 1–4', title: 'Excel Dasar–Lanjut' },
  { id: 2, code: 'BULAN 2 · MINGGU 5–8', title: 'Mini-Proyek Excel + SQL Dasar' },
  { id: 3, code: 'BULAN 3 · MINGGU 9–12', title: 'SQL Lanjut + Proyek SQL' },
  { id: 4, code: 'BULAN 4 · MINGGU 13–16', title: 'Looker Studio/Power BI + Portofolio & Lamar Kerja' },
];

const ROADMAP_16: WeekItem[] = [
  // BULAN 1: Excel Dasar–Lanjut
  {
    id: 1, ph: 1, skill: 'Excel Dasar',
    title: 'Data Cleaning & Excel Table (Ctrl+T)',
    goal: 'Mengubah data mentah toko yang kotor menjadi tabel bersih siap analisis tanpa duplikat.',
    estHours: '3,5–4 jam',
    summary: 'Fokus fondasi: tipe data, Ctrl+T, Remove Duplicates, TRIM, PROPER, dan Flash Fill.',
    resources: [
      { name: 'Alex The Analyst — Excel Data Cleaning', tag: 'YouTube', why: 'Panduan membersihkan dataset retail mentah (±20 mnt)', url: 'https://www.youtube.com/@AlexTheAnalyst/playlists' },
      { name: 'Kaggle — Retail Sales Dataset', tag: 'Dataset', why: 'Unduh 1 CSV penjualan retail untuk bahan latihan', url: 'https://www.kaggle.com/datasets?search=retail+sales' },
    ],
    tasks: [
      'Unduh 1 dataset CSV penjualan retail lalu ubah menjadi Excel Table (Ctrl+T) dan hapus duplikat.',
      'Rapikan spasi dan kapitalisasi nama produk memakai =TRIM() dan =PROPER(), lalu samakan format tanggal & Rupiah.',
    ],
    deliverable: '1 sheet data transaksi retail 100% bersih tanpa spasi ganda & tanpa duplikat.',
  },
  {
    id: 2, ph: 1, skill: 'Excel Rumus',
    title: 'Logika & Agregasi: IF, SUMIFS & COUNTIFS',
    goal: 'Mampu membuat tabel rekap otomatis berdasarkan banyak kriteria kategori, cabang, dan periode.',
    estHours: '3,5–4 jam',
    summary: 'Kuasai rumus wajib laporan harian: IF, Nested IF, IFERROR, SUMIFS, COUNTIFS, AVERAGEIFS.',
    resources: [
      { name: 'Excel Practice Online — Functions', tag: 'Interaktif', why: 'Latihan SUMIFS, COUNTIFS, dan IF langsung di browser', url: 'https://excel-practice-online.com/functions/' },
      { name: 'ExcelIsFun', tag: 'YouTube', why: 'Contoh logika rumus terstruktur dari dasar', url: 'https://www.youtube.com/@excelisfun' },
    ],
    tasks: [
      'Buat ringkasan omzet & jumlah transaksi per kategori dan per cabang menggunakan SUMIFS dan COUNTIFS.',
      'Tambahkan kolom segmen nilai struk memakai IF dan bungkus rumus pembagian margin dengan IFERROR.',
      'Selesaikan seluruh 5 latihan interaktif di tab Lab → Excel Lab.',
    ],
    deliverable: 'Sheet rekap KPI bersyarat yang otomatis terhitung ulang saat data bertambah.',
  },
  {
    id: 3, ph: 1, skill: 'Excel Lookup',
    title: 'XLOOKUP, INDEX-MATCH & Data Validation',
    goal: 'Menggabungkan tabel Transaksi dengan Master Produk secara aman tanpa risiko kolom geser.',
    estHours: '3,5–4 jam',
    summary: 'Pelajari lookup modern, alternatif INDEX-MATCH, Conditional Formatting, dan dropdown anti-typo.',
    resources: [
      { name: 'Excel Practice Online — Lookup', tag: 'Interaktif', why: 'Latihan XLOOKUP & INDEX-MATCH gratis di browser', url: 'https://excel-practice-online.com/functions/' },
      { name: 'Microsoft Support — XLOOKUP', tag: 'Resmi', why: 'Referensi sintaks resmi XLOOKUP dan penanganan error', url: 'https://support.microsoft.com/en-us/office/xlookup-function-b7fd680e-6d10-43e6-84f9-88eae8bf5929' },
    ],
    tasks: [
      'Pisahkan sheet Transaksi & Master Produk, lalu tarik Harga/Kategori memakai XLOOKUP (atau INDEX-MATCH).',
      'Tambahkan Conditional Formatting untuk menyorot stok menipis (<20) dan Data Validation dropdown untuk kolom Cabang.',
    ],
    deliverable: 'Workbook 2-sheet terhubung otomatis dengan validasi input dan peringatan warna stok.',
  },
  {
    id: 4, ph: 1, skill: 'Excel Pivot',
    title: 'Pivot Table, Pivot Chart & Slicer',
    goal: 'Meringkas ribuan transaksi retail menjadi grafik interaktif yang dapat difilter dalam 1 klik.',
    estHours: '4 jam',
    summary: 'Rakit 3 Pivot Table inti, pilih jenis grafik yang tepat, dan hubungkan Slicer ke semua grafik.',
    resources: [
      { name: 'Alex The Analyst — Pivot Tables', tag: 'YouTube', why: 'Alur lengkap Pivot Table, Pivot Chart, dan Slicer', url: 'https://www.youtube.com/@AlexTheAnalyst/playlists' },
      { name: 'Kaggle Learn — Data Visualization', tag: 'Gratis', why: 'Kapan memakai Line Chart vs Bar Chart vs Column Chart', url: 'https://www.kaggle.com/learn' },
    ],
    tasks: [
      'Buat 3 Pivot Table: Tren Omzet Bulanan, Top 10 Produk Terlaris, dan Kontribusi (%) per Kategori.',
      'Pasang Pivot Chart + Slicer Cabang/Bulan lalu hubungkan semuanya lewat Report Connections.',
    ],
    deliverable: '3 grafik Pivot interaktif yang sinkron penuh saat tombol Slicer diklik.',
  },

  // BULAN 2: Mini-Proyek Excel + SQL Dasar
  {
    id: 5, ph: 2, skill: 'Proyek 1',
    title: 'Mini-Proyek 1: Dashboard Retail Excel',
    goal: 'Menyatukan seluruh skill Excel Bulan 1 menjadi 1 halaman dashboard eksekutif siap pamer.',
    estHours: '4–5 jam',
    summary: 'Susun 4–5 KPI Card di atas, grafik di tengah, dan matikan gridlines agar rapi seperti aplikasi BI.',
    resources: [
      { name: 'Alex The Analyst — Full Excel Project', tag: 'Panduan', why: 'Contoh menyusun layout dashboard 1 halaman yang bersih', url: 'https://www.youtube.com/@AlexTheAnalyst/playlists' },
    ],
    tasks: [
      'Rancang 1 halaman Dashboard Excel: 4 KPI Cards (Omzet, Struk, Basket Size, Margin) + 3 Pivot Chart + Slicer.',
      'Rapikan warna (maksimal 2 warna aksen), format Rupiah/persen, dan uji seluruh filter Slicer.',
    ],
    deliverable: 'PORTOFOLIO #1 (Draft): File Dashboard Penjualan Retail Excel 1 halaman.',
  },
  {
    id: 6, ph: 2, skill: 'Storytelling',
    title: 'Insight Bisnis & Dokumentasi Proyek #1',
    goal: 'Mengubah angka dashboard menjadi 3 rekomendasi bisnis nyata dan mempublikasikan Proyek #1.',
    estHours: '3–4 jam',
    summary: 'Latih storytelling bisnis dengan pola Temuan → Penyebab → Rekomendasi, lalu susun di Portfolio Builder.',
    resources: [
      { name: 'Notion Gratis', tag: 'Portofolio', why: 'Buat halaman portofolio publik untuk memajang proyek pertamamu', url: 'https://www.notion.so/' },
    ],
    tasks: [
      'Tulis 3 insight bisnis konkret + rekomendasi aksi dari Dashboard Excel menggunakan Portfolio Builder di tab Lab.',
      'Ambil tangkapan layar rapi, unggah file ke Google Drive, dan simpan versi rapi di Notion sebagai Proyek #1.',
    ],
    deliverable: 'PORTOFOLIO #1 SELESAI: Dashboard Excel + 3 Insight Bisnis siap salin ke CV & LinkedIn.',
  },
  {
    id: 7, ph: 2, skill: 'SQL Dasar',
    title: 'Fondasi SQL: SELECT, WHERE & ORDER BY',
    goal: 'Mengambil, menyaring, dan mengurutkan data transaksi langsung dari tabel database SQL.',
    estHours: '3,5–4 jam',
    summary: 'Mulai praktik SQL dari nol: SELECT, FROM, WHERE, AND/OR, LIKE, ORDER BY, dan LIMIT.',
    resources: [
      { name: 'SQLBolt (Lesson 1–5)', tag: 'Wajib', why: 'Latihan interaktif SELECT, WHERE, dan ORDER BY di browser', url: 'https://sqlbolt.com/' },
      { name: 'W3Schools SQL Reference', tag: 'Referensi', why: 'Kamus sintaks SQL cepat dengan contoh langsung', url: 'https://www.w3schools.com/sql/' },
    ],
    tasks: [
      'Tuntaskan SQLBolt Lesson 1 sampai 5.',
      'Selesaikan Tantangan #1 (Stok Menipis) dan #2 (Transaksi Besar) di tab Lab → SQL Lab.',
    ],
    deliverable: 'Hafal urutan SELECT → FROM → WHERE → ORDER BY → LIMIT & lulus 2 tantangan SQL Lab.',
  },
  {
    id: 8, ph: 2, skill: 'SQL Agregasi',
    title: 'Agregasi Bisnis: GROUP BY, HAVING & CASE',
    goal: 'Menghitung rekap omzet per cabang/kategori dan membuat segmentasi belanja lewat SQL.',
    estHours: '4 jam',
    summary: 'Pahami fungsi SUM, COUNT, AVG, beda WHERE vs HAVING, serta klasifikasi CASE WHEN.',
    resources: [
      { name: 'SQLBolt (Lesson 10–11)', tag: 'Interaktif', why: 'Praktik agregasi GROUP BY dan filter HAVING', url: 'https://sqlbolt.com/lesson/select_queries_with_aggregates' },
      { name: 'Kaggle Learn — Intro to SQL', tag: 'Sertifikat', why: 'Latihan SQL gratis dengan dataset nyata', url: 'https://www.kaggle.com/learn/intro-to-sql' },
    ],
    tasks: [
      'Selesaikan SQLBolt Lesson 10 dan 11 (Agregasi & HAVING).',
      'Tuntaskan Tantangan #3 (Omzet per Cabang) dan #4 (HAVING > Rp500.000) di SQL Lab.',
    ],
    deliverable: 'Mampu menulis kueri omzet, jumlah struk, dan filter HAVING tanpa melihat contekan.',
  },

  // BULAN 3: SQL Lanjut + Proyek SQL
  {
    id: 9, ph: 3, skill: 'SQL Join',
    title: 'Relasi Tabel: INNER JOIN, LEFT JOIN & NULL',
    goal: 'Menggabungkan tabel transaksi, produk, dan cabang serta mendeteksi produk dead stock.',
    estHours: '4 jam',
    summary: 'Pahami Primary Key, Foreign Key, INNER JOIN, LEFT JOIN, dan penanganan nilai NULL.',
    resources: [
      { name: 'SQLBolt (Lesson 6–8)', tag: 'Interaktif', why: 'Latihan penggabungan banyak tabel dan nilai NULL', url: 'https://sqlbolt.com/lesson/select_queries_with_joins' },
    ],
    tasks: [
      'Tuntaskan SQLBolt Lesson 6, 7, dan 8.',
      'Selesaikan Tantangan #5 (Deteksi Dead Stock) dan #6 (Top 3 Produk Terlaris) di SQL Lab.',
    ],
    deliverable: '6/6 tantangan SQL Lab tuntas & menguasai pola LEFT JOIN + IS NULL.',
  },
  {
    id: 10, ph: 3, skill: 'SQL Lanjut',
    title: 'CTE (WITH), Subquery & Data Cleaning SQL',
    goal: 'Menyusun kueri analisis multi-tahap yang rapi dibaca dengan CTE (WITH) dan COALESCE.',
    estHours: '4 jam',
    summary: 'Pecah kueri rumit menjadi langkah bersih memakai CTE, CASE WHEN, dan fungsi pembersih teks SQL.',
    resources: [
      { name: 'DataLemur — SQL Tutorial', tag: 'Gratis', why: 'Panduan praktis CTE (WITH) dan pola kueri interview', url: 'https://datalemur.com/sql-tutorial' },
    ],
    tasks: [
      'Pelajari struktur CTE: WITH rekap AS (...) SELECT ... lalu praktikkan di editor SQL Lab.',
      'Tulis kueri segmentasi struk (High/Medium/Low) menggunakan CASE WHEN dan hitung jumlah tiap segmen.',
    ],
    deliverable: 'Mampu menulis kueri CTE 2 tahap + CASE WHEN yang bersih dan terstruktur.',
  },
  {
    id: 11, ph: 3, skill: 'SQL Drill',
    title: 'Latihan Soal SQL Interview (Easy–Medium)',
    goal: 'Membangun kecepatan dan ketenangan saat menghadapi tes teknis SQL dari perusahaan.',
    estHours: '4 jam',
    summary: 'Uji kemampuan lewat soal bisnis nyata di DataLemur dan HackerRank.',
    resources: [
      { name: 'DataLemur — SQL Questions', tag: 'Interview', why: 'Kumpulan soal SQL asli dari wawancara perusahaan teknologi', url: 'https://datalemur.com/questions' },
      { name: 'HackerRank — SQL Domain', tag: 'Badge', why: 'Latihan soal SQL berjenjang dari Easy ke Medium', url: 'https://www.hackerrank.com/domains/sql' },
    ],
    tasks: [
      'Selesaikan minimal 5 soal Easy di DataLemur atau HackerRank.',
      'Catat 3 pola kesalahan yang paling sering terjadi lalu ulangi kuerinya tanpa bantuan.',
    ],
    deliverable: 'Lulus minimal 5 soal teknis SQL online dan siap menghadapi tes live-coding dasar.',
  },
  {
    id: 12, ph: 3, skill: 'Proyek 2',
    title: 'Mini-Proyek 2: Studi Kasus Analisis Retail SQL',
    goal: 'Menghasilkan studi kasus analisis bisnis berbasis 5 kueri SQL beserta insight strategis.',
    estHours: '4–5 jam',
    summary: 'Dokumentasikan 5 pertanyaan bisnis retail, kueri SQL, tabel hasil, dan rekomendasi bisnis.',
    resources: [
      { name: 'Notion', tag: 'Portofolio', why: 'Susun halaman studi kasus SQL lengkap dengan blok kode rapi', url: 'https://www.notion.so/' },
    ],
    tasks: [
      'Susun 5 kueri bisnis retail: omzet per cabang, top kategori, dead stock, produk terlaris, dan segmen transaksi.',
      'Rangkum hasilnya di Portfolio Builder lalu terbitkan sebagai Proyek #2 di halaman Notion.',
    ],
    deliverable: 'PORTOFOLIO #2 SELESAI: Studi Kasus Analisis Bisnis Retail Berbasis SQL (5 Kueri + Insight).',
  },

  // BULAN 4: Looker Studio/Power BI + Portofolio & Lamar Kerja
  {
    id: 13, ph: 4, skill: 'BI Tools',
    title: 'Visualisasi Dasar Looker Studio / Power BI',
    goal: 'Menghubungkan dataset bersih ke alat BI untuk membangun laporan web interaktif.',
    estHours: '4 jam',
    summary: 'Pilih Looker Studio (ringan di browser) atau Power BI Desktop, lalu buat 4 Scorecard KPI & filter.',
    resources: [
      { name: 'Google Looker Studio', tag: 'Web Gratis', why: 'Ringan 100% di browser, gratis, dan mudah dibagikan lewat tautan', url: 'https://lookerstudio.google.com/' },
      { name: 'Microsoft Learn — Power BI', tag: 'Resmi', why: 'Modul belajar Power BI bila perangkat mendukung Desktop', url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi' },
    ],
    tasks: [
      'Unggah dataset retail bersih ke Google Sheets lalu hubungkan ke Looker Studio (atau impor ke Power BI).',
      'Pasang 4 Scorecard KPI utama, 2 grafik utama, serta filter Rentang Tanggal & Dropdown Cabang.',
    ],
    deliverable: 'Draf dashboard BI interaktif yang dapat difilter secara real-time.',
  },
  {
    id: 14, ph: 4, skill: 'Proyek 3',
    title: 'Mini-Proyek 3: Executive Retail Dashboard',
    goal: 'Memoles dashboard BI menjadi karya portofolio utama yang ramah dibaca HRD di HP & laptop.',
    estHours: '4–5 jam',
    summary: 'Perbaiki hierarki visual, satuan angka, kotak ringkasan rekomendasi, dan atur tautan publik.',
    resources: [
      { name: 'Looker Studio Gallery', tag: 'Inspirasi', why: 'Contoh tata letak, warna, dan tipografi dashboard profesional', url: 'https://lookerstudio.google.com/gallery' },
      { name: 'Guy in a Cube', tag: 'YouTube', why: 'Tips desain dashboard BI agar langsung dipahami eksekutif', url: 'https://www.youtube.com/@GuyInACube' },
    ],
    tasks: [
      'Batasi palet warna (maks. 2 warna aksen), pastikan satuan Rp/% jelas, dan tulis kotak "Temuan & Rekomendasi".',
      'Atur akses "Anyone with the link can view", uji di Chrome HP, dan dokumentasikan di Portfolio Builder.',
    ],
    deliverable: 'PORTOFOLIO #3 SELESAI: Tautan Executive Dashboard Online siap klik di CV & LinkedIn.',
  },
  {
    id: 15, ph: 4, skill: 'Branding',
    title: 'Portofolio Notion, CV ATS & Optimasi LinkedIn',
    goal: 'Mengemas 3 proyek portofolio dan pengalaman lapangan menjadi profil yang menarik perhatian HRD.',
    estHours: '4 jam',
    summary: 'Satukan 3 proyek di Notion, susun CV ATS 1 halaman berbasis angka, dan perbarui profil LinkedIn.',
    resources: [
      { name: 'LinkedIn', tag: 'Karier', why: 'Perbarui headline, bagian Featured (link portofolio), dan unggah 1 studi kasus', url: 'https://www.linkedin.com/' },
    ],
    tasks: [
      'Salin ringkasan 3 proyek dari Portfolio Builder ke 1 halaman Notion Portofolio & CV ATS 1 halaman.',
      'Perbarui profil LinkedIn dan publikasikan 1 unggahan cerita studi kasus dashboard pertamamu.',
    ],
    deliverable: 'Link Notion Portofolio publik + CV ATS PDF 1 halaman + Profil LinkedIn siap rekrut.',
  },
  {
    id: 16, ph: 4, skill: 'Lamar Kerja',
    title: 'Simulasi Interview & Sebar Lamaran Terukur',
    goal: 'Mulai melamar secara terarah dan terbiasa menjawab pertanyaan HRD maupun studi kasus user.',
    estHours: '4 jam',
    summary: 'Latihan simulasi interview STAR, sebar 5–10 lamaran tertarget, dan pantau progres di Job Tracker.',
    resources: [
      { name: 'LinkedIn Jobs', tag: 'Loker', why: 'Cari: Junior Data Analyst, Reporting Analyst, Sales Data Admin, Retail Analyst', url: 'https://www.linkedin.com/jobs/' },
      { name: 'DataLemur Blog', tag: 'Persiapan HR', why: 'Panduan menjawab pertanyaan perilaku dan studi kasus bisnis', url: 'https://datalemur.com/blog' },
    ],
    tasks: [
      'Lakukan 3 sesi simulasi interview di tab Mentor + tuntaskan Kuis Cepat Inggris di tab Inggris.',
      'Kirim 5–10 lamaran tertarget lalu catat seluruhnya di tab Lab → Karier → Job Tracker.',
    ],
    deliverable: '5–10 lamaran aktif tercatat di Job Tracker dan siap menghadapi tes teknis serta interview.',
  },
];

export function getRoadmapConfig(targetMonths: TargetMonths): {
  plan: SprintPlanInfo;
  phases: PhaseInfo[];
  weeks: WeekItem[];
} {
  const plan = SPRINT_PLANS[targetMonths] || SPRINT_PLANS[3];

  if (targetMonths === 4) {
    return { plan, phases: PHASES_16, weeks: ROADMAP_16 };
  }

  if (targetMonths === 2) {
    // 8 intensive weeks across 2 monthly phases (pairing select weeks for fast-track pace)
    const phases8: PhaseInfo[] = [
      { id: 1, code: 'BULAN 1 · MINGGU 1–4', title: 'Excel Mastery & SQL Dasar (Intensif)' },
      { id: 2, code: 'BULAN 2 · MINGGU 5–8', title: 'SQL Lanjut, BI Dashboard & Siap Lamar' },
    ];
    const pairs: [number, number | null, number][] = [
      [0, 1, 1],   // W1: Cleaning + Rumus Wajib
      [2, 3, 1],   // W2: Pivot + Proyek 1 Excel
      [4, null, 1],// W3: SQL Fondasi
      [5, null, 1],// W4: SQL Agregasi
      [6, 7, 2],   // W5: SQL JOIN/CTE + Proyek 2 SQL
      [8, 9, 2],   // W6: BI Tools + Proyek 3 Dashboard
      [10, null, 2],// W7: Portofolio, CV ATS & LinkedIn
      [11, null, 2],// W8: Interview & Sebar Lamaran
    ];
    const weeks8: WeekItem[] = pairs.map(([aIdx, bIdx, ph], idx) => {
      const a = ROADMAP[aIdx];
      const b = bIdx !== null ? ROADMAP[bIdx] : null;
      if (!b) {
        return { ...a, id: idx + 1, ph, estHours: '7–8 jam' };
      }
      return {
        id: idx + 1,
        ph,
        skill: `${a.skill} + ${b.skill}`,
        title: `${a.title.split(':')[0]} & ${b.title}`,
        goal: `${a.goal} Lalu lanjutkan hingga ${b.goal.charAt(0).toLowerCase()}${b.goal.slice(1)}`,
        estHours: '8–9 jam',
        summary: `${a.summary} Dilanjutkan langsung ke ${b.summary}`,
        resources: [...a.resources.slice(0, 2), ...b.resources.slice(0, 2)],
        tasks: [...a.tasks.slice(0, 2), ...b.tasks.slice(0, 2)],
        deliverable: b.deliverable,
      };
    });
    return { plan, phases: phases8, weeks: weeks8 };
  }

  if (targetMonths === 6) {
    // 24 relaxed weeks across 6 monthly phases (each of 12 weeks split into Part A Konsep & Part B Praktik)
    const phases24: PhaseInfo[] = [
      { id: 1, code: 'BULAN 1 · MINGGU 1–4', title: 'Excel Dasar & Rumus Inti' },
      { id: 2, code: 'BULAN 2 · MINGGU 5–8', title: 'Pivot & Mini-Proyek Excel' },
      { id: 3, code: 'BULAN 3 · MINGGU 9–12', title: 'Fondasi & Agregasi SQL' },
      { id: 4, code: 'BULAN 4 · MINGGU 13–16', title: 'SQL JOIN, CTE & Proyek SQL' },
      { id: 5, code: 'BULAN 5 · MINGGU 17–20', title: 'BI Tools & Dashboard Eksekutif' },
      { id: 6, code: 'BULAN 6 · MINGGU 21–24', title: 'Portofolio, CV & Lamar Kerja' },
    ];
    const weeks24: WeekItem[] = [];
    ROADMAP.forEach((w, idx) => {
      const ph = Math.floor(idx / 2) + 1;
      const firstTasks = w.tasks.slice(0, 1);
      const restTasks = w.tasks.slice(1);
      weeks24.push({
        id: idx * 2 + 1,
        ph,
        skill: `${w.skill} (A)`,
        title: `${w.title} — Konsep & Persiapan`,
        goal: `Pahami konsep inti: ${w.goal}`,
        estHours: '2–2,5 jam',
        summary: `${w.summary} Mulai pelan dari pemahaman materi dan langkah pertama.`,
        resources: w.resources,
        tasks: firstTasks.length ? firstTasks : [w.tasks[0]],
        deliverable: `Catatan pemahaman & fondasi awal untuk ${w.title}.`,
      });
      weeks24.push({
        id: idx * 2 + 2,
        ph,
        skill: `${w.skill} (B)`,
        title: `${w.title} — Praktik & Output`,
        goal: `Eksekusi praktik langsung hingga menghasilkan output nyata.`,
        estHours: '2,5–3 jam',
        summary: `Selesaikan langkah praktik lanjutan agar output minggu ini benar-benar tuntas.`,
        resources: w.resources,
        tasks: restTasks.length ? restTasks : [w.tasks[w.tasks.length - 1]],
        deliverable: w.deliverable,
      });
    });
    return { plan, phases: phases24, weeks: weeks24 };
  }

  // Default: 3 Bulan / 12 Minggu (Standar)
  const phases12: PhaseInfo[] = [
    { id: 1, code: 'BULAN 1 · MINGGU 1–4', title: 'Excel Mastery' },
    { id: 2, code: 'BULAN 2 · MINGGU 5–8', title: 'SQL Fundamental' },
    { id: 3, code: 'BULAN 3 · MINGGU 9–12', title: 'Dashboard & Siap Lamar' },
  ];
  return { plan, phases: phases12, weeks: ROADMAP };
}
