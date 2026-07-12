'use client';

import type React from 'react';

import { useState } from 'react';
import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';

export default function KontakPage() {
	const [formData, setFormData] = useState({
		name: '',
		email: '',
		phone: '',
		subject: '',
		message: '',
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		alert('Terima kasih telah menghubungi kami! Kami akan membalas pesan Anda segera.');
		setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
	};

	const contactInfo = [
		{
			icon: <MapPin className="w-6 h-6" />,
			title: 'Alamat',
			content: 'Jl. Industri No. 123, Cikarang Utama, Bekasi 17550, Jawa Barat, Indonesia',
		},
		{
			icon: <Phone className="w-6 h-6" />,
			title: 'Telepon',
			content: '+62 21 1234 5678',
		},
		{
			icon: <Mail className="w-6 h-6" />,
			title: 'Email',
			content: 'info@gasoutdoor.com',
		},
		{
			icon: <MessageCircle className="w-6 h-6" />,
			title: 'WhatsApp',
			content: '+62 812 3456 7890',
		},
		{
			icon: <Clock className="w-6 h-6" />,
			title: 'Jam Operasional',
			content: 'Senin - Jumat: 08:00 - 17:00\nSabtu: 08:00 - 15:00\nMinggu: Tutup',
		},
		{
			icon: <Clock className="w-6 h-6" />,
			title: 'Support 24/7',
			content: 'Chat & WhatsApp: Available\nEmail: Respon dalam 2 jam',
		},
	];

	return (
		<main className="min-h-screen">
			<SiteHeader />

			{/* Hero */}
			<section className="bg-gradient-to-br from-primary/10 to-accent/5 py-12 md:py-16">
				<div className="mx-auto max-w-7xl px-4 text-center">
					<h1 className="text-4xl font-bold bg-gradient-to-r from-brand-navy via-brand-teal to-brand-sage bg-clip-text text-transparent text-center mb-4">Hubungi Kami</h1>
					<p className="text-lg text-muted-foreground max-w-2xl mx-auto">Pertanyaan atau feedback? Tim kami siap membantu Anda dengan cepat dan profesional.</p>
				</div>
			</section>

			{/* Contact Info */}
			<section className="py-2 md:py-2">
				<div className="mx-auto lg:max-w-7xl md:max-w-2xl px-4">
					<div className="grid lg:grid-cols-3 md:grid-cols-2 sx:grid-cols-2 gap-6 mb-12">
						{contactInfo.map((info, index) => (
							<Card key={index} className="p-6 flex flex-col items-center text-center">
								<div className="text-primary mb-4">{info.icon}</div>
								<h3 className="font-bold text-foreground mb-2">{info.title}</h3>
								<p className="text-muted-foreground text-sm whitespace-pre-line">{info.content}</p>
							</Card>
						))}
					</div>
				</div>
			</section>

			{/* Contact Form & Map */}
			<section className="py-2 md:py-2">
				<div className="mx-auto max-w-7xl px-4 grid md:grid-cols-1 gap-8 lg:gap-12 justify-center">
					{/* Form
					<div>
						<h2 className="text-2xl font-bold text-foreground mb-6">Kirim Pesan</h2>
						<form onSubmit={handleSubmit} className="space-y-4">
							<div>
								<label className="block text-sm font-medium text-foreground mb-2">Nama Lengkap</label>
								<Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Nama Anda" required />
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className="block text-sm font-medium text-foreground mb-2">Email</label>
									<Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="Email Anda" required />
								</div>
								<div>
									<label className="block text-sm font-medium text-foreground mb-2">Telepon</label>
									<Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="No. Telepon" required />
								</div>
							</div>

							<div>
								<label className="block text-sm font-medium text-foreground mb-2">Subjek</label>
								<Input value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} placeholder="Subjek Pesan" required />
							</div>

							<div>
								<label className="block text-sm font-medium text-foreground mb-2">Pesan</label>
								<textarea
									value={formData.message}
									onChange={(e) => setFormData({ ...formData, message: e.target.value })}
									placeholder="Tulis pesan Anda di sini..."
									rows={5}
									className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
									required
								/>
							</div>

							<Button type="submit" className="w-full bg-primary hover:bg-primary/90" size="lg">
								Kirim Pesan
							</Button>
						</form>
					</div> */}

					{/* Map */}
					<div>
						<h2 className="text-4xl font-bold bg-gradient-to-r from-brand-navy via-brand-teal to-brand-sage bg-clip-text text-transparent text-center mb-2">Lokasi Kami</h2>
						<Card className="p-4 h-96 flex items-center justify-center bg-muted">
							<iframe
								width="100%"
								height="100%"
								frameBorder="0"
								src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.9419862476936!2d107.14715!3d-6.2674!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e698d5e7c9c9c9d%3A0x1234567890abcdef!2sCikarang%2C%20Bekasi!5e0!3m2!1sid!2sid!4v1234567890"
								allowFullScreen
								loading="lazy"
								referrerPolicy="no-referrer-when-downgrade"
								className="rounded-lg"></iframe>
						</Card>
					</div>
				</div>
			</section>

			{/* Social Media */}
			<section className="bg-primary/5 py-12">
				<div className="mx-auto max-w-7xl px-4 text-center">
					<h2 className="text-2xl font-bold text-foreground mb-6">Ikuti Kami</h2>
					<div className="flex justify-center gap-4">
						<Button variant="outline" className="rounded-full w-12 h-12 p-0 bg-transparent">
							f
						</Button>
						<Button variant="outline" className="rounded-full w-12 h-12 p-0 bg-transparent">
							@
						</Button>
						<Button variant="outline" className="rounded-full w-12 h-12 p-0 bg-transparent">
							in
						</Button>
						<Button variant="outline" className="rounded-full w-12 h-12 p-0 bg-transparent">
							▶
						</Button>
					</div>
				</div>
			</section>

			<SiteFooter />
		</main>
	);
}
