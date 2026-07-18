'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { AlertCircle, Calendar, Search, Loader2 } from 'lucide-react';

// Tipe ukuran produk — berisi stok asli, terbooking, dan sisa per ukuran
type SizeVariant = {
  size: string;
  stock: number;          // Stok tersedia (sisa = originalStock - bookedStock)
  bookedStock?: number;   // Jumlah terbooking pada rentang tanggal yang dipilih
  originalStock?: number; // Stok asli dari database
};

// Tipe data produk dari API
type Product = {
  id: string;
  name: string;
  category: string;
  price_per_day: number;
  price_per_trip: number;
  stock: number;          // Stok TERSEDIA setelah dikurangi booking (untuk produk tanpa ukuran)
  originalStock: number;  // Stok TOTAL fisik (untuk produk tanpa ukuran)
  image: string;
  sizes?: SizeVariant[];  // Stok per ukuran (opsional, ada jika produk ber-ukuran)
};

// Baris flat yang akan ditampilkan di tabel:
// - Produk tanpa ukuran   → 1 baris (rowKey = id produk)
// - Produk dengan ukuran  → N baris (rowKey = `id:size`), 1 baris per ukuran
type FlatRow = {
  rowKey: string;
  productName: string;    // Nama produk (+ label ukuran jika ber-ukuran)
  category: string;
  originalStock: number;  // Total unit (asli dari DB)
  bookedStock: number;    // Terbooking pada rentang tanggal
  availableStock: number; // Sisa = originalStock - bookedStock
  pricePerTrip: number;
};

