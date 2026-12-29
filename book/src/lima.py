"""Latihan Jejak Angka untuk kelas 5 dan 6. Semua operasi dihitung sebagai bilangan rasional."""
import ast
import math
import re
from fractions import Fraction as F
from operator import add, sub, mul, truediv

chapters={5:[],6:[]}
OPS={'+':add,'-':sub,'*':mul,':':truediv}
def fmt(s):
    return str(s).replace('-','−').replace('*','×').replace(':','÷')
def num(s):
    return F(str(s).replace('.','').replace(',','.'))
def val(s):
    s=str(s).replace('−','-').replace('×','*').replace('÷',':').replace('.','').replace(',','.')
    s=re.sub(r'(\d+(?:\.\d+)?)/(\d+)',r'(\1/\2)',s).replace(':','/').replace('%','/100')
    s=s.replace(' dari ','*')
    def rec(t):
        if isinstance(t,ast.Constant):return F(str(t.value))
        if isinstance(t,ast.UnaryOp):return -rec(t.operand)
        return {ast.Add:add,ast.Sub:sub,ast.Mult:mul,ast.Div:truediv}[type(t.op)](rec(t.left),rec(t.right))
    return rec(ast.parse(s,mode='eval').body)
def out(v,dec=False):
    v=F(v)
    if v.denominator==1:return f'{int(v):,}'.replace(',','.')
    if not dec:return str(v)
    assert 1000000%v.denominator==0
    return ('-' if v<0 else '')+str(int(abs(v)))+','+('%06d'%int(abs(v)%1*1000000)).rstrip('0')
def chap(g,name,goal):
    global pages
    pages=[]
    chapters[g].append(dict(name=name,goal=goal,pages=pages))
def addpage(kind,title,ask,hint,rows,headers=None):
    p=dict(title=title,ask=ask,hint=hint,kind=kind,rows=[list(i) for i in rows])
    if headers:p['headers']=headers.split('|')
    pages.append(p)
def c(title,ask,hint,items,dec=False):
    addpage('calc',title,ask,hint,[[fmt(s),out(val(s),dec)] for s in items.split('|')])
def m(title,ask,hint,items):
    addpage('match',title,ask,hint,[[fmt(a),fmt(b)] for a,b in [s.split('=') for s in items.split('|')]])
def g(title,ask,hint,items):
    rows=[]
    for s in items.split('|'):
        eq,b=s.split(';')
        a,z=eq.split('_')
        try:
            l,r=eq.replace('_',b).split('=')
            assert val(l.strip())==val(r.strip()),s
        except (SyntaxError,AttributeError,KeyError,ValueError):pass
        rows.append([fmt(a.strip()),fmt(z.strip()),fmt(b)])
    addpage('gap',title,ask,hint,rows)
def compare(title,hint,items):
    rows=[]
    for pair in items.split('|'):
        a,b=pair.split(';')
        va,vb=val(a),val(b)
        rows.append([fmt(a),fmt(b),'<' if va<vb else '>' if va>vb else '='])
    addpage('compare',title,'Bandingkan kedua nilai. Tulis <, >, atau = di tengah.',hint,rows)
def choice(title,ask,hint,items):
    rows=[]
    for s in items:
        q,*opts=s.split('|')
        i=next(i for i,w in enumerate(opts) if w.startswith('!'))
        rows.append([fmt(q),[fmt(w.lstrip('!')) for w in opts],'ABC'[i]])
    addpage('choice',title,ask,hint,rows)
def judge(title,hint,items,dec=False):
    rows=[]
    for s in items.split('|'):
        a,b=s.split('=')
        rows.append([fmt(a),b,out(val(a),dec)])
    addpage('judge',title,'Lingkari Benar atau Salah. Jika salah, tulis hasil yang benar.',hint,rows)
def story(title,hint,*items):
    addpage('story',title,'Tulis cara menghitung dan jawabanmu. Sertakan satuan bila perlu.',hint,[s.split('|') for s in items])
def order(title,ask,hint,items,rev=False):
    rows=[]
    for s in items.split('|'):
        a=s.split()
        b=sorted(a,key=val,reverse=rev)
        assert a!=b
        rows.append([a,b])
    addpage('order',title,ask,hint,rows)
def chain(title,hint,items,dec=False,ask='Ikuti panah dari kiri ke kanan. Tulis hasil di setiap pos.'):
    rows=[]
    for line in items.split('|'):
        start,*steps=line.split()
        v=val(start)
        res=[]
        for a in steps:
            v=OPS[a[0]](v,val(a[1:]))
            assert v>=0,(title,v)
            res.append(out(v,dec))
        rows.append([start,list(map(fmt,steps)),res])
    if len(rows)==1 and 'kiri ke kanan' in ask:ask='Ikuti arah panah sampai finis. Tulis hasil di setiap pos.'
    addpage('chain' if len(rows)>1 else 'trail',title,ask,hint,rows)
def tab(title,ask,hint,headers,items):
    addpage('table',title,ask,hint,[[list(map(fmt,i[:-1])),fmt(i[-1])] for i in items],headers)
def patt(title,hint,items,dec=False):
    rows=[]
    for a,b in items:
        a=val(a)
        vs=[out(a+i*val(b),dec) for i in range(6)]
        rows.append([vs[:4],vs[4:]])
    addpage('pattern',title,'Temukan selisih tetap pada tiap baris. Isi dua bilangan berikutnya.',hint,rows)

chap(5,'Bilangan dan operasi','Menggunakan nilai tempat dan urutan operasi untuk menyelesaikan hitungan bertahap.')
choice('Nilai setiap angka','Lingkari nilai angka yang ditanyakan pada setiap bilangan.',
       'Pada 52.806, angka 2 bernilai 2.000 karena berada di tempat ribuan.',[
       'Nilai angka 4 pada 24.681|400|!4.000|40.000',
       'Nilai angka 7 pada 70.125|!70.000|7.000|700',
       'Nilai angka 9 pada 81.906|9.000|90|!900',
       'Nilai angka 5 pada 347.052|!50|5.000|500',
       'Nilai angka 3 pada 630.500|300.000|!30.000|3.000'])
order('Urutan nomor tiket','Urutkan nomor dari yang terkecil ke yang terbesar.',
      'Bandingkan dari angka paling kiri. Jika sama, lanjut ke angka di sebelah kanan.',
      '5.320 5.302 5.230|34.090 34.900 30.409 34.009|421.032 412.320 421.302 412.302')
patt('Lompatan ribuan','Dari 9.750 ke 10.000 ada kenaikan 250. Cek juga selisih berikutnya.',
     [(6500,500),(11200,-400),(18500,750),(36000,-1250)])
c('Kirim dan terima','Hitung jumlah atau selisih persediaan di setiap rak.',
  'Sejajarkan satuan, puluhan, dan ratusan saat menghitung bersusun.',
  '1.325 + 2.414|4.865 − 3.212|7.409 + 2.785|8.004 − 4.569|13.508 + 7.292|20.000 − 8.746|28.650 + 16.975|82.100 − 29.986')
g('Yang belum tercatat','Isi bilangan yang hilang agar kedua sisi senilai.',
  'Untuk 800 − ? = 350, hitung 800 − 350. Jadi bilangan yang hilang adalah 450.',
  '1.250 + _ = 4.500;3.250|8.350 − _ = 3.200;5.150|_ − 4.765 = 1.235;6.000|_ + 6.780 = 13.200;6.420|35.000 − _ = 17.485;17.515')
