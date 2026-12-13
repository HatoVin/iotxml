import { Link } from 'react-router-dom'
import { UrgencyLabel } from '../../components/sos/labels'

// Isi FAQ Pusat Bantuan. ctx: { base, admin, lo, hi } (batas BPM dari Pengaturan > Sistem).
// text = versi teks biasa untuk pencarian.
export function faqItems({ base, admin, lo, hi }) {
  const devicesPage = admin ? `${base}/penugasan` : '/gelang-saya'
  return [
    {
      q: 'Bagaimana cara memakai gelang?',
      text: 'pakai gelang pergelangan tangan isi daya baterai wifi',
      a: (
        <ul className="list-disc space-y-1 pl-5">
          <li>Pakai gelang di pergelangan tangan dengan sensor menempel ke kulit supaya detak jantung terbaca.</li>
          <li>Isi daya sampai penuh. Peringatan muncul di dashboard saat baterai di bawah 20%.</li>
          <li>Gelang mengirim data lewat WiFi 2,4 GHz. Pastikan WiFi di rumah pemakai menyala.</li>
          <li>Kalau BPM tertulis "—", sensor belum membaca dengan stabil. Kencangkan sedikit tali gelang.</li>
        </ul>
      ),
    },
    {
      q: 'Bagaimana gerakan Triple Wrist Twist?',
      text: 'gestur gerakan triple wrist twist putar pergelangan',
      a: (
        <p>
          Putar pergelangan tangan bolak-balik tiga kali dengan cepat. Model di dalam gelang mengenali gerakan ini lalu
          mengirim SOS. Gerakan sehari-hari yang pelan tidak memicu SOS. Di dashboard sumbernya tertulis "Gestur".
        </p>
      ),
    },
    {
      q: 'Bisakah mengirim SOS lewat sentuhan?',
      text: 'sos sentuhan tombol sentuh touch',
      a: (
        <p>
          Bisa. Sentuh sensor sentuh pada gelang untuk mengirim SOS tanpa gerakan, berguna saat tangan sulit digerakkan.
          Di dashboard sumbernya tertulis "Sentuhan".
        </p>
      ),
    },
    {
      q: 'Apa arti urgensi NORMAL, HIGH, dan CRITICAL?',
      text: 'urgensi normal high critical tinggi kritis arti',
      a: (
        <dl className="grid gap-2">
          <div>
            <dt className="font-medium">
              NORMAL · <UrgencyLabel urgency="NORMAL" className="font-normal" />
            </dt>
            <dd>Tidak ada SOS. Pemakai dalam keadaan biasa.</dd>
          </div>
          <div>
            <dt className="font-medium">
              HIGH · <UrgencyLabel urgency="HIGH" className="font-normal" />
            </dt>
            <dd>SOS terkirim dengan detak jantung normal atau belum terbaca. Segera tanggapi.</dd>
          </div>
          <div>
            <dt className="font-medium">
              CRITICAL · <UrgencyLabel urgency="CRITICAL" className="font-normal" />
            </dt>
            <dd>
              SOS terkirim dan detak jantung di luar batas normal ({lo}–{hi} BPM). Tanggapi saat itu juga.
            </dd>
          </div>
        </dl>
      ),
    },
    {
      q: 'Apa yang harus dilakukan saat ada SOS?',
      text: 'sos tanggapi apa yang dilakukan langkah alarm palsu selesai',
      a: (
        <ol className="list-decimal space-y-1 pl-5">
          <li>Tekan <strong>Tanggapi</strong> pada banner merah atau di Riwayat SOS, lalu pilih tindakan.</li>
          <li>Hubungi pemakai atau keluarganya. Kalau tidak ada jawaban, segera menuju lokasi.</li>
          <li>Kalau keadaan gawat, telepon nomor darurat (112) tanpa menunggu.</li>
          <li>Setelah aman, tandai <strong>Selesai</strong> dan tulis catatan. Pilih <strong>Alarm palsu</strong> bila SOS tidak disengaja.</li>
        </ol>
      ),
    },
    {
      q: 'Bagaimana cara mengetahui lokasi pemakai?',
      text: 'lokasi peta cari gelang posisi akurasi wifi google maps find location',
      a: (
        <div className="space-y-2">
          <p>
            Buka{' '}
            <Link to={`${base}/peta`} className="font-medium text-primary underline-offset-4 hover:underline">
              Peta Gelang
            </Link>{' '}
            lalu pilih gelangnya. Tekan <strong>Cari gelang</strong> untuk meminta lokasi terbaru, atau{' '}
            <strong>Buka di Google Maps</strong> untuk petunjuk arah.
          </p>
          <p>
            Lokasi diperkirakan dari WiFi di sekitar gelang, jadi ketepatannya puluhan sampai ratusan meter. Lingkaran di
            peta menunjukkan kisarannya. Gelang yang tidak tersambung WiFi hanya menampilkan <strong>lokasi terakhir</strong>.
          </p>
        </div>
      ),
    },
    {
      q: 'Bagaimana cara menghubungkan gelang baru?',
      text: 'hubungkan gelang baru daftar sambungkan firmware engineer',
      a: (
        <p>
          Buka{' '}
          <Link to={devicesPage} className="font-medium text-primary underline-offset-4 hover:underline">
            {admin ? 'Gelang & Penugasan' : 'Gelang Saya'}
          </Link>{' '}
          lalu tekan <strong>Hubungkan Gelang</strong>. Isi ID gelang dan nama pemakai, kirim panduan ke tim Engineer
          (ID gelang dan URL Firebase), lalu tunggu sampai gelang mengirim data pertama.
        </p>
      ),
    },
    {
      q: 'Kenapa gelang tampil offline atau "Tidak diketahui"?',
      text: 'offline tidak diketahui tidak terhubung data terakhir',
      a: (
        <p>
          Gelang tidak mengirim data dalam beberapa saat terakhir: baterai habis, WiFi mati, atau di luar jangkauan.
          Dashboard tidak menganggap gelang offline sebagai "Aman". Cek baterai dan WiFi, lalu gunakan{' '}
          <strong>Uji koneksi</strong> di halaman detail gelang.
        </p>
      ),
    },
  ]
}
