// Ekspor CSV yang aman dibuka di Excel / Google Sheets.

// Sel yang diawali = + - @ bisa dijalankan sebagai rumus oleh spreadsheet (CSV injection).
const safe = (v) => {
  const s = v == null ? '' : String(v)
  const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return /[",\n;]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded
}

// columns: [[judul, (baris) => nilai], ...]
export function toCsv(rows, columns) {
  const head = columns.map(([h]) => safe(h)).join(',')
  const body = rows.map((r) => columns.map(([, get]) => safe(get(r))).join(','))
  return [head, ...body].join('\r\n')
}

// Unduh teks sebagai file. BOM di depan supaya Excel membaca UTF-8 dengan benar.
export function downloadText(filename, text, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob(['﻿', text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const stamp = (d = new Date()) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
