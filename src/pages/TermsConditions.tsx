import React from "react";
import { motion } from "motion/react";
import { Shield, FileText, CheckCircle2, AlertCircle, Info } from "lucide-react";

export default function TermsConditions() {
  const sections = [
    {
      id: "definisi",
      title: "2. Definisi",
      icon: <Info className="text-indigo-400" size={20} />,
      content: (
        <ul className="space-y-2 list-disc pl-5">
          <li><strong>Pengguna:</strong> Pihak yang menggunakan Layanan forsdigpay, baik sebagai mitra maupun pengguna umum.</li>
          <li><strong>Layanan:</strong> Segala bentuk jasa yang disediakan oleh forsdigpay termasuk PPOB, top-up, dan manajemen transaksi.</li>
          <li><strong>Akun:</strong> Identitas digital unik yang diberikan kepada Pengguna untuk mengakses Layanan.</li>
          <li><strong>Saldo:</strong> Nilai uang elektronik yang tersimpan dalam sistem forsdigpay milik Pengguna.</li>
          <li><strong>Transaksi:</strong> Kegiatan pembayaran atau perpindahan nilai ekonomi melalui sistem forsdigpay.</li>
        </ul>
      )
    },
    {
      id: "pendaftaran",
      title: "3. Pendaftaran Akun",
      icon: <FileText className="text-indigo-400" size={20} />,
      content: "Pengguna wajib memberikan informasi yang akurat, terkini, dan lengkap selama proses pendaftaran. Anda bertanggung jawab penuh untuk menjaga kerahasiaan kata sandi dan aktivitas apa pun yang terjadi di bawah Akun Anda. Pendaftaran akun hanya diperuntukkan bagi individu yang telah cakap hukum menurut undang-undang di Indonesia."
    },
    {
      id: "penggunaan",
      title: "4. Penggunaan Layanan",
      icon: <Shield className="text-indigo-400" size={20} />,
      content: "Layanan forsdigpay hanya boleh digunakan untuk tujuan yang sah. Pengguna dilarang keras menggunakan aplikasi untuk aktivitas ilegal, termasuk namun tidak terbatas pada fraud, pencucian uang, pendanaan terorisme, atau tindakan yang merugikan pihak lain. Pelanggaran terhadap ketentuan ini akan berakibat pada penutupan akun secara permanen."
    },
    {
      id: "transaksi",
      title: "5. Transaksi & Pembayaran",
      icon: <CheckCircle2 className="text-indigo-400" size={20} />,
      content: "Setiap transaksi yang telah berhasil diproses bersifat final dan tidak dapat dibatalkan. forsdigpay tidak bertanggung jawab atas kesalahan input data oleh Pengguna (seperti nomor tujuan yang salah). Jika terjadi kegagalan sistem, forsdigpay akan berusaha melakukan pemulihan saldo atau penyelesaian transaksi dalam jangka waktu yang wajar."
    },
    {
      id: "keamanan",
      title: "7. Keamanan",
      icon: <AlertCircle className="text-indigo-400" size={20} />,
      content: "forsdigpay menerapkan standar keamanan tinggi untuk melindungi data Anda. Namun, Pengguna wajib memastikan perangkat yang digunakan aman dari virus atau malware. forsdigpay tidak akan pernah meminta kata sandi atau PIN Anda melalui telepon, SMS, atau media lainnya."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20 pt-8 px-4">
      {/* Header */}
      <div className="text-center space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-[10px] font-black uppercase tracking-widest"
        >
          <Shield size={12} />
          Legal Document
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl font-black text-white tracking-tighter"
        >
          Syarat & Ketentuan
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-400 max-w-2xl mx-auto"
        >
          Terakhir diperbarui: 4 Mei 2026. Harap baca dokumen ini dengan seksama sebelum menggunakan platform forsdigpay.
        </motion.p>
      </div>

      {/* Summary Box */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-6 border-indigo-500/20 bg-indigo-500/5 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <FileText size={80} />
        </div>
        <h2 className="text-white font-bold text-lg mb-3 flex items-center gap-2">
          <Info size={18} className="text-indigo-400" />
          Ringkasan (Summary)
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed relative z-10">
          Dengan menggunakan platform forsdigpay, Anda menyetujui bahwa Anda adalah pengguna yang sah, 
          bertanggung jawab penuh atas keamanan akun Anda, dan tunduk pada aturan transaksi yang berlaku di Indonesia. 
          Penyalahgunaan platform akan mengakibatkan tindakan tegas dan pemblokiran akses.
        </p>
      </motion.div>

      {/* Main Content */}
      <div className="space-y-8 relative">
        <div className="absolute left-0 top-0 bottom-0 w-px bg-white/5 ml-4 hidden md:block" />

        {/* Introduction */}
        <section className="relative pl-0 md:pl-12">
          <div className="hidden md:block absolute left-4 top-2 w-3 h-3 bg-indigo-600 rounded-full -translate-x-1.5 border-4 border-slate-900" />
          <h3 className="text-xl font-bold text-white mb-4">1. Pendahuluan</h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            Selamat datang di forsdigpay. Anda wajib membaca, memahami, dan menyetujui seluruh isi Syarat dan Ketentuan ini sebelum mengakses atau menggunakan seluruh layanan yang tersedia dalam platform forsdigpay. Apabila Anda tidak menyetujui salah satu, sebagian, atau seluruh isi Syarat dan Ketentuan ini, maka Anda tidak diperkenankan menggunakan Layanan kami.
          </p>
        </section>

        {sections.map((section, idx) => (
          <motion.section 
            key={section.id}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="relative pl-0 md:pl-12"
          >
            <div className="hidden md:block absolute left-4 top-2 w-3 h-3 bg-slate-700 rounded-full -translate-x-1.5 border-4 border-slate-900" />
            <div className="flex items-center gap-3 mb-4">
              {section.icon}
              <h3 className="text-xl font-bold text-white">{section.title}</h3>
            </div>
            <div className="text-slate-400 leading-relaxed text-sm">
              {section.content}
            </div>
          </motion.section>
        ))}

        {/* Fee Section */}
        <section className="relative pl-0 md:pl-12">
          <div className="hidden md:block absolute left-4 top-2 w-3 h-3 bg-slate-700 rounded-full -translate-x-1.5 border-4 border-slate-900" />
          <h3 className="text-xl font-bold text-white mb-4">6. Biaya & Fee</h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            Beberapa layanan di platform forsdigpay dapat dikenakan biaya administrasi atau fee tambahan. Besaran biaya akan diinformasikan secara transparan pada setiap halaman konfirmasi transaksi sebelum Pembayaran dilakukan. Biaya tersebut dapat berubah sewaktu-waktu berdasarkan kebijakan internal kami.
          </p>
        </section>

        {/* Limitation of Liability */}
        <section className="relative pl-0 md:pl-12">
          <div className="hidden md:block absolute left-4 top-2 w-3 h-3 bg-slate-700 rounded-full -translate-x-1.5 border-4 border-slate-900" />
          <h3 className="text-xl font-bold text-white mb-4">8. Pembatasan Tanggung Jawab</h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            forsdigpay tidak bertanggung jawab atas kerugian tidak langsung, kerugian insidental, atau hilangnya keuntungan yang dialami Pengguna akibat kelalaian Pengguna dalam menjaga keamanan perangkat atau informasi rahasia akun.
          </p>
        </section>

        {/* Suspension */}
        <section className="relative pl-0 md:pl-12">
          <div className="hidden md:block absolute left-4 top-2 w-3 h-3 bg-slate-700 rounded-full -translate-x-1.5 border-4 border-slate-900" />
          <h3 className="text-xl font-bold text-white mb-4">9. Penangguhan & Pemblokiran</h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            Kami memiliki otoritas penuh untuk membekukan sementara atau menutup akun Pengguna secara permanen apabila terdapat indikasi kuat adanya pelanggaran hukum, laporan tindak kejahatan dari pihak berwajib, atau pelanggaran berat terhadap poin-poin dalam Syarat dan Ketentuan ini.
          </p>
        </section>

        {/* Closing Sections */}
        <section className="relative pl-0 md:pl-12">
          <div className="hidden md:block absolute left-4 top-2 w-3 h-3 bg-slate-700 rounded-full -translate-x-1.5 border-4 border-slate-900" />
          <h3 className="text-xl font-bold text-white mb-4">10. Perubahan Ketentuan</h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            forsdigpay berhak untuk menambah, mengubah, atau menghapus poin-poin dalam Syarat dan Ketentuan ini sewaktu-waktu untuk menyesuaikan dengan regulasi hukum yang berlaku atau kebijakan operasional. Perubahan akan diinformasikan melalui notifikasi dalam aplikasi.
          </p>
        </section>

        <section className="relative pl-0 md:pl-12">
          <div className="hidden md:block absolute left-4 top-2 w-3 h-3 bg-slate-700 rounded-full -translate-x-1.5 border-4 border-slate-900" />
          <h3 className="text-xl font-bold text-white mb-4">11. Hukum yang Berlaku</h3>
          <p className="text-slate-400 leading-relaxed text-sm">
            Syarat dan Ketentuan ini diatur dan ditafsirkan sesuai dengan hukum Negara Republik Indonesia. Setiap perselisihan yang timbul akan diseleseikan secara musyawarah mufakat, atau melalui jalur hukum formal jika diperlukan.
          </p>
        </section>

        <section className="relative pl-0 md:pl-12">
          <div className="hidden md:block absolute left-4 top-2 w-3 h-3 bg-indigo-600 rounded-full -translate-x-1.5 border-4 border-slate-900" />
          <h3 className="text-xl font-bold text-white mb-4">12. Kontak Kami</h3>
          <div className="glass-card p-6 space-y-2 inline-block">
            <p className="text-slate-200 font-bold">Layanan Pelanggan forsdigpay</p>
            <p className="text-indigo-400 text-sm">support@forsdigpay.com</p>
            <p className="text-slate-400 text-sm">Atau hubungi kami melalui fitur Live Chat Assist di aplikasi.</p>
          </div>
        </section>
      </div>

      {/* Footer Acknowledgement */}
      <div className="text-center py-10 border-t border-white/5">
        <p className="text-slate-500 text-xs">
          © 2026 forsdigpay. Hak Cipta Dilindungi Undang-Undang.
        </p>
      </div>
    </div>
  );
}