tab('Peti dan kemasan','Kalikan banyak peti dengan isi tiap peti. Tambahkan barang lepas.',
    'Tiga peti berisi 20 barang per peti dan 4 barang lepas berarti 3 × 20 + 4 = 64.',
    'Peti|Isi per peti|Lepas|Total barang',[(a,b,d,out(a*b+d)) for a,b,d in [(8,20,9),(12,25,17),(24,35,14),(43,50,26),(64,125,75)]])
chain('Bengkel angka','Kerjakan satu panah sampai selesai, lalu pakai hasilnya untuk panah berikut.',
      '75 *4 +60 :9 *8|840 :7 *6 -95 :5|625 -145 :8 *12 +80')
compare('Mana yang lebih besar?','Kerjakan isi kurung lebih dulu. Setelah itu, dahulukan × dan ÷ sebelum + dan −.',
        '48 + 12 × 5;(48 + 12) × 5|240 ÷ 4 + 20;240 ÷ (4 + 20)|75 × 8 − 50;11 × 50|600 − 15 × 8;8 × (70 − 12)|900 ÷ 9 × 4;900 ÷ (9 × 4)')
judge('Uji urutan operasi','Jika hanya ada perkalian dan pembagian, kerjakan dari kiri ke kanan.',
      '90 + 12 × 5=510|(90 + 12) × 5=510|840 ÷ 7 × 2=60|840 ÷ (7 × 2)=60|700 − 8 × 60 + 5=215')
story('Gudang perlengkapan','Buat catatan jumlah awal, perubahan, dan jumlah akhir sebelum menghitung.',
      'Gudang punya 2.450 kotak. Masuk 18 peti berisi 35 kotak tiap peti. Berapa kotak sekarang?|3.080 kotak',
      'Dari 1.080 buku, 120 disimpan. Sisanya dibagi rata ke 16 rak. Berapa buku di tiap rak?|60 buku',
      'Ada 24 dus berisi 36 pensil per dus. Setelah 144 pensil dipakai, sisanya dikemas per 12. Berapa kemasan jadi?|60 kemasan')

chap(5,'Faktor dan kelipatan','Memilih FPB atau KPK untuk membagi barang sama rata dan menentukan pertemuan jadwal.')
choice('Membagi tanpa sisa','Lingkari satu faktor dari setiap bilangan yang diberikan.',
       'Bilangan 6 adalah faktor 30 karena 30 ÷ 6 = 5 tanpa sisa.',[
       'Faktor dari 18|4|!6|8','Faktor dari 32|!8|12|14','Faktor dari 45|4|7|!9',
       'Faktor dari 56|6|!7|9','Faktor dari 96|!12|14|18'])
patt('Tangga kelipatan','Kelipatan positif 6 dimulai dari 6, 12, 18. Selalu tambahkan 6.',
     [(4,4),(7,7),(9,9),(12,12),(15,15)])
m('Bongkar bilangan','Tarik garis dari setiap bilangan ke perkalian faktor primanya.',
  'Faktor prima hanya punya dua faktor positif. Misalnya, 18 = 2 × 3 × 3.',
  '20=2 × 2 × 5|27=3 × 3 × 3|42=2 × 3 × 7|44=2 × 2 × 11|70=2 × 5 × 7')
chain('Sampai di satu','Setiap pembagi adalah bilangan prima. Jika semua langkah tepat, ujungnya 1.',
      '30 :2 :3 :5|84 :2 :2 :3 :7|90 :2 :3 :3 :5|150 :2 :3 :5 :5')
pairs1=[(8,12),(15,25),(18,24),(28,42),(36,48),(54,72)]
pairs2=[(4,6),(5,8),(8,12),(9,15),(12,18),(16,24)]
tab('Faktor persekutuan terbesar','Tulis faktor persekutuan terbesar (FPB) tiap pasangan.',
    'Faktor bersama dari 10 dan 15 adalah 1 dan 5. Yang terbesar 5, jadi FPB-nya 5.',
    'Bilangan A|Bilangan B|FPB',[(a,b,math.gcd(a,b)) for a,b in pairs1])
tab('Kapan bertemu lagi?','Isi kelipatan persekutuan terkecil (KPK) tiap pasangan.',
    'Kelipatan positif pertama yang sama dari 3 dan 4 adalah 12. Jadi KPK-nya 12.',
    'Bilangan A|Bilangan B|KPK',[(a,b,math.lcm(a,b)) for a,b in pairs2])
choice('KPK atau FPB?','Lingkari nilai FPB atau KPK yang diminta dalam tiap soal.',
       'Untuk paket identik terbanyak, cari FPB. Untuk pertemuan pertama berikutnya, cari KPK.',[
       'FPB dari 42 dan 63|7|14|!21',
       'KPK dari 10 dan 14|!70|140|2',
       'FPB dari 24, 36, dan 60|6|!12|24',
       'KPK dari 4, 6, dan 9|18|72|!36'])
g('Dua kunci satu pasangan','Isi nilai yang hilang. Gunakan hasil kali kedua bilangan.',
  'Untuk dua bilangan positif, FPB × KPK = hasil kali kedua bilangan itu.',
  'FPB 8 dan 20 = _ jika KPK = 40;4|KPK 9 dan 12 = _ jika FPB = 3;36|KPK 24 dan 30 = _ jika FPB = 6;120|FPB 35 dan 50 = _ jika KPK = 350;5')
story('Paket yang sama','Semua barang harus habis dibagi. Tentukan dahulu jumlah paket dengan FPB.',
      'Ada 24 buku dan 36 pensil. Semua dibagi menjadi paket identik. Paling banyak ada berapa paket?|12 paket',
      'Ada 42 pita dan 56 stiker untuk paket identik sebanyak mungkin. Berapa pita dalam satu paket?|3 pita',
      'Dari 45 spidol dan 60 penghapus dibuat paket identik terbanyak. Berapa benda dalam setiap paket?|7 benda')
story('Bersama lagi','Hitung selang dengan KPK. Bila diminta jam atau tanggal, tambahkan ke waktu awal.',
      'Dua lampu berkedip bersama, lalu tiap 6 dan 8 detik. Berapa detik lagi keduanya berkedip bersama?|24 detik',
      'Dua bus berangkat tiap 12 dan 18 menit. Jika berangkat bersama pukul 07.45, pukul berapa berangkat bersama lagi?|08.21',
      'Tiga bel berbunyi bersama lalu tiap 4, 10, dan 15 menit. Berapa menit lagi ketiganya berbunyi bersama?|60 menit')

chap(5,'Pecahan berbeda penyebut','Menyamakan penyebut untuk membandingkan, menambah, dan mengurangi pecahan.')
m('Keping yang setara','Hubungkan setiap pecahan dengan bentuk paling sederhananya.',
  'Bagi pembilang dan penyebut dengan FPB keduanya. Misalnya 12/18 = 2/3.',
  '4/8=1/2|6/15=2/5|9/12=3/4|15/18=5/6|14/49=2/7')
