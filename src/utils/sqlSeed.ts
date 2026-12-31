export const RETAIL_SCHEMA_SQL = `
CREATE TABLE cabang (
  id_cabang INTEGER PRIMARY KEY,
  nama_cabang TEXT NOT NULL,
  kota TEXT NOT NULL,
  manager TEXT NOT NULL
);

CREATE TABLE produk (
  kode_produk TEXT PRIMARY KEY,
  nama_produk TEXT NOT NULL,
  kategori TEXT NOT NULL,
  harga INTEGER NOT NULL,
  stok INTEGER NOT NULL
);

CREATE TABLE transaksi (
  id_struk INTEGER PRIMARY KEY,
  tanggal TEXT NOT NULL,
  id_cabang INTEGER NOT NULL,
  kode_produk TEXT NOT NULL,
  qty INTEGER NOT NULL,
  total_harga INTEGER NOT NULL,
  FOREIGN KEY (id_cabang) REFERENCES cabang(id_cabang),
  FOREIGN KEY (kode_produk) REFERENCES produk(kode_produk)
);

INSERT INTO cabang (id_cabang, nama_cabang, kota, manager) VALUES
  (1, 'Depok Margonda', 'Depok', 'Raka'),
  (2, 'Bekasi Galaxy', 'Bekasi', 'Sinta'),
  (3, 'Tangerang BSD', 'Tangerang', 'Budi'),
  (4, 'Jakarta Selatan', 'Jakarta', 'Dina');

INSERT INTO produk (kode_produk, nama_produk, kategori, harga, stok) VALUES
  ('P01', 'Beras Premium 5kg', 'Sembako', 72000, 45),
  ('P02', 'Minyak Goreng 2L', 'Sembako', 36000, 18),
  ('P03', 'Susu UHT 1L', 'Fresh', 19000, 12),
  ('P04', 'Daging Ayam 1kg', 'Fresh', 42000, 8),
  ('P05', 'Kopi Sachet Pack', 'Minuman', 24000, 60),
  ('P06', 'Teh Botol 450ml', 'Minuman', 8000, 90),
  ('P07', 'Sabun Cair 450ml', 'Home Care', 28000, 25),
  ('P08', 'Keju Cheddar 165g', 'Fresh', 26000, 15);

INSERT INTO transaksi (id_struk, tanggal, id_cabang, kode_produk, qty, total_harga) VALUES
  (1001, '2026-12-01', 1, 'P01', 3, 216000),
  (1002, '2026-12-01', 1, 'P03', 5, 95000),
  (1003, '2026-12-02', 2, 'P02', 4, 144000),
  (1004, '2026-12-02', 2, 'P04', 4, 168000),
  (1005, '2026-12-03', 3, 'P05', 6, 144000),
  (1006, '2026-12-03', 1, 'P04', 5, 210000),
  (1007, '2026-12-04', 4, 'P01', 2, 144000),
  (1008, '2026-12-04', 4, 'P06', 12, 96000),
  (1009, '2026-12-05', 2, 'P07', 3, 84000),
  (1010, '2026-12-05', 1, 'P02', 5, 180000),
  (1011, '2026-12-06', 3, 'P03', 6, 114000),
  (1012, '2026-12-07', 4, 'P04', 3, 126000),
  (1013, '2026-12-08', 2, 'P06', 10, 80000),
  (1014, '2026-12-09', 1, 'P05', 4, 96000);
`;

export const RETAIL_TABLES_META = [
  {
    name: 'produk',
    cols: ['kode_produk', 'nama_produk', 'kategori', 'harga', 'stok'],
    desc: 'Master 8 SKU retail (termasuk P08 Keju sebagai dead stock).',
  },
  {
    name: 'transaksi',
    cols: ['id_struk', 'tanggal', 'id_cabang', 'kode_produk', 'qty', 'total_harga'],
    desc: '14 baris penjualan lintas cabang & produk.',
  },
  {
    name: 'cabang',
    cols: ['id_cabang', 'nama_cabang', 'kota', 'manager'],
    desc: '4 cabang toko (Depok, Bekasi, Tangerang, Jakarta Selatan).',
  },
];
