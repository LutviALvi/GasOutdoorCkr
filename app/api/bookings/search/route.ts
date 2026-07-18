import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase-admin"

// GET /api/bookings/search?q=...
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query) {
        return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 })
    }

    // Cari booking berdasarkan nomor order atau nomor telepon customer
    const { data: bookings, error } = await supabaseAdmin
      .from("bookings")
      .select(`
        *,
        booking_items (
            *,
            products (
                name,
                image
            )
        )
      `)
      // Cari berdasarkan kode order (GAS-...) atau nomor WhatsApp customer
      .or(`order_number.eq.${query},customer_phone.eq.${query}`)
      .limit(5)

    if (error) throw error

    return NextResponse.json(bookings)

  } catch (error) {
    console.error("Error searching bookings:", error)
    return NextResponse.json({ error: "Failed to search bookings" }, { status: 500 })
  }
}