g('Pembilang yang hilang','Lengkapi pecahan senilai di sebelah kanan.',
  'Dari 3/4 ke penyebut 20, kalikan pembilang dan penyebut dengan 5. Hasilnya 15/20.',
  '1/3 = _ / 12;4|2/5 = _ / 15;6|3/8 = _ / 24;9|5/6 = _ / 42;35|7/9 = _ / 72;56')
compare('Pita mana lebih panjang?','Jika pita sama panjang semula, 1/3 lebih panjang dari 1/4 karena 4/12 > 3/12.',
        '1/2;4/9|2/5;3/5|6/8;9/12|5/6;7/9|7/10;3/4|8/12;4/6')
order('Dari kecil ke besar','Urutkan tiap baris dari pecahan terkecil ke terbesar.',
      'Pakai KPK penyebut sebagai penyebut bersama. Lalu urutkan pembilangnya.',
      '1/2 1/6 2/3 1/3|2/5 3/10 1/2 1/4|3/4 7/12 5/6 2/3|7/8 5/6 2/3 11/12')
c('Sambung potongan','Jumlahkan pecahan. Tulis jawaban paling sederhana.',
  'Untuk 1/2 + 1/4, ubah 1/2 menjadi 2/4. Sekarang jumlahnya 3/4.',
  '1/3 + 1/6|1/4 + 3/8|2/5 + 3/10|5/12 + 1/3|1/3 + 1/4|1/5 + 1/6|3/8 + 1/6|5/9 + 1/4')
c('Berapa yang tersisa?','Kurangkan pecahan. Sederhanakan hasilnya.',
  'Ubah 1 menjadi pecahan senilai. Misalnya 1 − 3/5 = 5/5 − 3/5 = 2/5.',
  '1 − 2/7|5/6 − 1/3|7/8 − 1/4|3/4 − 1/6|4/5 − 1/2|7/9 − 1/3|5/6 − 3/8|7/10 − 2/5')
judge('Pemeriksa pecahan','Setelah penyebut sama, jumlahkan atau kurangkan pembilangnya saja.',
      '1/3 + 1/5=2/8|3/5 − 1/4=7/20|1/4 + 5/8=3/4|5/6 − 1/2=1/3|7/8 − 1/3=6/5')
chain('Jalur potongan','Samakan penyebut pada setiap jalur. Sederhanakan tiap hasil.',
      '1/4 +1/2 -1/8 +1/4|5/6 -1/3 +1/4 -1/6|3/5 +1/4 -1/2 +1/5')
g('Pecahan yang tersembunyi','Temukan pecahan yang hilang. Tulis bentuk paling sederhana.',
  'Dari 1/2 + ? = 5/8, hitung 5/8 − 4/8. Bagian yang hilang adalah 1/8.',
  '1/4 + _ = 2/3;5/12|_ − 1/3 = 1/2;5/6|7/8 − _ = 1/4;5/8|1/3 + 1/4 + _ = 1;5/12|1 − _ − 1/5 = 1/2;3/10')
story('Potongan dan sisa','Pastikan semua pecahan mengacu pada satuan yang sama. Sederhanakan jawaban.',
      'Pita merah 2/3 m disambung dengan pita biru 1/4 m tanpa tumpang tindih. Berapa meter semuanya?|11/12 m',
      'Botol berisi 7/8 liter air. Sebanyak 1/3 liter dituang ke gelas. Berapa liter sisanya?|13/24 liter',
      'Dari 1 gulung kain, 1/4 gulung dipakai lalu 2/5 gulung dipakai lagi. Berapa gulung yang tersisa?|7/20 gulung')

chap(5,'Desimal dalam ukuran','Membaca, mengurutkan, dan menghitung bilangan desimal dalam satuan yang sama.')
choice('Persepuluhan dan perseratusan','Lingkari nilai angka pada tempat yang diminta.',
       'Pada 2,38 angka 3 bernilai 0,3 dan angka 8 bernilai 0,08.',[
       'Nilai angka 4 pada 5,4|!0,4|4|0,04',
       'Nilai angka 6 pada 8,06|0,6|!0,06|6',
       'Nilai angka 5 pada 30,57|5|0,05|!0,5',
       'Nilai angka 9 pada 12,39|0,9|9|!0,09'])
m('Pecahan ke desimal','Tarik garis antara pecahan dan nilai desimalnya.',
  'Ubah ke penyebut 10 atau 100. Misalnya 3/5 = 6/10 = 0,6.',
  '1/5=0,2|9/20=0,45|7/10=0,7|3/4=0,75|1/4=0,25')
compare('Nol di ujung kanan','Menambah nol di kanan bagian desimal tidak mengubah nilai. Jadi 0,6 = 0,60.',
        '0,4;0,35|0,09;0,9|1,2;1,20|2,07;2,17|3,5;3,49|8,08;8,080')
order('Catatan panjang pita','Urutkan panjang dari yang paling pendek. Semua angka dalam meter.',
      'Tulis 2,1 sebagai 2,10 agar mudah dibandingkan dengan 2,09.',
      '0,5 0,9 0,07 0,75|1,2 1,08 1,79 1,19|2,03 2,31 2,3 2,13|9,99 10,1 9,09 10,01')
patt('Loncat di garis desimal','Selisih tetap dapat berupa desimal. Contoh 0,2 lalu 0,45 berarti bertambah 0,25.',
     [('0,3','0,2'),('2,5','-0,3'),('0,75','0,25'),('3,05','-0,15'),('4,28','0,09')],True)
c('Sejajarkan koma','Hitung dalam bentuk desimal. Periksa kembali letak koma.',
  'Agar mudah dihitung, tulis 3,7 − 0,08 sebagai 3,70 − 0,08.',
  '1,2 + 2,6|4,5 − 0,8|3,25 + 0,4|8,1 − 2,35|5,06 + 4,95|10 − 3,08|4,78 + 9,46|20,02 − 7,98',True)
g('Meter dan sentimeter','Lengkapi ukuran yang setara. Tulis bilangan saja.',
  'Satu meter sama dengan 100 cm. Panjang 145 cm sama dengan 1,45 m.',
  '2,4 m = _ cm;240|0,08 m = _ cm;8|375 cm = _ m;3,75|6 m 9 cm = _ m;6,09|2,75 m + 80 cm = _ m;3,55')
chain('Estafet pengukuran','Cek letak koma tiap selesai menghitung. Misalnya 0,8 ÷ 2 = 0,4.',
      '1,5 +0,8 -0,3 *3|6,4 :2 +0,9 -0,6|2,75 +1,5 -0,5 *2|5,25 -2,5 +0,4 *2',True)
judge('Audit timbangan','Bila membagi desimal dengan 10, geser koma satu tempat ke kiri.',
      '7,3 × 10=73|2,5 ÷ 10=0,025|4,35 + 0,8=4,43|8,4 − 3,75=4,65|1,2 × 3 − 0,5=2,1',True)
story('Takaran tepat','Ubah semua ukuran ke satuan yang diminta sebelum menjumlahkan atau mengurangi.',
      'Massa dus berisi alat tulis 2,75 kg. Ditambahkan 850 g pensil. Berapa kilogram massa totalnya kini?|3,6 kg',
      'Tali 5 m dipotong dua kali, sepanjang 1,35 m dan 0,8 m. Berapa meter sisa tali?|2,85 m',
      'Tiap botol berisi 1,25 liter. Dari 3 botol diambil total 600 ml. Berapa liter air tersisa?|3,15 liter')

