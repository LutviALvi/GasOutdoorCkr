"use client"

import SiteHeader from "@/components/site-header"
import SiteFooter from "@/components/site-footer"
import { useParams } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useCartStore } from "@/lib/cart-store"
import { Badge } from "@/components/ui/badge"
import { DateRangePicker } from "@/components/date-range-picker"
import { useState, useEffect } from "react"
import { AlertCircle, ChevronLeft, ChevronRight, Loader2, Star, X, ZoomIn } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { DateRange } from "react-day-picker"
import type { Product } from "@/lib/products"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const { addItem, rentalPeriod, setRentalPeriod, items: cartItems } = useCartStore()
  const [quantity, setQuantity] = useState(1)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined)
  // State untuk lightbox: apakah modal gambar penuh sedang terbuka
  const [lightboxOpen, setLightboxOpen] = useState(false)
  // Jumlah total gambar (di-update saat produk di-load, dipakai untuk navigasi keyboard)
  const [imageCount, setImageCount] = useState(1)

  // Ambil data produk
  useEffect(() => {
    async function fetchProduct() {
      try {
        let url = "/api/products"
        if (rentalPeriod?.from && rentalPeriod?.to) {
          const start = new Date(rentalPeriod.from).toISOString()
          const end = new Date(rentalPeriod.to).toISOString()
          url += `?startDate=${start}&endDate=${end}`
        }
        const res = await fetch(url)
        if (res.ok) {
          const products = await res.json()
          const found = products.find((p: Product) => p.slug === params.slug)
          if (found) {
            // Transformasi field snake_case ke camelCase dan atur stok dummy jika tanggal belum dipilih
            const dateSelected = rentalPeriod?.from && rentalPeriod?.to
            setProduct({
              ...found,
              pricePerDay: found.price_per_day,
              pricePerTrip: found.price_per_trip,
              // Jika tanggal belum dipilih, pakai stok dummy 50 (sama dengan produk tanpa ukuran)
              stock: dateSelected ? found.stock : 50,
              // Jika produk punya ukuran dan tanggal belum dipilih, tiap ukuran pakai dummy stock 50
              // Simpan juga originalStock (stok nyata dari DB) sebagai batas keras kuantitas
              sizes: Array.isArray(found.sizes) && found.sizes.length > 0
                ? found.sizes.map((sv: { size: string; stock: number; originalStock?: number; bookedStock?: number }) => ({
                    size: sv.size,
                    stock: dateSelected ? sv.stock : 50,           // untuk display
                    originalStock: sv.originalStock ?? sv.stock,   // stok nyata dari DB
                  }))
                : found.sizes,
            })
          }
        }
      } catch (error) {
        console.error("Error fetching product:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [params.slug, rentalPeriod])

  // Reset state saat produk berubah
  useEffect(() => {
    setSelectedSize(undefined)
    setActiveImageIndex(0)
  }, [params.slug])

  // Gabungkan foto utama + galeri (harus dideklarasikan sebelum early return agar urutan hook konsisten)
  const allImages = [product?.image || "/placeholder.svg", ...(product?.images || [])].filter(Boolean)

  // Update imageCount saat allImages berubah agar keyboard handler selalu sinkron
  useEffect(() => { setImageCount(allImages.length) }, [allImages.length])

  // Handler keyboard untuk navigasi lightbox
  // ESC   → tutup lightbox
  // ←/→   → navigasi ke gambar sebelumnya/berikutnya
  useEffect(() => {
    if (!lightboxOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight') setActiveImageIndex(i => (i + 1) % imageCount)
      if (e.key === 'ArrowLeft') setActiveImageIndex(i => (i === 0 ? imageCount - 1 : i - 1))
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [lightboxOpen, imageCount])

  if (loading) {
    return (
      <main>
        <SiteHeader />
        <div className="mx-auto max-w-6xl px-4 py-10 flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <SiteFooter />
      </main>
    )
  }

  if (!product) {
    return (
      <main>
        <SiteHeader />
        <div className="mx-auto max-w-6xl px-4 py-10 text-center">Produk tidak ditemukan.</div>
        <SiteFooter />
      </main>
    )
  }

  const isDateSelected = rentalPeriod?.from && rentalPeriod?.to

  // Cek apakah produk memiliki pilihan ukuran
  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0

  // Cari data ukuran yang sedang dipilih customer
  const selectedSizeData = hasSizes && selectedSize
    ? product.sizes!.find(s => s.size === selectedSize)
    : null

  // Stok yang akan ditampilkan (bisa dummy 50 saat tanggal belum dipilih):
  const displayStock = hasSizes
    ? (selectedSizeData ? selectedSizeData.stock : 0)
    : product.stock

  // Stok nyata (originalStock) sebagai batas keras — tidak terpengaruh dummy 50
  const realSizeStock = hasSizes && selectedSizeData
    ? ((selectedSizeData as any).originalStock ?? selectedSizeData.stock)
    : product.stock

  // Jumlah produk (ukuran ini) yang SUDAH ada di keranjang
  const existingCartQty = cartItems
    .filter(i => i.productId === product.id && i.selectedSize === selectedSize)
    .reduce((sum, i) => sum + i.quantity, 0)

  // Sisa stok yang masih bisa dipesan = stok nyata − yang sudah di keranjang
  const maxQty = Math.max(0, realSizeStock - existingCartQty)

  // Tambah ke keranjang
  const handleAddToCart = () => {
    if (!isDateSelected) {
      toast.error("Pilih tanggal sewa terlebih dahulu")
      return
    }
    if (hasSizes && !selectedSize) {
      toast.error("Pilih ukuran terlebih dahulu")
      return
    }
    if (maxQty <= 0) {
      toast.error("Stok ukuran ini sudah habis / sudah penuh di keranjang")
      return
    }
    // Pastikan qty yang ditambahkan tidak melebihi sisa stok yang boleh dipesan
    const safeQty = Math.min(quantity, maxQty)
    addItem(product.id, safeQty, selectedSize)
    toast.success(`${product.name}${selectedSize ? ` (${selectedSize})` : ""} ditambahkan ke keranjang`)
    setQuantity(1)
  }

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 grid gap-8 lg:grid-cols-2">

        {/* ══ GALERI FOTO ══ */}
        <div className="grid gap-3">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden border bg-muted">
            <Image
              src={allImages[activeImageIndex]}
              alt={`Foto ${product.name} ${activeImageIndex + 1}`}
              fill className="object-cover transition-opacity duration-300" priority
            />
            {allImages.length > 1 && (
              <>
                <button onClick={() => setActiveImageIndex(p => p === 0 ? allImages.length - 1 : p - 1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1.5 transition-colors">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button onClick={() => setActiveImageIndex(p => p === allImages.length - 1 ? 0 : p + 1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1.5 transition-colors">
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {allImages.map((_, i) => (
                    <button key={i} onClick={() => setActiveImageIndex(i)}
                      className={cn("w-2 h-2 rounded-full transition-colors",
                        i === activeImageIndex ? "bg-white" : "bg-white/50")} />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail strip */}
          {allImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {allImages.map((src, i) => (
                <button key={i} onClick={() => setActiveImageIndex(i)}
                  className={cn("relative flex-shrink-0 h-16 w-16 rounded-lg overflow-hidden border-2 transition-colors",
                    i === activeImageIndex ? "border-primary" : "border-transparent hover:border-muted-foreground")}>
                  <Image src={src} alt={`Thumbnail ${i + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ══ INFO PRODUK ══ */}
        <div className="grid gap-4 content-start">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">{product.name}</h1>
              <div className="flex items-center gap-1 mt-1">
                <div className="flex">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 text-orange-400 fill-current" />)}
                </div>
                <span className="text-sm font-medium text-muted-foreground ml-1">5.0 (25 Review)</span>
              </div>
            </div>
            <Badge variant="secondary">{product.category}</Badge>
          </div>

          <div className="text-muted-foreground">{product.description}</div>

          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-extrabold bg-gradient-to-r from-brand-teal to-brand-orange bg-clip-text text-transparent">
              Rp{(product.pricePerTrip || 0).toLocaleString("id-ID")}
            </div>
            <div className="text-muted-foreground">/ trip</div>
          </div>

          {/* Alert tanggal / stok */}
          <Alert className={!isDateSelected ? "border-brand-orange/50 bg-brand-coral/10" : "border-green-200 bg-green-50"}>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {isDateSelected ? (
                <span className="text-green-700">
                  Tanggal dipilih.{" "}
                  {hasSizes && selectedSize
                    ? `Stok ukuran ${selectedSize}: ${displayStock} unit`
                    : !hasSizes
                    ? `Stok tersedia: ${product.stock} unit`
                    : "Pilih ukuran untuk melihat stok"}
                </span>
              ) : (
                <span className="text-brand-orange">Pilih tanggal sewa terlebih dahulu (Jumat/Sabtu/Minggu)</span>
              )}
            </AlertDescription>
          </Alert>

          {/* ══ PILIHAN UKURAN ══ */}
          {hasSizes && (
            <div className="grid gap-2">
              <label className="text-sm font-medium">
                Pilih Ukuran <span className="text-destructive">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes!.map(sv => {
                  // Cek apakah ukuran ini sudah habis stoknya
                  const outOfStock = sv.stock <= 0
                  // Cek apakah ukuran ini sedang dipilih
                  const isSelected = selectedSize === sv.size
                  return (
                    <button
                      key={sv.size}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => {
                        // Simpan ukuran yang dipilih ke state
                        setSelectedSize(sv.size)
                        // Reset quantity agar tidak melebihi stok ukuran baru
                        setQuantity(1)
                      }}
                      className={cn(
                        "px-4 py-1.5 rounded-full border text-sm font-medium transition-colors",
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary"
                          : outOfStock
                          ? "border-border text-muted-foreground/40 cursor-not-allowed line-through"
                          : "bg-background hover:bg-muted border-border"
                      )}
                    >
                      {/* Hanya tampilkan label ukuran saja, tanpa jumlah stok */}
                      {sv.size}
                    </button>
                  )
                })}
              </div>
              {!selectedSize && (
                <p className="text-xs text-muted-foreground">Pilih ukuran sebelum menambah ke keranjang</p>
              )}
            </div>
          )}

          {/* Pilih Tanggal */}
          <div className="grid gap-2">
            <label className="text-sm font-medium">Pilih Tanggal Sewa</label>
            <DateRangePicker value={rentalPeriod} onChange={setRentalPeriod} />
            <p className="text-xs text-muted-foreground">Sewa mulai Jumat/Sabtu/Minggu. Maks 4 hari.</p>
          </div>

          {/* Jumlah */}
          <div className="grid gap-2">
            <label className="text-sm font-medium">
              Jumlah:{" "}
              <span className={maxQty <= 0 && (hasSizes ? !!selectedSize : true) ? "text-red-500" : ""}>
                {hasSizes
                  ? selectedSize
                    ? `${displayStock} tersedia (ukuran ${selectedSize})`
                    : "Pilih ukuran dulu"
                  : `${displayStock} tersedia`}
              </span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number" min="1"
                max={maxQty > 0 ? maxQty : 1}
                value={quantity}
                onChange={e => setQuantity(Math.min(Math.max(1, Number(e.target.value)), maxQty > 0 ? maxQty : 1))}
                className="w-20 px-3 py-2 border rounded-md"
                disabled={hasSizes && !selectedSize}
              />
              <span className="text-sm text-muted-foreground">unit</span>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="flex gap-2">
            <Button
              onClick={handleAddToCart}
              disabled={!isDateSelected || (hasSizes && (!selectedSize || displayStock <= 0)) || (!hasSizes && product.stock <= 0)}
              className="bg-gradient-to-r from-brand-teal to-brand-orange hover:from-brand-teal/90 hover:to-brand-orange/90"
            >
              Tambah ke Keranjang
            </Button>
            <Button variant="outline" asChild>
              <a href="/cart">Lihat Keranjang</a>
            </Button>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
