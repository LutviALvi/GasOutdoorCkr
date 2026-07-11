# Panduan Stack Teknologi & Sistem Website GasOutdoor

Dokumen ini menjelaskan teknologi dan sistem yang digunakan dalam pengembangan website ini untuk tujuan evaluasi dan pembelajaran.

## Ringkasan
Aplikasi ini adalah platform e-commerce persewaan alat outdoor ("GasOutdoor") yang dibangun meggunakan **Next.js 14 (App Router)**. Website ini dirancang untuk performa tinggi, SEO friendly, dan pengalaman pengguna yang modern.

---

## 1. Frontend (Interface Pengguna)

Sisi tampilan website yang berinteraksi langsung dengan pengunjung dan admin.

*   **Framework Utama**: **[Next.js 14](https://nextjs.org/)**
    *   Menggunakan arsitektur terbaru **App Router** (`app/` directory).
    *   Mendukung Server-Side Rendering (SSR) untuk load awal cepat dan SEO.
    *   API Routes terintegrasi di dalam framework yang sama.

*   **Bahasa Pemrograman**: **[TypeScript](https://www.typescriptlang.org/)**
    *   Superset JavaScript yang menambahkan tipe data statis.
    *   Membantu mencegah error/bug saat pengembangan (Type Safety).

*   **Styling & UI**:
    *   **[Tailwind CSS](https://tailwindcss.com/)**: Framework CSS utility-first untuk styling cepat dan konsisten.
    *   **[Shadcn UI](https://ui.shadcn.com/)**: Koleksi komponen antarmuka modern (Button, Dialog, Input, dll) yang berbasis library **Radix UI**.
    *   **Lucide React**: Library ikon yang ringan dan konsisten.

*   **Manajemen State (State Management)**:
    *   **[Zustand](https://github.com/pmndrs/zustand)**: Digunakan untuk mengelola data global yang ringan seperti:
        *   `cart-store.ts`: Menyimpan item keranjang belanja.
        *   `auth-store.ts`: Menyimpan status login admin.

---

## 2. Backend & Database (Server & Penyimpanan Data)

Sisi server yang menangani logika bisnis dan penyimpanan data.

*   **Database**: **[Supabase](https://supabase.com/)**
    *   Platform basis data berbasis **PostgreSQL**.
    *   Digunakan untuk menyimpan data Produk, Booking/Order, User, dan Review.
    *   Menyediakan fitur Realtime dan Storage (jika digunakan untuk upload gambar).
    *   Koneksi dilakukan via library `@supabase/supabase-js`.

*   **API Routes**:
    *   Endpoint backend berada di folder `app/api/`. ini berfungsi sebagai perantara antara Frontend dan Database (Supabase) serta layanan pihak ketiga.

---

## 3. Integrasi Pihak Ketiga (3rd Party Services)

Layanan eksternal yang dihubungkan ke dalam website.

*   **Payment Gateway**: **[Midtrans](https://midtrans.com/)**
    *   Menangani pembayaran online otomatis (QRIS, Transfer Bank, E-Wallet).
    *   Logika integrasi terdapat di `lib/midtrans.ts` dan folder `app/api/payment`.

*   **Email Service**: **[Nodemailer](https://nodemailer.com/)**
    *   Library Node.js untuk mengirim email notifikasi booking kepada pelanggan dan admin.
    *   Konfigurasi SMTP terdapat di `lib/email.ts`.

*   **WhatsApp Integration**:
    *   Fitur "Chat via WhatsApp" menggunakan deep link URL scheme untuk mengarahkan user langsung ke chat admin.

---

## 4. Library Pendukung Lainnya

*   **Form Handling & Validasi**:
    *   **[React Hook Form](https://react-hook-form.com/)**: Mengelola state formulir dengan performa tinggi.
    *   **[Zod](https://zod.dev/)**: Skema validasi untuk memastikan data input user benar sebelum dikirim ke server.

*   **Utilitas Tanggal**:
    *   **[date-fns](https://date-fns.org/)**: Library ringan untuk manipulasi tanggal (contoh: menghitung durasi sewa, format tanggal pesanan).

*   **Visualisasi Data**:
    *   **[Recharts](https://recharts.org/)**: Library grafik untuk menampilkan statistik penjualan di dashboard Admin.

---

## Catatan Struktur Project
*   Folder `components/`: Berisi kode tampilan UI yang reusable.
*   Folder `lib/`: Berisi logika bisnis inti dan konfigurasi koneksi (Supabase, Midtrans, helper functions).
*   Folder `app/`: Struktur halaman website (routing).
*   File `supabase/schema.sql`: Dokumentasi struktur tabel database (SQL Query).

> **Catatan Pemeliharaan**: Ditemukan file `lib/db.ts` yang merujuk pada `PrismaClient`. Mengingat `package.json` tidak menyertakan Prisma dan project aktif menggunakan Supabase Client, file tersebut kemungkinan adalah sisa kode lama (legacy) dan aman untuk diabaikan atau dihapus.