chap(5,'Luas dan volume','Menghitung luas bangun datar dan volume balok, termasuk jika ada ukuran yang hilang.')
m('Pasangkan satuannya','Tarik garis untuk memasangkan ukuran yang setara.',
  'Panjang 1 m = 100 cm. Untuk luas, 1 m² = 100 cm × 100 cm = 10.000 cm².',
  '1,5 m=150 cm|3 m²=30.000 cm²|1/2 m²=5.000 cm²|0,2 m²=2.000 cm²|10 cm × 30 cm=300 cm²')
tab('Lantai persegi panjang','Hitung luas tiap lantai persegi panjang. Isi kolom terakhir dengan angka.',
    'Luas persegi panjang = panjang × lebar. Lantai 5 m × 3 m luasnya 15 m².',
    'Panjang (m)|Lebar (m)|Luas (m²)',[(a,b,a*b) for a,b in [(6,4),(8,8),(12,7),(16,9),(25,14)]])
g('Mencari sisi yang hilang','Panjang dikali lebar sama dengan luas. Tulis ukuran yang belum diketahui.',
  'Bila luasnya 60 cm² dan panjang 10 cm, lebarnya 60 ÷ 10 = 6 cm.',
  '8 cm × _ cm = 40 cm²;5|_ cm × 9 cm = 108 cm²;12|14 m × _ m = 168 m²;12|_ m × 15 m = 375 m²;25|2,5 m × _ m = 10 m²;4')
choice('Separuh persegi panjang','Pilih luas segitiga berdasarkan alas dan tinggi tegak lurusnya.',
       'Luas segitiga = alas × tinggi ÷ 2. Misalnya 8 cm × 5 cm ÷ 2 = 20 cm².',[
       'Alas 6 cm dan tinggi 4 cm|24 cm²|!12 cm²|10 cm²',
       'Alas 9 cm dan tinggi 6 cm|!27 cm²|54 cm²|15 cm²',
       'Alas 12 m dan tinggi 7 m|38 m²|84 m²|!42 m²',
       'Alas 15 m dan tinggi 5 m|75 m²|!37,5 m²|40 m²'])
compare('Dua cara membagi bidang','Semua ukuran dalam cm. Bentuk alas × tinggi ÷ 2 menyatakan luas segitiga dalam cm².',
        '6 × 4;12 × 4 ÷ 2|9 × 8 ÷ 2;8 × 5|7 × 7;14 × 6 ÷ 2|20 × 3;15 × 8 ÷ 2|13 × 6 ÷ 2;9 × 5')
tab('Tumpukan kubus satuan','Tiap kubus bervolume 1 cm³. Hitung volume tiap balok penuh.',
    'Volume balok = panjang × lebar × tinggi. Misalnya 4 × 3 × 2 = 24 kubus satuan.',
    'Panjang (cm)|Lebar (cm)|Tinggi (cm)|Volume (cm³)',[(a,b,z,out(a*b*z)) for a,b,z in [(4,2,2),(5,4,3),(6,6,6),(12,7,5),(25,10,8)]])
chain('Dari tinggi ke panjang','240 ÷ 5 = 48 adalah luas alas. Jika lebarnya 6 cm, panjangnya 48 ÷ 6 = 8 cm.',
      '120 :3 :5|360 :6 :4|648 :9 :6|960 :8 :10',ask='Mulai dari volume dalam cm³. Bagi dengan tinggi lalu lebar untuk mendapat panjang.')
judge('Cek isi kotak','Hitung kembali perkalian tiga ukuran. Semua ukuran sisi dalam cm dan hasil dalam cm³.',
      '6 × 4 × 3=72|8 × 8 × 8=64|15 × 6 × 4=350|20 × 9 × 5=900|25 × 4 × 12=1.020')
story('Bagian yang tertutup','Untuk luas sisa, hitung luas seluruh bidang lalu kurangi luas bagian yang tertutup.',
      'Lantai 8 m × 6 m tertutup karpet 5 m × 3 m di tengah. Berapa luas lantai yang masih terlihat?|33 m²',
      'Papan 40 cm × 25 cm dipotong segitiga beralas 20 cm dan tinggi 10 cm. Berapa luas papan tersisa?|900 cm²',
      'Dinding 7 m × 4 m punya dua jendela masing-masing 2 m × 1 m. Berapa luas dinding di luar jendela?|24 m²')
story('Berapa liter muat?','Pakai ukuran bagian dalam. Setiap 1.000 cm³ setara dengan 1 liter.',
      'Wadah balok berukuran 30 cm × 20 cm × 10 cm. Berapa liter air untuk mengisinya sampai penuh?|6 liter',
      'Bak berbentuk kubus bersisi 40 cm terisi setengah. Ada berapa liter air di dalamnya?|32 liter',
      'Bak beralas 50 cm × 30 cm diisi 18 liter air. Berapa cm tinggi air jika bak tegak berbentuk balok?|12 cm')

chap(5,'Membaca dan mengolah data','Memakai selisih, jumlah, dan rata-rata untuk memeriksa serta menafsirkan catatan data.')
choice('Lihat catatan harian','Pilih jawaban sesuai data yang tertulis di tiap soal.',
       'Cari angka terbesar dan terkecil lebih dulu. Jangkauan adalah selisih keduanya.',[
       'Terbanyak dari 18, 24, 20, 19 buku|19|20|!24',
       'Terkecil dari 41, 36, 39, 31 paket|!31|36|41',
       'Jangkauan data 7, 10, 4, 9|4|!6|10',
       'Frekuensi angka 5 pada 5, 6, 5, 7, 5, 6|2|!3|5'])
order('Susun hasil pencatatan','Urutkan banyak paket dari yang terbanyak ke paling sedikit.',
      'Dari data terurut kamu dapat membaca nilai terbesar dan terkecil dengan cepat.',
      '24 18 30 21 15|82 101 72 85 98|178 187 180 198 170|340 304 430 403 344',True)
tab('Buku yang belum kembali','Kurangi buku yang dipinjam dengan buku yang sudah kembali.',
    'Bila 42 buku dipinjam dan 35 telah kembali, berarti masih ada 7 buku di luar.',
    'Rak|Dipinjam|Kembali|Belum kembali',[(a,b,d,b-d) for a,b,d in [('A',32,23),('B',48,29),('C',60,60),('D',105,68),('E',124,95)]])
m('Jumlah ke rata-rata','Tarik garis dari setiap kumpulan data ke rata-ratanya.',
  'Rata-rata = jumlah nilai dibagi banyak data. Rata-rata 4, 6, 8 adalah 18 ÷ 3 = 6.',
  '5, 7, 9=7|6, 10, 14=10|11, 15, 13=13|8, 8, 10, 10=9|15, 16, 17, 20=17')
c('Jumlah dibagi banyak data','Hitung rata-rata dari data di dalam tanda kurung.',
  'Jumlahkan semua nilai dahulu sebelum membagi. Nilai nol tetap dihitung sebagai satu data.',
  '(6 + 10) ÷ 2|(0 + 8 + 7) ÷ 3|(7 + 9 + 14) ÷ 3|(15 + 17) ÷ 2|(24 + 18) ÷ 2|(20 + 25) ÷ 2',True)
