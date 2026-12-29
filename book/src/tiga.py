"""Jejak Angka. Konten asli kelas 3 dan 4, tersusun per tujuan."""
import ast, operator, re
from fractions import Fraction
chapters = {3: [],4: []}
def ch(g,name,goal):
    global pages
    pages=[]
    chapters[g].append(dict(name=name,goal=goal,pages=pages))
def page(k,title,ask,hint,rows,**kw):
    pages.append(dict(kind=k,title=title,ask=ask,hint=hint,rows=list(rows),**kw))

ops = {ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv}
def value(n):
    if isinstance(n,ast.Constant): return Fraction(n.value)
    return ops[type(n.op)](value(n.left),value(n.right))
def num(n):
    return value(ast.parse(str(n),mode='eval').body)
def f(n):
    if isinstance(n,str):return n
    if isinstance(n,Fraction) and n.denominator!=1:return str(n)
    return format(int(n),',').replace(',','.')
def show(s):
    if isinstance(s,str) and s.startswith('!'):return s[1:]
    t=re.sub(r'[0-9]+',lambda m:f(int(m[0])),str(s))
    return re.sub(r'([+*/-])',lambda m:' '+ {'+':'+','-':'−','*':'×','/':'÷'}[m[0]]+' ',t)
def calc(t,h,lines,ask='Hitung dan isi setiap kotak.'):
    page('calc',t,ask,h,[[show(s),f(num(s))] for s in lines.split()])
def match(t,h,lines,ask='Tarik garis untuk menghubungkan soal dengan hasilnya.'):
    if isinstance(lines,str):lines=[[show(s),f(num(s))] for s in lines.split()]
    page('match',t,ask,h,[list(pair) for pair in lines])
def cmp(t,h,lines,fraction=False):
    rows=[]
    for q in lines.split():
        a,b=q.split('|'); x,y=num(a),num(b)
        rows.append([a if fraction else show(a), b if fraction else show(b),'<' if x<y else '>' if x>y else '='])
    page('compare',t,'Tulis <, >, atau = di antara kedua nilai.',h,rows)
def pat(t,h,starts):
    rows=[]
    for a,d in starts:
        z=[f(a+i*d) for i in range(6)]
        rows.append([z[:4],z[4:]])
    page('pattern',t,'Temukan lompatan yang tetap. Tulis dua bilangan berikutnya.',h,rows)
def order(t,h,lines,rev=False):
    rows=[]
    for line in lines:
        vals=[f(s) for s in line]; seq=[f(s) for s in sorted(line,key=num,reverse=rev)]
        assert vals!=seq and len(set(map(num,line)))==len(line)
        rows.append([vals,seq])
    page('order',t,'Urutkan tiap baris dari yang '+('terbesar ke terkecil.' if rev else 'terkecil ke terbesar.'),h,rows)
def table(t,a,h,head,rows):page('table',t,a,h,[[[f(k) for k in r[:-1]],f(r[-1])] for r in rows],headers=head.split('|'))
def choice(t,h,parts,ask='Lingkari huruf di depan jawaban yang benar.'):
    rows=[]
    for q,z,i in parts:
        opts=z.split('|')
        rows.append([q,opts,'ABC'[i-1]])
    page('choice',t,ask,h,rows)
def gap(t,h,parts,ask='Lengkapi bagian yang kosong agar kedua sisi sama.'):
    rows=[]
    for s,n in parts:
        pre,post=s.split('?')
        rows.append([pre.strip(),post.strip(),f(n)])
    page('gap',t,ask,h,rows)
def judge(t,h,parts):
    if isinstance(parts,str):
        rows=[]
        for s in parts.split():
            v,e=s.split('|');u=num(v)
            rows.append([show(v),f(u+int(e)),f(u)])
    else:rows=[list(q) for q in parts]
    page('judge',t,'Lingkari Benar atau Salah. Jika salah, tulis hasil yang benar.',h,rows)
def story(t,a,h,items):page('story',t,a,h,[list(i) for i in items])
def path(t,h,data,a=None):
    rows=[]
    for line in data.split('|'):
        items=line.split(); start=p=int(items[0]);edges=[];answers=[]
        for k in items[1:]:
            p=num(str(p)+k)
            assert 0<=p<=9999 and p.denominator==1,(p,k)
            answers.append(f(p));edges.append(k.translate(str.maketrans('-*/','−×÷')))
        rows.append([f(start),edges,answers])
    kind='trail' if len(rows)==1 else 'chain'
    page(kind,t,a or ('Ikuti semua panah hingga finis. Isi setiap pos secara berurutan.' if kind=='trail' else 'Ikuti setiap panah. Mulai lagi dari angka kiri pada baris baru.'),h,rows)
def units(t,h,parts,ask='Isi kotak dengan bilangan yang tepat. Perhatikan satuannya.'):
    rows=[[a,b,f(c)] for a,b,c in parts]
    page('gap',t,ask,h,rows)
