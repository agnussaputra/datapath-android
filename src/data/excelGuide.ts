export interface ExcelGuideTopic {
  id: string;
  name: string;
  summary: string;
  retailCase: string;
  syntax: string;
  exampleResult: string;
}

export interface ExcelGuideLevel {
  level: number;
  badge: string;
  title: string;
  subtitle: string;
  topics: ExcelGuideTopic[];
}

export const EXCEL_GUIDE_LEVELS: ExcelGuideLevel[] = [
  {
    level: 1,
    badge: 'LEVEL 1',
    title: 'Dasar & Data Cleaning',
    subtitle: 'Merapikan data mentah toko sebelum dihitung agar rumus & Pivot tidak error.',
    topics: [
      {
        id: 'l1_datatype',
        name: 'Data Type (Teks, Angka, Tanggal, Rupiah)',
        summary: 'Pastikan angka omzet bertipe Number/Currency (rata kanan) dan tanggal bertipe Date agar bisa dijumlahkan & dikelompokkan per bulan.',
        retailCase: 'Harga "72000" yang tersimpan sebagai teks (ada segitiga hijau) membuat SUM() menghasilkan 0.',
        syntax: '=VALUE(E2)  // Ubah teks angka jadi Number\nShortcut Format Rupiah: Ctrl + Shift + 4',
        exampleResult: '"72000" (Teks) → 72.000 (Number siap hitung)',
      },
      {
        id: 'l1_table',
        name: 'Ctrl + T (Excel Table Dinamis)',
        summary: 'Mengubah rentang sel biasa menjadi Tabel Resmi Excel agar rumus otomatis menyalin ke bawah dan Pivot langsung ikut data baru.',
        retailCase: 'Setiap transaksi harian baru ditambahkan di baris bawah, grafik omzet otomatis ikut ter-update.',
        syntax: 'Klik di dalam data → Tekan Ctrl + T → Centang "My table has headers" → OK',
        exampleResult: 'Rentang A1:F500 berubah jadi Table1 dengan filter header & banded rows otomatis.',
      },
      {
        id: 'l1_dedup',
        name: 'Remove Duplicates (Hapus Baris Ganda)',
        summary: 'Menghapus struk atau SKU yang terekam ganda agar total omzet tidak terhitung dua kali (double counting).',
        retailCase: 'Ekspor POS gabungan sering memuat id_struk 1001 muncul 2 kali.',
        syntax: 'Tab Data → Remove Duplicates → Pilih kolom kunci (mis. id_struk) → OK',
        exampleResult: '5.012 baris → 5.000 transaksi unik (12 duplikat dibuang).',
      },
      {
        id: 'l1_trim',
        name: '=TRIM() (Hapus Spasi Berlebih)',
        summary: 'Menghapus spasi di awal, akhir, dan menormalkan spasi ganda di tengah teks menjadi 1 spasi rapi.',
        retailCase: 'Nama produk "  Beras   5kg  " gagal dicocokkan oleh XLOOKUP/SUMIFS.',
        syntax: '=TRIM(A2)',
        exampleResult: '"  Beras   5kg  " → "Beras 5kg"',
      },
      {
        id: 'l1_proper',
        name: '=PROPER() (Rapikan Huruf Kapital)',
        summary: 'Mengubah huruf pertama setiap kata menjadi kapital agar tampilan tabel & label grafik seragam.',
        retailCase: 'Nama produk campuran "daging AYAM 1kg" dan "DAGING ayam 1KG" disamakan formatnya.',
        syntax: '=PROPER(TRIM(A2))',
        exampleResult: '"  daging AYAM 1kg " → "Daging Ayam 1kg"',
      },
      {
        id: 'l1_ttc',
        name: 'Text to Columns (Pecah 1 Kolom Jadi Banyak)',
        summary: 'Memisahkan teks gabungan (mis. kode-cabang atau CSV 1 kolom) berdasarkan pemisah koma, strip, atau spasi.',
        retailCase: 'Kolom "P01-Sembako-Depok" perlu dipecah menjadi 3 kolom: Kode, Kategori, Cabang.',
        syntax: 'Pilih kolom → Tab Data → Text to Columns → Delimited → Pilih pemisah "-" → Finish',
        exampleResult: '"P01-Sembako-Depok" → Col A: P01 | Col B: Sembako | Col C: Depok',
      },
      {
        id: 'l1_flashfill',
        name: 'Flash Fill (Ctrl + E)',
        summary: 'Excel otomatis menebak pola ekstraksi atau penggabungan teks cukup dari 1–2 contoh ketikan manual.',
        retailCase: 'Mengambil nama depan kasir atau kode bulan dari teks kode struk tanpa menulis rumus rumit.',
        syntax: 'Ketik contoh hasil di sel pertama → Pindah ke baris bawah → Tekan Ctrl + E',
        exampleResult: '"INV-2026-12-001" → contoh "2026-12" → seluruh kolom otomatis terisi!',
      },
    ],
  },
  {
    level: 2,
    badge: 'LEVEL 2',
    title: 'Rumus Wajib Data Analyst',
    subtitle: 'Logika bersyarat, rekap multi-kriteria, dan penggabungan antar tabel Master & Transaksi.',
    topics: [
      {
        id: 'l2_if',
        name: '=IF() (Logika Satu Syarat)',
        summary: 'Memberi label berbeda berdasarkan syarat benar (TRUE) atau salah (FALSE).',
        retailCase: 'Menandai transaksi bernilai ≥ Rp150.000 sebagai struk "Besar", lainnya "Reguler".',
        syntax: '=IF(E2>=150000, "Besar", "Reguler")',
        exampleResult: 'Omzet 210.000 → "Besar" | Omzet 95.000 → "Reguler"',
      },
      {
        id: 'l2_nestedif',
        name: 'Nested =IF() / =IFS() (Multi-Segmen)',
        summary: 'Membuat 3 atau lebih kelompok nilai belanja secara bertingkat dari syarat terbesar dulu.',
        retailCase: 'Mengelompokkan struk ke segmen High (≥200rb), Medium (≥100rb), dan Low (<100rb).',
        syntax: '=IF(E2>=200000, "High", IF(E2>=100000, "Medium", "Low"))',
        exampleResult: '210.000 → "High" | 144.000 → "Medium" | 72.000 → "Low"',
      },
      {
        id: 'l2_iferror',
        name: '=IFERROR() (Pelindung Error)',
        summary: 'Mengganti tampilan error (#DIV/0!, #N/A, #VALUE!) menjadi 0 atau teks rapi agar laporan tetap bersih.',
        retailCase: 'Menghitung rata-rata harga (Omzet/Qty) pada barang yang Qty-nya 0 agar tidak muncul #DIV/0!.',
        syntax: '=IFERROR(E9/D9, 0)',
        exampleResult: '0 / 0 → #DIV/0! berubah bersih menjadi 0',
      },
      {
        id: 'l2_sumifs',
        name: '=SUMIFS() (Jumlah Multi-Kriteria)',
        summary: 'Menjumlahkan kolom angka hanya untuk baris yang memenuhi 2 atau lebih syarat sekaligus.',
        retailCase: 'Hitung total Omzet khusus Kategori "Fresh" di Cabang "Depok".',
        syntax: '=SUMIFS(E2:E9, B2:B9, "Fresh", C2:C9, "Depok")',
        exampleResult: '95.000 + 210.000 = 305.000',
      },
      {
        id: 'l2_countifs',
        name: '=COUNTIFS() (Hitung Frekuensi Multi-Syarat)',
        summary: 'Menghitung berapa banyak baris/transaksi yang memenuhi satu atau banyak kriteria.',
        retailCase: 'Hitung jumlah struk Cabang "Depok" yang nilainya ≥ Rp150.000.',
        syntax: '=COUNTIFS(C2:C9, "Depok", E2:E9, ">=150000")',
        exampleResult: '1 transaksi (Daging Ayam 210.000 di Depok)',
      },
      {
        id: 'l2_averageifs',
        name: '=AVERAGEIFS() (Rata-Rata Bersyarat)',
        summary: 'Menghitung rata-rata nilai (mis. Basket Size) khusus kategori atau cabang tertentu.',
        retailCase: 'Cari rata-rata nilai transaksi kategori "Fresh" di Cabang "Depok".',
        syntax: '=AVERAGEIFS(E2:E9, B2:B9, "Fresh", C2:C9, "Depok")',
        exampleResult: '(95.000 + 210.000) ÷ 2 = 152.500',
      },
      {
        id: 'l2_xlookup',
        name: '=XLOOKUP() (Pengganti Modern VLOOKUP)',
        summary: 'Mencari kode SKU di Master Produk lalu menarik Harga/Kategori—bisa cari ke kiri/kanan dan tahan pergeseran kolom.',
        retailCase: 'Menarik kolom Kategori dari sheet Master berdasarkan kode_produk di sheet Transaksi.',
        syntax: '=XLOOKUP(A2, Master!A:A, Master!C:C, "SKU Baru")',
        exampleResult: 'Kode "P03" → "Fresh" (jika tidak ada muncul "SKU Baru")',
      },
      {
        id: 'l2_indexmatch',
        name: '=INDEX() + =MATCH() (Alternatif Universal)',
        summary: 'Kombinasi klasik pengganti XLOOKUP yang jalan di semua versi Excel lama (Excel 2013/2016/2019).',
        retailCase: 'Tarik Harga dari Master!D:D di mana Master!A:A cocok dengan kode di A2.',
        syntax: '=INDEX(Master!D:D, MATCH(A2, Master!A:A, 0))',
        exampleResult: 'MATCH temukan baris ke-4 → INDEX ambil nilai kolom D baris ke-4 (Rp42.000)',
      },
    ],
  },
  {
    level: 3,
    badge: 'LEVEL 3',
    title: 'Analisis & Interaktivitas',
    subtitle: 'Meringkas ribuan transaksi jadi insight visual cepat tanpa menulis rumus panjang.',
    topics: [
      {
        id: 'l3_pivot',
        name: 'Pivot Table (Rekap Cepat)',
        summary: 'Menarik kolom Kategori/Cabang ke Rows dan Omzet ke Values untuk meringkas ribuan transaksi dalam 10 detik.',
        retailCase: 'Membuat rekap Omzet per Cabang + Persentase kontribusi (% of Grand Total) dalam sekali klik.',
        syntax: 'Klik Tabel → Insert → PivotTable → Tarik "Cabang" ke Rows, "Omzet" ke Values (Sum)',
        exampleResult: 'Depok: Rp797.000 (42%) | Bekasi: Rp476.000 (25%) | dst.',
      },
      {
        id: 'l3_chart',
        name: 'Pivot Chart (Visualisasi Tepat)',
        summary: 'Memilih grafik yang tepat: Line Chart untuk tren waktu, Bar Horizontal untuk ranking Top Produk, Column untuk perbandingan cabang.',
        retailCase: 'Hindari Pie Chart jika kategori >5; pakai Bar Horizontal urut dari terbesar ke terkecil.',
        syntax: 'Klik PivotTable → PivotTable Analyze → PivotChart → Pilih Line / Clustered Bar',
        exampleResult: 'Grafik otomatis berubah mengikuti data & filter PivotTable.',
      },
      {
        id: 'l3_slicer',
        name: 'Slicer & Report Connections',
        summary: 'Tombol filter interaktif yang bisa mengendalikan 3–4 grafik sekaligus di halaman dashboard.',
        retailCase: 'Manajer klik tombol "Depok" pada Slicer → semua grafik omzet, produk, & tren langsung menampilkan khusus Depok.',
        syntax: 'Klik Pivot → Insert Slicer (Cabang/Bulan) → Klik kanan Slicer → Report Connections → Centang semua Pivot',
        exampleResult: '1 klik Slicer menyaring seluruh dashboard secara bersamaan.',
      },
      {
        id: 'l3_condfmt',
        name: 'Conditional Formatting (Peringatan Visual)',
        summary: 'Menyorot angka bermasalah secara otomatis memakai warna merah/kuning/hijau atau Data Bars.',
        retailCase: 'Otomatis mewarnai merah sel Stok jika < 20 unit atau Shrinkage > 2,5%.',
        syntax: 'Blok kolom Stok → Home → Conditional Formatting → Highlight Cells Rules → Less Than → 20',
        exampleResult: 'Stok 8 & 12 langsung menyala merah agar segera di-restock.',
      },
      {
        id: 'l3_validation',
        name: 'Data Validation (Dropdown Anti-Typo)',
        summary: 'Membatasi pilihan input pada kolom Kategori/Cabang menggunakan daftar dropdown resmi.',
        retailCase: 'Mencegah kasir/admin mengetik "Depok", "depok ", dan "DPK" secara terpisah.',
        syntax: 'Pilih kolom Cabang → Tab Data → Data Validation → Allow: List → Source: Depok,Bekasi,Tangerang,Jakarta',
        exampleResult: 'Setiap sel memunculkan dropdown konsisten sehingga laporan 100% bersih.',
      },
    ],
  },
  {
    level: 4,
    badge: 'LEVEL 4',
    title: 'Dashboard Retail 1 Halaman',
    subtitle: 'Merakit seluruh angka menjadi karya portofolio siap klik untuk CV, Notion, & LinkedIn.',
    topics: [
      {
        id: 'l4_kpi',
        name: '5 KPI Cards Wajib Retail',
        summary: 'Tempatkan 4–5 kartu angka besar di baris paling atas dashboard agar manajer membaca kesehatan toko dalam 5 detik.',
        retailCase: 'Hubungkan Shape/Card di sheet Dashboard langsung ke sel hasil Pivot (=Pivot!B5) dengan format Rupiah/persen rapi.',
        syntax: 'Omzet          = SUM(Omzet)\nTotal Struk    = COUNTA(id_struk)\nBasket Size    = IFERROR(Omzet / Struk, 0)\nGross Margin % = IFERROR((Omzet - HPP) / Omzet, 0)\nShrinkage %    = IFERROR((StokSistem - StokFisik) / StokSistem, 0)',
        exampleResult: 'KPI Atas: Rp1,89 Jt | 14 Struk | Rp135rb/Struk | Margin 21,4% | Shrinkage 2,1%',
      },
      {
        id: 'l4_layout',
        name: 'Struktur Layout 1 Halaman (Grid Z-Pattern)',
        summary: 'Susun rapi dari atas ke bawah: Judul + Slicer (Kiri/Atas) → Baris KPI Cards → Grafik Tren & Ranking (Tengah) → Tabel Top/Bottom SKU (Bawah).',
        retailCase: 'Matikan Gridlines (View → uncheck Gridlines), pakai latar abu lembut, maksimal 2 warna aksen agar terlihat seperti aplikasi BI.',
        syntax: 'Aturan Desain: 1 warna utama (gelap) + 1 warna aksen (emas/biru) + 1 warna peringatan (merah).',
        exampleResult: 'Dashboard bersih terbaca dalam 1 layar tanpa perlu scroll ke samping.',
      },
      {
        id: 'l4_story',
        name: 'Storytelling Insight Bisnis (Pola 3 Kalimat)',
        summary: 'Jangan cuma pajang grafik—tulis kotak "Temuan & Rekomendasi" langsung di dashboard dengan pola Angka → Penyebab → Aksi.',
        retailCase: 'Membuat rekruter langsung melihat bahwa kamu paham bisnis, bukan sekadar operator rumus Excel.',
        syntax: '1. Temuan : Cabang Depok menyumbang 42% omzet, tapi Shrinkage Fresh naik ke 6%.\n2. Sebab  : 3 SKU Fresh over-order di hari kerja sepi.\n3. Aksi   : Turunkan order harian 20% & terapkan promo bundling sore hari.',
        exampleResult: 'Portofolio siap dipajang di Portfolio Builder → salin ke Notion, LinkedIn, & CV ATS.',
      },
    ],
  },
];