chain('Dari rata-rata ke sisa','Rata-rata 12 selama 4 hari berarti total 48. Jika 30 sudah dikemas, tersisa 18.',
      '15 *3 -28|24 *5 -76|36 *7 -185|48 *6 -197',
      ask='Kalikan rata-rata dengan banyak hari, lalu kurangi jumlah yang dikemas.')
g('Catatan yang terhapus','Cari nilai yang hilang agar rata-ratanya sesuai.',
  'Apabila rata-rata 3 angka adalah 16, jumlah ketiganya harus 3 × 16 = 48.',
  '(8 + _ ) ÷ 2 = 11;14|(12 + 6 + _ ) ÷ 3 = 10;12|(25 + _ + 18) ÷ 3 = 22;23|(14 + 21 + 15 + _ ) ÷ 4 = 20;30')
judge('Uji rata-rata','Cek dengan mengalikan rata-rata usulan dengan banyak data. Hasilnya harus sama dengan total.',
      '(6 + 8 + 10) ÷ 3=8|(12 + 0 + 6) ÷ 3=9|(15 + 17 + 22) ÷ 3=19|(9 + 11 + 6 + 2) ÷ 4=7')
tab('Target tiga hari','Berapa paket pada hari ketiga agar rata-ratanya tepat 40 paket per hari?',
    'Jumlah target tiga hari = 3 × 40 = 120 paket. Kurangi jumlah dua hari pertama.',
    'Tim|Hari 1|Hari 2|Hari 3',[(i,a,b,120-a-b) for i,a,b in [('A',45,35),('B',39,28),('C',54,38),('D',46,57),('E',21,32)]])
story('Laporan akhir pekan','Bedakan angka per hari dan total. Perhatikan apakah soalnya meminta selisih atau rata-rata.',
      'Koperasi menjual 36, 52, 41, dan 39 buku selama 4 hari. Berapa selisih penjualan tertinggi dan terendah?|16 buku',
      'Dalam 3 hari terkumpul 18, 24, dan 30 kardus. Berapa rata-rata banyak kardus per hari?|24 kardus',
      'Rata-rata jarak selama 4 hari adalah 15 km. Tiga hari pertama totalnya 42 km. Berapa jarak pada hari keempat?|18 km')

chap(6,'Hitung maju dan mundur','Membalik rangkaian operasi untuk menemukan nilai awal serta menguji kebenarannya.')
m('Pasangan pembalik','Tarik garis ke operasi yang mengembalikan bilangan ke nilai awalnya.',
  'Kebalikan mengalikan dengan 5 adalah membagi dengan 5.',
  'Tambah 75=Kurangi 75|Bagi 12=Kalikan 12|Kurangi 30=Tambah 30|Kalikan 8=Bagi 8|Tambah 120=Kurangi 120')
g('Bagian yang tertutup','Buka satu langkah operasi menggunakan kebalikannya.',
  'Jika 15 × ? = 225, maka ? = 225 ÷ 15 = 15.',
  '_ + 385 = 900;515|750 − _ = 285;465|_ × 12 = 456;38|864 ÷ _ = 27;32|_ ÷ 14 = 65;910')
chain('Jalur dua arah','Jalur 1 dan 2 saling membalik. Begitu juga jalur 3 dan 4. Cocokkan hasil akhir dengan angka awal pasangannya.',
      '28 *6 -48 :5|24 *5 +48 :6|64 :8 +27 *9|315 :9 -27 *8')
choice('Langkah mundur pertama','Untuk mencari nilai awal, operasi mana yang harus dilakukan pertama?',
       'Sesudah bilangan dikali 3 lalu ditambah 8, batalkan penambahan 8 terlebih dahulu.',[
       'Dikali 5 lalu dikurangi 12|Bagi 5|!Tambah 12|Kurangi 12',
       'Dibagi 4 lalu ditambah 9|!Kurangi 9|Kali 4|Bagi 9',
       'Ditambah 16 lalu dikali 3|Kurangi 16|Kali 3|!Bagi 3',
       'Dikurangi 20 lalu dibagi 7|Bagi 7|!Kali 7|Tambah 20'])
g('Tebak angka awal','Temukan angka dalam kotak. Periksa dengan menghitung maju.',
  'Untuk (? + 6) × 4 = 60, bagi 60 dengan 4 lalu kurangi 6. Angka awalnya 9.',
  '(_ + 18) × 5 = 300;42|(_ − 27) ÷ 6 = 11;93|_ × 8 − 34 = 110;18|_ ÷ 12 + 36 = 51;180|450 − _ × 7 = 163;41')
tab('Masuk ke mesin hitung','Mesin mengalikan angka awal lalu menambah 6. Cari angka awalnya.',
    'Hasil 46 dengan pengali 5 berarti angka awal = (46 − 6) ÷ 5 = 8.',
    'Pengali|Hasil akhir|Angka awal',[(k,a*k+6,a) for a,k in [(12,4),(23,5),(17,9),(31,8),(45,12)]])
judge('Di mana letak kurung?','Kerjakan kurung dahulu. Untuk perkalian dan pembagian setingkat, bergerak dari kiri.',
      '72 ÷ (3 × 4)=6|72 ÷ 3 × 4=6|180 − 45 ÷ 5=27|(180 − 45) ÷ 5=27|12 × (9 + 6) ÷ 5=36')
compare('Setara setelah diubah','Gunakan sifat distributif. Misalnya 6 × 23 = 6 × 20 + 6 × 3.',
        '8 × 32;8 × 30 + 2|23 × 11;23 × 10 + 23|14 × 99;14 × 100 − 1|18 × 25;9 × 50|45 × 12;45 × 10 + 80')
chain('Lintasan 15 langkah','Selepas setiap pembagian, kalikan kembali untuk memeriksa hasil sebelum melanjutkan.',
      '36 *7 +48 :12 *9 -81 :8 +32 *6 :5 -12 *4 +96 :3 -60 *7')
story('Titik berangkat','Tuliskan operasi sesuai cerita lalu telusuri mundur dari hasil terakhir.',
      'Setelah 35 buku dipinjamkan, sisanya dibagi rata ke 8 rak berisi 24 buku per rak. Berapa buku semula?|227 buku',
      'Kabel disambung dengan 18 m kabel lain, lalu dipotong jadi 7 bagian masing-masing 9 m. Berapa panjang kabel awal?|45 m',
      'Empat peti berisi sama banyak ubin. Setelah 28 ubin dipakai, tersisa 116. Berapa ubin semula per peti?|36 ubin')

chap(6,'Kali dan bagi pecahan','Menghitung bagian dari suatu jumlah dan menentukan banyak potongan berukuran pecahan.')
m('Satu bagian dari banyak','Hubungkan pecahan dari setiap jumlah dengan nilai yang sesuai.',
  'Untuk mencari 1/6 dari 42, bagi 42 dengan 6. Hasilnya 7.',
  '1/2 dari 36=18|1/3 dari 45=15|1/4 dari 32=8|1/5 dari 60=12|1/8 dari 80=10')
c('Dua bagian atau lebih','Kalikan. Tulis hasilnya sebagai bilangan bulat atau pecahan paling sederhana.',
  'Untuk 3/5 × 20, hitung 20 ÷ 5 = 4, lalu 4 × 3 = 12.',
  '2/3 × 15|3/4 × 28|5/6 × 24|4/7 × 35|7/8 × 16|5/9 × 63|3/10 × 25|7/12 × 30')