# Kelas 3. Awali dengan sedikit perbedaan, lalu susun kembali setiap bagian bilangan.
ch(3,'Bilangan sampai 1.000','Mengenali nilai tempat, mengurutkan bilangan, dan melengkapi pola sampai 1.000.')
choice('Dengar dan baca','Enam ratus dua ditulis 602. Tidak ada puluhan di antara 6 dan 2.',[
('Manakah bilangan dua ratus tiga puluh?','203|230|320',2),
('Manakah bilangan empat ratus lima?','405|450|504',1),
('Manakah bilangan tujuh ratus sebelas?','701|771|711',3),
('Manakah bilangan sembilan ratus sembilan?','990|909|999',2)])
table('Bangun bilangan','Gabungkan ratusan, puluhan, dan satuan menjadi satu bilangan.','3 ratusan, 4 puluhan, dan 1 satuan membentuk 341.','Ratusan|Puluhan|Satuan|Bilangan',[(a,b,c,100*a+10*b+c) for a,b,c in [(1,2,3),(3,1,5),(6,2,0),(8,0,7),(9,9,0)]])
match('Uraian di rak angka','Pada 580, angka 8 bernilai 80 karena menempati tempat puluhan.','300+60+5 600+30+5 500+60+3 300+50+6 500+30+6')
gap('Bagian yang hilang','426 = 400 + 20 + 6. Tulis nilai bagian yang hilang, termasuk nolnya.',[
('154 = 100 + 50 + ?',4),('267 = 200 + ? + 7',60),('521 = ? + 20 + 1',500),('807 = 800 + ? + 7',0),('974 = ? + 70 + 4',900)])
cmp('Besar atau kecil?','Bandingkan ratusan lebih dahulu. Jika sama, periksa puluhan lalu satuan.','205|502 574|547 682|681 810|800+10 900+5|950')
order('Nomor loker','Bayangkan bilangan itu berjajar di garis angka. Nomor kecil ada di kiri.',[(120,102,210,201),(491,419,414,441),(603,630,636,606),(990,1000,999,909)])
pat('Naik dan turun tangga','Selisih 216 ke 226 adalah 10. Lanjutkan dengan lompatan yang sama.',[(114,1),(306,10),(842,-10),(500,100)])
path('Lewat batas ratusan','Dari 391, tambahkan 9 untuk sampai ke 400. Lanjutkan dari 400.','184 +10 +6 +5|320 -20 -1 +10|605 -5 -10 -1|889 +1 +10 +100')
choice('Tebak nomor peti','Periksa tiap pilihan. Pilih bilangan yang memenuhi semua petunjuk.',[
('Angkanya di antara 379 dan 381. Nomor berapa?','378|380|382',2),
('Pilih yang lebih dari 520 dan kurang dari 530.','502|532|525',3),
('Nomor mana yang 10 di bawah 700?','690|699|710',1),
('Bilangan mana yang 100 di atas 837?','847|737|937',3),
('Pilih yang bernilai 4 ratusan dan 12 satuan.','412|421|512',1)])
story('Nomor di gudang','Gunakan petunjuk untuk menemukan nomor atau jumlah yang dicari.','Sepuluh bungkus berisi 10 kancing per bungkus memuat 100 kancing.',[
('Ada 6 dus berisi 100 pensil per dus dan 7 pensil lepas. Berapa jumlah semua pensil?','607 pensil'),
('Nomor rak dimulai dari 482 lalu naik 10 tiap rak. Berapa nomor rak keempat?','512'),
('Nomor paket terdiri dari tiga angka. Ratusannya 7, satuannya 2, puluhannya 4 lebih dari 2. Berapa nomornya?','762')])
ch(3,'Tambah dan kurang','Menjumlahkan dan mengurangi bilangan tiga angka serta memeriksa hasilnya.')
calc('Gabungkan ratusan','Jumlahkan satuan dengan satuan, puluhan dengan puluhan, dan ratusan dengan ratusan.','110+200 230+40 312+56 427+32 130+260 251+327 406+153 524+364')
match('Kurangi per tempat','Uraikan 563 − 241 menjadi (500 − 200) + (60 − 40) + (3 − 1).','345-120 776-502 856-341 657-230 959-607')
calc('Simpan satu puluhan','Pada 127 + 16, jumlah satuannya 13. Simpan 1 puluhan dan tulis 3 satuan.','155+8 263+28 186+37 294+18 356+266 465+147 527+185 688+299')
calc('Tukar puluhan','Untuk 62 − 8, tukar 1 puluhan menjadi 10 satuan. Hitung 12 − 8 lebih dahulu.','124-9 351-16 472-35 583-74 625-248 704-165 900-264 1000-358')
cmp('Bandingkan kedua sisi','Hitung kedua sisi dahulu. Bandingkan hasilnya, bukan angka pertamanya.','316+24|350 460-130|195+135 684-79|600 247+156|632-220 800-365|178+257')
gap('Balikkan hitungan','Jika 239 + kotak = 400, nilai kotaknya ialah 400 − 239.',[
('352 + ? = 410',58),('600 − ? = 325',275),('? + 267 = 751',484),('? − 138 = 274',412),('907 − ? = 459',448)])
judge('Periksa catatan stok','Periksa pengurangan dengan menambahkan hasil dan bilangan yang dikurangkan.','277+158|0 602-157|100 438+386|-10 950-483|0 499+492|-1')
table('Stok kertas','Tambahkan lembar yang masuk, lalu kurangi lembar yang terpakai.','Stok awal 110 lembar, masuk 60, dipakai 30. Sisanya 110 + 60 − 30 = 140 lembar.','Awal|Masuk|Dipakai|Sisa',[(a,b,c,a+b-c) for a,b,c in [(145,60,25),(286,152,75),(415,275,136),(574,336,478),(638,247,659)]])
path('Jalur menuju seribu','Saat menambah 198, coba tambahkan 200 dahulu lalu kurangi 2.','246 +54 +128 -75 +47 +215 -89 +174 -128 +96 +134 +198')
story('Paket untuk dibagikan','Tulis hitunganmu. Sertakan satuan pada setiap jawaban.','Kata “tersisa” mengajakmu mencari apa yang masih ada setelah sebagian diambil.',[
('Perpustakaan punya 385 buku. Datang lagi 128 buku. Jika 96 dipinjam, berapa buku yang masih ada?','417 buku'),
('Dari 850 kotak, 237 dikirim pagi hari dan 348 dikirim siang hari. Berapa kotak belum dikirim?','265 kotak'),
('Targetnya 600 botol. Ada 176 botol di rak dan 294 di meja. Berapa lagi yang dibutuhkan?','130 botol')])
ch(3,'Kali dan bagi','Menghubungkan perkalian dengan pembagian dalam kelompok yang sama banyak.')
match('Jumlah berulang','5 + 5 + 5 berarti ada 3 kelompok berisi 5, sehingga dapat ditulis 3 × 5.',[('4 + 4 + 4','3 × 4'),('8 + 8','2 × 8'),('3 + 3 + 3 + 3 + 3','5 × 3'),('7 + 7 + 7','3 × 7')],'Pasangkan penjumlahan dengan perkalian. Faktor pertama menunjukkan banyak kelompok.')
calc('Dua, lima, sepuluh','Untuk mencari 5 × 8, hitung setengah dari 10 × 8.','2*7 5*4 10*3 5*9 2*8 10*7 5*6 2*9 5*7 10*10')
pat('Lompatan perkalian','Jika bilangan bertambah 3 tiap kali, lanjutkan dengan menambahkan 3 lagi.',[(3,3),(4,4),(6,6),(8,8)])
calc('Lengkapi susunan','Jika 6 × 7 terasa sulit, pecah menjadi (5 × 7) + (1 × 7).','3*6 4*8 6*6 7*4 8*6 9*5 7*7 8*9 9*7 9*9')
table('Bungkus sama banyak','Bagi rata semua kancing. Berapa kancing di tiap bungkus?','Ada 32 kancing dibagi ke 4 bungkus. Tiap bungkus berisi 32 ÷ 4 = 8 kancing.','Kancing|Bungkus|Tiap bungkus',[(a*b,b,a) for a,b in [(6,2),(8,5),(9,4),(6,7),(7,8),(9,9)]])
gap('Pasangan yang hilang','Jika 8 × 3 = 24, maka 24 ÷ 3 = 8 dan 24 ÷ 8 = 3.',[
('4 × ? = 28',7),('? × 7 = 42',6),('54 ÷ ? = 6',9),('? ÷ 9 = 8',72),('63 ÷ ? = 9',7)])
cmp('Beda cara, sama hasil?','Pembagian tidak boleh ditukar urutannya. Hitung mulai dari bilangan di kiri.','4*6|3*8 8*5|7*6 72/8|56/8 42/7|54/9 36/6|2*4')
path('Pindah rak','Sesudah membagi, gunakan isi satu kelompok sebagai angka awal berikutnya.','7 *6 /7 *9|8 *8 /8 *5|9 *4 /6 *7|6 *9 /6 *8')
choice('Hitungan yang cocok','Jika tiap kotak memuat 6 dan ada 4 kotak, gunakan 4 × 6 untuk menghitung semuanya.',[
('Bagi 45 klip rata ke 5 tas. Berapa klip per tas?','45 − 5|45 ÷ 5|45 × 5',2),
('Tujuh rak berisi 8 buku per rak. Berapa buku?','7 × 8|7 + 8|8 − 7',1),
('Ada 56 pita, 7 per pak. Berapa pak yang terisi?','56 + 7|56 − 7|56 ÷ 7',3),
('Ada 3 dus isi 8 dan 2 lepas. Berapa semuanya?','3 × (8 + 2)|(3 × 8) + 2|3 + 8 + 2',2)],'Lingkari cara menghitung yang cocok dengan cerita.')
story('Persiapan pameran','Cari jumlah seluruh benda dahulu atau hitung isi setiap kelompok.','Gambar kotak untuk kelompok. Isi satu kotak dengan jumlah yang sama seperti kotak lain.',[
('Ada 6 meja. Di tiap meja ada 7 kartu. Jika 9 kartu disimpan, berapa yang masih dipajang?','33 kartu'),
('Sebanyak 72 ubin dibagi rata ke 8 rak. Empat rak dikosongkan. Berapa ubin yang dipindahkan?','36 ubin'),
('Ada 5 gulung pita, masing-masing 8 m. Semuanya dipotong menjadi bagian 4 m. Ada berapa potong?','10 potong')])
ch(3,'Waktu dan uang','Menghitung lama kegiatan, nilai uang, biaya, dan kembalian dalam situasi sehari-hari.')
match('Menit dalam satu jam','1 jam = 60 menit. Jadi 1 jam 5 menit sama dengan 65 menit.',[('Setengah jam','30 menit'),('Seperempat jam','15 menit'),('Tiga perempat jam','45 menit'),('1 jam 15 menit','75 menit'),('2 jam','120 menit')],'Hubungkan durasi di kiri dengan jumlah menit yang sama di kanan.')
units('Jam menjadi menit','Untuk 2 jam 5 menit, jumlahkan 60 + 60 + 5 = 125 menit.',[(str(a)+' jam '+str(b)+' menit =','menit',60*a+b) for a,b in [(1,12),(1,45),(2,10),(2,35),(3,20)]])
def jam(m):return f'{m//60:02d}.{m%60:02d}'
table('Jadwal keberangkatan','Hitung lama perjalanan dalam menit. Semua perjalanan pada hari yang sama.','Dari 07.50 ke 08.15 ada 10 menit menuju 08.00 dan 15 menit lagi. Totalnya 25 menit.','Berangkat|Tiba|Lama (menit)',[(jam(a),jam(a+b),b) for a,b in [(480,25),(555,30),(645,40),(810,55),(945,80)]])
choice('Kapan selesai?','Saat menit mencapai 60, tambah satu jam lalu hitung sisa menit.',[
('Mulai 08.10 selama 35 menit. Kapan selesai?','08.45|08.35|09.15',1),
('Mulai 09.45 selama 30 menit. Kapan selesai?','09.55|10.05|10.15',3),
('Mulai 10.35 selama 50 menit. Kapan selesai?','11.15|11.25|11.35',2),
('Mulai 13.25 selama 95 menit. Kapan selesai?','15.00|14.20|14.50',1)])
path('Hitung sisa waktu','Jika tersedia 45 menit lalu dipakai 8 menit, waktu tersisa 37 menit.','60 -15 -20 +10|90 -25 -30 +15|120 -45 -35 +20|180 -55 -50 -25','Hitung sisa menit. Tanda + untuk tambahan waktu dan − untuk waktu terpakai.')
calc('Berapa rupiah?','Tiga lembar uang seribu bernilai 3 × 1.000 = 3.000 rupiah.','500+500 1000+500 2000+1000 2000+500 5*500 4*1000 2*2000 3*2000','Jumlahkan nilai uang. Tulis hasilnya dalam rupiah.')
cmp('Dua dompet','Dua lembar uang dua ribu sama nilainya dengan empat lembar uang seribu.','2*500|1000 1000+2000|2*2000 5000|4*1000 3*2000|5000+1000 5*500|3000')
table('Kembalian di kios','Cari kembalian dalam rupiah. Kurangi uang yang dibayar dengan harga barang.','Untuk barang seharga Rp3.500 yang dibayar Rp5.000, kembaliannya Rp1.500.','Harga|Dibayar|Kembalian',[(a,b,b-a) for a,b in [(1500,2000),(2200,5000),(4750,5000),(6400,10000),(8250,10000)]])
judge('Cek struk belanja','Semua angka menyatakan rupiah. Taksir dulu apakah totalnya masuk akal.','3500+1200|0 5000-2700|100 3*1500|0 10000-6850|-1000 2*2500+750|500')
story('Sore di toko buku','Hitung waktu dan biaya dengan cermat. Tulis satuannya.','Untuk mencari waktu mulai, mundurlah dari waktu selesai sesuai lama kegiatan.',[
('Toko akan tutup pukul 17.00. Jika sekarang pukul 16.25, berapa menit lagi sampai tutup?','35 menit'),
('Dua buku tulis masing-masing Rp3.000 dan satu map Rp1.500. Berapa kembalian dari Rp10.000?','Rp2.500'),
('Perjalanan ke toko 25 menit dan memilih buku 20 menit. Agar selesai pukul 16.30, kapan harus berangkat?','15.45')])
ch(3,'Mengenal pecahan','Membaca pecahan serta membandingkan bagian yang penyebut atau pembilangnya sama.')
choice('Bagian yang sama besar','Penyebut menunjukkan banyak bagian sama besar. Pembilang menghitung bagian yang diambil.',[
('Satu dari dua bagian sama besar ditulis apa?','1/3|1/2|2/2',2),
('Satu dari lima bagian sama besar ditulis apa?','1/5|5/5|1/4',1),
('Dua dari tiga bagian sama besar ditulis apa?','3/2|1/3|2/3',3),
('Tiga dari delapan bagian sama besar ditulis apa?','8/3|3/8|3/5',2)])
match('Baca pecahannya','2/5 dibaca dua perlima.',[('Satu perempat','1/4'),('Tiga perlima','3/5'),('Dua pertujuh','2/7'),('Lima perenam','5/6'),('Empat persembilan','4/9')],'Pasangkan nama pecahan dengan bentuk angkanya.')
table('Petak berwarna','Tulis pecahan petak berwarna. Pakai jumlah semua petak sebagai penyebut.','Jika 3 dari 7 petak yang sama besar diwarnai, bagian berwarna adalah 3/7.','Semua petak|Berwarna|Pecahan',[(b,a,f'{a}/{b}') for a,b in [(1,3),(2,5),(3,4),(4,7),(5,8)]])
cmp('Penyebut kembar','Jika penyebut sama, pembilang lebih besar berarti bagian lebih banyak.','1/3|2/3 3/4|1/4 3/5|3/5 4/7|5/7 7/8|6/8',True)
order('Susun bagian pita','Gunakan pembilang untuk mengurutkan pecahan dengan penyebut sama.',[('2/4','3/4','1/4'),('4/5','2/5','3/5','1/5'),('3/8','7/8','1/8','5/8')])
cmp('Satu bagian saja','Bila satu kertas dibagi menjadi makin banyak bagian sama besar, tiap bagian makin kecil.','1/2|1/4 1/6|1/3 1/5|1/8 1/7|1/7 1/10|1/9',True)
order('Dari besar ke kecil','Di antara 1/8 dan 1/3, bagian 1/3 lebih besar karena pembaginya lebih kecil.',[('1/4','1/2','1/3'),('1/7','1/3','1/5','1/6'),('1/9','1/8','1/10','1/5')],True)
gap('Lengkapi satu utuh','Satu utuh sama dengan 5/5. Jika sudah ada 1 bagian, masih perlu 4 bagian.',[(f'{a}/{b} + ? / {b} = 1',b-a) for a,b in [(1,3),(3,4),(2,5),(4,6),(5,8)]],'Tulis pembilang yang hilang agar jumlahnya satu utuh.')
path('Bagian dari kumpulan','Sepertiga dari 15 kancing ialah 15 ÷ 3 = 5. Tambahkan atau ambil sesuai panah berikutnya.','12 /2 +3|16 /4 -2|24 /3 +5|30 /5 +6','Cari satu bagian dengan membagi rata. Lalu ikuti panah berikutnya.')
story('Pecahan di ruang karya','Tulis pecahan atau jumlah sesuai pertanyaan. Semua bagian sama besar.','Untuk mencari sisa, kurangi jumlah seluruh bagian dengan jumlah bagian yang digunakan.',[
('Pita dipotong menjadi 7 bagian. Dua bagian dipakai. Berapa bagian pita yang tersisa dalam bentuk pecahan?','5/7'),
('Ada 24 manik. Seperempatnya dipakai untuk hiasan. Berapa manik yang dipakai?','6 manik'),
('Ada 30 kartu. Sepertiganya berwarna biru dan sisanya putih. Berapa kartu putih?','20 kartu')])
ch(3,'Panjang dan berat','Mengubah satuan panjang dan berat serta menggunakannya dalam perhitungan bertahap.')
match('Meter ke sentimeter','1 m = 100 cm. Jadi 2 m 4 cm sama dengan 204 cm.',[('1 m 5 cm','105 cm'),('2 m 30 cm','230 cm'),('3 m','300 cm'),('4 m 50 cm','450 cm'),('5 m 8 cm','508 cm')],'Pasangkan dua ukuran panjang yang sama.')
units('Pita dalam sentimeter','4 m 7 cm berarti 400 cm ditambah 7 cm.',[(str(a)+' m '+str(b)+' cm =','cm',100*a+b) for a,b in [(1,25),(2,60),(3,9),(5,44),(8,8)]])
table('Gulung kembali','Setiap 100 cm menjadi 1 m. Berapa sentimeter sisanya?','Panjang 348 cm sama dengan 3 m dan 48 cm. Tulis 48 pada kolom sisa.','Panjang (cm)|Meter utuh|Sisa (cm)',[(x,x//100,x%100) for x in (125,282,304,500,675,909)])
cmp('Samakan satuan panjang','Semua hasil dalam cm. Bentuk 3 × 100 + 8 berarti 3 m 8 cm atau 308 cm.','2*100|190 4*100|450 3*100+45|345 8*100+5|850 5*100+75|570')
choice('Berat di timbangan','Satu kilogram sama dengan 1.000 gram. Setengah kilogram sama dengan 500 gram.',[
('Berapa gram dalam 2 kg?','200|2.000|20',2),
('Berapa gram dalam 1 kg 50 g?','1.500|150|1.050',3),
('Berapa gram dalam 2 kg 300 g?','2.300|2.030|2.003',1),
('Berapa kilogram dalam 4.000 g?','40|4|400',2)])
gap('Isi karung','Lengkapi berat sampai 1 kg. Misalnya, 720 g masih perlu 280 g.',[(f'{x} g + ? g = 1 kg',1000-x) for x in (300,550,675,805,937)])
judge('Timbang ulang','Semua berat dalam gram. Jika ada perkalian, kerjakan perkalian lebih dahulu.','450+550|0 1000-650|-100 3*250|0 4*200+125|-50 2000-1250|100')
path('Sisa kawat di bengkel','Misalnya, 3 m kawat dipotong 70 cm. Sisa kawat 300 − 70 = 230 cm.','600 -85 -115 +50 -70 -30 -95 +45 -100','Mulai dari 600 cm. Tambahkan sambungan dan kurangi potongan sesuai tanda.')
table('Paket bahan kering','Kalikan banyak bungkus dengan isi per bungkus. Tambahkan berat dus kosong.','Dua bungkus isi 100 g di dalam dus 40 g memiliki berat 2 × 100 + 40 = 240 g.','Bungkus|Isi (g)|Dus (g)|Total (g)',[(a,b,c,a*b+c) for a,b,c in [(2,150,30),(3,200,55),(4,125,80),(5,120,75),(6,150,95)]])
story('Ukur sebelum mengemas','Ubah ke satuan yang sama sebelum menjumlahkan atau mengurangi.','Ubah ke gram atau sentimeter terlebih dahulu. Periksa kembali satuan yang diminta.',[
('Ada pita 5 m. Untuk dua paket dipakai 165 cm dan 140 cm. Berapa cm pita yang tersisa?','195 cm'),
('Tepung 2 kg dipakai 850 g untuk roti dan 675 g untuk biskuit. Berapa gram sisanya?','475 g'),
('Tali sepanjang 3 m dibagi rata menjadi 6 potong. Jika 4 potong dipakai, berapa cm yang tersisa?','100 cm')])
# Kelas 4. Gunakan model ribuan, beberapa langkah, dan strategi memilih operasi.
ch(4,'Sampai sepuluh ribu','Menguraikan dan membandingkan bilangan hingga 10.000, lalu menghitung perubahannya.')
table('Empat tempat angka','Gabungkan ribuan, ratusan, dan sisanya untuk membentuk bilangan.','6 ribuan dan 0 ratusan dengan sisa 14 satuan menjadi 6.014.','Ribuan|Ratusan|Sisanya|Bilangan',[(a,b,c,1000*a+100*b+c) for a,b,c in [(2,3,45),(3,9,12),(5,0,27),(7,6,4),(9,0,8)]])
choice('Nilai sebuah angka','Pada 4.682, angka 6 bernilai 600. Angka 8 bernilai 80.',[
('Berapa nilai angka 3 pada 3.570?','30|300|3.000',3),
('Berapa nilai angka 6 pada 8.064?','60|600|6',1),
('Pada bilangan mana angka 7 bernilai 700?','7.354|5.704|4.075',2),
('Pada bilangan mana angka 9 bernilai 9?','9.080|8.090|8.009',3)])
gap('Ribuan yang tersembunyi','5.070 terdiri dari 5.000 dan 70. Tempat ratusan dan satuannya berisi nol.',[
('2.305 = 2.000 + ? + 5',300),('4.820 = 4.000 + 800 + ?',20),('6.019 = ? + 10 + 9',6000),('7.462 = 7.000 + ? + 2',460),('10.000 = 9.900 + ?',100)])
cmp('Selisih satu angka','Jika angka ribuan sama, bandingkan ratusan. Teruskan sampai menemukan perbedaan.','4039|4093 5900|5000+900 6812|6800+11 9000+45|9054 9999|10000')
order('Nomor kiriman','Cari dulu nilai terbesar. Tandai angka yang sudah kamu salin.',[(1780,1807,1870,1708),(5660,5606,5566,5656),(9900,9990,10000,9999)],True)
pat('Melintasi ribuan','Satu langkah dari 4.925 ke 5.025 berarti naik 100.',[(1960,10),(4050,-50),(7750,100),(10000,-250)])
calc('Susun dan jumlahkan','Tulis bilangan secara bersusun di kertas lain. Sejajarkan angka satuan di paling kanan.','1240+532 3715+265 4982+345 1468+3254 4527+2876 7386+1985')
judge('Pengurangan di arsip','Untuk memeriksa 7.000 − 840, tambahkan lagi 840 ke hasilmu. Harus kembali ke 7.000.','4765-1230|0 6021-785|-100 8574-4695|0 9000-3129|10 10000-7508|-1000')
path('Peta ketinggian','Satu tanda + berarti naik dan satu tanda − berarti turun. Semua angka dalam meter.','1250 +250 -175 +325|2640 -490 +375 -85|3515 +485 -725 +350','Hitung ketinggian di setiap pos. Setiap baris adalah rute baru.')
story('Target sepuluh ribu','Tentukan apa yang perlu ditambah atau dikurangi. Tulis hitunganmu.','Agar mudah, gabungkan semua perubahan sejenis sebelum membandingkan dengan target.',[
('Target cetak 10.000 lembar. Hari pertama tercetak 4.625 dan hari kedua 3.180. Berapa lembar lagi?','2.195 lembar'),
('Gudang punya 7.380 map. Dikirim 2.495 map, lalu masuk 1.760 map. Berapa map sekarang?','6.645 map'),
('Jalan A panjangnya 3.780 m. Jalan B lebih panjang 645 m. Berapa meter panjang keduanya jika disambung?','8.205 m')])
ch(4,'Operasi campuran','Menentukan urutan operasi dan menggunakan tanda kurung untuk menyelesaikan masalah.')
calc('Sama kuat, dari kiri','Tambah dan kurang setara. Pada 71 − 26 + 8, hitung 71 − 26 sebelum menambah 8.','42+18-7 80-25+13 112-28-17 137+85-19 160-95+36 230-48-62','Hitung dari kiri ke kanan.')
match('Kali dan bagi bergantian','Kali dan bagi setara. Pada 36 ÷ 3 × 2, hitung 36 ÷ 3 lebih dahulu.','20/4*3 6*8/4 56/7*6 9*6/3 96/4/3')
choice('Mana yang dikerjakan dulu?','Kerjakan isi kurung dahulu. Di luar kurung, dahulukan kali dan bagi atas tambah dan kurang.',[
('17 + 5 × 6','17 + 5|5 × 6|17 × 6',2),
('72 ÷ 9 − 4','72 ÷ 9|9 − 4|72 − 4',1),
('(26 − 9) × 5','26 × 5|9 × 5|26 − 9',3),
('96 ÷ 4 × 2','4 × 2|96 ÷ 4|96 × 2',2),
('55 − (18 + 7) ÷ 5','18 + 7|7 ÷ 5|55 − 18',1)],'Lingkari operasi pertama yang harus dikerjakan pada tiap soal.')
calc('Kali dan bagi lebih dulu','Pada 40 − 4 × 6, cari 4 × 6 = 24 dahulu. Lalu hitung 40 − 24 = 16.','7+3*9 65-8*6 36/4+17 89-72/9 6*8+4*7 9*7-48/6 72/8+56/7 9*5-4*6')
cmp('Efek tanda kurung','Bandingkan 3 + 2 × 7 dengan (3 + 2) × 7. Posisi kurung mengubah langkah pertama.','8+4*3|(8+4)*3 70-(8+12)|70-8+12 60/5*2|60/(5*2) (6*8)+9|6*8+9 4*(6+5)|4*6+4*5')
path('Empat pos, empat langkah','Pada jalur, selesaikan satu panah dahulu. Pakai hasilnya untuk langkah berikutnya.','15 +6 *4 -12 /8|63 /7 +9 *6 -25|54 -19 /5 +8 *9|96 /4 *3 -36 /6')
gap('Buka kurungnya','Pada (kotak + 2) × 5 = 35, bagi 35 dengan 5 lalu kurangi 2.',[
('(? + 4) × 3 = 27',5),('8 × ? − 7 = 41',6),('(? − 15) ÷ 5 = 9',60),('81 ÷ (? + 2) = 9',7),('65 − 4 × ? = 17',12)])
judge('Uji urutan operasi','Periksa ulang urutan operasi. Bandingkan hasil yang kamu dapat dengan hasil tercetak.','6+7*4|18 (42-18)/3|0 92-48/6|-10 3*(9+8)-6|0 72/(6+3)*2|8')
table('Paket dan satuan','Kalikan jumlah dus dengan isi tiap dus. Kurangi barang yang sudah dikirim.','Empat dus isi 15 botol, lalu 12 botol dikirim. Sisanya 4 × 15 − 12 = 48 botol.','Dus|Isi per dus|Dikirim|Sisa',[(a,b,c,a*b-c) for a,b,c in [(5,16,23),(8,12,39),(9,15,75),(12,24,96),(15,30,187)]])
story('Rancang perhitungannya','Tulis satu kalimat matematika untuk tiap soal, lalu temukan hasilnya.','Gunakan tanda kurung jika jumlah dua kelompok harus dibagi rata setelah digabung.',[
('Lima rak memuat 24 buku per rak. Masih ada 18 buku di meja. Berapa buku semuanya?','138 buku'),
('Ada 48 buku baru dan 72 buku lama. Semuanya dibagi rata ke 8 lemari. Berapa buku per lemari?','15 buku'),
('Enam dus berisi 20 gelas per dus. Sebanyak 12 gelas retak. Sisanya dibagi ke 9 meja. Berapa gelas per meja?','12 gelas')])
ch(4,'Kelipatan dan faktor','Menentukan kelipatan, faktor, dan bilangan yang memenuhi dua syarat sekaligus.')
pat('Kelipatan berurutan','Kelipatan positif 6 dimulai dari 6, 12, 18, 24. Setiap langkah bertambah 6.',[(4,4),(7,7),(9,9),(12,12)])
table('Kelipatan keberapa?','Kalikan bilangan dasar dengan urutan kelipatan positif yang diminta.','Kelipatan positif ke-5 dari 3 adalah 3 × 5 = 15.','Bilangan|Urutan|Kelipatan',[(a,b,a*b) for a,b in [(4,6),(7,5),(8,8),(9,7),(12,9)]])
choice('Cari kelipatan','Bilangan 35 adalah kelipatan 7 karena 35 = 7 × 5.',[
('Manakah kelipatan 4?','18|24|26',2),('Manakah kelipatan 6?','46|44|42',3),('Manakah kelipatan 9?','54|52|56',1),('Manakah kelipatan 12?','90|96|99',2)])
gap('Pasangkan faktor','Jika 5 × 8 = 40, bilangan 5 dan 8 adalah pasangan faktor dari 40.',[(f'{a} × ? = {a*b}',b) for a,b in [(3,6),(4,11),(8,9),(7,12),(9,15)]])
match('Bilangan dan faktornya','Faktor 10 adalah 1, 2, 5, dan 10. Semua membagi 10 tanpa sisa.',[('4','1, 2, 4'),('6','1, 2, 3, 6'),('8','1, 2, 4, 8'),('9','1, 3, 9'),('15','1, 3, 5, 15')],'Hubungkan tiap bilangan dengan daftar semua faktor positifnya.')
choice('Tepat habis','Jika 30 dibagi 4 tersisa 2. Itu sebabnya 4 tidak termasuk faktor dari 30.',[
('Manakah faktor dari 21?','4|5|7',3),('Manakah yang bukan faktor dari 24?','6|9|12',2),('Manakah faktor bersama dari 28 dan 42?','7|8|12',1),('Manakah kelipatan bersama dari 6 dan 8?','18|32|48',3)])
path('Dari faktor ke kelipatan','Jika 24 dibagi 6 lalu dikali 9, hasilnya 4 × 9 = 36.','32 /4 *5 /8|54 /9 *7 /3|72 /6 *8 /4|90 /5 *4 /9','Bagi dengan sebuah faktor, kalikan, lalu bagi lagi tanpa sisa.')
table('Susunan ubin','Susun semua ubin menjadi persegi atau persegi panjang. Hitung susunan yang diputar sekali saja.','Dengan 12 ubin ada 3 cara, yakni 1 × 12, 2 × 6, dan 3 × 4. Bentuk yang diputar tetap sama.','Ubin|Contoh|Banyak cara',[(n,'1 × '+str(n),sum(n%i==0 for i in range(1,n+1) if i*i<=n)) for n in [7,9,16,18,24]])
choice('Dua syarat sekaligus','Buat dua daftar pendek. Cari bilangan yang ada di keduanya.',[
('Faktor dari 36 sekaligus kelipatan 4 ialah ...','8|12|16',2),('Kelipatan 5 yang juga membagi 45 ialah ...','15|20|25',1),('Bilangan antara 40 dan 60 yang habis dibagi 6 dan 8?','42|54|48',3),('Kelipatan 7 di bawah 50 yang memiliki faktor 6?','35|42|49',2)])
story('Membagi tanpa sisa','Gunakan daftar faktor atau kelipatan untuk memeriksa setiap kemungkinan.','Bila tiap paket harus sama banyak dan tidak ada sisa, banyak paket harus membagi totalnya.',[
('Ada 32 amplop. Pilih isi 5, 6, atau 8 amplop per pak agar habis terbagi. Berapa isi tiap pak?','8 amplop'),
('Ada lebih dari 15 dan kurang dari 30 boks. Jumlahnya habis dibagi 4 dan juga habis dibagi 6. Berapa boks?','24 boks'),
('Enam puluh lembar kertas dibagi rata ke 7, 8, 9, atau 10 map tanpa sisa. Berapa lembar per map?','6 lembar')])
ch(4,'Pecahan senilai','Menemukan pecahan senilai, menyederhanakan, dan membandingkan pecahan.')
match('Dikali dua','Kalikan pembilang dan penyebut dengan 2. Nilai pecahannya tetap sama.',[(f'{a}/{b}',f'{2*a}/{2*b}') for a,b in [(1,2),(2,3),(3,4),(2,5),(5,6)]],'Pasangkan tiap pecahan dengan pecahan senilai yang pembilang dan penyebutnya dua kali semula.')
gap('Lengkapi pembilang','Jika 2/7 diubah ke penyebut 21, kalikan 7 dan 2 masing-masing dengan 3. Hasilnya 6/21.',[(f'{a}/{b} = ? / {b*c}',a*c) for a,b,c in [(1,3,2),(3,4,3),(2,5,4),(5,8,5),(4,9,6)]],'Tulis pembilang untuk membuat dua pecahan senilai.')
gap('Penyebut yang hilang','Pembilang 3 menjadi 12 karena dikali 4. Penyebut juga harus dikali 4.',[(f'{a}/{b} = {a*c} / ?',b*c) for a,b,c in [(2,7,2),(4,5,3),(1,6,5),(7,8,4),(3,10,6)]],'Tulis penyebut untuk membuat dua pecahan senilai.')
path('Perkecil kedua bilangan','Mulai dengan pembilang, lalu penyebut. Bagi keduanya dengan bilangan yang sama pada setiap langkah.','12 /2 /3|18 /2 /3|20 /2 /5|30 /2 /5','Sederhanakan 12/18 dan 20/30. Ikuti panah untuk pembilang dan penyebut tiap pecahan.')
choice('Bentuk paling sederhana','Bagi pembilang dan penyebut sampai faktor bersama keduanya hanya 1.',[
('Bentuk paling sederhana dari 4/8 ialah ...','2/4|1/2|1/4',2),('Bentuk paling sederhana dari 9/12 ialah ...','3/4|2/3|6/8',1),('Bentuk paling sederhana dari 12/20 ialah ...','6/10|4/5|3/5',3),('Bentuk paling sederhana dari 15/35 ialah ...','5/7|3/7|3/5',2)])
table('Pecahan dari kumpulan','Tulis bagian yang terpilih sebagai pecahan paling sederhana.','Enam kartu dari 10 kartu berarti 6/10. Bagi 6 dan 10 dengan 2 untuk mendapat 3/5.','Terpilih|Total|Pecahan',[(a,b,str(Fraction(a,b))) for a,b in [(2,8),(6,9),(8,20),(15,18),(18,30),(21,49)]])
cmp('Satu ukuran pembanding','Untuk membandingkan 2/3 dan 5/6, ubah 2/3 menjadi 4/6.', '1/2|3/6 2/3|3/9 3/4|7/8 2/5|4/10 5/6|3/4 3/8|2/5',True)
judge('Nilainya tetap atau berubah?','Kalikan atau bagi pembilang dan penyebut dengan bilangan yang sama selain nol.',[('1/2','3/6','3/6'),('3/5','6/15','9/15'),('4/6','2/3','2/3'),('7/8','21/32','28/32'),('8/12','4/6','4/6')])
pages[-1]['ask']='Lingkari Benar atau Salah. Jika salah, ubah hanya pembilang pecahan kanan.'
order('Jajar pecahan','Ubah ke penyebut yang sama di kertas lain. Salin kembali pecahan aslinya secara urut.',[('3/4','1/2','1/4'),('2/3','5/6','1/2','1/3'),('3/5','1/2','4/5','3/10')])
story('Ukuran berbeda, nilai sama','Gunakan pecahan senilai untuk membandingkan atau mencari banyak bagian.','Jika 1/4 pita sama dengan 2 ruas, maka seluruh pita terdiri dari 8 ruas sama panjang.',[
('Kertas dibagi 20 petak sama besar. Tiga perlima bagian diarsir. Berapa petak yang diarsir?','12 petak'),
('Pita A dan B sama panjang. Dipakai 5/8 pita A dan 3/4 pita B. Pita mana yang dipakai lebih banyak?','Pita B'),
('Ada 18 ubin biru dari 30 ubin. Di dinding lain, bagiannya sama dari 50 ubin. Berapa ubin biru di sana?','30 ubin')])
ch(4,'Keliling dan luas','Menghitung keliling dan luas persegi serta persegi panjang dengan satuan yang tepat.')
choice('Tepi atau permukaan?','Keliling mengukur panjang tepi. Luas mengukur besar permukaan.',[
('Apa yang dihitung untuk memasang bingkai foto?','Keliling|Luas|Berat',1),
('Apa yang dihitung saat menutup lantai dengan ubin?','Waktu|Keliling|Luas',3),
('Apa satuan luas jika sisi diukur dalam cm?','cm|cm²|kg',2),
('Apa satuan panjang pagar di sekitar lapangan?','m²|m|liter',2)])
table('Keliling empat sisi','Jumlahkan keempat sisi persegi panjang. Semua ukuran dalam cm.','Dua sisi 9 cm dan dua sisi 4 cm memberi keliling 9 + 4 + 9 + 4 = 26 cm.','Panjang|Lebar|Keliling',[(a,b,2*(a+b)) for a,b in [(5,3),(9,5),(12,7),(15,8),(23,14)]])
match('Pagar persegi','Semua sisi persegi sama panjang. Kelilingnya 4 kali panjang sisi.',[(f'Sisi {n} m',f'{4*n} m') for n in [6,9,13,18,25]],'Pasangkan panjang sisi persegi dengan kelilingnya.')
calc('Petak pada lantai','Susunan 4 baris dan 6 kolom berisi 24 petak. Jika tiap petak 1 m², luasnya 24 m².','3*7 5*9 6*6 9*8 12*4 14*5 11*11 15*12','Kalikan panjang dengan lebar lantai persegi panjang. Tulis luas dalam m².')
table('Luas lembar kertas','Hitung luas selembar kertas persegi panjang dari panjang dan lebarnya.','Kertas 7 cm × 6 cm memiliki luas 42 cm². Kali ini gunakan satuan persegi.','Panjang (cm)|Lebar (cm)|Luas (cm²)',[(a,b,a*b) for a,b in [(8,3),(10,7),(12,9),(16,8),(25,11)]])
path('Mengitari halaman','Untuk halaman 10 m × 7 m, tambahkan panjang dan lebar lalu kalikan 2.','8 +4 *2|14 +9 *2|20 +16 *2|35 +28 *2','Mulai dari panjang halaman dalam meter. Hitung kelilingnya melalui dua panah.')
gap('Cari sisi yang hilang','Luas 72 cm² dan panjang 12 cm. Lebarnya adalah 72 ÷ 12 = 6 cm.',[(f'{a} cm × ? cm = {a*b} cm²',b) for a,b in [(6,4),(9,7),(12,8),(15,12),(20,16)]],'Lengkapi lebar persegi panjang yang luas dan panjangnya sudah diketahui.')
judge('Periksa ukuran karpet','Luas persegi panjang = panjang × lebar. Perhatikan apakah hasil sudah benar.',[(f'{a} m × {b} m',f'{a*b+e} m²',f'{a*b} m²') for a,b,e in [(6,5,0),(8,3,-2),(12,6,0),(13,7,-11),(24,9,0)]])
choice('Sama keliling, beda luas','Persegi panjang 8 m × 2 m dan 7 m × 3 m berkeliling sama, tetapi luasnya berbeda.',[
('Manakah ukuran yang berkeliling 24 m?','7 m × 6 m|8 m × 4 m|9 m × 5 m',2),
('Manakah ukuran dengan luas 36 m²?','8 m × 5 m|9 m × 3 m|6 m × 6 m',3),
('Keliling 34 m dan lebar 5 m. Berapa panjangnya?','12 m|17 m|24 m',1),
('Dari pilihan ini, mana yang luasnya terbesar?','9 m × 5 m|8 m × 6 m|10 m × 4 m',2)])
story('Rencana ruang baca','Tentukan kapan kamu perlu menghitung keliling atau luas. Tulis satuannya.','Jika sebagian tepi dibiarkan terbuka, kurangi keliling dengan panjang bagian terbuka.',[
('Ruang baca 9 m × 6 m. Karpet menutup 24 m². Berapa luas lantai yang belum tertutup?','30 m²'),
('Papan 120 cm × 80 cm diberi pita di semua tepi kecuali sepanjang 30 cm. Berapa panjang pita?','370 cm'),
('Luas ruang persegi panjang 96 m² dan lebarnya 8 m. Berapa keliling ruang itu?','40 m')])
ch(4,'Membaca data','Membaca tabel, membandingkan data, dan memeriksa kesimpulan dengan perhitungan.')
table('Kunjungan dua sesi','Jumlahkan pengunjung pagi dan sore pada setiap hari.','Baca satu baris sampai selesai. Jika pagi ada 24 dan sore 13 pengunjung, total hari itu 37.','Hari|Pagi|Sore|Total',[('Senin',32,25,57),('Selasa',26,38,64),('Rabu',41,19,60),('Kamis',36,28,64),('Jumat',29,18,47)])
choice('Pilih data yang sesuai','Baca data sebelum memilih. Perhatikan bedanya “paling sedikit” dan “paling banyak”.',[
('Rak A 28, B 35, C 31 buku. Rak mana terbanyak?','Rak A|Rak B|Rak C',2),
('Meja P 16, Q 21, R 15 buku. Mana paling sedikit?','Meja P|Meja Q|Meja R',3),
('Ada 24, 28, 18, dan 21 map. Berapa yang terbanyak?','28|24|21',1),
('Buku masuk 12, 17, 17, 13. Mana yang paling sering?','12|17|13',2)])
order('Data dari beberapa rak','Urutkan dari kiri ke kanan tanpa menghilangkan nilai terkecil.',[(38,22,19,46),(51,47,53,35,41),(108,79,106,89,95),(225,179,250,235,128)])
table('Selisih penjualan','Berapa selisih banyak buku terjual di kios A dan B?','Bandingkan kedua kios dalam satu baris. Kurangi nilai terbesar dengan yang lebih kecil.','Jenis|Kios A|Kios B|Selisih',[(s,a,b,abs(a-b)) for s,a,b in [('Buku tulis',85,67),('Buku kotak',52,84),('Kamus',28,28),('Atlas',73,45),('Buku gambar',127,138)]])
match('Simbol pada diagram','Hitung tanda plus di tiap baris. Dua tanda plus berarti 2 × 4 = 8 dus.',[(' '.join('+'*i),f'{i*4} dus') for i in (1,3,4,5,7)],'Setiap tanda plus mewakili 4 dus. Pasangkan tiap baris dengan jumlah dusnya.')
gap('Cari data yang tertutup','Jika total selama dua hari 95 dan hari pertama 38, hari kedua ada 95 − 38 = 57.',[(f'{x} + ? = {y}',y-x) for x,y in [(27,74),(58,110),(92,176),(124,273),(189,362)]],'Cari jumlah paket pada hari kedua dari jumlah hari pertama dan total dua hari.')
path('Catatan keluar masuk','Setiap kiriman masuk menambah stok. Setiap penyaluran mengurangi stok.','180 +32 -47 +65 -30 -25 +55 -74 +86 -29 +47 -60','Awalnya ada 180 buku. Ikuti panah dan isi jumlah buku yang tersisa di setiap pos.')
table('Buku yang belum kembali','Dari buku yang dipinjam tiap hari, 25 sudah kembali. Berapa buku yang belum kembali tiap hari?','Jumlahkan pinjaman pagi dan sore pada hari yang sama, lalu kurangi 25.','Hari|Keluar pagi|Keluar sore|Belum kembali',[('Senin',24,18,17),('Selasa',28,32,35),('Rabu',32,19,26),('Kamis',30,26,31),('Jumat',39,41,55)])
choice('Kesimpulan yang tepat','Baca pertanyaannya dahulu. Untuk melihat kapan data turun, bandingkan tiap nilai dengan nilai sebelumnya.',[
('Data 13, 18, 25, 31. Berapa selisih 31 dan 13?','12|18|19',2),
('Data 25, 19, 34, 30. Ada berapa nilai di atas 25?','1|2|3',2),
('Jumlah harian 15, 24, 21. Berapa totalnya?','60|61|59',1),
('Data 5, 8, 8, 9, 12. Angka mana muncul dua kali?','5|9|8',3),
('Data 3, 6, 5, 8. Berapa kali nilainya turun?','1|2|3',1)])
story('Laporan akhir pekan','Gunakan data di setiap cerita. Tunjukkan cara memperoleh jawabanmu.','Jika targetnya tetap, kurangi target dengan jumlah yang telah terkumpul.',[
('Dalam tiga hari terkumpul 125, 148, dan 97 botol. Berapa botol lagi agar mencapai 450?','80 botol'),
('Dua rak memuat 85 dan 61 buku. Berapa buku harus dipindah dari rak pertama ke rak kedua agar sama banyak?','12 buku'),
('Satu tanda mewakili 8 paket. Senin ada 6 tanda, Selasa 9 tanda, Rabu 7 tanda. Berapa paket selama tiga hari?','176 paket')])
