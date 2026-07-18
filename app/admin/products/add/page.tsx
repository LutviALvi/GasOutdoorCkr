"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowLeft, UploadCloud, X, Plus } from "lucide-react"
import { toast } from "sonner"

type Category = { id: string; name: string }
type SizeVariant = { size: string; stock: number }

export default function AdminAddProductPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [fetchingCategories, setFetchingCategories] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadingExtra, setUploadingExtra] = useState(false)

  // State sementara untuk input ukuran + stok baru
  const [sizeInput, setSizeInput] = useState("")
  const [stockInput, setStockInput] = useState("1")

  const [form, setForm] = useState({
    name: "",
    slug: "",
    category: "",
    description: "",
    pricePerDay: "",
    pricePerTrip: "",
    stock: "",
    image: "",
    images: [] as string[],
    sizes: [] as SizeVariant[], // [{size: "S", stock: 5}, ...]
  })

  useEffect(() => {
    async function getCategories() {
      try {
        const res = await fetch("/api/categories")
        if (res.ok) setCategories(await res.json())
      } catch { toast.error("Gagal mengambil data kategori") }
      finally { setFetchingCategories(false) }
    }
    getCategories()
  }, [])

  useEffect(() => {
    const slug = form.name.toLowerCase().trim()
      .replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "")
    setForm(prev => ({ ...prev, slug }))
  }, [form.name])

  // Tambah ukuran baru ke daftar
  const handleAddSize = () => {
    const trimmed = sizeInput.trim().toUpperCase()
    if (!trimmed) return toast.error("Masukkan nama ukuran")
    if (form.sizes.find(s => s.size === trimmed)) return toast.error("Ukuran sudah ada")
    const stock = Math.max(0, Number(stockInput) || 0)
    setForm(prev => ({ ...prev, sizes: [...prev.sizes, { size: trimmed, stock }] }))
    setSizeInput("")
    setStockInput("1")
  }

  // Update stok salah satu ukuran
  const handleUpdateSizeStock = (size: string, newStock: number) => {
    setForm(prev => ({
      ...prev,
      sizes: prev.sizes.map(s => s.size === size ? { ...s, stock: Math.max(0, newStock) } : s)
    }))
  }

  // Hapus ukuran dari daftar
  const handleRemoveSize = (size: string) => {
    setForm(prev => ({ ...prev, sizes: prev.sizes.filter(s => s.size !== size) }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          pricePerDay: Number(form.pricePerDay) || 0,
          pricePerTrip: Number(form.pricePerTrip) || 0,
          stock: Number(form.stock) || 0,
        }),
      })
      if (res.ok) {
        toast.success("Produk berhasil ditambahkan")
        router.push("/admin/products")
        router.refresh()
      } else {
        const data = await res.json()
        toast.error(data.error || "Gagal menambah produk")
      }
    } catch { toast.error("Terjadi kesalahan sistem") }
    finally { setLoading(false) }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return
    setUploading(true)
    try {
      const fd = new FormData(); fd.append("file", e.target.files[0])
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setForm(prev => ({ ...prev, image: data.url }))
      toast.success("Foto utama berhasil diupload")
    } catch (err: any) { toast.error(err.message || "Gagal upload") }
    finally { setUploading(false); e.target.value = "" }
  }

  const handleExtraImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return
    setUploadingExtra(true)
    try {
      const fd = new FormData(); fd.append("file", e.target.files[0])
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setForm(prev => ({ ...prev, images: [...prev.images, data.url] }))
      toast.success("Foto tambahan berhasil diupload")
    } catch (err: any) { toast.error(err.message || "Gagal upload") }
    finally { setUploadingExtra(false); e.target.value = "" }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/products"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Tambah Produk</h1>
          <p className="text-muted-foreground">Buat produk baru untuk disewakan</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
          {/* ── Kolom Kiri ── */}
          <div className="space-y-6">
            {/* Info Dasar */}
            <Card>
              <CardHeader><CardTitle>Informasi Produk</CardTitle></CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nama Produk*</Label>
                  <Input id="name" required placeholder="Contoh: Tenda Eiger 4P"
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="grid gap-2 hidden">
                  <Label htmlFor="slug">Slug</Label>
                  <Input id="slug" disabled value={form.slug} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea id="description" rows={5} placeholder="Deskripsi produk..."
                    value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
              </CardContent>
            </Card>

            {/* Harga & Stok */}
            <Card>
              <CardHeader><CardTitle>Harga &amp; Stok</CardTitle></CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="priceTrip">Harga per Trip (Rp)*</Label>
                  <Input id="priceTrip" type="number" min="0" required placeholder="0"
                    value={form.pricePerTrip} onChange={e => setForm({ ...form, pricePerTrip: e.target.value })} />
                  <p className="text-xs text-muted-foreground">Harga sewa flat per peminjaman</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="priceDay">Harga per Hari (Rp)</Label>
                  <Input id="priceDay" type="number" min="0" placeholder="0"
                    value={form.pricePerDay} onChange={e => setForm({ ...form, pricePerDay: e.target.value })} />
                  <p className="text-xs text-muted-foreground">Opsional</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="stock">Stok Total*</Label>
                  <Input id="stock" type="number" min="0" required placeholder="0"
                    value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
                  <p className="text-xs text-muted-foreground">Stok keseluruhan (tanpa ukuran)</p>
                </div>
              </CardContent>
            </Card>

            {/* Pilihan Ukuran + Stok Per Ukuran */}
            <Card>
              <CardHeader>
                <CardTitle>Pilihan Ukuran &amp; Stok</CardTitle>
                <CardDescription>
                  Tambahkan ukuran beserta jumlah stok masing-masing. Kosongkan jika produk tidak memiliki pilihan ukuran.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                {/* Input tambah ukuran */}
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label className="text-xs text-muted-foreground mb-1 block">Nama Ukuran</Label>
                    <Input
                      placeholder="Misal: S, M, L, 40, 45L"
                      value={sizeInput}
                      onChange={e => setSizeInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAddSize() } }}
                    />
                  </div>
                  <div className="w-24">
                    <Label className="text-xs text-muted-foreground mb-1 block">Stok</Label>
                    <Input
                      type="number" min="0" placeholder="0"
                      value={stockInput}
                      onChange={e => setStockInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAddSize() } }}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button type="button" variant="outline" onClick={handleAddSize}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Tabel stok per ukuran */}
                {form.sizes.length > 0 && (
                  <div className="border rounded-md overflow-hidden">
                    <div className="grid grid-cols-[1fr_100px_40px] bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground">
                      <span>Ukuran</span>
                      <span>Stok Tersedia</span>
                      <span></span>
                    </div>
                    {form.sizes.map(sv => (
                      <div key={sv.size} className="grid grid-cols-[1fr_100px_40px] items-center px-3 py-2 border-t">
                        <span className="font-medium text-sm">{sv.size}</span>
                        <Input
                          type="number" min="0"
                          value={sv.stock}
                          onChange={e => handleUpdateSizeStock(sv.size, Number(e.target.value))}
                          className="h-8 w-20 text-sm"
                        />
                        <button type="button" onClick={() => handleRemoveSize(sv.size)}
                          className="flex items-center justify-center text-muted-foreground hover:text-destructive">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <div className="grid grid-cols-[1fr_100px_40px] px-3 py-2 border-t bg-muted/20 text-xs font-medium">
                      <span className="text-muted-foreground">Total stok ukuran</span>
                      <span>{form.sizes.reduce((sum, s) => sum + s.stock, 0)} unit</span>
                      <span></span>
                    </div>
                  </div>
                )}
                {form.sizes.length === 0 && (
                  <p className="text-xs text-muted-foreground">Belum ada ukuran. Produk akan tampil tanpa pilihan ukuran.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ── Kolom Kanan ── */}
          <div className="space-y-6">
            {/* Kategori */}
            <Card>
              <CardHeader><CardTitle>Kategori</CardTitle></CardHeader>
              <CardContent>
                <div className="grid gap-2">
                  <Label>Kategori Produk*</Label>
                  {fetchingCategories ? (
                    <div className="text-sm text-muted-foreground flex items-center">
                      <Loader2 className="mr-2 h-3 w-3 animate-spin" /> Loading...
                    </div>
                  ) : (
                    <Select onValueChange={val => setForm({ ...form, category: val })} value={form.category} required>
                      <SelectTrigger><SelectValue placeholder="Pilih Kategori" /></SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    <Link href="/admin/categories" className="text-primary hover:underline">+ Kelola Kategori</Link>
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Foto Utama */}
            <Card>
              <CardHeader>
                <CardTitle>Foto Utama</CardTitle>
                <CardDescription>Tampil di kartu produk</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                {uploading ? (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
                  </div>
                ) : (
                  <>
                    <Label htmlFor="image" className="cursor-pointer flex items-center gap-2 px-3 py-2 border rounded-md text-sm hover:bg-muted w-fit">
                      <UploadCloud className="h-4 w-4" /> {form.image ? "Ganti Foto" : "Pilih Foto"}
                    </Label>
                    <Input id="image" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </>
                )}
                {form.image && (
                  <div className="mt-1 aspect-video rounded-md overflow-hidden border">
                    <img src={form.image} alt="Preview" className="object-cover w-full h-full"
                      onError={e => (e.currentTarget.style.display = "none")} />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Foto Galeri */}
            <Card>
              <CardHeader>
                <CardTitle>Foto Galeri</CardTitle>
                <CardDescription>Foto tambahan di halaman detail</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {uploadingExtra ? (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
                  </div>
                ) : (
                  <>
                    <Label htmlFor="extraImage" className="cursor-pointer flex items-center gap-2 px-3 py-2 border rounded-md text-sm hover:bg-muted w-fit">
                      <UploadCloud className="h-4 w-4" /> Tambah Foto
                    </Label>
                    <Input id="extraImage" type="file" accept="image/*" className="hidden" onChange={handleExtraImageUpload} />
                  </>
                )}
                {form.images.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {form.images.map((url, i) => (
                      <div key={i} className="relative aspect-video rounded-md overflow-hidden border group">
                        <img src={url} alt={`Foto ${i + 1}`} className="object-cover w-full h-full" />
                        <button type="button" onClick={() => setForm(prev => ({ ...prev, images: prev.images.filter(img => img !== url) }))}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Belum ada foto galeri</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button>
          <Button type="submit" disabled={loading || !form.image}>
            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Menyimpan...</> : "Simpan Produk"}
          </Button>
        </div>
      </form>
    </div>
  )
}