tab('Porsi bahan','Tiap loyang perlu sejumlah tepung yang sama. Tulis total dalam kg.',
    'Jika satu loyang perlu 1/4 kg, maka 3 loyang perlu 3 × 1/4 kg = 3/4 kg.',
    'Loyang|kg per loyang|Total (kg)',[(a,b,out(a*val(b))) for a,b in [(4,'1/8'),(6,'1/3'),(8,'3/4'),(5,'3/5'),(9,'2/3')]])
c('Pecahan dibagi rata','Bagilah pecahan dengan bilangan bulat. Sederhanakan hasilnya.',
  'Membagi 3/4 menjadi 2 bagian sama besar menghasilkan 3/4 × 1/2 = 3/8 per bagian.',
  '1/2 ÷ 3|1/4 ÷ 5|2/3 ÷ 2|3/5 ÷ 3|5/6 ÷ 2|3/8 ÷ 6|7/9 ÷ 7|4/5 ÷ 10')
chain('Pecahan berantai','Jika pembilang habis dibagi, sederhanakan dulu. Jaga setiap hasil dalam bentuk sederhana.',
      '1/3 *2 :4 *3|3/5 :3 *4 :2|5/8 *4 :5 *3')
choice('Berapa potongan utuh?','Pilih jumlah potongan atau takaran yang diperoleh tanpa sisa.',
       'Dari 2 meter pita, ada 2 ÷ (1/4) = 8 potong berukuran seperempat meter.',[
       '3 m pita dipotong tiap 1/2 m|3|!6|9',
       '2 liter air dituang per 1/5 liter|5|7|!10',
       '4 kg tepung ditakar per 2/3 kg|!6|8|12',
       '6 m tali dipotong tiap 3/4 m|9|!8|18'])
compare('Lebih besar atau kecil?','Membagi bilangan positif dengan pecahan di antara 0 dan 1 memperbesar nilainya.',
        '3 ÷ (1/2);3 × 2|5 × 2/3;5|4 ÷ (2/3);4|8 × 3/4;12 ÷ 2|7/8 ÷ 3;1/2')
g('Cari keseluruhannya','Tulis bilangan yang belum diketahui.',
  'Jika 3/4 bagian bernilai 15, maka 1/4 bagian bernilai 5. Jadi seluruhnya 20.',
  '1/3 × _ = 9;27|3/5 × _ = 21;35|_ × 5/8 = 45;72|7/12 × _ = 56;96|_ ÷ (2/3) = 18;12')
judge('Cek arah pembagian','Untuk membagi dengan pecahan, kalikan bilangan pertama dengan kebalikan pecahan itu.',
      '4 ÷ (1/2)=2|3/4 ÷ 3=1/4|6 ÷ (3/5)=10|2/3 × 12=18|9 ÷ (3/4)=12')
story('Ukuran di dapur','Tentukan bagian yang tersedia sebelum menghitung jumlah kemasan atau takaran.',
      'Dari 12 kg tepung, 3/4 bagian dipakai. Berapa kilogram sisa tepung?|3 kg',
      'Ada 5 liter minyak. Sebanyak 1 liter disimpan. Sisanya ditakar per 2/5 liter. Berapa takaran penuh?|10 takaran',
      'Sebanyak 2/3 persediaan beras adalah 18 kg. Jika seluruh beras dikemas per 3/4 kg, ada berapa kemasan?|36 kemasan')

chap(6,'Rasio dan skala','Menggunakan rasio senilai untuk mencari nilai satu bagian dan membaca jarak pada peta.')
choice('Urutan dalam rasio','Pilih rasio sesuai urutan benda yang diminta. Gunakan bentuk paling sederhana.',
       'Dari 4 kotak dan 6 tabung, rasio kotak terhadap tabung ialah 2 banding 3.',[
       '3 pena dan 5 buku. Rasio pena terhadap buku?|!3 banding 5|5 banding 3|3 banding 8',
       '6 tas dan 8 kotak. Rasio tas terhadap kotak?|4 banding 3|3 banding 7|!3 banding 4',
       '2 pensil dan 4 pena. Rasio pena terhadap pensil?|1 banding 2|!2 banding 1|2 banding 3',
       '9 map dan 6 buku. Rasio map terhadap total benda?|!3 banding 5|3 banding 2|2 banding 5'])
m('Rasio yang senilai','Tarik garis ke rasio paling sederhana yang senilai.',
  'Membagi kedua bilangan dengan FPB menjaga rasio tetap senilai.',
  '8 banding 20=2 banding 5|15 banding 9=5 banding 3|16 banding 24=2 banding 3|35 banding 49=5 banding 7|36 banding 45=4 banding 5')
g('Satu sisi belum diketahui','Lengkapi pecahan senilai yang mewakili dua rasio.',
  'Rasio 2 banding 5 menjadi 8 banding 20 saat kedua bilangan dikalikan 4.',
  '3/4 = 9 / _;12|2/7 = _ / 35;10|5/8 = 35 / _;56|12/16 = _ / 20;15|21/35 = 9 / _;15')
tab('Harga per buah','Harga tiap benda dalam satu baris sama. Hitung harga satu buah dalam rupiah.',
    'Enam benda seharga Rp18.000 berarti harga tiap benda Rp18.000 ÷ 6 = Rp3.000.',
    'Barang|Banyak|Total (Rp)|Per buah (Rp)',[(t,a,out(a*k),out(k)) for t,a,k in [('Buku',4,4500),('Map',8,1250),('Pena',5,3200),('Kotak',12,6500),('Botol',15,7500)]])
chain('Ubah banyak porsi','Dari 300 ml untuk 2 porsi, hitung 300 ÷ 2 × 5 = 750 ml untuk 5 porsi.',
      '240 :3 *5|420 :7 *9|540 :9 *12|840 :12 *14',
      ask='Mulai dari volume dalam ml. Cari volume satu porsi, lalu volume untuk porsi baru.')
tab('Dua warna ubin','Bagi total sesuai rasio biru terhadap putih. Berapa jumlah ubin biru?',
    'Rasio 2 banding 3 berarti ada 5 bagian. Jika total 40, ubin biru ada 40 ÷ 5 × 2 = 16.',
    'Rasio biru|Rasio putih|Total ubin|Ubin biru',[(a,b,(a+b)*k,a*k) for a,b,k in [(1,2,9),(2,5,6),(3,4,10),(5,3,12),(7,5,11)]])
story('Dari rasio ke selisih','Untuk mencari nilai satu bagian, selisih jumlah dibagi dengan selisih banyak bagian.',
      'Rasio buku biru terhadap buku hijau 5 banding 3. Selisihnya 14 buku. Berapa banyak buku hijau?|21 buku',
      'Panjang dua tali berbanding 7 dan 4. Selisihnya 18 m. Berapa panjang tali yang lebih panjang?|42 m',
      'Jumlah pensil dan pena berbanding 4 dan 9. Jika pena lebih banyak 35 buah, berapa total keduanya?|91 buah')
m('Skala pada denah','Tarik garis dari skala ke jarak sebenarnya untuk 1 cm pada denah.',
  'Skala 1 banding 200 berarti setiap 1 cm pada denah mewakili 200 cm atau 2 m.',
  '1 banding 100=1 m|1 banding 500=5 m|1 banding 2.000=20 m|1 banding 50.000=500 m|1 banding 100.000=1 km')
