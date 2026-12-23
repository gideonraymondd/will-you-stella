# Galeri Google Drive

Folder galeri sudah diatur ke `1DuqKtd-078o0tBAaigJLfkgoT5igwoPk` di `src/app/api/gallery/route.ts`.

1. Di Google Cloud Console, aktifkan Google Drive API dan buat API key dengan pembatasan ke Google Drive API.
2. Atur akses folder Drive ke **Anyone with the link / Siapa saja yang memiliki link** sebagai Viewer. Foto di dalamnya harus dapat diakses melalui folder tersebut.
3. Buat `.env.local` di root proyek dan isi `GOOGLE_DRIVE_API_KEY=... `.
4. Jalankan ulang `npm run dev`. Di Vercel, tambahkan variabel yang sama pada Environment Variables lalu deploy ulang.

Galeri membaca file gambar langsung di folder dan mengurutkannya berdasarkan nama. Foto baru muncul saat galeri dibuka kembali.
