import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"

// GET all products with optional availability check
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // 1. Get base products
    const { data: products, error } = await supabaseAdmin
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) throw error

    // 2. Ambil rating/review produk
    const { data: reviews } = await supabaseAdmin
      .from("reviews")
      .select("product_id, rating")

    // 3. Hitung ketersediaan stok (Availability) jika tanggal dipilih
    // Struktur untuk menyimpan jumlah terbooking per produk (keseluruhan)
    let bookedQuantities: Record<string, number> = {}
    // Struktur untuk menyimpan jumlah terbooking per produk per ukuran
    // Format: { "productId:size": quantity }
    let bookedBySize: Record<string, number> = {}
    
    if (startDate && endDate) {
        // Cari booking yang tanggalnya bertabrakan (overlap) dengan rentang yang diminta
        const { data: bookings } = await supabaseAdmin
            .from('bookings')
            .select('id')
            // Status yang 'memakan' stok: pending, confirmed, active
            // Kita keluarkan 'cancelled' dan 'completed' (barang sudah kembali)
            .in('booking_status', ['pending', 'confirmed', 'active']) 
            .lte('start_date', endDate)
            .gte('end_date', startDate)

        if (bookings && bookings.length > 0) {
            const bookingIds = bookings.map(b => b.id)
            
            // Ambil item booking beserta selected_size untuk tracking stok per ukuran
            const { data: items } = await supabaseAdmin
                .from('booking_items')
                .select('product_id, quantity, selected_size')
                .in('booking_id', bookingIds)
            
            if (items) {
                items.forEach(item => {
                    // Akumulasi jumlah terbooking per produk (keseluruhan)
                    bookedQuantities[item.product_id] = (bookedQuantities[item.product_id] || 0) + item.quantity
                    // Akumulasi jumlah terbooking per produk per ukuran
                    if (item.selected_size) {
                        const key = `${item.product_id}:${item.selected_size}`
                        bookedBySize[key] = (bookedBySize[key] || 0) + item.quantity
                    }
                })
            }
        }
    }

    // 4. Transform: gabungkan data rating, stok, dan ukuran per produk
    const productsWithData = products?.map((product) => {
      // Hitung rata-rata rating dari review yang ada
      const productReviews = reviews?.filter((r) => r.product_id === product.id) || []
      const avgRating =
        productReviews.length > 0
          ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
          : 0

      // Cek apakah produk memiliki pilihan ukuran (sizes)
      const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0

      // Hitung stok per ukuran, tambahkan info booking jika tanggal dipilih
      const sizesWithStock = hasSizes
        ? (product.sizes as Array<{ size: string; stock: number }>).map((sv) => {
            // Jumlah unit ukuran ini yang sudah di-booking pada tanggal yang dipilih
            const bookedForSize = startDate && endDate
              ? (bookedBySize[`${product.id}:${sv.size}`] || 0)
              : 0
            // Stok tersedia untuk ukuran ini setelah dikurangi booking
            const availableForSize = Math.max(0, sv.stock - bookedForSize)
            return {
              size: sv.size,
              stock: startDate && endDate ? availableForSize : sv.stock, // stok tersedia / asli
              bookedStock: bookedForSize,    // jumlah terbooking (untuk stock-summary)
              originalStock: sv.stock,       // stok asli dari DB (untuk stock-summary)
            }
          })
        : null

      // Hitung stok total produk:
      // - Produk ber-ukuran: total stok = jumlah stok semua ukuran (asli dari DB)
      // - Produk tanpa ukuran: ambil langsung dari field stock
      const totalStockFromSizes = hasSizes
        ? (product.sizes as Array<{ size: string; stock: number }>).reduce(
            (sum, sv) => sum + (sv.stock || 0),
            0
          )
        : product.stock

      // Hitung jumlah unit yang sudah di-booked pada rentang tanggal tersebut
      const booked = bookedQuantities[product.id] || 0

      // Stok tersedia setelah dikurangi booking (tidak boleh negatif)
      const availableStock = Math.max(0, totalStockFromSizes - booked)

      // Gunakan stok tersedia jika tanggal dipilih, atau stok total jika tidak
      const stockToUse = startDate && endDate ? availableStock : totalStockFromSizes

      return {
        ...product,
        rating: Math.round(avgRating * 10) / 10,  // Rating dibulatkan 1 desimal
        reviewCount: productReviews.length,
        stock: stockToUse,                   // Stok yang ditampilkan ke frontend
        originalStock: totalStockFromSizes,  // Stok asli total (untuk stock-summary)
        // Kembalikan sizes dengan data stok per ukuran yang sudah dihitung
        sizes: sizesWithStock ?? product.sizes,
      }
    })

    return NextResponse.json(productsWithData)
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

// POST - Create new product (Unchanged)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { data, error } = await supabaseAdmin
      .from("products")
      .insert({
        slug: body.slug,
        name: body.name,
        category: body.category,
        price_per_day: body.pricePerDay,
        price_per_trip: body.pricePerTrip,
        stock: body.stock,
        image: body.image,
        images: body.images || [],    // Array foto tambahan galeri
        sizes: body.sizes || [],      // Array pilihan ukuran
        description: body.description,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error("Error creating product:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