tab('Rute pada peta','Kalikan panjang di peta dengan jarak per cm. Isi jarak sebenarnya dalam km.',
    'Jika 1 cm mewakili 500 m, panjang 6 cm mewakili 3.000 m atau 3 km.',
    'Peta (cm)|m per cm|Jarak (km)',[(a,out(b),out(F(a*b,1000),True)) for a,b in [(3,1000),(8,500),(5,300),(12,750),(7,250)]])
story('Dari denah ke lokasi','Samakan satuan. Panjang sebenarnya dibagi panjang pada peta memberi jarak per satuan.',
      'Skala denah 1 banding 250. Koridor panjangnya 8 cm pada denah. Berapa meter panjang sebenarnya?|20 m',
      'Jalan 4,5 km digambar dengan skala 1 banding 50.000. Berapa cm panjangnya di peta?|9 cm',
      'Di peta, 6 cm mewakili 15 km. Pada peta yang sama, berapa km jarak yang diwakili 9 cm?|22,5 km')

chap(6,'Persen dalam keseharian','Menghubungkan persen, desimal, dan pecahan untuk menentukan bagian serta nilai awal.')
m('Dari seratus petak','Pasangkan persen dengan pecahan paling sederhana yang senilai.',
  'Persen berarti per seratus. Misalnya 35% = 35/100 = 7/20.',
  '10%=1/10|20%=1/5|25%=1/4|60%=3/5|75%=3/4')
choice('Letak koma pada persen','Pilih nilai yang sama dengan bilangan di soal.',
       'Ubah desimal ke persen dengan mengalikannya dengan 100%. Misalnya 0,42 = 42%.',[
       '0,7 sama dengan ...|7%|!70%|0,7%',
       '0,04 sama dengan ...|40%|0,4%|!4%',
       '85% sama dengan ...|!0,85|8,5|0,085',
       '1,25 sama dengan ...|12,5%|!125%|1,25%'])
order('Pecahan, desimal, dan persen','Urutkan dari nilai paling kecil ke paling besar.',
      'Ubah semuanya ke persen dahulu. Misalnya 1/8 = 0,125 = 12,5%.',
      '0,3 1/2 20% 45%|3/4 0,9 68% 4/5|0,05 1/4 7% 0,2|110% 0,98 5/4 1')
c('Hitung bagian pilihan','Tentukan nilai dari setiap persentase.',
  'Untuk 15% dari 80, gabungkan 10% dari 80 dan 5% dari 80. Hasilnya 8 + 4 = 12.',
  '10% dari 250|50% dari 94|25% dari 160|75% dari 48|15% dari 120|35% dari 240|12% dari 350|5% dari 750',True)
compare('Bandingkan hasil persen','Hitung nilai di kiri dan kanan secara terpisah. Total acuannya bisa berbeda.',
        '20% dari 80;10% dari 160|25% dari 60;20% dari 100|40% dari 150;50% dari 90|5% dari 400;25% dari 80|75% dari 64;30% dari 180')
