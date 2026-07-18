"use client"

import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import type { DateRange } from "react-day-picker"

type CartItem = {
  productId: string
  quantity: number
  selectedSize?: string // Ukuran yang dipilih customer (opsional)
}

type CartState = {
  items: CartItem[] // Daftar barang di keranjang
  rentalPeriod?: DateRange // Tanggal sewa yang dipilih
  addItem: (productId: string, qty?: number, size?: string) => void // Fungsi tambah barang
  removeItem: (productId: string, size?: string) => void // Fungsi hapus barang
  setQuantity: (productId: string, quantity: number, size?: string) => void // Fungsi ubah jumlah barang
  setRentalPeriod: (range: DateRange | undefined) => void // Fungsi atur tanggal sewa
  clear: () => void // Fungsi kosongkan keranjang
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      rentalPeriod: undefined,
      addItem: (productId, qty = 1, size?: string) =>
        set((state) => {
          // Cari apakah barang dengan produk dan ukuran yang sama sudah ada di keranjang
          const idx = state.items.findIndex(
            (i) => i.productId === productId && i.selectedSize === size
          )
          if (idx >= 0) {
            // Jika ada, tambahkan jumlahnya saja
            const items = [...state.items]
            items[idx] = { ...items[idx], quantity: items[idx].quantity + qty }
            return { items }
          }
          // Jika belum ada, masukkan sebagai item baru (dengan ukuran jika ada)
          return { items: [...state.items, { productId, quantity: qty, selectedSize: size }] }
        }),
      removeItem: (productId, size?: string) =>
        set((state) => ({
          // Hapus item berdasarkan productId dan size (jika ada)
          items: state.items.filter(
            (i) => !(i.productId === productId && i.selectedSize === size)
          ),
        })),
      setQuantity: (productId, quantity, size?: string) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.selectedSize === size ? { ...i, quantity } : i
          ),
        })),
      setRentalPeriod: (range) => set({ rentalPeriod: range }),
      clear: () => set({ items: [], rentalPeriod: undefined }),
    }),
    {
      name: "gasoutdoor_cart", // Nama key di LocalStorage browser
      storage: createJSONStorage(() => localStorage),
      // Hanya simpan items dan rentalPeriod agar tidak hilang saat refresh
      partialize: (s) => ({ items: s.items, rentalPeriod: s.rentalPeriod }),
    },
  ),
)
