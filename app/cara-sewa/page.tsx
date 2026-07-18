// import { Navigation } from '@/components/navigation';
// import { Footer } from '@/components/footer';
import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCircle, MapPin, CreditCard, RotateCcw } from 'lucide-react';

export default function CaraSewePage() {
	const steps = [
		{
			icon: <CheckCircle className="w-8 h-8" />,
			title: '1. Pilih Produk',
			description: 'Jelajahi katalog lengkap kami dan pilih perlengkapan yang sesuai dengan kebutuhan adventure Anda.',
		},
		{
			icon: <MapPin className="w-8 h-8" />,
			title: '2. Tentukan Tanggal',
			description: 'Pilih tanggal mulai dan tanggal berakhir sewa sesuai dengan jadwal perjalanan Anda.',
		},
		{
			icon: <CreditCard className="w-8 h-8" />,
			title: '3. Lakukan Pembayaran',
			description: 'Pilih metode pembayaran yang tersedia (transfer bank, e-wallet, atau kartu kredit) dan selesaikan transaksi.',
		},
		{
			icon: <MapPin className="w-8 h-8" />,
			title: '4. Pengiriman atau Pickup',
			description: 'Pilih untuk dijemput atau kami antar ke lokasi Anda. Layanan gratis untuk area Cikarang.',
		},
		{
			icon: <RotateCcw className="w-8 h-8" />,
			title: '5. Gunakan & Kembalikan',
			description: 'Nikmati adventure Anda. Kembalikan perlengkapan pada tanggal yang telah ditentukan dalam kondisi baik.',
		},
		{
			icon: <CheckCircle className="w-8 h-8" />,
			title: '6. Selesai',
			description: 'Setelah pengecekan, sewa Anda selesai. Terima konfirmasi dan nikmati pengalaman berikutnya!',
		},
	];

	const faqs = [
		{
			question: 'Berapa lama waktu minimal sewa?',
			answer: 'Waktu minimal sewa adalah 1 hari. Anda dapat menyewa dari pukul 08:00 hingga pukul 17:00 keesokan harinya.',
		},
		{
			question: 'Apakah ada biaya tambahan?',
			answer: 'Biaya layanan adalah 5% dari total sewa. Pengiriman gratis untuk area Cikarang. Untuk area di luar Cikarang, biaya pengiriman akan ditampilkan saat checkout.',
		},
		{
			question: 'Apa yang harus dilakukan jika perlengkapan rusak?',
			answer: 'Silakan hubungi kami segera sebelum mengembalikan barang. Kami akan memberikan opsi untuk perbaikan atau penggantian tanpa biaya tambahan jika cacat produksi.',
		},
		{
			question: 'Bagaimana jika saya ingin membatalkan sewa?',
			answer: 'Anda dapat membatalkan hingga 24 jam sebelum pengiriman dengan pengembalian dana penuh. Pembatalan kurang dari 24 jam akan dikenakan biaya 20% dari total sewa.',
		},
		{
			question: 'Apakah semua barang asuransi?',
			answer: 'Ya, semua barang kami dilengkapi dengan asuransi dasar. Untuk perlindungan tambahan, Anda dapat membeli asuransi komprehensif saat checkout.',
		},
		{
			question: 'Bagaimana dengan deposit atau jaminan?',
			answer: 'Tidak ada deposit khusus. Kami hanya membutuhkan data diri dan nomor identitas untuk keamanan. Jika barang dikembalikan dalam kondisi sempurna, tidak ada biaya tambahan.',
		},
	];

	return (
		<main className="min-h-screen">
			<SiteHeader />

			{/* Hero */}
			<section className="bg-gradient-to-br from-primary/10 to-accent/5 py-12 md:py-16">
				<div className="mx-auto max-w-7xl px-4 text-center">
					<h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Cara Sewa Perlengkapan Outdoor</h1>
					<p className="text-lg text-muted-foreground max-w-2xl mx-auto">Proses sewa yang mudah, cepat, dan aman. Ikuti 6 langkah sederhana di bawah ini.</p>
				</div>
			</section>

			{/* Steps */}
			<section className="py-16 md:py-20">
				<div className="mx-auto max-w-7xl px-4">
					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
						{steps.map((step, index) => (
							<div key={index} className="relative">
								{/* Connector Line */}
								{index < steps.length - 1 && <div className="hidden lg:block absolute top-12 -right-4 w-8 h-1 bg-border transform translate-x-16"></div>}

								<Card className="p-6 h-full border-2 border-border hover:border-primary transition">
									<div className="text-primary mb-4">{step.icon}</div>
									<h3 className="text-lg font-bold text-foreground mb-2">{step.title}</h3>
									<p className="text-muted-foreground leading-relaxed">{step.description}</p>
								</Card>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Features */}
			<section className="bg-primary/5 py-16 md:py-20">
				<div className="mx-auto max-w-7xl px-4">
					<h2 className="text-3xl font-bold text-foreground text-center mb-12">Keuntungan Sewa Bersama Kami</h2>

					<div className="grid md:grid-cols-3 gap-8">
						<Card className="p-6 text-center">
							<div className="text-4xl mb-4">🛡️</div>
							<h3 className="text-lg font-bold text-foreground mb-2">Barang Berkualitas</h3>
							<p className="text-muted-foreground">Semua perlengkapan dalam kondisi prima, rutin diperiksa dan dirawat dengan baik.</p>
						</Card>

						<Card className="p-6 text-center">
							<div className="text-4xl mb-4">⚡</div>
							<h3 className="text-lg font-bold text-foreground mb-2">Proses Cepat</h3>
							<p className="text-muted-foreground">Booking online hanya 5 menit, pembayaran instan, dan pengiriman cepat ke lokasi Anda.</p>
						</Card>

						<Card className="p-6 text-center">
							<div className="text-4xl mb-4">💰</div>
							<h3 className="text-lg font-bold text-foreground mb-2">Harga Terjangkau</h3>
							<p className="text-muted-foreground">Harga kompetitif tanpa biaya tersembunyi. Bandingkan dengan toko lain dan buktikan sendiri.</p>
						</Card>

						<Card className="p-6 text-center">
							<div className="text-4xl mb-4">🚚</div>
							<h3 className="text-lg font-bold text-foreground mb-2">Pengiriman Gratis</h3>
							<p className="text-muted-foreground">Gratis ongkir untuk area Cikarang dan sekitarnya. Pickup juga tersedia dengan jadwal fleksibel.</p>
						</Card>

						<Card className="p-6 text-center">
							<div className="text-4xl mb-4">✅</div>
							<h3 className="text-lg font-bold text-foreground mb-2">Asuransi Lengkap</h3>
							<p className="text-muted-foreground">Semua barang diasuransikan. Opsi asuransi tambahan tersedia untuk perlindungan maksimal.</p>
						</Card>

						<Card className="p-6 text-center">
							<div className="text-4xl mb-4">📞</div>
							<h3 className="text-lg font-bold text-foreground mb-2">Support 24/7</h3>
							<p className="text-muted-foreground">Tim support kami siap membantu 24 jam sehari, 7 hari seminggu melalui chat, WhatsApp, atau telepon.</p>
						</Card>
					</div>
				</div>
			</section>

			{/* FAQs */}
			<section className="py-16 md:py-20">
				<div className="mx-auto max-w-3xl px-4">
					<h2 className="text-3xl font-bold text-foreground text-center mb-12">Pertanyaan Umum</h2>

					<div className="space-y-4">
						{faqs.map((faq, index) => (
							<Card key={index} className="p-6">
								<h3 className="text-lg font-bold text-foreground mb-2">{faq.question}</h3>
								<p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
							</Card>
						))}
					</div>
				</div>
			</section>

			{/* CTA */}
			<section className="bg-primary/5 py-12">
				<div className="mx-auto max-w-7xl px-4 text-center">
					<h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">Siap untuk Adventure?</h2>
					<p className="text-muted-foreground mb-6">Mulai sewa perlengkapan outdoor berkualitas hari ini</p>
					<Button asChild size="lg" className="bg-gradient-to-r from-brand-teal to-brand-orange hover:from-brand-teal/90 hover:to-brand-orange/90 text-white">
						<Link href="/products">Mulai Sewa Sekarang</Link>
					</Button>
				</div>
			</section>

			<SiteFooter />
		</main>
	);
}
