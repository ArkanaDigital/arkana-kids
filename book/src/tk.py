from itertools import accumulate
chapters={0:[]}
def ch(name,goal,m):
 global pages,lim
 pages=[];lim=m;chapters[0].append(dict(name=name,goal=goal,pages=pages))
def add(t,a,h,k,rs):
 pages.append(dict(title=t,ask=a,hint=h,kind=k,rows=list(rs)))
def f(n):return ('+' if n>0 else '−')+str(abs(n))
def block(t,h,rs):
 add(t,'Hitung semua balok. Tulis jumlahnya di kotak.' if rs[0][1]>0 else 'Coret balok sesuai tanda kurang. Tulis berapa yang tersisa.',h,'blocks',[[a,b,a+b] for a,b in rs])
def dots(t,h,rs):
 add(t,'Gambar titik untuk +. Coret titik untuk −. Tulis jumlah akhirnya.',h,'dots',[[a,b,a+b] for a,b in rs])
def path(t,h,rs,trail=False):
 rows=[]
 for r in rs:
  nums=list(accumulate(r));assert min(nums)>=0 and max(nums)<=lim,(t,nums)
  rows.append([r[0],list(map(f,r[1:])),nums[1:]])
 add(t,'Ikuti panah dari awal sampai akhir. Isi setiap pos kosong.' if trail else 'Mulai dari kiri di tiap baris. Hitung dan isi semua pos kosong.',h,'trail' if trail else 'chain',rows)
def count(t,h,vals):
 add(t,'Hitung balok di setiap baris. Lingkari angka yang cocok.',h,'count',[[n,r,'ABC'[r.index(n)]] for n,r in vals])
def pair(t,h,nums):
 add(t,'Tarik garis dari hitungan di kiri ke hasilnya di kanan.',h,'match',[[f'{a} {f(b)[0]} {abs(b)}',a+b] for a,b in nums])
def stories(t,h,rs):add(t,'Dengarkan ceritanya. Boleh menggambar titik sebelum menulis hasil.',h,'story',rs)
def split(t,h,nums):
 add(t,'Isi petak kosong dengan titik sampai penuh. Berapa titik yang kamu tambahkan?',h,'fill',[[n,10,10-n] for n in nums])
def coin(t,h,nums):
 add(t,'Hitung 10 untuk tiap kantong dan 1 untuk tiap keping lepas. Isi lingkaran awal, lalu ikuti panah.',h,'gold',[[n,[f(x) for x in ops],list(accumulate([n]+ops))] for n,*ops in nums])
def order(t,h,nums):
 add(t,'Susun dari yang terkecil ke yang terbesar. Tulis satu bilangan per kotak.',h,'order',[[ns,sorted(ns)] for ns in nums])
def check(t,h,rs):
 add(t,'Lingkari Benar atau Salah. Jika salah, tulis hasil yang benar di kotak.',h,'judge',[[f'{n} {f(d)[0]} {abs(d)}',b,n+d] for n,d,b in rs])
def branch(t,h,rs):
 rows=[]
 for n,goal,a,b,c,d in rs:
  sol=[n+a,n+a+b,n+c,n+c+d];assert sol[1::2].count(goal)==1,(t,sol,goal)
  assert min(sol)>=0 and max(sol)<=lim
  rows.append([n,goal,[f(a),f(b),f(c),f(d)],sol])
 add(t,'Hitung jalur atas dan bawah. Lingkari hasil akhir yang sama dengan tujuan.',h,'fork',rows)
def sign(t,h,rs):
 add(t,'Lingkari satu pilihan di atas setiap panah agar hasilnya tepat.',h,'sign',[[[n,n+a,n+a+b],[f(a),f(b)]] for n,a,b in rs])
def bridge(t,h,ns):
 rs=[]
 for n,d in ns:
  rs.append([n,[f(10-n),f(n+d-10)],[10,n+d]])
 add(t,'Singgah di 10 sebelum lanjut. Isi kedua lingkaran pada setiap baris.',h,'bridge',rs)
def sortbig(t,h,rs):
 add(t,'Lingkari bilangan yang lebih besar di setiap pasangan.',h,'pick',[[a,b,max(a,b)] for a,b in rs])
