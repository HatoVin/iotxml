import { toast } from 'sonner'

const SLOW_MS = 5000

// Menunggu hasil simpan ({ ok } | { error }) lalu menampilkan toast. Tanpa internet Firebase tidak
// menjawab sampai tersambung lagi, jadi setelah 5 detik pengguna diberi tahu.
export async function showSaved(result, message) {
  const slow = setTimeout(
    () => toast.warning('Belum terkirim. Periksa koneksi internet dan jangan tutup halaman ini.'),
    SLOW_MS,
  )
  const { error } = (await result) || {}
  clearTimeout(slow)
  if (error) toast.error(`Gagal menyimpan: ${error}`)
  else toast.success(message)
  return !error
}
