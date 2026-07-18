# 📋 CATATAN UPDATE DATABASE - GasOutdoor

Dokumen ini berisi semua perubahan yang harus dilakukan di **Supabase** untuk mendukung fitur baru:
1. **Pilihan Ukuran + Stok per Ukuran** – setiap ukuran punya stok tersendiri
2. **Galeri Foto (Multi-Image)** – produk bisa punya lebih dari satu foto

---

## 🛠️ LANGKAH 1 – Jalankan SQL di Supabase

Buka **Supabase Dashboard → SQL Editor**, lalu jalankan SQL berikut secara berurutan:

```sql
-- ============================================================
-- UPDATE TABEL PRODUCTS: Tambah kolom images dan sizes
-- Jalankan di Supabase SQL Editor (aman dijalankan berkali-kali)
-- ============================================================

-- 1. Tambah kolom "images" untuk array URL foto tambahan (galeri)
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';

-- 2. Hapus kolom sizes lama jika sudah dijalankan sebelumnya (TEXT[])
--    Lewati baris ini jika belum pernah menambah kolom sizes
ALTER TABLE products DROP COLUMN IF EXISTS sizes;

-- 3. Tambah kolom "sizes" baru sebagai JSONB untuk stok per ukuran
--    Format isi: [{"size": "S", "stock": 10}, {"size": "M", "stock": 5}]
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS sizes JSONB DEFAULT '[]';

-- ============================================================
-- UPDATE TABEL BOOKING_ITEMS: Tambah kolom selected_size
-- Diperlukan untuk mencatat ukuran yang dipesan per item
-- ============================================================

-- 4. Tambah kolom "selected_size" di booking_items
--    Berisi ukuran yang dipilih customer (NULL jika produk tanpa ukuran)
ALTER TABLE booking_items
  ADD COLUMN IF NOT EXISTS selected_size TEXT DEFAULT NULL;
```

> [!IMPORTANT]
> Kolom `sizes` harus bertipe **JSONB** (bukan TEXT[]). Jika sebelumnya sudah menambahkan `sizes TEXT[]`, pastikan menjalankan `DROP COLUMN` terlebih dahulu lalu tambahkan ulang sebagai JSONB.

---

## 📝 PENJELASAN KOLOM BARU

### Kolom `images` (TEXT[])
| Properti  | Nilai |
|-----------|-------|
| Tipe data | `TEXT[]` (array of URL) |
| Default   | `'{}'` |
| Fungsi    | Menyimpan URL foto-foto tambahan untuk galeri di halaman detail |

> Kolom `image` (singular, lama) tetap dipakai sebagai foto utama/thumbnail kartu produk.

### Kolom `sizes` (JSONB) ← **PENTING: Bukan TEXT[] lagi**
| Properti  | Nilai |
|-----------|-------|
| Tipe data | `JSONB` |
| Default   | `'[]'` |
| Fungsi    | Menyimpan daftar ukuran **beserta stok per ukuran** |

**Contoh isi kolom `sizes`:**
```json
[
  {"size": "S",  "stock": 10},
  {"size": "M",  "stock": 5},
  {"size": "L",  "stock": 8},
  {"size": "XL", "stock": 0}
]
```

**Contoh lain (sepatu):**
```json
[
  {"size": "38", "stock": 3},
  {"size": "39", "stock": 5},
  {"size": "40", "stock": 2},
  {"size": "41", "stock": 0},
  {"size": "42", "stock": 4}
]
```

---

## 🔄 Update Data Produk Lama (Opsional)

Jika ingin langsung mengisi data ukuran untuk produk yang sudah ada:

```sql
-- Contoh: Update sizes untuk sepatu hiking
UPDATE products
  SET sizes = '[{"size":"38","stock":3},{"size":"39","stock":5},{"size":"40","stock":4},{"size":"41","stock":2},{"size":"42","stock":3}]'::jsonb
  WHERE slug = 'sepatu-hiking';

-- Contoh: Update sizes untuk carrier
UPDATE products
  SET sizes = '[{"size":"45L","stock":4},{"size":"60L","stock":2}]'::jsonb
  WHERE slug = 'carrier-45l';

-- Produk tanpa pilihan ukuran (tenda, kompor, dll) → biarkan sizes = '[]'
```

---

## 📁 FILE KODE YANG DIUPDATE

| File | Perubahan |
|------|-----------|
| `lib/products.ts` | Tipe `sizes` diubah dari `string[]` menjadi `{size: string; stock: number}[]` |
| `lib/cart-store.ts` | `CartItem` menyimpan `selectedSize`; produk sama beda ukuran = item terpisah |
| `app/api/products/route.ts` | POST: kirim `sizes` (JSONB) dan `images` ke Supabase |
| `app/api/products/[id]/route.ts` | PUT: update `sizes` dan `images` |
| `app/admin/products/add/page.tsx` | Form tambah: input ukuran + stok, tampil sebagai tabel bisa diedit langsung |
| `app/admin/products/edit/[id]/page.tsx` | Form edit: sama seperti add, load data sizes existing |
| `app/products/[slug]/page.tsx` | Tombol ukuran menampilkan stok per ukuran; ukuran habis = disabled + coret |

---

## 🎯 Cara Kerja Fitur Stok per Ukuran

**Di halaman admin (add/edit produk):**
- Input nama ukuran + jumlah stok → klik Tambah
- Muncul tabel: Ukuran | Stok Tersedia | (hapus)
- Stok bisa diedit langsung di tabel
- Baris terakhir menampilkan **Total stok semua ukuran**

**Di halaman detail produk (customer):**
- Tombol ukuran menampilkan jumlah stok di bawah nama ukuran (misal: `S` → `10 unit`)
- Ukuran dengan stok = 0 → tombol dinonaktifkan, ada tulisan "Habis" + teks dicoret
- Setelah pilih ukuran → kolom jumlah dibatasi sesuai stok ukuran tersebut
- Alert berubah teks: "Stok ukuran S: 10 unit"

---

## ✅ Verifikasi Setelah Update

```sql
-- Cek struktur tabel products
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'products'
  AND column_name IN ('sizes', 'images');
```

Hasil yang diharapkan:
```
column_name | data_type | column_default
------------|-----------|----------------
images      | ARRAY     | '{}'::text[]
sizes       | jsonb     | '[]'::jsonb
```

---

## ⚠️ Catatan Penting

- Perintah SQL aman dijalankan berkali-kali (`IF NOT EXISTS`)
- `DROP COLUMN sizes` hanya perlu jika sebelumnya sudah membuat `sizes TEXT[]`
- Data produk lama yang belum punya ukuran → `sizes = []` → produk tetap bisa disewa tanpa pilih ukuran
- Backup data terlebih dahulu jika perlu

---

*Terakhir diupdate: 2026-07-18 | GasOutdoor CKR*
