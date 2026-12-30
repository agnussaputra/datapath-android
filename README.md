# DataPath Android App (React + Tailwind + Capacitor)

Aplikasi Android native-feel untuk mengawal transisi karier 12 minggu dari Retail ke Data Analyst.

## 1. Preview di Browser Laptop
```bash
npm install
npm run dev
```
Buka `http://localhost:5173` (gunakan Inspect Element → Mobile View di Chrome untuk melihat ukuran layar HP).

## 2. Build File `.apk` Otomatis di GitHub (Tanpa Android Studio)
1. Buat repository kosong baru di GitHub bernama `datapath-android` (jangan centang README).
2. Di folder proyek ini, jalankan:
```bash
git init
git add .
git commit -m "Initial DataPath Android App"
git branch -M main
git remote add origin https://github.com/USERNAME/datapath-android.git
git push -u origin main
```
3. Buka tab **Actions** di GitHub → tunggu workflow **Build DataPath Android APK** selesai (±2–3 menit).
4. Unduh **Artifacts → `DataPath-Android-APK`**, ekstrak `.zip`, lalu instal `app-debug.apk` di HP Android kamu.
