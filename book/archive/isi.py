# Peta materi dan hasil tiap langkah, per halaman
Chapter = {
 1:('Kota Balok',5), 2:('Stasiun Kereta',10), 3:('Bukit Tenda',10),
 4:('Dermaga',20), 5:('Mercusuar',20), 6:('Pulau Harta',40)}
info = {
 2: ('Cara bermain',''),
 3: ('Balok bertambah','Hitung balok di kedua kelompok.\nTulis jumlahnya di kotak kosong.'),
 4: ('Balok diambil','Coret balok sebanyak angka setelah tanda −.\nTulis berapa balok yang tersisa.'),
 5: ('Jalan ke stasiun','Ikuti setiap panah. Tulis hasilnya di lingkaran.\nMulai lagi dari angka di kiri pada tiap baris.'),
 6: ('Gerbong muatan','Satu titik berarti satu paket. Gambar titik untuk\ntanda +. Coret titik untuk tanda −. Tulis hasilnya.'),
 7: ('Penuhi gerbong','Isi tiap petak kosong dengan satu titik.\nBerapa titik yang kamu tambahkan?'),
 8: ('Kereta berangkat!','Ikuti panah dan isi lingkaran kosong.\nCek hitunganmu saat sampai di angka 4.'),
 9: ('Bekal di tenda','Dengarkan ceritanya. Setelah setiap perubahan,\ntulis jumlah yang baru di lingkaran.'),
 10: ('Tambah atau kurang?','Lingkari satu pilihan di atas tiap panah.\nMana yang membuat hitungannya benar?'),
 11: ('Jalan setapak','Ikuti panah menuju dermaga. Cek hitunganmu\ndi setiap pos yang sudah terisi.'),
 12: ('Singgah di 10','Tambahkan sebagian dulu sampai 10.\nLalu tambahkan sisanya. Isi kedua lingkaran.'),
 13: ('Bongkar muatan','Kurangi sebagian dulu sampai 10.\nLalu kurangi sisanya. Isi kedua lingkaran.'),
 14: ('Layar terkembang','Hitung dari satu pos ke pos berikutnya.\nCek hasilmu di pos yang sudah terisi.'),
 15: ('Dua jalur cahaya','Hitung jalur atas dan bawah. Lingkari hasil\nakhir yang sama dengan angka tujuan.'),
 16: ('Angka yang keliru','Angka awal dan panah sudah benar. Lingkari satu\nhasil yang salah. Tulis gantinya di kotak.'),
 17: ('Keliling menara','Mulai di puncak menara. Ikuti arah panah.\nCek hasilmu di pos yang sudah terisi.'),
 18: ('Keping emas','Tiap kantong berisi 10 keping. Tulis jumlah\nsemua keping, lalu ikuti kedua panah.'),
 19: ('Kode peti harta','Ikuti panah dari angka 12. Tulis hasilmu di tiap\nkotak. Angka terakhir adalah kode peti.'),
 20: ('Harta ditemukan!','Isi lingkaran kosong sesuai arah panah.\nCek hasilmu di setiap pos yang sudah terisi.'),
 21: ('Jalur buatanku','')
}
basics={3:[(1,2),(2,2),(2,3)],4:[(5,-2),(4,-3),(3,-3)]}
frames={6:[(5,2),(9,-3),(6,4)],7:[(8,2),(6,4),(5,5)]}
short={
 2:[(3,[2,-1])],
 5:[(1,[2,-1]),(4,[-3,2]),(2,[3,-5])],
 9:[(4,[3,-2]),(6,[-4,3]),(3,[5,-6])],
 10:[(2,[3,-1]),(8,[-2,-3]),(3,[4,3])],
 12:[(8,[2,3]),(7,[3,4]),(9,[1,5])],
 13:[(13,[-3,-2]),(15,[-5,-3]),(12,[-2,-5])],
 16:[(8,[4,-2,5]),(17,[-5,-3,2]),(9,[6,3,-4])],
 18:[(13,[10,-2]),(24,[-10,5]),(32,[-2,10])]
}
stories=['Ada 4 roti. Ditambah 3 roti. Lalu 2 roti dimakan.',
         'Ada 6 gelas di rak. Diambil 4. Lalu 3 ditaruh lagi.',
         'Ada 3 senter. Ditambah 5 lagi. Lalu 6 dipinjam.']
bad=[(2,11),(1,13),(3,16)]
forks=[(8,13,[(4,-2),(7,-2)]),(15,9,[(-8,2),(-5,3)]),(9,16,[(6,3),(4,3)])]
# Mulai, operasi, jumlah kolom, indeks pos bantu
paths={
 8:(3,[2,3,-4,2,-5,6,3,-2],3,[3]),
 11:(6,[-4,5,-1,3,-4,-3,6,2,-7,1,3],4,[3,5,8]),
 14:(7,[3,4,-2,6,-5,2,-5,-4,7,5,-2,-7,1,9,-3],4,[7]),
 17:(18,[-6,3,-7,5,6,-4,-5,7,-8,3,4,-2,-6,5,7],4,[7]),
 19:(12,[3,5,2,-4,7,-2,4,-7,9,-3,-5,7,-4,6,-3],4,[8]),
 20:(21,[4,-3,8,5,-7,3,6,-4,-3,-6,8,-5,7,4,-9,3,8,-6,3],4,[4,9,14])
}
def seq(n,ops):
 a=[n]
 for t in ops: a.append(a[-1]+t)
 return a
def fmt(n):return ('+' if n>0 else '−')+str(abs(n))
if __name__=='__main__':
 for p,(n,ops,col,check) in paths.items():
  a=seq(n,ops)
  assert (len(a)%col)==0 and min(a)>=0 and max(a)<=Chapter[(p-3)//3+1][1]
  print(p,a,'cek', [a[i] for i in check])
 for p,s in short.items():print(p, [seq(n,ops) for n,ops in s])
 for n,target,opts in forks:
  print(n,target,[seq(n,ops) for ops in opts])
  assert sum(seq(n,ops)[-1]==target for ops in opts)==1
