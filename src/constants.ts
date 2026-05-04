import { FAQItem } from "./types";

export const FAQ_DATA: FAQItem[] = [
  // Akun & Login
  {
    question: "Bagaimana cara mendaftar akun Forsdigpay?",
    answer: "Anda dapat mendaftar dengan klik tombol 'Daftar' di halaman utama, isi data diri, dan verifikasi email Anda.",
    keywords: ["daftar", "buat akun", "registrasi"],
    category: "akun"
  },
  {
    question: "Saya lupa kata sandi, apa yang harus dilakukan?",
    answer: "Gunakan fitur 'Lupa Password' di halaman login. Kami akan mengirimkan instruksi pemulihan ke email terdaftar.",
    keywords: ["lupa password", "lupa sandi", "reset password"],
    category: "akun"
  },
  {
    question: "Apakah akun saya aman?",
    answer: "Ya, kami menggunakan enkripsi tingkat tinggi dan Firebase Auth yang aman. Pastikan jangan bagikan password Anda kepada siapapun.",
    keywords: ["aman", "keamanan", "security"],
    category: "keamanan_akun"
  },
  // Top Up
  {
    question: "Bagaimana cara isi saldo / top up?",
    answer: "Masuk ke menu 'Top Up', masukkan nominal, pilih metode pembayaran (Bank/QRIS), lalu lakukan transfer sesuai instruksi.",
    keywords: ["cara topup", "isi saldo", "tambah saldo"],
    category: "topup"
  },
  {
    question: "Berapa lama proses verifikasi top up?",
    answer: "Proses verifikasi manual memakan waktu 10-30 menit. Untuk QRIS biasanya diproses lebih cepat.",
    keywords: ["lama topup", "verifikasi topup", "kapan saldo masuk"],
    category: "topup"
  },
  {
    question: "Mengapa saldo saya belum masuk?",
    answer: "Pastikan Anda mentransfer nominal yang tepat (termasuk kode unik jika ada). Jika lebih dari 1 jam belum masuk, hubungi Admin.",
    keywords: ["saldo belum masuk", "topup gagal", "kendala topup"],
    category: "kendala_transaksi"
  },
  // Transaksi
  {
    question: "Apa saja produk yang tersedia?",
    answer: "Forsdigpay menyediakan Pulsa, Paket Data, Token PLN, Top Up Game (Mobile Legends, Free Fire, dll), dan pembayaran PPOB lainnya.",
    keywords: ["produk", "layanan", "bisa bayar apa"],
    category: "transaksi"
  },
  {
    question: "Kapan layanan transaksi tersedia?",
    answer: "Layanan kami aktif 24 jam nonstop, namun beberapa produk mungkin mengalami pembersihan (maintenance) dari provider pada jam tertentu.",
    keywords: ["24 jam", "kapan buka", "jam operasional"],
    category: "transaksi"
  },
  {
    question: "Bagaimana jika transaksi saya gagal?",
    answer: "Jika transaksi gagal, saldo Anda akan dikembalikan secara otomatis. Silakan cek riwayat transaksi untuk status detail.",
    keywords: ["transaksi gagal", "refund", "kembali saldo"],
    category: "kendala_transaksi"
  },
  // Pembayaran
  {
    question: "Metode pembayaran apa saja yang didukung?",
    answer: "Kami mendukung transfer antar bank (BCA, Mandiri, BRI, dll) serta QRIS yang mendukung semua e-wallet.",
    keywords: ["metode pembayaran", "bayar lewat apa", "bisa qris"],
    category: "pembayaran"
  },
  {
    question: "Apakah ada biaya admin untuk top up?",
    answer: "Biaya admin tergantung pada metode yang dipilih. Transfer bank biasanya gratis, sementara QRIS mungkin memiliki biaya layanan kecil.",
    keywords: ["biaya admin", "fee", "gratis topup"],
    category: "pembayaran"
  },
  // Mitra / Agen
  {
    question: "Apa keuntungan menjadi Mitra Forsdigpay?",
    answer: "Mitra mendapatkan harga produk yang lebih murah serta fitur pengelolaan pelanggan yang lebih lengkap.",
    keywords: ["mitra", "agen", "keuntungan"],
    category: "mitra"
  },
  {
    question: "Bagaimana cara upgrade ke akun Mitra?",
    answer: "Anda dapat mengajukan upgrade melalui profil Anda atau langsung menghubungi Admin via WhatsApp.",
    keywords: ["cara mitra", "daftar agen", "upgrade akun"],
    category: "mitra"
  },
  // Kendala Transaksi
  {
    question: "Website tidak bisa diakses, apa penyebabnya?",
    answer: "Kemungkinan sedang ada maintenance server. Silakan coba lagi beberapa saat kemudian atau cek koneksi internet Anda.",
    keywords: ["tidak bisa akses", "web mati", "error login"],
    category: "kendala_transaksi"
  },
  {
    question: "Nomor tujuan salah saat transaksi, apakah bisa dibatalkan?",
    answer: "Maaf, transaksi yang sudah sukses tidak dapat dibatalkan atau ditarik kembali. Pastikan nomor tujuan sudah benar sebelum membayar.",
    keywords: ["salah nomor", "batal transaksi", "salah input"],
    category: "kendala_transaksi"
  },
  // Keamanan Akun
  {
    question: "Apa itu Kode Keamanan?",
    answer: "Kode Keamanan adalah 2FA atau PIN tambahan untuk memastikan setiap transaksi dilakukan oleh pemilik akun asli.",
    keywords: ["pin", "dua faktor", "verifikasi tambahan"],
    category: "keamanan_akun"
  },
  {
    question: "Menemukan bug atau celah keamanan?",
    answer: "Harap lapor segera ke Admin. Kami sangat mengapresiasi bantuan Anda dalam menjaga keamanan platform.",
    keywords: ["bug", "lapor", "masalah keamanan"],
    category: "keamanan_akun"
  },
  // Promo
  {
    question: "Apakah ada promo hari ini?",
    answer: "Cek banner promo di dashboard aplikasi atau ikuti media sosial kami untuk update promo kilat setiap hari.",
    keywords: ["promo", "diskon", "potongan harga"],
    category: "promo"
  },
  {
    question: "Bagaimana cara menggunakan kode promo?",
    answer: "Masukkan kode promo pada kolom yang tersedia di halaman pembayaran sebelum Anda mengonfirmasi transaksi.",
    keywords: ["kode promo", "voucher", "pakai promo"],
    category: "promo"
  },
  {
    question: "Di mana saya bisa melihat promo terbaru?",
    answer: "Promo terbaru selalu muncul di bagian 'Highlight' pada Dashboard dan dikirimkan melalui notifikasi aplikasi.",
    keywords: ["lihat promo", "info promo", "update dikon"],
    category: "promo"
  },
  {
    question: "Berapa minimal top up saldo?",
    answer: "Minimal top up saldo adalah Rp 10.000 untuk semua metode pembayaran.",
    keywords: ["minimal topup", "paling sedikit", "min saldo"],
    category: "topup"
  },
  {
    question: "Berapa minimal transaksi?",
    answer: "Minimal transaksi tergantung pada produk yang dipilih, rata-rata mulai dari Rp 1.000.",
    keywords: ["minimal transaksi", "harga murah", "paling murah"],
    category: "transaksi"
  },
  {
    question: "Bagaimana cara cek riwayat transaksi?",
    answer: "Anda dapat melihat semua transaksi yang pernah dilakukan di menu 'Riwayat' atau 'History' pada dashboard.",
    keywords: ["cek riwayat", "history", "bukti transaksi"],
    category: "transaksi"
  }
];
