'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useCartStore } from '@/lib/cart-store';
import type { Product } from '@/lib/products';
import { Badge } from '@/components/ui/badge';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductCard({ product }: { product?: Product }) {
	const addItem = useCartStore((s) => s.addItem);
	const rentalPeriod = useCartStore((s) => s.rentalPeriod);

	// Data default jika produk tidak valid (fallback)
	const p: Product = product ?? {
		id: 'placeholder',
		slug: 'placeholder',
		name: 'Produk',
		category: 'Lainnya',
		pricePerDay: 0,
		pricePerTrip: 0,
		stock: 0,
		image: '/placeholder.svg?height=480&width=640',
		description: 'Deskripsi produk.',
	};

	// Cek apakah produk memiliki pilihan ukuran
	const hasSizes = Array.isArray(p.sizes) && p.sizes.length > 0;

	// Fungsi helper untuk warna label kategori
	const getCategoryColor = (category: string) => {
		switch (category) {
			case 'Tenda': return 'bg-gradient-to-r from-brand-teal to-brand-sage text-white';
			case 'Tidur': return 'bg-gradient-to-r from-brand-orange to-brand-coral text-white';
			case 'Dapur': return 'bg-gradient-to-r from-brand-sage to-brand-mint text-brand-navy';
			case 'Penerangan': return 'bg-gradient-to-r from-brand-sunset to-brand-orange text-white';
			case 'Kursi/Meja': return 'bg-gradient-to-r from-brand-navy to-brand-teal text-white';
			default: return 'bg-gradient-to-r from-brand-lavender to-brand-mint text-brand-navy';
		}
	};

	const isDateSelected = rentalPeriod?.from && rentalPeriod?.to;

	// Jika produk punya ukuran, hitung total stok gabungan semua ukuran
	const totalSizeStock = hasSizes
		? p.sizes!.reduce((sum, s) => sum + s.stock, 0)
		: p.stock;

	const handleAddToCart = () => {
		// Jika produk punya ukuran, arahkan ke halaman detail untuk pilih ukuran
		if (hasSizes) {
			window.location.href = `/products/${p.slug}`;
			return;
		}
		addItem(p.id, 1);
		toast.success(`${p.name} ditambahkan ke keranjang!`, {
			description: 'Klik keranjang untuk melihat pesanan Anda.',
			icon: <ShoppingCart className="h-4 w-4" />,
			duration: 3000,
		});
	};

	return (
		<Card className="h-full flex flex-col group hover:shadow-2xl transition-all duration-500 border-2 border-transparent hover:border-brand-mint/40 overflow-hidden bg-gradient-to-br from-white to-brand-cream/30">
			<div className="relative">
				<Link href={`/products/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden">
					<div className="absolute inset-0 bg-gradient-to-t from-brand-navy/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 z-10"></div>
					<Image
						src={p.image || '/placeholder.svg'}
						alt={`Foto ${p.name}`}
						fill
						className="object-cover transition-transform duration-700 group-hover:scale-110"
						sizes="(max-width: 768px) 100vw, 33vw"
					/>
				</Link>
				<div className="absolute top-3 right-3 flex gap-2">
					<Badge className={`${getCategoryColor(p.category)} font-semibold shadow-lg border-0`}>{p.category}</Badge>
				</div>
				<div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
					<Button size="icon" variant="ghost" className="h-8 w-8 bg-white/90 hover:bg-white text-brand-coral hover:text-brand-orange">
						<Heart className="h-4 w-4" />
					</Button>
				</div>
			</div>

			<CardHeader className="pb-2">
				<CardTitle className="text-base line-clamp-1 group-hover:text-brand-teal transition-colors duration-300">{p.name}</CardTitle>
			</CardHeader>

			<CardContent className="text-sm text-muted-foreground flex-1 space-y-2">
				<div className="flex items-baseline gap-1">
					<span className="text-2xl font-bold bg-gradient-to-r from-brand-teal via-brand-sage to-brand-orange bg-clip-text text-transparent">
						Rp{p.pricePerTrip.toLocaleString('id-ID')}
					</span>
					<span className="text-brand-navy/60">/trip</span>
				</div>

				<div className="flex items-center justify-between">
					<span className="text-brand-navy/70">
						{hasSizes
							? <>Stok: <span className="font-semibold text-brand-teal">{totalSizeStock}</span> unit</>
							: <>Stok: <span className="font-semibold text-brand-teal">{p.stock}</span></>
						}
					</span>
					<div className="flex items-center gap-1">
						<div className="flex">
							{[...Array(5)].map((_, i) => (
								<Star key={i} className="h-3 w-3 text-brand-sunset fill-current" />
							))}
						</div>
						<span className="text-xs font-medium text-brand-navy/70 ml-1">5.0</span>
					</div>
				</div>

				{/* Tampilkan chip ukuran jika produk punya sizes */}
				{hasSizes && (
					<div className="flex flex-wrap gap-1 pt-1">
						{p.sizes!.map(sv => (
							<span
								key={sv.size}
								className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${
									sv.stock <= 0
										? 'border-muted text-muted-foreground/40 line-through'
										: 'border-brand-teal/40 text-brand-teal bg-brand-teal/5'
								}`}
								title={sv.stock <= 0 ? 'Stok habis' : `Stok: ${sv.stock} unit`}
							>
								{sv.size}
							</span>
						))}
					</div>
				)}
			</CardContent>

			<CardFooter className="pt-0">
				<div className="flex w-full gap-2">
					<Button asChild variant="outline" className="w-1/2 border-brand-sage/40 hover:bg-brand-mint/20 bg-transparent text-brand-navy hover:text-brand-teal transition-colors text-xs md:text-sm">
						<Link href={`/products/${p.slug}`}>Detail</Link>
					</Button>
					<Button
						className="w-1/2 bg-gradient-to-r from-brand-teal to-brand-orange hover:from-brand-teal/90 hover:to-brand-orange/90 shadow-lg hover:shadow-xl transition-all duration-300 text-xs md:text-sm"
						onClick={handleAddToCart}
						disabled={(!hasSizes && p.stock <= 0) || !isDateSelected}
						title={
							!isDateSelected ? 'Pilih tanggal sewa terlebih dahulu'
							: hasSizes ? 'Pilih ukuran di halaman detail'
							: ''
						}
					>
						{hasSizes ? 'Pilih Ukuran' : 'Tambah'}
					</Button>
				</div>
			</CardFooter>
		</Card>
	);
}