tab('Misi selesai','Hitung persentase tugas yang sudah selesai pada setiap baris.',
    'Sebanyak 18 dari 24 tugas berarti 18 ÷ 24 × 100% = 75%.',
    'Selesai|Total tugas|Persen',[(a,b,str(100*a//b)+'%') for a,b in [(7,10),(8,20),(27,36),(21,30),(68,80),(96,120)]])
chain('Lewat satu persen','Jika 15% bernilai 45, maka 1% bernilai 45 ÷ 15 = 3 dan 100% bernilai 300.',
      '24 :20 *100|45 :25 *100|72 :12 *100|96 :32 *100',True,
      ask='Bagi nilai bagian dengan angka persennya. Kalikan hasilnya dengan 100 untuk total.')
judge('Periksa persen sisa','Setelah 20% dipakai, tersisa 80% dari jumlah awal. Periksa tiap hitungan.',
      '80% dari 200=160|70% dari 240=72|85% dari 400=340|95% dari 360=350|65% dari 120=78')
story('Belanja sesuai rencana','Hitung potongan dari harga semula, lalu kurangi harga semula dengan potongan itu.',
      'Tas berharga Rp80.000 mendapat diskon 15%. Berapa rupiah harga yang harus dibayar?|Rp68.000',
      'Buku seharga Rp60.000 diberi diskon 20%. Jika dibayar Rp50.000, berapa kembaliannya?|Rp2.000',
      'Harga 3 kotak masing-masing Rp40.000. Totalnya dipotong 25%. Berapa harga ketiga kotak itu?|Rp90.000')
story('Berapa nilai awal?','Cari persentase yang diketahui nilainya. Misalnya setelah dipotong 10%, tersisa 90%.',
      'Sebanyak 30% dari isi gudang adalah 54 dus. Berapa dus seluruhnya?|180 dus',
      'Setelah diskon 20%, harga sebuah lampu Rp72.000. Berapa harga sebelum diskon?|Rp90.000',
      'Setelah 35% stok dikirim, tersisa 156 paket. Berapa paket yang dikirim?|84 paket')

chap(6,'Waktu, jarak, dan debit','Mengubah satuan serta menghitung jarak, waktu, kecepatan, dan debit dengan tepat.')
m('Bagian dari satu jam','Pasangkan lama waktu dalam jam dengan banyak menit yang setara.',
  'Satu jam berisi 60 menit. Untuk 1/3 jam, hitung 60 ÷ 3 = 20 menit.',
  '1/4 jam=15 menit|0,5 jam=30 menit|3/4 jam=45 menit|1,25 jam=75 menit|1,5 jam=90 menit')
g('Waktu berangkat dan tiba','Lengkapi waktu atau durasi. Semua perjalanan selesai pada hari yang sama.',
  'Dari 08.45 ke 09.10 ada 15 menit menuju 09.00 dan 10 menit sesudahnya, total 25 menit.',
  '07.15 + _ menit = 08.00;45|08.50 + _ menit = 10.05;75|09.35 + 50 menit = _;10.25|_ + 95 menit = 13.10;11.35|_ + 2 jam 45 menit = 16.20;13.35')
tab('Jarak yang ditempuh','Kecepatan tetap. Kalikan kecepatan dengan waktu dalam jam.',
    'Kecepatan 50 km/jam selama setengah jam menghasilkan jarak 50 × 0,5 = 25 km.',
    'km/jam|Waktu (jam)|Jarak (km)',[(a,b,out(a*val(b),True)) for a,b in [(30,3),(45,2),(60,'0,5'),(72,'1,5'),(56,'2,25')]])
choice('Berapa kecepatannya?','Pilih kecepatan rata-rata dalam km/jam.',
       'Kecepatan rata-rata = total jarak ÷ total waktu. Gunakan waktu dalam jam.',[
       'Jarak 120 km selama 3 jam|!40|60|360',
       'Jarak 84 km selama 2 jam|168|!42|24',
       'Jarak 24 km selama 30 menit|12|24|!48',
       'Jarak 90 km selama 1 jam 30 menit|45|!60|75'])
chain('Ubah ke menit','Jarak 90 km pada 60 km/jam perlu 1,5 jam. Kalikan dengan 60 untuk mendapat 90 menit.',
      '120 :60 *60|75 :50 *60|36 :48 *60|99 :44 *60',True,
      ask='Bagi jarak (km) dengan kecepatan (km/jam). Ubah hasil dalam jam menjadi menit.')
story('Perjalanan dan jeda','Pisahkan waktu bergerak dan waktu berhenti. Untuk waktu tiba, sertakan semua jeda.',
      'Bus bergerak 2 jam pada 45 km/jam lalu 1 jam pada 55 km/jam. Berapa km jarak totalnya?|145 km',
      'Kereta berangkat 06.45, melaju 2 jam 35 menit dan berhenti 15 menit. Pukul berapa tiba?|09.35',
      'Mobil menempuh 150 km dalam 3 jam termasuk istirahat 30 menit. Berapa kecepatan rata-rata saat bergerak?|60 km/jam')
tab('Air mengalir','Debit adalah volume per satuan waktu. Bagi banyak liter dengan banyak menit.',
    'Air sebanyak 36 liter dalam 4 menit berarti debit 36 ÷ 4 = 9 liter per menit.',
    'Air (liter)|Waktu (menit)|Liter/menit',[(a,b,out(F(a,b),True)) for a,b in [(35,5),(96,8),(150,10),(45,6),(84,16)]])
judge('Cek waktu pengisian','Setiap hitungan membagi volume dalam liter dengan debit dalam liter per menit.',
      '72 ÷ 9=8|120 ÷ 15=10|225 ÷ 25=9|60 ÷ 7,5=6|112,5 ÷ 12,5=9',True)
compare('Dua keran','Di tiap sisi, debit (liter per menit) dikali waktu (menit). Bandingkan volume air.',
        '8 × 15;6 × 20|12 × 9;7 × 16|15 × 8;9 × 12|7,5 × 24;12 × 15|18 × 12;25 × 9')
story('Mengisi bak bersama','Jika dua aliran masuk bersamaan, jumlahkan debitnya. Jika air keluar, kurangi debitnya.',
      'Keran mengalirkan 12 liter per menit. Bak berisi 45 liter. Berapa liter isinya setelah 8 menit?|141 liter',
      'Dua keran berdebit 8 dan 12 liter per menit mengisi bak kosong 300 liter bersama. Berapa menit sampai penuh?|15 menit',
      'Air masuk 18 liter dan keluar 6 liter tiap menit. Berapa menit untuk naik dari 24 ke 180 liter?|13 menit')

chap(6,'Misi pemecahan masalah','Memilih operasi yang sesuai dan menguji kesimpulan dari data pada situasi sehari-hari.')
choice('Pilih rencana hitung','Lingkari bentuk hitungan yang menjawab pertanyaan dengan tepat.',
       'Perhatikan apakah banyaknya berlaku untuk setiap kelompok atau keseluruhan.',[
       'Enam rak berisi 8 buku per rak. Berapa buku?|6 + 8|!6 × 8|8 − 6',
       'Sisa dari 60 m tali jika 1/4 bagian terpakai?|60 ÷ 4|60 − 4|!60 × 3/4',
       'Jarak saat melaju 30 km/jam selama 2,5 jam?|!30 × 2,5|30 ÷ 2,5|30 + 2,5',
       'Harga setelah diskon 15% dari Rp100.000?|15% × 100.000|!85% × 100.000|100.000 − 15'])
m('Median catatan','Tarik garis dari setiap kumpulan data ke mediannya.',
  'Urutkan data. Median adalah nilai tengah. Jika ada dua nilai tengah, ambil rata-ratanya.',
  '7, 3, 5=5|10, 7, 15=10|8, 4, 9, 6=7|5, 12, 8, 14, 9=9|18, 12, 14, 16=15')
tab('Nilai yang sering muncul','Gabungkan data awal dan akhir tiap baris. Cari nilai yang paling sering muncul.',
    'Pada data 6, 7, 6, 8, 7, 6, angka 6 muncul tiga kali. Jadi modusnya 6.',
    'Data awal|Data akhir|Modus',[['3, 4, 4','5, 6',4],['8, 9, 7','9, 9',9],['5, 4, 5','4, 5',5],['12, 9, 10','9, 12, 12',12],['15, 14, 13','13, 14, 13',13]])
g('Capai rata-rata','Tentukan nilai yang harus ditambahkan agar rata-rata tepat sesuai target.',
  'Empat data dengan rata-rata 25 harus berjumlah 100. Kurangi dengan total data yang ada.',
  '(12 + 18 + _ ) ÷ 3 = 17;21|(8 + 11 + 15 + _ ) ÷ 4 = 12;14|(35 + 40 + _ + 45) ÷ 4 = 41;44|(75 + 80 + 86 + _ ) ÷ 4 = 82;87')
judge('Cek pilihan penyelesaian','Periksa apakah pecahan, persen, dan nilai desimal menghasilkan angka yang tertulis.',
      '3/4 × 120=90|25% dari 360=80|0,8 × 450=360|60 ÷ (2/3)=40|35% dari 240=84')
compare('Hasil dari dua strategi','Samakan nilai pecahan, persen, atau desimal sebelum membuat perbandingan.',
        '2/5 × 150;40% dari 150|3/4 × 240;0,8 × 230|30% dari 450;1/4 × 500|360 ÷ (3/4);120 × 4|85% dari 400;90% dari 380')
chain('Lintasan pengecekan','Jika ragu, cek satu langkah dengan operasi kebalikannya sebelum melanjutkan.',
      '72 :8 *15 +45 :12 *8 -36 :7 *25 +60 :9 *4 -64 :8 *25 -75 *3 +50 :5 -35')
story('Rencana cetak buku','Hitung kebutuhan keseluruhan dahulu. Jika satu kemasan tidak boleh dipecah, bulatkan ke atas.',
      'Buku berisi 48 halaman. Satu lembar memuat 2 halaman. Berapa lembar untuk mencetak isi 25 buku?|600 lembar',
      'Kebutuhan cetak 720 lembar ditambah cadangan 5%. Berapa lembar yang harus disiapkan?|756 lembar',
      'Perlu 1.260 lembar kertas. Jika satu pak berisi 250 lembar, berapa pak paling sedikit yang harus dibeli?|6 pak')
story('Rancang ruang baca','Gunakan skala untuk panjang sebenarnya. Setelah itu hitung luas dengan satuan yang sama.',
      'Ruang baca pada denah 8 cm × 6 cm, skala 1 banding 100. Berapa luas ruang sebenarnya?|48 m²',
      'Lantai 60 m² ditutup ubin persegi bersisi 50 cm tanpa celah atau potongan. Berapa ubin yang diperlukan?|240 ubin',
      'Dibutuhkan 180 ubin ditambah 10% cadangan. Ubin dijual per dus isi 12. Berapa dus minimal yang dibeli?|17 dus')
story('Pameran hasil karya','Pisahkan jumlah awal, bagian yang terpakai, dan sisa. Uji jawaban dengan cara terbalik.',
      'Dari 240 kartu, 25% dipajang. Sisanya dibagi ke 9 meja secara merata. Berapa kartu per meja?|20 kartu',
      'Rasio poster terhadap maket 3 banding 5. Ada 96 karya. Jika 1/3 poster dibawa pulang, berapa sisa poster?|24 poster',
      'Selama 4 hari, rata-rata 80 tiket terpakai per hari. Tiga hari awal totalnya 210 tiket. Berapa pada hari keempat?|110 tiket')