export default function StockSummaryPage() {
  const router = useRouter();
  const { isLoggedIn } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isHydrated, setIsHydrated] = useState(false);

  // Tunggu hingga komponen selesai hydrate sebelum cek auth
  useEffect(() => { setIsHydrated(true); }, []);

  // Redirect ke login jika belum login, set default tanggal 7 hari ke depan
  useEffect(() => {
    if (isHydrated && !isLoggedIn) { router.push('/admin/login'); return; }
    if (isHydrated) {
      const today = new Date();
      const sevenDaysLater = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      setDateFrom(today.toISOString().split('T')[0]);
      setDateTo(sevenDaysLater.toISOString().split('T')[0]);
    }
  }, [isHydrated, isLoggedIn, router]);

  // Fetch ulang data produk setiap kali tanggal berubah
  useEffect(() => {
    if (isHydrated && isLoggedIn && dateFrom && dateTo) fetchProducts();
  }, [dateFrom, dateTo, isHydrated, isLoggedIn]);

  // Ambil data produk dari API (dengan stok terbooking per ukuran)
  async function fetchProducts() {
    setLoading(true);
    try {
      const res = await fetch(`/api/products?startDate=${dateFrom}&endDate=${dateTo}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }

  // ── Bangun daftar baris flat dari daftar produk ──────────────────────────
  // Produk ber-ukuran dipecah menjadi baris terpisah per ukuran
  const flatRows: FlatRow[] = products.flatMap((product) => {
    const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;

    if (hasSizes) {
      // Buat 1 baris per ukuran
      return product.sizes!.map((sv) => {
        const orig    = sv.originalStock ?? sv.stock;  // Stok asli ukuran ini
        const booked  = sv.bookedStock   ?? 0;         // Terbooking ukuran ini
        const avail   = sv.stock;                      // Sisa = sudah dihitung di API
        return {
          rowKey:         `${product.id}:${sv.size}`,
          productName:    `${product.name} — Ukuran ${sv.size}`,
          category:       product.category,
          originalStock:  orig,
          bookedStock:    booked,
          availableStock: avail,
          pricePerTrip:   product.price_per_trip ?? 0,
        } satisfies FlatRow;
      });
    } else {
      // Produk tanpa ukuran → 1 baris
      const orig   = product.originalStock ?? product.stock;
      const avail  = product.stock;
      const booked = Math.max(0, orig - avail);
      return [{
        rowKey:         product.id,
        productName:    product.name,
        category:       product.category,
        originalStock:  orig,
        bookedStock:    booked,
        availableStock: avail,
        pricePerTrip:   product.price_per_trip ?? 0,
      } satisfies FlatRow];
    }
  });

  // ── Filter berdasarkan pencarian ─────────────────────────────────────────
  const filteredRows = flatRows.filter(
    (r) =>
      r.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // ── Kartu ringkasan (dihitung dari baris flat) ───────────────────────────
  const totalStock      = flatRows.reduce((s, r) => s + r.originalStock,  0);
  const totalBooked     = flatRows.reduce((s, r) => s + r.bookedStock,    0);
  const totalAvailable  = flatRows.reduce((s, r) => s + r.availableStock, 0);
  const totalHabis      = flatRows.filter((r) => r.availableStock === 0).length;

  // Baris yang stoknya habis (untuk alert)
  const habisRows = flatRows.filter((r) => r.availableStock === 0);
  // Baris yang stoknya menipis (1–2)
  const menipisRows = flatRows.filter((r) => r.availableStock > 0 && r.availableStock <= 2);

  if (!isHydrated || !isLoggedIn) return null;

  return (
    <section className="p-4 md:p-6 lg:p-8">
      {/* Judul */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Summary Stock Barang</h1>
          <p className="text-muted-foreground">Ketersediaan barang berdasarkan tanggal booking · stok per ukuran</p>
        </div>
      </div>

      {/* Filter tanggal + pencarian */}
      <div className="mb-8 rounded-lg border bg-white p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:gap-4">
          {/* Cari Produk */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Cari Produk / Ukuran</label>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Nama produk, ukuran, atau kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>
          </div>
          {/* Tanggal Mulai */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Tanggal Mulai</label>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>
          </div>
          {/* Tanggal Akhir */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Tanggal Akhir</label>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <section className="flex items-center justify-center min-h-[200px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </section>
      ) : (
        <>
          {/* ── Kartu Ringkasan ──────────────────────────────────────────────── */}
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4 mb-8">
            <div className="rounded-lg border bg-gradient-to-br from-teal-50 to-teal-100 p-4">
              <div className="text-xs md:text-sm text-muted-foreground">Total Inventaris</div>
              <div className="text-2xl md:text-3xl font-bold text-teal-700">{totalStock}</div>
            </div>
            <div className="rounded-lg border bg-gradient-to-br from-emerald-50 to-emerald-100 p-4">
              <div className="text-xs md:text-sm text-muted-foreground">Sisa (Available)</div>
              <div className="text-2xl md:text-3xl font-bold text-emerald-700">{totalAvailable}</div>
            </div>
            <div className="rounded-lg border bg-gradient-to-br from-orange-50 to-orange-100 p-4">
              <div className="text-xs md:text-sm text-muted-foreground">Terbooking</div>
              <div className="text-2xl md:text-3xl font-bold text-orange-700">{totalBooked}</div>
            </div>
            <div className="rounded-lg border bg-gradient-to-br from-red-50 to-red-100 p-4">
              <div className="text-xs md:text-sm text-muted-foreground">Fully Booked / Habis</div>
              <div className="text-2xl md:text-3xl font-bold text-red-700">{totalHabis}</div>
            </div>
          </div>

          {/* ── Alert Habis ──────────────────────────────────────────────────── */}
          {habisRows.length > 0 && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900">Stock Habis (Pada tanggal dipilih)</h3>
                  <p className="text-sm text-red-800 mt-1">{habisRows.map((r) => r.productName).join(', ')}</p>
                </div>
              </div>
            </div>
          )}

          {/* ── Alert Menipis ─────────────────────────────────────────────────── */}
          {menipisRows.length > 0 && (
            <div className="mb-6 rounded-lg border border-orange-200 bg-orange-50 p-4">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-orange-900">Stock Menipis</h3>
                  <p className="text-sm text-orange-800 mt-1">
                    {menipisRows.map((r) => `${r.productName} (Sisa: ${r.availableStock})`).join(', ')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ── Tabel Flat Per Ukuran ─────────────────────────────────────────── */}
          <div className="rounded-lg border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="bg-gradient-to-r from-teal-600 to-teal-700 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">Nama Produk / Ukuran</th>
                    <th className="px-4 py-3 text-left font-semibold">Kategori</th>
                    <th className="px-4 py-3 text-center font-semibold">Total Unit</th>
                    <th className="px-4 py-3 text-center font-semibold">Terbooking</th>
                    <th className="px-4 py-3 text-center font-semibold">Sisa</th>
                    <th className="px-4 py-3 text-right font-semibold">Harga/Trip</th>
                    <th className="px-4 py-3 text-center font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                        Tidak ada data yang cocok
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row, idx) => {
                      // Apakah baris ini adalah baris ukuran (nama mengandung ' — Ukuran ')
                      const isSizeRow = row.productName.includes(' — Ukuran ');
                      return (
                        <tr
                          key={row.rowKey}
                          className={
                            isSizeRow
                              ? 'bg-teal-50/40 border-l-4 border-teal-300'
                              : idx % 2 === 0
                              ? 'bg-white'
                              : 'bg-muted/30'
                          }
                        >
                          {/* Nama Produk / Ukuran */}
                          <td className="px-4 py-3 font-medium">
                            {isSizeRow ? (
                              // Tampilkan nama produk biasa + badge ukuran
                              <span className="flex items-center gap-2">
                                <span className="text-muted-foreground text-xs pl-2">↳</span>
                                <span>
                                  {/* Pisahkan nama produk dan label ukuran untuk styling */}
                                  {row.productName.split(' — ')[0]}
                                  <span className="ml-2 text-[11px] bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-semibold">
                                    {row.productName.split(' — ')[1]}
                                  </span>
                                </span>
                              </span>
                            ) : (
                              row.productName
                            )}
                          </td>

                          {/* Kategori */}
                          <td className="px-4 py-3 text-sm text-muted-foreground">{row.category}</td>

                          {/* Total Unit (stok asli dari DB) */}
                          <td className="px-4 py-3 text-center font-semibold">{row.originalStock}</td>

                          {/* Terbooking */}
                          <td className="px-4 py-3 text-center font-semibold text-orange-600">
                            {row.bookedStock > 0 ? row.bookedStock : <span className="text-muted-foreground">—</span>}
                          </td>

                          {/* Sisa */}
                          <td className="px-4 py-3 text-center font-semibold text-emerald-600">
                            {row.availableStock}
                          </td>

                          {/* Harga/Trip — tampil di semua baris, termasuk ukuran */}
                          <td className="px-4 py-3 text-right text-sm">
                            Rp{row.pricePerTrip.toLocaleString('id-ID')}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3 text-center">
                            {row.availableStock === 0 ? (
                              <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                                Habis
                              </span>
                            ) : row.availableStock <= 2 ? (
                              <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold">
                                Menipis
                              </span>
                            ) : (
                              <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
                                Tersedia
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
