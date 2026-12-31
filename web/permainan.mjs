// Sembilan game Main bebas: kode, nama, dan apa yang dilatih. Dipakai Arena dan Peta Kila.
export const permainanBebas=[
  ['laut','Laut Bintang','Arah dan rute'],
  ['angkasa','Roket Angka','Atur bahan bakar'],
  ['pasar','Pasar Ceria','Jumlah dan paket'],
  ['kereta','Kereta Angka','Urutan bilangan'],
  ['ingatan','Kotak Kejutan','Cari pasangan'],
  ['kastel','Kastel Ajaib','Tinggi menara'],
  ['timbang','Timbang Tepat','Berat dan satuan'],
  ['pola','Jejak Pola','Pola berulang'],
  ['pulau','Pulau Kubus','Susun kubus']
].map(([id,nama,ringkas])=>({id,nama,ringkas}))
export const kunciBebas='arkana.ja1.arena.v1'
export const alamatBebas=(id,g,n)=>id==='pulau'?`#/pulau/${g}/${n}`:`#/main/${id}/${g}/${n}`
export const slotBebas=(id,g,n)=>[id,g,n].join('-')
