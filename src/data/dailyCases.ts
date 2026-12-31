export interface DailyStudyCase {
  id: string;
  tag: string;
  title: string;
  scenario: string;
  metrics: { label: string; value: string }[];
  options: string[];
  bestIdx: number;
  analysis: string;
}

export const DAILY_STUDY_CASES: DailyStudyCase[] = [
  {
    id: 'case_margin_promo',
    tag: 'Profitabilitas',
    title: 'Omzet Naik 18%, tapi Laba Kotor Turun',
    scenario:
      'Promo diskon akhir pekan membuat omzet toko melonjak +18%, namun Gross Margin turun dari 24% menjadi 19%. Manajer meminta rekomendasimu dalam 5 menit.',
    metrics: [
      { label: 'Omzet', value: '+18%' },
      { label: 'Gross Margin', value: '24% → 19%' },
      { label: 'Diskon Fresh', value: '30%' },
    ],
    options: [
      'Hentikan semua promo minggu depan agar margin kembali ke 24%.',
      'Pecah margin per kategori & cek apakah diskon hanya memotong produk margin tipis, lalu ubah promo jadi bundling produk margin tinggi.',
      'Naikkan harga semua produk Sembako sebesar 5% secara merata.',
    ],
    bestIdx: 1,
    analysis:
      'Pola pikir Data Analyst: jangan langsung mematikan promo tanpa breakdown. Pisahkan kontribusi margin per kategori (GROUP BY kategori). Biasanya promo besar pada produk low-margin menggerus laba; solusinya adalah bundling dengan produk high-margin atau syarat minimal belanja (naikkan Basket Size).',
  },
  {
    id: 'case_shrinkage_fresh',
    tag: 'Operasional Stok',
    title: 'Shrinkage Produk Fresh Tembus 6,5%',
    scenario:
      'Cabang Bekasi mencatat penyusutan (shrinkage) kategori Fresh sebesar 6,5% minggu ini, padahal batas normal toko maksimal 2,5%. Apa langkah analisis pertamamu?',
    metrics: [
      { label: 'Shrinkage', value: '6,5%' },
      { label: 'Batas Normal', value: '≤ 2,5%' },
      { label: 'Kategori', value: 'Fresh' },
    ],
    options: [
      'Cek TOP 5 SKU penyumbang susut tertinggi, bandingkan rasio order vs penjualan harian, dan cek waktu kedaluwarsa/FIFO.',
      'Potong jatah pembelian semua produk Fresh sebesar 50% mulai besok.',
      'Pindahkan semua produk Fresh ke rak paling belakang toko.',
    ],
    bestIdx: 0,
    analysis:
      'Pola pikir Data Analyst: terapkan prinsip Pareto (80/20). Sering kali 3–5 SKU saja menyumbang >70% shrinkage karena over-ordering atau salah rotasi FIFO. Memotong order 50% secara pukul rata justru memicu out-of-stock pada item terlaris.',
  },
  {
    id: 'case_basket_stagnan',
    tag: 'Basket Size',
    title: 'Jumlah Struk Naik 20%, Nilai per Struk Turun',
    scenario:
      'Lalu lintas pengunjung bertambah dan jumlah transaksi naik 20%, tetapi Average Basket Size turun dari Rp85.000 menjadi Rp68.000.',
    metrics: [
      { label: 'Total Struk', value: '+20%' },
      { label: 'Basket Size', value: 'Rp85k → Rp68k' },
      { label: 'UPT', value: '3,4 → 2,1' },
    ],
    options: [
      'Fokus menaikkan anggaran iklan untuk mendatangkan lebih banyak pengunjung lagi.',
      'Analisis pola keranjang belanja (produk yang sering dibeli bersama) lalu buat promo cross-selling di dekat kasir & paket hemat.',
      'Tetapkan minimal belanja Rp75.000 untuk semua pelanggan.',
    ],
    bestIdx: 1,
    analysis:
      'Pola pikir Data Analyst: perhatikan metrik UPT (Unit per Transaksi) yang ikut turun dari 3,4 ke 2,1. Artinya pelanggan hanya membeli 1–2 item cepat. Solusi berbasis data adalah Market Basket Analysis untuk menempatkan produk komplementer dan membuat paket bundel guna mendorong UPT.',
  },
  {
    id: 'case_dead_stock',
    tag: 'Inventory',
    title: '18 SKU Tidak Terjual Selama 60 Hari',
    scenario:
      'Hasil kueri LEFT JOIN menemukan 18 SKU di gudang tidak mencatat 1 pun transaksi dalam 60 hari terakhir dengan nilai stok mengendap Rp28 juta.',
    metrics: [
      { label: 'Dead Stock', value: '18 SKU' },
      { label: 'Usia Stok', value: '> 60 hari' },
      { label: 'Nilai Modal', value: 'Rp28 Jt' },
    ],
    options: [
      'Biarkan saja sampai suatu hari ada pembeli yang mencari.',
      'Segmentasikan 18 SKU berdasarkan tanggal kedaluwarsa & nilai modal, lalu rancang promo clearance bertahap atau retur supplier.',
      'Hapus 18 SKU tersebut langsung dari tabel master produk database.',
    ],
    bestIdx: 1,
    analysis:
      'Pola pikir Data Analyst: stok mati mengunci arus kas (cashflow). Jangan pernah menghapus master data historis. Kelompokkan SKU berdasarkan risiko kedaluwarsa dan nilai rupiahnya untuk menentukan prioritas clearance sale, bundling, atau negosiasi retur.',
  },
  {
    id: 'case_checkout_peak',
    tag: 'Efisiensi Layanan',
    title: 'Antrean Kasir Mengular Tiap Sabtu Sore',
    scenario:
      'Komplain antrean kasir meningkat tiap akhir pekan, padahal rata-rata transaksi harian terlihat normal. Data apa yang perlu kamu tarik?',
    metrics: [
      { label: 'Komplain', value: 'Sabtu 17–20' },
      { label: 'Kasir Aktif', value: '2 meja' },
      { label: 'Avg Harian', value: 'Normal' },
    ],
    options: [
      'Tambah kasir penuh waktu setiap hari Senin sampai Minggu.',
      'Hitung distribusi transaksi per jam (hourly heatmap) dan bandingkan durasi layanan vs jumlah kasir aktif pada jam puncak.',
      'Tutup sementara promo akhir pekan agar toko lebih sepi.',
    ],
    bestIdx: 1,
    analysis:
      'Pola pikir Data Analyst: rata-rata harian sering menyembunyikan lonjakan ekstrem (peak hour). Dengan analisis per jam (GROUP BY jam & hari), kamu bisa membuktikan kapan bottleneck terjadi dan merekomendasikan penjadwalan ulang shift kasir tanpa membengkakkan biaya gaji.',
  },
  {
    id: 'case_dirty_csv',
    tag: 'Data Quality',
    title: 'Rekap 4 Cabang Gagal Cocok di Excel & SQL',
    scenario:
      'Saat menggabungkan CSV dari 4 cabang, total omzet di Pivot Table terpecah karena nama produk ditulis "Beras 5kg", "  Beras  5kg ", dan "BERAS 5KG".',
    metrics: [
      { label: 'Sumber', value: '4 CSV Cabang' },
      { label: 'Duplikat Nama', value: '37 variasi' },
      { label: 'Join Match', value: '78%' },
    ],
    options: [
      'Rapikan teks secara manual satu per satu di 5.000 baris setiap minggu.',
      'Gunakan kode_produk (SKU ID) sebagai primary key join dan terapkan standarisasi TRIM + PROPER/UPPER di tahap Data Cleaning.',
      'Abaikan variasi nama karena total omzet keseluruhan tetap sama.',
    ],
    bestIdx: 1,
    analysis:
      'Pola pikir Data Analyst: mengandalkan teks bebas untuk relasi tabel sangat rapuh. Gunakan ID unik (kode_produk) untuk JOIN/XLOOKUP, serta otomasi pembersihan teks dengan TRIM() dan penyeragaman kapitalisasi sebelum membuat laporan.',
  },
  {
    id: 'case_yoy_drop',
    tag: 'Analisis Tren',
    title: 'Kategori Minuman Turun 12% YoY di Satu Cabang',
    scenario:
      'Laporan bulanan menunjukkan penjualan kategori Minuman di Cabang Depok turun 12% dibanding tahun lalu, sementara 3 cabang lain naik +6%.',
    metrics: [
      { label: 'Depok YoY', value: '-12%' },
      { label: '3 Cabang Lain', value: '+6%' },
      { label: 'Kategori', value: 'Minuman' },
    ],
    options: [
      'Simpulkan bahwa pelanggan sudah bosan dengan semua produk minuman.',
      'Drill-down data Cabang Depok: cek stok kosong (OOS), perubahan harga, dan hari kejadian penurunan dibanding cabang lain.',
      'Kirim stok minuman 2x lipat lebih banyak ke Cabang Depok.',
    ],
    bestIdx: 1,
    analysis:
      'Pola pikir Data Analyst: jika penurunan hanya terjadi di 1 cabang sementara cabang lain tumbuh, penyebabnya hampir pasti faktor lokal (out-of-stock, chiller rusak, kompetitor baru, atau salah display). Lakukan drill-down ke level SKU & harian sebelum mengambil tindakan.',
  },
];

export function getTodayStudyCase(dateKey: string): DailyStudyCase {
  // Deterministic rotation by date string (YYYY-MM-DD)
  const parts = dateKey.split('-').map(Number);
  const seed = (parts[0] || 2026) * 372 + (parts[1] || 1) * 31 + (parts[2] || 1);
  return DAILY_STUDY_CASES[Math.abs(seed) % DAILY_STUDY_CASES.length];
}
