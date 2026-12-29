/** Cari lembar dari teks QR atau kode yang diketik. Tidak perlu koneksi jaringan. */
export function cariLembar(buku, masukan) {
  if (typeof masukan !== 'string') return null
  const kode = masukan.trim().toUpperCase()
  if (!/^JA1-(TK|S[1-6])-0[1-6]-(0[1-9]|10)$/.test(kode)) return null
  if (buku?.edition !== 'JA1' || buku.version !== 1) return null
  return Object.hasOwn(buku.worksheets, kode) ? buku.worksheets[kode] : null
}
