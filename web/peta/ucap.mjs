// Ujaran Kila di peta. Kunci menjadi nama rekaman /assets/voices/peta-<kunci>.mp3.
export const ucapPeta={
  sapa:'Naik helikopter, yuk! Dari sini semua permainan kelihatan.',
  ayo:'Ayo ke sini! Kamu belum pernah main di sini.',
  lanjut:'Yang ini belum selesai. Lanjutkan, yuk!',
  berikut:'Mau coba yang ini?',
  baru:'Lihat! Lampu baru menyala!',
  penuh:'Alhamdulillah, semua lampu di sini sudah menyala!',
  gembok:'Masih terkunci. Yuk, kita buka dulu!',
  daftar:'Ini daftar semuanya. Pilih yang kamu mau.',
  kosong:'Tidak ada yang seperti itu di sini.',
  math:'Pulau Matematika! Di sini kita berlatih berhitung.',
  tualang:'Pulau Petualangan! Naik roket, bantu Kila menyalakan mercusuar.',
  main:'Pulau Main Bebas! Ada sembilan permainan.',
  ipa:'Pulau IPA! Kita coba, lalu kita amati.',
  tauhid:'Pulau Tauhid! Ada kisah para nabi dan sahabat.',
  bahasa:'Pulau Bahasa! Susun kata di atas kereta.',
  halaman:'Halaman Kila! Ada kado, mainan, dan cerita.'
}
export const klipPeta=k=>({role:'kila',text:ucapPeta[k],clip:`voices/peta-${k}`})
