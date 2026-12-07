# 🌦️ Cek Cuaca

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-mobile-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-typed-3178C6?logo=typescript)
![Open-Meteo](https://img.shields.io/badge/API-Open--Meteo-0284c7)

Aplikasi cuaca mobile yang membantu kamu melihat kondisi cuaca terkini berdasarkan nama kota. Saat pertama dibuka, aplikasi langsung menampilkan cuaca Bandung. Cari kota lain kapan saja tanpa perlu memulai ulang aplikasi.

## ✨ Fitur

- Cuaca Bandung ditampilkan otomatis saat aplikasi dibuka.
- Cari cuaca berdasarkan nama kota, termasuk nama yang mengandung spasi.
- Informasi nama kota, negara, suhu dalam °C, dan kecepatan angin dalam km/jam.
- Deskripsi cuaca dan ikon berdasarkan kode kondisi WMO.
- Indikator loading serta pesan untuk kota yang tidak ditemukan atau masalah koneksi.
- Antarmuka responsif dengan tampilan gelap.

## 🧰 Teknologi

- [React Native](https://reactnative.dev/) dan [Expo](https://expo.dev/)
- TypeScript
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [Ionicons](https://icons.expo.fyi/Index) melalui `@expo/vector-icons`
- [Open-Meteo](https://open-meteo.com/) — API gratis tanpa API key

## 🚀 Menjalankan aplikasi

Pastikan Node.js dan npm sudah terpasang, lalu jalankan:

```bash
npm install
npx expo start
```

Setelah Metro Bundler berjalan:

1. Pasang **Expo Go** di perangkat Android atau iOS.
2. Pastikan komputer dan ponsel berada di jaringan yang sama.
3. Pindai QR code yang ditampilkan di terminal untuk membuka aplikasi.

Kamu juga dapat menekan `a` untuk Android emulator atau `i` untuk iOS Simulator dari terminal Expo.

## 🔎 Menguji fitur

1. Buka aplikasi dan pastikan cuaca Bandung dimuat otomatis.
2. Masukkan nama kota, misalnya `Jakarta` atau `New York`.
3. Tekan tombol cari atau tombol Enter/Search pada keyboard.
4. Coba masukkan nama kota yang tidak tersedia untuk melihat pesan error.
5. Untuk memeriksa error koneksi, nonaktifkan koneksi internet lalu lakukan pencarian.

## 🗂️ Struktur utama

```text
src/
├── app/
│   ├── _layout.tsx       # Layout dan navigasi Expo Router
│   └── index.tsx         # Halaman utama Cek Cuaca
└── services/
    └── weatherApi.ts     # Geocoding dan pengambilan data cuaca
```

## 🌐 Sumber data cuaca

Aplikasi memakai dua endpoint Open-Meteo:

- **Geocoding:** mencari koordinat kota berdasarkan nama.
- **Forecast:** mengambil cuaca terkini berdasarkan latitude dan longitude.

Kode cuaca WMO dipetakan ke kondisi cerah, berawan, berkabut, hujan, salju, dan badai petir. Respons API diproses di `src/services/weatherApi.ts`, terpisah dari komponen tampilan.

## 📄 Lisensi

Lihat file [LICENSE](./LICENSE) untuk informasi lisensi proyek.
