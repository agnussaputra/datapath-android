export interface SurpriseTip {
  id: string;
  title: string;
  body: string;
}

export type SurpriseReward =
  | { type: 'xp'; amount: 30 | 50; label: string; desc: string }
  | { type: 'tip'; tip: SurpriseTip };

export const SECRET_INTERVIEW_TIPS: SurpriseTip[] = [
  {
    id: 'tip_1',
    title: 'Rumus 30 Detik Menjawab "Ceritakan Proyekmu"',
    body: 'Jangan mulai dari tools! Mulai dari Masalah Bisnis (10 detik) → Aksi Data Cleaning/SQL/BI (10 detik) → Dampak Angka/Rekomendasi (10 detik).',
  },
  {
    id: 'tip_2',
    title: 'Trik Saat Lupa Sintaks SQL di Live Test',
    body: 'Katakan logikanya keras-keras dulu: "Saya mau LEFT JOIN produk ke transaksi lalu filter NULL." Pewawancara menilai alur berpikir 70%, hafalan sintaks cuma 30%.',
  },
  {
    id: 'tip_3',
    title: 'Pertanyaan Balik Wajib untuk User Interview',
    body: 'Tanyakan: "Metrik apa yang paling sering dilihat tim ini setiap Senin pagi?" Pertanyaan ini langsung membuatmu terlihat berorientasi dampak bisnis.',
  },
  {
    id: 'tip_4',
    title: 'Cara Mengubah Pengalaman Retail Jadi Nilai Jual',
    body: 'Rekruter sangat menghargai domain knowledge. Tulis metrik operasional di CV: jumlah SKU yang dipantau, persentase akurasi stok, atau jam puncak transaksi.',
  },
  {
    id: 'tip_5',
    title: 'Jebakan Klasik Tes Excel: Spasi & Format Angka',
    body: 'Sebelum membuat VLOOKUP/XLOOKUP atau Pivot di tes kerja, selalu cek dulu duplikat, spasi tersembunyi (=TRIM), dan angka berbentuk teks.',
  },
  {
    id: 'tip_6',
    title: 'Jurus Membedakan WHERE vs HAVING di Interview',
    body: 'Jawab singkat: "WHERE menyaring baris mentah sebelum GROUP BY, sedangkan HAVING menyaring hasil agregasi seperti SUM atau COUNT setelah GROUP BY."',
  },
  {
    id: 'tip_7',
    title: 'Aturan Emas 5 Detik untuk Dashboard Portofolio',
    body: 'Jika HRD tidak bisa menangkap 1 temuan utama dari dashboard-mu dalam 5 detik pertama, tambahkan kotak "Ringkasan Temuan & Rekomendasi" di bagian atas.',
  },
  {
    id: 'tip_8',
    title: 'Tanya Klarifikasi Sebelum Jawab Studi Kasus',
    body: 'Jika ditanya "Omzet turun 10%, apa penyebabnya?", jangan langsung menebak. Tanya dulu: "Turunnya di semua cabang atau 1 cabang? Jumlah struk atau Basket Size-nya?"',
  },
];

export function rollSurpriseReward(unlockedTipIds: string[]): SurpriseReward {
  const lockedTips = SECRET_INTERVIEW_TIPS.filter((t) => !unlockedTipIds.includes(t.id));
  const roll = Math.random();

  if (roll < 0.35) {
    return {
      type: 'xp',
      amount: 30,
      label: 'Bonus Kilat +30 XP!',
      desc: 'Energi ekstra langsung ditambahkan untuk mempercepat kenaikan pangkatmu.',
    };
  }
  if (roll < 0.6) {
    return {
      type: 'xp',
      amount: 50,
      label: 'Jackpot +50 XP!',
      desc: 'Hadiah langka untuk konsistensimu! Semakin dekat ke pangkat berikutnya.',
    };
  }
  if (lockedTips.length > 0) {
    const tip = lockedTips[Math.floor(Math.random() * lockedTips.length)];
    return { type: 'tip', tip };
  }
  return {
    type: 'xp',
    amount: 50,
    label: 'Koleksi Tips Penuh · +50 XP!',
    desc: 'Semua Tips Rahasia sudah kamu buka! Ini bonus +50 XP spesial buatmu.',
  };
}

export const COMMITMENT_MESSAGES: Record<string, { label: string; message: string }> = {
  pagi: {
    label: 'Shift Pagi',
    message: 'Siap! Target belajar santai jam 19:30 nanti ya!',
  },
  siang: {
    label: 'Shift Siang',
    message: 'Mantap! Amankan 30 menit belajar segar jam 08:30 sebelum berangkat!',
  },
  off: {
    label: 'Libur / Off',
    message: 'Hari off produktif! Target sesi fokus jam 09:30 untuk kebut praktik Lab!',
  },
  ujian: {
    label: 'Kuliah / Umum',
    message: 'Tetap konsisten! Sisihkan 15–20 menit jam 20:30 malam ini biar streak aman!',
  },
};