ch('Kota Balok','Membilang, menambah, dan mengambil balok sampai 5.',5)
count('Satu per satu','Sentuh setiap balok sekali. Sebutkan angkanya sambil menghitung.',[(1,[1,2,3]),(3,[2,1,3]),(2,[3,2,1])])
count('Menara kecil','Setelah menyentuh balok terakhir, ulangi jumlahnya dengan suara lantang.',[(4,[2,4,5]),(3,[3,4,5]),(5,[4,3,5])])
add('Bangun menaramu','Gambar satu lingkaran untuk setiap balok yang diminta.','Jika angkanya 2, gambar dua lingkaran. Hitung ulang gambarmu.','draw',[[a,a] for a in [2,4,1,5]])
order('Kecil lalu besar','Bayangkan menara yang paling pendek. Tulis angkanya dulu.',[[2,3,1],[4,2,5],[5,1,3]])
block('Satu balok lagi','Ambil satu balok lagi. Sesudah 2 ada 3, jadi 2 + 1 = 3.',[(1,1),(3,1),(4,1)])
block('Satukan dua kelompok','Gabungkan dua kelompok kecil. Coba pakai balok sungguhan.',[(1,2),(2,2),(2,3)])
block('Balok dipindah','Jika 3 balok diambil 1, masih ada 2.',[(2,-1),(4,-1),(5,-2)])
block('Ketika semua habis','Jika tidak ada yang tersisa, tulis 0. Sebutkan “nol”.',[(5,-3),(4,-3),(3,-3)])
path('Lompatan pertama','Hasil pertama menjadi angka awal untuk panah berikutnya.',[[1,2,-1],[4,-3,2],[2,3,-5]])
path('Keluar dari kota','Berhenti di pos berisi angka. Apakah hasilmu sama?',[[2,1,2,-2,1,-3,2,-1,3]],True)
ch('Stasiun Kereta','Mengenali jumlah sampai 10 dan menemukan pasangan pembentuk 10.',10)
count('Balok di peron','Temukan lima balok di baris atas. Lalu hitung balok di bawahnya.',[(6,[6,7,8]),(8,[7,8,9]),(9,[8,10,9])])
add('Berapa paketnya?','Gambar titik sebanyak angka di kiri. Isi baris atas lebih dulu.','Setiap baris memuat 5 titik. Untuk membuat 6, isi 5 di atas dan 1 di bawah.','draw',[[n,n] for n in [5,6,8,10]])
order('Nomor gerbong','Mulai dari nomor yang paling kecil.',[[7,5,6],[9,8,10],[10,6,8]])
sortbig('Peron mana lebih ramai?','Buat dua kelompok balok. Kelompok mana yang isinya lebih banyak?',[(3,6),(8,4),(5,9),(10,7)])
dots('Paket baru','Setiap titik adalah satu paket. Tambahkan titik tanpa menimpa titik lama.',[(4,2),(6,2),(7,3)])
dots('Paket diturunkan','Mulailah mencoret dari titik terakhir di kanan.',[(7,-2),(8,-3),(10,-4)])
split('Dua baris penuh','Satu gerbong punya 10 petak. Ada 9 titik, jadi perlu 1 titik lagi.',[8,7,6])
split('Pasangan sepuluh','Cek jumlah titik lama dan titik baru. Semuanya harus berjumlah 10.',[5,4,2])
path('Naik dan turun','Gunakan sepuluh balok. Geser sebagian mendekat atau menjauh.',[[3,2,1],[7,-3,2],[8,2,-4]])
path('Kereta berangkat!','Ikuti panah yang berbelok. Angka di pos bantu bisa kamu pakai untuk mengecek.',[[3,2,3,-4,2,-5,6,3,-2]],True)
ch('Bukit Tenda','Mengikuti perubahan jumlah dan memilih tanda tambah atau kurang sampai 10.',10)
block('Bekal dari kota','Kelompokkan dua balok menjadi sepasang untuk membantumu menghitung.',[(2,4),(4,3),(5,4)])
dots('Isi tas bekal','Tanda + menambah isi tas. Tanda − mengurangi isinya.',[(5,3),(9,-4),(4,6)])
pair('Pasangkan lentera','Hitung di kiri dulu. Baru cari hasil yang cocok di kanan.',[(2,4),(9,-1),(3,2),(8,-5)])
stories('Di dalam tenda','Pakai balok untuk mewakili benda yang diceritakan.',[['Ada 4 roti di kotak. Ditambah 3 roti. Berapa roti di kotak sekarang?',7],['Ada 8 gelas di rak. Sebanyak 3 gelas dipakai. Berapa yang masih di rak?',5],['Ada 6 alas duduk. Datang 4 lagi. Berapa alas duduk semuanya?',10]])
path('Mendaki bukit','Setelah menghitung satu panah, sebutkan hasilnya sebelum berpindah.',[[3,2,2],[8,-4,-2],[5,4,-3]])
sign('Tambah atau kurang?','Jika angka berikutnya lebih kecil, pilih tanda kurang.',[(2,3,-1),(8,-2,-3),(3,4,3)])
path('Kembali ke tenda','Ikuti tiap panah dengan ujung pensil.',[[2,3,-2,1],[7,-5,4,2],[10,-4,-3,5]])
check('Periksa catatan bekal','Jika tertulis 3 + 2 = 4, lingkari Salah. Tulis 5 sebagai penggantinya.',[(5,3,8),(10,-4,7),(3,6,8),(7,-5,2)])
stories('Dua perubahan','Gunakan hasil pertama untuk menghitung langkah kedua.',[['Ada 4 biskuit. Ditambah 3 lagi, lalu 2 dimakan. Berapa sisanya?',5],['Ada 6 gelas di rak. Diambil 4, lalu 3 ditaruh lagi. Berapa gelas di rak?',5],['Ada 3 senter. Ditambah 5 lagi, lalu 6 dipinjam. Berapa yang tersisa?',2]])
path('Jalan setapak','Setelah sampai di pos bantu, lanjutkan dari angka yang tertulis di sana.',[[6,-4,5,-1,3,-4,-3,6,2,-7,1,3]],True)
ch('Dermaga','Mengenal belasan dan menggunakan 10 sebagai tempat singgah.',20)
coin('Satu kantong penuh','Mulai dari 10. Hitung satu langkah lagi untuk tiap keping lepas.',[[11,1,1],[13,1,2],[15,2,1]])
order('Urutan perahu','Lihat angka puluhan dulu. Jika sama, bandingkan angka satuan.',[[12,11,13],[16,13,15],[19,20,17]])
sortbig('Peti yang lebih penuh','Satu puluhan lebih banyak daripada sembilan satuan.',[(9,11),(13,10),(15,18),(20,19)])
split('Isi perahu sampai 10','Hitung petak yang belum terisi. Itulah jumlah titik yang perlu ditambah.',[9,6,3])
bridge('Singgah di sepuluh','Untuk 6 + 6, tambahkan 4 dulu agar menjadi 10. Lalu tambah 2 lagi.',[(8,5),(7,7),(9,6)])
bridge('Bongkar muatan','Untuk 14 − 6, kurangi 4 dulu agar menjadi 10. Lalu kurangi 2 lagi.',[(13,-5),(15,-8),(12,-7)])
pair('Pasangkan peti','Coba pisahkan bilangan menjadi dua bagian untuk melewati 10.',[(9,3),(11,-3),(8,6),(15,-8)])
path('Menuju laut lepas','Periksa hasil di setiap langkah dengan balok.',[[9,3,2],[15,-3,-4],[8,5,-7]])
sign('Layar berubah arah','Cari dulu apakah hasilnya naik atau turun. Lalu hitung selisihnya.',[(8,4,-2),(16,-3,5),(14,-6,9)])
path('Layar terkembang','Kamu boleh istirahat di pos bantu. Mulai lagi dari angka yang ada di sana.',[[7,3,4,-2,6,-5,2,-5,-4,7,5,-2,-7,1,9,-3]],True)
ch('Mercusuar','Membandingkan dua cara berhitung dan memperbaiki hasil yang keliru.',20)
sortbig('Cahaya paling jauh','Bila puluhannya sama, lihat angka satuannya.',[(14,12),(9,17),(19,20),(18,16)])
pair('Pasangan di menara','Sebutkan hitungan sebelum menarik garis.',[(12,3),(16,-5),(8,6),(19,-7)])
check('Catatan penjaga','Hitung dulu bagian di kiri. Baru lihat apakah hasil di kanan cocok.',[(9,4,12),(17,-3,14),(13,6,19),(20,-8,13)])
sign('Sinyal yang cocok','Bandingkan angka di kedua ujung panah.',[(7,5,-4),(18,-9,6),(14,6,-7)])
path('Naik tangga menara','Gunakan 10 sebagai tempat singgah bila perlu.',[[9,3,2,-6],[16,-7,5,3],[19,-6,-4,8]])
branch('Dua jalur cahaya','Kedua jalur berawal dari angka yang sama. Hitung jalur atas dulu.',[(8,13,4,-2,7,-2),(15,9,-8,2,-5,3)])
stories('Di gudang menara','Ceritakan perubahan jumlah benda sambil memindahkan balok.',[['Gudang berisi 12 lampu. Datang 6 lampu, lalu 4 dikirim ke menara. Berapa yang masih di gudang?',14],['Ada 15 kotak. Sebanyak 7 dikirim. Datang lagi 3 kotak. Berapa kotak sekarang?',11],['Ada 20 baterai. Dipakai 4 untuk senter dan 6 untuk radio. Berapa yang tersisa?',10]])
branch('Pilih jalan pulang','Cocokkan hasil akhir tiap jalur dengan angka tujuan.',[(9,16,6,3,4,3),(18,10,-4,-4,-6,2),(7,11,8,-3,9,-5)])
path('Tangga berputar','Lanjutkan dari angka di titik belok. Arah panah menentukan urutan.',[[13,-5,6,2,-7,5,4,-8,9,-6,2,-5]],True)
path('Keliling menara','Periksa angka di pos bantu sebelum menuju finis.',[[18,-6,3,-7,5,6,-4,-5,7,-8,3,4,-2,-6,5,7]],True)
ch('Pulau Harta','Mencoba pengelompokan puluhan dan jalur hitung sampai 40 bersama pendamping.',40)
coin('Membuka kantong','Hitung isi kantong, lalu tambah keping lepas satu per satu. Itulah jumlah awal.',[[12,2,-1],[21,1,2],[30,2,-1]])
order('Nomor peti','Bandingkan banyaknya puluhan sebelum membandingkan satuan.',[[21,19,20],[31,29,30],[39,40,28]])
sortbig('Mana yang lebih banyak?','Bandingkan angka puluhan. Jika sama, pilih yang satuannya lebih banyak.',[(21,18),(25,32),(38,36),(29,40)])
coin('Keping emas','Hitung semua keping dulu. Panah +10 menambah satu kantong. Panah −10 mengambil satu kantong.',[[13,10,-2],[24,-10,5],[32,-2,10]])
path('Sepuluh demi sepuluh','Setiap +10 berarti satu kantong lagi. Setiap −10 berarti satu kantong diambil.',[[11,10,10],[35,-10,-10],[17,10,-3]])
pair('Hitung isi peti','Setelah mengubah puluhan, cek satuanmu.',[(18,10),(37,-10),(24,6),(40,-5)])
sign('Sandi pulau','Bila jumlahnya bertambah, pilih tanda tambah. Bila berkurang, pilih tanda kurang.',[(13,10,-3),(32,-10,6),(21,9,10)])
branch('Jalur ke peti','Ceritakan mengapa hanya satu jalur yang mencapai tujuan.',[(19,25,10,-4,5,3),(30,26,-10,3,-6,2)])
path('Kode peti harta','Angka di lingkaran finis adalah kode untuk membuka peti.',[[12,3,5,2,-4,7,-2,4,-7,9,-3,-5,7,-4,6,-3]],True)
path('Harta ditemukan!','Cek hasilmu di setiap pos bantu. Kamu boleh berhenti sebentar di sana.',[[21,4,-3,8,5,-7,3,6,-4,-3,-6,8,-5,7,4,-9,3,8,-6,3]],True)
assert [len(ch['pages']) for ch in chapters[0]]==[10]*6
