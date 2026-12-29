"""Materi Jejak Angka kelas 1 dan 2. Setiap soal terikat ke data kuncinya."""
chapters={1:[],2:[]}
def bab(g,name,goal):
    global pages
    assert len(name)<=27 and len(goal)<=100
    pages=[]
    chapters[g].append(dict(name=name,goal=goal,pages=pages))
def page(t,a,h,k,rows,cols=None):
    def ok(condition,info):
        assert condition,(t,info)
    ok(len(t)<=30,t)
    ok(len(a)<=84,a)
    ok(len(h)<=95,h)
    ok(t not in [q['title'] for q in pages],'title')
    rows=[list(row) for row in rows]
    ok(len(rows) in dict(calc=(6,8,10),gap=(4,5,6),compare=(4,5,6),choice=(4,5),order=(3,4),judge=(4,5),story=(3,4),chain=(2,3,4),trail=[1],table=(4,5,6),match=(4,5),pattern=(4,5))[k],('rows',len(rows)))
    ok(len(set(map(str,rows)))==len(rows),rows)
    for r in rows:
        ok(all(len(str(v))<=12 for v in (r[-1] if isinstance(r[-1],list) else [r[-1]])),r)
        if k in ('calc','judge','story','match'):ok(len(str(r[0]))<=dict(calc=16,judge=20,story=115,match=20)[k],r)
        if k=='gap':ok(len(str(r[0]))+len(str(r[1]))<=32,r)
        if k=='compare':ok(max(len(str(v)) for v in r[:2])<=17,r)
        if k=='story':ok(r[0].endswith('?'),r)
        if k=='choice':ok(len(r[0])<=52 and len(set(r[1]))==3 and all(len(str(v))<=13 for v in r[1]),r)
        if k=='order':ok(3<=len(r[0])<=5 and len(set(r[0]))==len(r[0]) and r[0]!=r[1] and all(len(str(v))<=7 for v in r[0]),r)
        if k=='table':ok(len(cols)==1+len(r[0]) and all(len(str(v))<=13 for v in cols+r[0]),r)
        if k in ('chain','trail'):
            ok(len(r[1])==len(r[2]) and len(r[1]) in ((2,3,4) if k=='chain' else (8,11,15,19)),r)
            ok(max(len(str(v)) for v in [r[0]]+r[1]+r[2])<=5,r)
            ok(min([r[0]]+r[2])>=0,r)
    if k=='match':ok(len(set(v for _,v in rows))==len(rows),rows)
    if k=='judge':ok(0<sum(str(b)==str(c) for a,b,c in rows)<len(rows),rows)
    if k=='choice':ok(len(set(r[2] for r in rows))==3,rows)
    pg=dict(title=t,ask=a,hint=h,kind=k,rows=rows)
    if cols:pg['headers']=cols
    pages.append(pg)
def num(x):return format(x,',').replace(',','.')
def rp(x):return 'Rp'+num(x)
def val(o,a,b):
    if o=='+':return a+b
    if o=='−':return a-b
    if o=='×':return a*b
    if o=='÷':
        assert a%b==0
        return a//b
    raise ValueError(o)
def q(o,x):
    if isinstance(x,int):return str(x),x
    a,b=x
    return f'{a} {o} {b}',val(o,a,b)
def calc(t,a,h,o,pairs):
    page(t,a,h,'calc',[q(o,x) for x in pairs])
def mate(t,h,rows,a='Tarik garis untuk menghubungkan setiap soal dengan hasilnya.'):
    page(t,a,h,'match',rows)
def gap(t,a,h,o,pairs,first=False):
    r=[]
    for x,y in pairs:
        z=val(o,x,y)
        r.append([str(z)+' =',f'{o} {y}',x] if first else [f'{x} {o}',f'= {z}',y])
    page(t,a,h,'gap',r)
def table(t,a,h,cols,fn,data):
    page(t,a,h,'table',[(list(xs),fn(*xs)) for xs in data],cols)
def choose(t,a,h,rows):
    it=[]
    for prompt,opts,right in rows:
        it.append([prompt,opts,'ABC'[opts.index(right)]])
    page(t,a,h,'choice',it)
def comp(t,h,o,data):
    rows=[]
    for x,y in data:
        a,m=q(o,x);b,n=q(o,y)
        rows.append([a,b,'=' if m==n else '<' if m<n else '>'])
    page(t,'Isi kotak dengan <, >, atau = untuk membandingkan kedua sisi.',h,'compare',rows)
def judge(t,h,o,xs):
    rows=[]
    for pair,delta in xs:
        left,correct=q(o,pair)
        rows.append([left,correct+delta,correct])
    page(t,'Lingkari Benar atau Salah. Tulis hasil yang tepat jika salah.',h,'judge',rows)
def order(t,h,rows,desc=False):
    page(t,'Urutkan bilangan pada setiap baris dari yang '+('terbesar.' if desc else 'terkecil.'),h,'order',[[list(map(str,r)),list(map(str,sorted(r,reverse=desc)))] for r in rows])
def pat(t,h,seqs):
    rows=[]
    for n,d in seqs:
        arr=[n+i*d for i in range(6)]
        assert min(arr)>=0
        rows.append([arr[:4],arr[4:]])
    page(t,'Temukan pola setiap baris. Isi dua bilangan berikutnya.',h,'pattern',rows)
def run(t,h,steps,a=None):
    rows=[]
    for x,*d in steps:
        s=x;ops=[];rs=[]
        for i in d:
            o,b=(('+' if i>=0 else '−'),abs(i)) if isinstance(i,int) else (i[0],int(i[1:]))
            s=val(o,s,b)
            ops.append(o+str(b));rs.append(s)
        rows.append([x,ops,rs])
    long=len(rows)==1
    page(t,a or ('Ikuti panah sampai finis. Isi hasil di setiap pos.' if long else 'Ikuti panah dari kiri ke kanan. Setiap baris punya angka awal sendiri.'),h,'trail' if long else 'chain',rows)
def story(t,h,rows,a='Baca setiap cerita. Tulis caramu menghitung dan jawab pertanyaannya.'):
    page(t,a,h,'story',rows)

# Kelas 1
bab(1,'Bilangan sampai 20','Membaca, mengurutkan, dan membandingkan banyak benda sampai 20.')
mate('Angka dan nama','Angka 2 dibaca dua. Dengarkan nama bilangannya jika dibacakan.',[('nol',0),('tiga',3),('lima',5),('enam',6),('delapan',8)],'Tarik garis dari nama bilangan ke angka yang cocok.')
choose('Hitung isi kotak','Baca isi setiap kotak. Lingkari angka yang cocok.','Untuk kotak berisi empat balok, pilih angka 4.',[
('Dua kancing',[1,2,3],2),('Sembilan pensil',[9,8,10],9),('Tujuh tutup botol',[6,8,7],7),('Sepuluh pita',[10,1,0],10),('Kotak kosong',[1,0,2],0)])
pat('Satu langkah lagi','Setelah 1 ada 2, lalu 3. Setiap langkah bertambah satu.',[(0,1),(3,1),(5,1),(7,1)])
mate('Dari 11 sampai 20','Sepuluh dan dua lagi menjadi dua belas, ditulis 12.',[('sebelas',11),('tiga belas',13),('enam belas',16),('delapan belas',18),('dua puluh',20)],'Tarik garis dari nama bilangan ke angka yang tepat.')
table('Tetangga di sebelah kanan','Isi nomor tepat setelah nomor tengah.','Jika tiga kotak berurutan berisi 2, 3, dan 4, kotak setelah 3 berisi 4.',['Sebelum','Tengah','Sesudah'],lambda x,y:y+1,[(5,6),(8,9),(10,11),(13,14),(16,17),(18,19)])
comp('Mana yang lebih banyak?','Ujung runcing mengarah ke angka yang lebih kecil. Contohnya 5 < 9. Gunakan = jika sama.',None,[(3,6),(9,7),(10,10),(13,11),(15,18),(19,17)])
order('Barisan pendek','Cari yang terkecil dulu. Untuk 7, 2, 5, tulis 2, 5, 7.',[(4,1,3),(10,6,9),(12,14,11),(20,15,17)])
order('Turun dari puncak','Mulailah dari angka yang paling besar. Susun 8, 5, 6 menjadi 8, 6, 5.',[(2,7,5,4),(13,9,11,8),(16,20,18,15)],True)
run('Maju dan mundur','Tanda +1 berarti maju satu hitungan. Tanda −1 berarti mundur satu hitungan.',[(8,1,1,1),(14,-1,-1,1),(18,1,1,-1)])
choose('Tebak nomornya','Baca semua petunjuk. Lingkari satu bilangan yang cocok.','Bilangan di antara 6 dan 8 adalah 7.',[
('Tepat sebelum 12',[13,11,10],11),('Tepat setelah 18',[17,20,19],19),('Lebih dari 9 dan kurang dari 11',[10,8,12],10),('Dua langkah sebelum 16',[14,15,18],14),('Lebih dari 16 dan kurang dari 18',[16,20,17],17)])

bab(1,'Tambah sampai 20','Menjumlahkan dua atau tiga bilangan dengan membuat kelompok 10.')
calc('Tambah satu atau dua','Tulis hasil penjumlahan.','Mulai dengan 1 balok. Tambah 2 balok. Sekarang ada 3 balok.','+',[(2,1),(4,2),(6,1),(3,2),(7,2),(9,1)])
mate('Gabungkan dua kelompok','Gabungkan 2 balok dan 4 balok untuk mendapatkan 6 balok.',[q('+',v) for v in [(1,3),(2,5),(3,2),(4,4),(3,7)]])
calc('Jika ditambah nol','Hitung jumlahnya, termasuk yang memiliki nol.','Nol berarti tidak ada yang ditambahkan. Jadi, 6 + 0 = 6.','+',[(3,0),(0,5),(7,1),(0,0),(2,6),(9,0),(0,8),(6,4)])
gap('Genapkan menjadi sepuluh','Berapa lagi agar jumlahnya 10? Tulis di kotak.','Mulai dari 7. Hitung 8, 9, 10. Ada 3 langkah, jadi 7 + 3 = 10.','+',[(9,1),(5,5),(8,2),(6,4),(3,7)])
table('Satu kotak penuh','Tiap kotak penuh berisi 10 pensil. Gabungkan dengan pensil lepas.','Satu kotak penuh dan 2 pensil lepas berarti 10 + 2 = 12 pensil.',['Isi kotak','Lepas','Jumlah'],lambda x,y:x+y,[(10,1),(10,4),(10,6),(10,8),(10,10)])
run('Mampir di sepuluh','Pada 6 + 7, pecah 7 jadi 4 dan 3. Hitung 6 + 4 = 10, lalu 10 + 3 = 13.',[(8,2,1),(9,1,6),(5,5,4),(7,3,8)])
calc('Lewati sepuluh','Hitung dengan membuat 10 terlebih dahulu.','Pada 9 + 5, ambil 1 dari 5 untuk melengkapi 9. Kini 10 + 4 = 14.','+',[(9,2),(8,4),(7,6),(9,7),(8,8),(7,5),(6,9),(9,9)])
comp('Dua jumlah','Hitung kiri dan kanan secara terpisah. Nilainya bisa sama meski urutannya berbeda.','+',[((6,4),(5,5)),((7,4),(9,1)),((5,8),(9,6)),((7,9),(8,7)),((8,9),(9,8))])
story('Kiriman di kios','Temukan banyak benda di setiap kelompok. Jumlahkan semua kelompok, satu per satu.',[
('Ada 8 buku di rak. Lalu 5 buku baru ditaruh di rak itu. Ada berapa buku di rak sekarang?','13 buku'),('Kotak berisi 7 pensil biru dan 9 pensil merah. Ada berapa pensil seluruhnya?','16 pensil'),('Ada 6 paket kecil, 4 paket sedang, dan 8 paket besar. Berapa jumlah paket?','18 paket')])
run('Perjalanan ke 20','Hitung satu panah setiap kali. Saat mencapai 10, pakai 10 sebagai awal langkah baru.',[(1,2,3,1,3,4,2,1,3)])

bab(1,'Kurang sampai 20','Menentukan sisa dan selisih sampai 20 serta mengecek hasil dengan penjumlahan.')
calc('Ambil beberapa balok','Kurangi jumlah balok sesuai tanda −.','Ambil 1 dari 3 balok. Ada 2 balok yang tersisa.','−',[(2,1),(4,1),(5,2),(7,1),(8,2),(10,2)])
mate('Berapa sisanya?','Bayangkan ada 8 titik. Coret 5 titik. Berapa yang belum dicoret?',[q('−',v) for v in [(5,3),(6,2),(8,3),(9,8),(10,3)]])
judge('Habis atau tetap?','Jika semua 6 pensil diambil, sisanya 0. Jika diambil 0, masih ada 6.','−',[((4,4),0),((7,0),-7),((5,5),5),((10,0),0)])
table('Rak buku','Tulis banyak buku yang masih di rak setelah dipinjam.','Dari 10 buku, dipinjam 3. Tersisa 10 − 3 = 7 buku.',['Semula','Dipinjam','Sisa'],lambda x,y:x-y,[(9,4),(12,2),(16,4),(18,7),(20,10)])
run('Turun lewat 10','Untuk 14 − 6, ambil 4 dulu agar tersisa 10. Ambil lagi 2, sisanya 8.',[(11,-1,-2),(13,-3,-5),(17,-7,-1),(16,-6,-3)])
calc('Mundur melintasi 10','Hitung sisanya. Berhenti sebentar di 10 jika perlu.','Pada 12 − 5, kurangi 2 dulu sampai 10, lalu kurangi 3 lagi.','−',[(11,4),(12,6),(13,8),(14,5),(15,7),(16,9),(17,9),(18,9)])
gap('Berapa yang diambil?','Cari berapa yang harus diambil agar sisanya cocok.','Untuk 12 − berapa = 8, hitung dari 8 ke 12. Selisihnya 4.','−',[(9,4),(11,3),(14,7),(16,8),(19,6)])
comp('Bandingkan sisa','Misalnya 13 − 4 = 9. Karena 9 < 10, maka 13 − 4 < 10.','−',[((11,1),10),((14,6),9),((17,5),(16,7)),((12,5),(15,8)),((18,9),(20,8))])
story('Selisih di gudang','Apa yang dicari, selisih atau sisa? Untuk mencari selisih, pasangkan benda satu per satu.',[
('Ada 14 botol dan 9 tutup. Jika tiap botol perlu 1 tutup, berapa tutup lagi yang dibutuhkan?','5 tutup'),('Ada 18 kursi dan 12 meja. Berapa selisih banyak kursi dan meja?','6'),('Ada 20 kotak. Pagi hari dikirim 7 kotak. Sore hari dikirim 5 kotak lagi. Berapa kotak tersisa?','8 kotak')])
run('Dari gudang ke toko','Setelah mengurangi, cek dengan penjumlahan. Jika 9 − 3 = 6, maka 6 + 3 = 9.',[(20,-3,-4,-2,5,-7,4,-5,-3)])


bab(1,'Pasangan dan pola','Mencari pasangan bilangan dan melanjutkan pola naik atau turun sampai 20.')
mate('Teman menuju 10','Angka 4 berpasangan dengan 6 karena 4 + 6 = 10.',[(x,10-x) for x in [1,7,5,8,0]],'Tarik garis agar setiap pasangan berjumlah 10.')
table('Dua warna ubin','Tiap baris berisi 12 ubin. Tulis banyak ubin putih.','Jika 10 ubin berwarna biru, perlu 2 ubin putih agar jumlahnya 12.',['Total','Biru','Putih'],lambda x,y:x-y,[(12,8),(12,5),(12,9),(12,4),(12,6)])
gap('Pasangan tersembunyi','Cari bilangan yang hilang di sisi kanan tanda sama dengan.','Untuk 11 = berapa + 4, hitung 11 − 4 = 7.','+',[(3,6),(6,7),(9,5),(7,8),(11,9)],True)
judge('Cek dua bagian','Bagian boleh berbeda. Misalnya 6 dan 8 bisa digabung menjadi 14.','+',[((4,5),1),((3,9),0),((7,7),0),((11,5),-2),((12,6),0)])
pat('Lompatan sepasang','Hitung loncatan dua-dua, seperti 2, 4, 6, 8. Titik awal tiap baris berbeda.',[(0,2),(1,2),(4,2),(9,2)])
pat('Hitung mundur','Amati apakah bilangan berkurang satu atau dua di setiap langkah.',[(14,-1),(20,-2),(15,-2),(11,-1),(10,-2)])
choose('Tebak besar lompatan','Lingkari langkah yang diulang pada setiap urutan.','Dari 8 ke 5 mundur 3 langkah. Dari 5 ke 2 juga mundur 3.',[
('1, 4, 7, 10',['+3','+2','−3'],'+3'),('18, 16, 14, 12',['−1','+2','−2'],'−2'),('0, 5, 10, 15',['+4','+5','−5'],'+5'),('20, 16, 12, 8',['−4','+4','−2'],'−4')])
run('Maju lalu mundur','Jika maju 5 dan mundur 5, kamu kembali ke angka awal. Cek kapan itu terjadi.',[(5,3,-3,4),(9,6,-6,2),(16,-4,6,-3)])
pat('Berbagai lompatan','Periksa semua jarak di satu baris sebelum menulis kelanjutannya.',[(2,3),(20,-4),(5,3),(17,-3),(0,4)])
run('Zig-zag ke bukit','Cari dua tanda yang berulang. Cek hasilmu setiap dua panah.',[(3,4,-2,4,-2,4,-2,4,-2,4,-2,4)])

bab(1,'Puluhan dan satuan','Menyusun dan membandingkan bilangan sampai 100 dengan kelompok sepuluh.')
mate('Ikat sepuluh','Satu ikat berisi 10 sedotan. Dua ikat berarti 20 sedotan.',[(f'{n} ikat',n*10) for n in [1,3,5,8,10]],'Tarik garis dari jumlah ikat ke banyak sedotan. Satu ikat berisi 10 sedotan.')
pat('Lompatan puluhan','Perhatikan dua bilangan pertama. Apakah setiap langkah bertambah 10 atau berkurang 10?',[(0,10),(20,10),(50,10),(100,-10)])
table('Susun dua angka','Gabungkan puluhan dan satuan menjadi satu bilangan.','Tiga puluhan dan 4 satuan membentuk 34.',['Puluhan','Satuan','Bilangan'],lambda a,b:a*10+b,[(2,1),(4,6),(5,0),(7,7),(8,2),(9,9)])
choose('Temukan puluhannya','Lingkari banyak puluhan dalam setiap bilangan.','Di bilangan 68 ada 6 puluhan dan 8 satuan.',[(f'Berapa puluhan dalam {n}?',opts,n//10) for n,opts in [(23,[3,2,5]),(41,[4,1,5]),(56,[6,1,5]),(70,[0,7,1]),(92,[9,2,7])]])
gap('Cari satuannya','Tentukan banyak satuan untuk melengkapi bilangan.','Pada 83, delapan puluhan membentuk 80. Sisanya 3 satuan.','+',[(20,9),(40,3),(50,6),(70,0),(90,5)])
comp('Puluhan dulu','Bilangan tiga angka lebih besar daripada bilangan dua angka. Jika sama panjang, cek dari kiri.',None,[(25,30),(52,25),(59,59),(61,69),(80,79),(99,100)])
order('Urutan nomor loker','Dahulukan bilangan dua angka. Bandingkan puluhannya, lalu satuannya.',[(34,28,41,15),(62,26,60,20),(78,87,77,88),(97,100,89,98)])
order('Nomor dari ujung','Dahulukan bilangan tiga angka jika ada. Lalu bandingkan puluhan dan satuan.',[(42,39,47,54),(69,66,96,99),(91,100,89,90)],True)
run('Sepuluh ke depan','Menambah 10 pada 36 menghasilkan 46. Angka satuannya tetap.',[(22,10,1,10),(58,1,1,-10),(81,-10,-1,10),(79,10,10,1)])
run('Melintasi puluhan','Saat satuan 9 bertambah 1, terbentuk satu puluhan baru. Misalnya 49 + 1 = 50.',[(39,1,10,10,-1,10,1,10,-1,10,1,10)])

bab(1,'Ukuran dan belanja','Membandingkan panjang dengan satuan yang sama dan menghitung uang dalam kelipatan Rp100.')
choose('Pilih cara mengukur','Lingkari cara yang membuat hasil pengukuran bisa dibandingkan.','Coba ukur satu pita dua kali. Apa yang terjadi jika ada celah di antara balok?',[
('Di mana pengukuran pita dimulai?',['Di tengah','Di ujung','Di luar pita'],'Di ujung'),('Bagaimana balok ukur disusun?',['Bertumpuk','Berjarak','Berdempetan'],'Berdempetan'),('Agar adil, panjang semua balok ukur harus ...',['Sama','Berbeda','Acak'],'Sama'),('Pita mana terpanjang jika balok ukur sama?',['4 balok','6 balok','5 balok'],'6 balok')])
comp('Lebih panjang atau pendek?','Pita sepanjang 9 balok lebih panjang daripada pita sepanjang 5 balok yang sama.',None,[(4,7),(10,8),(6,6),(11,12),(16,13)])
pages[-1]['ask']='Panjang pita diukur dengan balok yang sama. Bandingkan dengan <, >, atau =.'
table('Sambung dua pita','Panjang pita diukur dalam petak. Tulis panjang total tanpa tumpang tindih.','Pita 3 petak disambung dengan pita 5 petak menjadi 8 petak.',['Pita A','Pita B','Total petak'],lambda a,b:a+b,[(2,5),(6,4),(8,3),(7,9),(10,8)])
story('Di meja kerajinan','Bayangkan setiap petak sama panjang. Gambarlah garis untuk membantumu.',[
('Pita panjangnya 12 petak. Dipotong 4 petak. Berapa petak yang tersisa?','8 petak'),('Karton merah panjangnya 9 petak. Karton biru 3 petak lebih panjang. Berapa panjang karton biru?','12 petak'),('Tali A sepanjang 15 petak. Tali B sepanjang 9 petak. Berapa petak selisihnya?','6 petak')])
mate('Seratus demi seratus','Dua koin Rp100 bernilai Rp200.',[(f'{n} koin',rp(100*n)) for n in [1,3,4,5,8]],'Tiap koin bernilai Rp100. Tarik garis ke nilai uang yang tepat.')
choose('Harga satu stiker','Pilih jumlah koin Rp100 untuk membayar pas satu stiker.','Harga Rp600 bisa dibayar dengan enam koin Rp100.',[(f'Stiker seharga {rp(100*n)}',opts,n) for n,opts in [(2,[2,3,4]),(5,[3,5,6]),(7,[5,8,7]),(9,[9,8,10]),(10,[1,10,9])]])
table('Kotak koin','Semua koin bernilai Rp100. Tulis jumlah koin dari dua wadah.','Dua koin dan tiga koin menjadi lima koin. Yang ditulis adalah banyak koin.',['Kaleng','Kotak','Total koin'],lambda x,y:x+y,[(3,3),(5,4),(7,3),(8,6),(9,8)])
run('Isi dompet','Hitung banyak koin. Tanda − berarti koin dikeluarkan.',[(6,4,-3),(8,-5,7),(12,-4,-2,5)],'Ikuti perubahan banyak koin dalam dompet. Tulis jumlah koin setelah tiap langkah.')
choose('Pas atau belum?','Bandingkan nilai uang dengan harga. Lingkari keterangan yang tepat.','Ada Rp400 untuk harga Rp500. Uangnya kurang Rp100.',[(f'Uang {rp(u)}. Harga {rp(v)}.', ['Pas','Kurang','Lebih'],('Pas' if u==v else 'Kurang' if u<v else 'Lebih')) for u,v in [(500,300),(700,800),(900,900),(1000,600),(600,1000)]])
story('Belanja di bazar','Gunakan balok sebagai pengganti koin. Setiap balok bernilai Rp100.',[
('Satu pita seharga Rp400 dan satu stiker Rp300. Berapa harga keduanya?','Rp700'),('Ada uang Rp1.000. Satu penghapus seharga Rp700. Berapa uang kembaliannya?','Rp300'),('Ada 5 koin Rp100. Sebuah kartu seharga Rp800. Berapa koin Rp100 lagi yang diperlukan?','3 koin')])


# Kelas 2
bab(2,'Dari satuan ke ratusan','Menentukan nilai tempat, membandingkan, dan mengurutkan bilangan sampai 999.')
mate('Paket seratus','Dua paket berisi 100 + 100 atau 200 lembar kertas.',[(f'{n} paket',n*100) for n in [1,3,4,6,9]],'Setiap paket berisi 100 lembar kertas. Tarik garis ke jumlah lembar yang cocok.')
table('Kode tiga angka','Susun satu bilangan dari kolom ratusan, puluhan, dan satuan.','Empat ratusan, dua puluhan, dan lima satuan membentuk 425.',['Ratusan','Puluhan','Satuan','Bilangan'],lambda x,y,z:100*x+10*y+z,[(1,3,2),(2,8,4),(5,0,6),(7,2,0),(8,0,0),(9,9,9)])
choose('Nilai angka lima','Lingkari nilai angka 5 sesuai tempatnya di setiap bilangan.','Pada 452, angka 5 menempati puluhan sehingga nilainya 50.',[(f'Berapa nilai angka 5 pada {n}?',[5,50,500],v) for n,v in [(521,500),(135,5),(356,50),(705,5),(508,500)]])
page('Pisahkan bagiannya','Isi bilangan yang hilang untuk menguraikan setiap bilangan.','Contohnya 346 = 300 + 40 + 6. Perhatikan tempat angka nol.','gap',[
['274 = 200 +','+ 4',70],['600 + 80 +','= 681',1],['863 =','+ 60 + 3',800],['307 = 300 +','+ 7',0],['990 =','+ 90 + 0',900]])
comp('Nilai di kedua sisi','Mulai dari ratusan. Jika sama, periksa puluhan, lalu satuannya.',None,[(215,315),(426,409),(563,563),(690,609),(807,870),(909,990)])
order('Kotak bernomor','Cari angka ratusan yang terkecil. Jika sama, bandingkan puluhan, lalu satuannya.',[(208,172,185,308),(451,415,405,450),(898,889,988,899)])
pat('Berganti nilai tempat','Periksa apakah polanya naik atau turun. Berapa besar setiap lompatan, 1, 10, atau 100?',[(196,1),(270,10),(125,100),(930,-10),(801,-100)])
run('Melewati batas ratusan','Saat 399 + 1, tukar 10 satuan jadi 1 puluhan dan 10 puluhan jadi 1 ratusan. Hasilnya 400.',[(189,10,1,100),(502,-2,-10,-100),(794,6,10,-1)])
choose('Selidiki kode loker','Gunakan semua petunjuk. Pilih kode loker yang sesuai.','Kode 705 punya 7 ratusan, 0 puluhan, dan 5 satuan.',[
('Enam ratusan dan dua satuan',[620,206,602],602),('Antara 390 dan 400, satuannya 4',[394,404,340],394),('Satu lebih kecil dari 700',[701,699,690],699),('Sepuluh lebih besar dari 491',[591,492,501],501),('Terbesar dari angka 2, 8, 4 tanpa pengulangan',[842,824,482],842)])
run('Lintasan ratusan','Untuk maju atau mundur 100, perhatikan angka ratusan. Lalu periksa puluhan dan satuan.',[(295,5,100,-10,1,100,9,100,-1,-100,10,1)])

bab(2,'Penjumlahan bertahap','Menjumlahkan bilangan sampai tiga angka dengan mengelompokkan satuan dan puluhan.')
calc('Puluhan bertemu puluhan','Jumlahkan puluhannya, lalu tulis hasil lengkap.','Tiga puluhan ditambah empat puluhan menjadi tujuh puluhan, yaitu 70.','+',[(10,40),(50,30),(20,70),(60,40),(70,50),(80,90)])
mate('Puluhan dan sisa satuan','Pisahkan 32 + 15 menjadi 30 + 10 dan 2 + 5. Hasilnya 47.',[q('+',x) for x in [(24,12),(35,13),(42,27),(65,21),(71,18)]])
table('Tukar sepuluh satuan','Gabungkan kedua paket. Jika ada 10 satuan, tukar dengan 1 puluhan.','Pada 28 + 5, ambil 2 dari 5 untuk mencapai 30. Tambahkan 3 lagi menjadi 33.',['Paket A','Paket B','Jumlah'],lambda a,b:a+b,[(17,4),(36,8),(49,6),(58,7),(75,9),(93,7)])
run('Pecah bilangan kedua','Uraikan 26 jadi 20 dan 6. Untuk 48 + 26, hitung 48 + 20 = 68, lalu 68 + 6 = 74.',[(26,30,5),(47,20,8),(58,40,6),(69,50,9)],'Tambahkan puluhan dulu, dilanjutkan dengan satuan. Tulis kedua hasil.')
calc('Penjumlahan bersusun','Jumlahkan dari kolom satuan, lalu puluhan. Tulis hasilnya di bawah garis.','Pada 57 + 36, satuan 7 + 6 menjadi 13. Simpan 1 puluhan. Hasilnya 93.','+',[(25,19),(37,28),(48,43),(56,39),(67,44),(89,56)])
judge('Cek simpanan','Periksa apakah 10 satuan sudah ditukar dengan 1 puluhan. Periksa juga puluhannya.','+',[((56,27),-10),((81,39),0),((135,24),0),((146,37),-10),((182,49),-100)])
calc('Tambah bilangan tiga angka','Jumlahkan satuan, puluhan, lalu ratusan. Catat pertukaran di kertasmu.','Pada 246 + 172, jumlah puluhannya 11. Tukar 10 puluhan dengan 1 ratusan. Hasilnya 418.','+',[(123,214),(246,132),(154,268),(365,154),(437,285),(579,386)])
comp('Mana yang lebih besar?','Kadang satu sisi naik dan sisi lain turun. Hitung kedua jumlah sebelum memilih tanda.','+',[((126,68),200),((183,17),(148,52)),((268,93),(301,49)),((375,246),(419,207)),((586,279),(667,198))])
gap('Bagian yang belum tercatat','Lengkapi penjumlahan. Cek dengan menjumlahkan kembali.','Dari 170 ke 200 perlu 30. Jadi, 170 + 30 = 200.','+',[(96,4),(132,18),(275,25),(340,120),(428,172)])
story('Hari pengiriman','Jika jumlahnya tiga kelompok, pasangkan dua kelompok yang mudah dihitung dulu.',[
('Pagi ini 128 buku tiba. Siang hari datang 75 lagi. Berapa buku yang tiba hari ini?','203 buku'),('Ada 235 map di rak A, 155 di rak B, dan 65 di rak C. Berapa jumlah semua map?','455 map'),('Gudang menerima 246 dus pada Senin. Selasa datang 38 dus lebih banyak. Berapa dus dalam dua hari?','530 dus')])

bab(2,'Pengurangan bertahap','Mengurangkan bilangan sampai tiga angka, termasuk menukar puluhan atau ratusan saat diperlukan.')
calc('Kurangi puluhan utuh','Hitung sisa puluhan. Tulis bilangannya dengan lengkap.','Dari 90 dikurangi 20 tersisa 7 puluhan, yaitu 70.','−',[(40,10),(60,40),(80,20),(100,50),(120,40),(160,90)])
mate('Pasangkan selisih','Untuk 69 − 23, hitung 60 − 20 dan 9 − 3. Jumlahkan hasilnya menjadi 46.',[q('−',x) for x in [(35,14),(57,26),(76,32),(89,21),(98,42)]])
run('Lewati puluhan bulat','Pada 34 − 7, ambil 4 dulu agar menjadi 30. Kurangi 3 lagi menjadi 27.',[(23,-3,-2),(42,-2,-5),(71,-1,-8),(83,-3,-4)])
calc('Tukar satu puluhan','Jika satuan kurang, tukar satu puluhan dengan sepuluh satuan. Lalu kurangi.','Untuk 52 − 18, ubah 52 menjadi 4 puluhan dan 12 satuan. Hasilnya 34.','−',[(31,14),(42,26),(53,17),(60,32),(84,39),(99,63)])
table('Barang keluar','Tulis banyak barang yang masih ada setelah pengiriman.','Ada 176 dus. Jika 43 dikirim, sisanya 133 dus. Periksa dengan 133 + 43.',['Stok awal','Dikirim','Sisa'],lambda x,y:x-y,[(158,25),(249,137),(361,48),(480,153),(523,216)])
calc('Tukar satu ratusan','Tukar 1 ratusan dengan 10 puluhan bila puluhannya kurang. Hitung selisihnya.','Pada 341 − 170, 3 ratusan dan 4 puluhan menjadi 2 ratusan dan 14 puluhan. Hasilnya 171.','−',[(275,82),(432,151),(513,280),(625,348),(734,456),(911,638)])
judge('Nol di tengah','Pada 405 − 26, tukar 1 ratusan menjadi 10 puluhan. Tukar lagi 1 puluhan menjadi 10 satuan.','−',[((306,104),0),((503,32),10),((602,184),0),((800,357),-100),((907,468),10)])
gap('Pulihkan stok awal','Carilah banyak barang semula. Jumlahkan sisa dan barang yang keluar.','Jika tersisa 146 setelah 23 diambil, semula ada 146 + 23 = 169.','−',[(125,13),(272,48),(460,157),(631,264),(804,378)],True)
run('Naik turun di gudang','Catat setiap hasil. Setelah mengurangi, cek dengan menambahkan kembali jumlah yang keluar.',[(480,-80,-45,125,-70,-9,99,-250,18,122,-65,-135)])
story('Selisih dan sisa','Tandai apakah yang ditanyakan adalah sisa, selisih, atau jumlah semula.',[
('Tersedia 425 lembar kertas. Sebanyak 167 dipakai. Berapa lembar yang tersisa?','258 lembar'),('Perpustakaan memiliki 610 buku dan 385 majalah. Berapa selisih kedua jumlah itu?','225'),('Gudang menerima 35 kotak lalu mengirim 147 kotak. Kini ada 204 kotak. Berapa kotak semula?','316 kotak')])


bab(2,'Kelompok dan perkalian','Mengalikan dua bilangan sampai 10 dengan penjumlahan berulang dan susunan baris.')
mate('Kelompok yang sama','Tiga wadah berisi 2 benda tiap wadah ditulis 3 × 2. Penjumlahannya 2 + 2 + 2.',[('3 + 3','2 × 3'),('2 + 2 + 2 + 2','4 × 2'),('5 + 5 + 5','3 × 5'),('4 + 4 + 4 + 4','4 × 4'),('6 + 6 + 6','3 × 6')],'Tarik garis ke bentuk perkalian. Angka pertama menunjukkan banyak kelompok.')
table('Kotak berisi balok','Kalikan banyak kotak dengan banyak balok di tiap kotak.','Jika tiap kotak berisi 4 balok, maka 2 kotak berisi 4 + 4 = 8 balok.',['Kotak','Isi per kotak','Total balok'],lambda x,y:x*y,[(2,3),(3,2),(4,3),(5,2),(3,5)])
pat('Kelipatan di rel','Cari berapa banyak yang ditambahkan setiap kali. Perhatikan kelipatan 2, 5, dan 10.',[(2,2),(5,5),(10,10),(8,2),(15,5)])
calc('Kali dua, lima, sepuluh','Hitung hasil kali dengan melompat sama jauh.','Untuk 4 × 5, hitung empat lompatan dari nol. Kamu tiba di 5, 10, 15, lalu 20.','×',[(3,2),(7,2),(5,5),(8,5),(6,10),(9,10),(10,2),(10,10)])
run('Dua kali lipat','Dua kali lipat berarti menjumlahkan bilangan dengan dirinya sendiri. Misalnya 6 × 2 = 12.',[(2,'×2','×2'),(3,'×2','×2'),(5,'×2','×2'),(4,'×2','×2','×2')],'Lipatgandakan hasil pada setiap panah. Isi seluruh pos.')
calc('Barisan kursi','Kalikan banyak baris dengan banyak kursi per baris. Tulis jumlah semua kursi.','Tiga baris dengan 7 kursi per baris berarti 7 + 7 + 7 = 21 kursi.','×',[(3,4),(4,5),(3,8),(4,7),(6,3),(7,4),(6,6),(8,6)])
comp('Balik susunannya','Bayangkan susunan ubin diputar. Banyaknya tetap sama, jadi 2 × 7 = 7 × 2.','×',[((3,5),(5,3)),((4,6),(4,7)),((8,3),(7,3)),((5,8),(8,5)),((9,6),(7,8))])
judge('Periksa hasil kali','Untuk memeriksa 7 × 8, tambahkan 8 pada hasil 6 × 8.','×',[((6,7),0),((8,8),-8),((7,9),0),((9,8),2),((9,9),0)])
gap('Isi setiap wadah','Temukan banyak benda per wadah. Pastikan semua wadah berisi sama banyak.','Misalnya, 5 wadah berisi 35 benda. Lima kali berapa sama dengan 35?','×',[(3,4),(4,8),(6,5),(7,7),(8,9)])
story('Persiapan pameran','Catat banyak kelompok dan isi tiap kelompok. Jika ada benda lepas, tambahkan setelahnya.',[
('Ada 6 papan. Setiap papan memuat 7 kartu. Berapa kartu yang dipajang?','42 kartu'),('Ada 8 baris kursi, masing-masing 9 kursi. Ada 4 kursi tambahan. Berapa jumlah semua kursi?','76 kursi'),('Lima rak masing-masing menampung 8 karya. Dua meja masing-masing memuat 6 karya. Berapa jumlah semua karya?','52 karya')])

bab(2,'Pembagian merata','Membagi habis dengan mencari isi setiap kelompok atau banyak kelompok.')
choose('Bagi sama rata','Pilih susunan yang memakai semua benda dan memberi bagian sama banyak.','Untuk 6 benda dalam 3 kotak, setiap kotak mendapat 2 benda. Susunannya 2, 2, 2.',[
('8 benda untuk 2 kotak',['3, 5','4, 4','4, 3'],'4, 4'),('9 benda untuk 3 kotak',['3, 3, 3','2, 3, 4','4, 4, 4'],'3, 3, 3'),('12 benda untuk 4 kotak',['2, 3, 4, 3','2, 2, 2, 2','3, 3, 3, 3'],'3, 3, 3, 3'),('15 benda untuk 3 kotak',['5, 5, 5','5, 6, 4','3, 3, 3'],'5, 5, 5')])
table('Isi tiap kotak','Bagi semua kancing secara merata. Berapa kancing di tiap kotak?','Bagikan satu demi satu sampai habis. Untuk 10 kancing dalam 2 kotak, tiap kotak berisi 5.',['Kancing','Kotak','Isi per kotak'],lambda x,y:val('÷',x,y),[(6,2),(12,3),(16,4),(20,4),(24,3)])
mate('Berapa bungkus?','Jika ada 12 pita dan tiap bungkus memuat 2 pita, perlu 12 ÷ 2 = 6 bungkus.',[(f'{n} pita',f'{n//2} bungkus') for n in [6,10,14,16,20]],'Tiap bungkus harus berisi 2 pita. Tarik garis ke banyak bungkus yang diperlukan.')
calc('Bagi dua, lima, sepuluh','Cari hasil bagi. Ingat kembali pasangan perkaliannya.','Karena 5 × 6 = 30, maka 30 ÷ 5 = 6.','÷',[(8,2),(18,2),(15,5),(40,5),(50,10),(90,10),(20,5),(100,10)])
run('Setengah dari setengah','Untuk membagi dua, pikirkan dua bilangan sama yang jumlahnya sesuai angka semula.',[(8,'÷2','÷2'),(12,'÷2','÷2'),(20,'÷2','÷2'),(24,'÷2','÷2','÷2')],'Bagi dua lagi pada setiap panah. Catat isi pos sebelum melanjutkan.')
calc('Bagi dengan perkalian','Gunakan perkalian yang kamu tahu untuk menemukan hasil bagi.','Untuk menghitung 42 ÷ 7, cari perkalian 7 dengan bilangan yang hasilnya 42.','÷',[(18,3),(28,4),(36,6),(56,7),(48,8),(63,9),(72,8),(81,9)])
judge('Pasang kembali','Kalikan hasil dengan pembaginya. Jika kembali ke bilangan semula, jawaban benar.','÷',[((24,6),0),((35,7),2),((54,9),-1),((64,8),0),((72,9),1)])
gap('Pembagi yang hilang','Tentukan banyak kelompok dari jumlah semua benda dan isi tiap kelompok.','Untuk membagi 30 menjadi kelompok berisi 6, perlu 5 kelompok. Maka 30 ÷ 5 = 6.','÷',[(12,3),(20,5),(36,4),(48,6),(56,8)])
run('Bongkar lalu susun','Hasil bagi pada satu pos menjadi angka awal untuk operasi berikutnya.',[(36,'÷6','×4','÷3','×5','÷8','×9','÷5','×7','÷9','×8','÷7')])
story('Paket untuk kelas','Periksa apa yang dicari. Apakah isi tiap paket atau banyak paketnya?',[
('Sebanyak 48 pensil dibagi sama rata ke dalam 6 kotak. Berapa pensil di tiap kotak?','8 pensil'),('Ada 63 buku tulis. Tiap paket berisi 7 buku. Berapa paket yang bisa dibuat?','9 paket'),('Ada 56 kartu. Delapan disimpan. Sisanya dibagi rata ke 6 kelas. Berapa kartu untuk tiap kelas?','8 kartu')])

bab(2,'Waktu, panjang, dan uang','Memecahkan persoalan sehari-hari tentang waktu, panjang, dan nilai uang rupiah.')
mate('Jam dan menit','Empat jam sama dengan 4 kali 60 menit. Untuk setengah jam, bagilah 60 menjadi dua.',[('Setengah jam','30 menit'),('Satu jam','60 menit'),('Satu setengah jam','90 menit'),('Dua jam','120 menit'),('Tiga jam','180 menit')],'Tarik garis untuk memasangkan lama waktu yang sama.')
def jam(x):return f'{x//60:02d}.{x%60:02d}'
table('Kapan selesai?','Tambahkan lama kegiatan dalam menit. Tulis waktu selesai seperti 09.15.','Mulai pukul 07.50 selama 20 menit. Setelah 10 menit pukul 08.00, lalu 10 menit lagi 08.10.',['Mulai','Lama (menit)','Selesai'],lambda u,d:jam(int(u[:2])*60+int(u[3:])+d),[('07.00',30),('08.15',20),('10.30',30),('13.40',35),('15.25',60)])
choose('Lama perjalanan','Lingkari lama perjalanan dari waktu berangkat hingga tiba pada hari yang sama.','Dari 08.45 ke 09.10, hitung 15 menit ke 09.00, lalu 10 menit lagi. Total 25 menit.',[(f'Berangkat {jam(x)}. Tiba {jam(x+d)}.',[f'{m} menit' for m in opts],f'{d} menit') for x,d,opts in [(420,20,[10,20,30]),(495,45,[30,35,45]),(575,30,[30,40,50]),(670,50,[40,50,60]),(850,75,[65,70,75])]])
table('Meter dan sentimeter','Gabungkan panjang dalam meter dan sentimeter. Tulis seluruhnya dalam cm.','Satu meter sama dengan 100 cm. Jadi 2 m dan 15 cm sama dengan 215 cm.',['Meter','Sisa cm','Total cm'],lambda x,y:x*100+y,[(1,20),(2,5),(3,70),(4,9),(6,45)])
page('Satukan satuan','Ubah semua ukuran ke cm. Bandingkan dengan <, >, atau =.','Dua meter panjangnya 200 cm. Maka 2 m lebih panjang daripada 190 cm.','compare',[
['1 m','100 cm','='],['85 cm','1 m','<'],['3 m','285 cm','>'],['2 m 6 cm','260 cm','<'],['450 cm','4 m 50 cm','=']])
run('Pita ukur','Mulai dari angka yang tercetak. Semua langkah menunjukkan panjang dalam cm.',[(125,75,-30,40),(340,-50,10,-80),(510,-110,65,-25)],'Hitung panjang pita setelah disambung (+) atau dipotong (−). Isi hasil dalam cm.')
mate('Uang bernilai sama','Dua lembar Rp1.000 senilai dengan empat koin Rp500.',[('2 koin Rp200','Rp400'),('3 koin Rp500','Rp1.500'),('5 koin Rp200','Rp1.000'),('4 lembar Rp2.000','Rp8.000'),('2 lembar Rp5.000','Rp10.000')],'Tarik garis dari setiap kumpulan uang ke nilai total yang sama.')
table('Hitung kembalian','Kurangi uang bayar dengan harga. Isi kolom kembalian dalam rupiah.','Membayar Rp5.000 untuk barang Rp3.500 menghasilkan kembalian Rp1.500.',['Bayar','Harga','Kembalian'],lambda a,b:rp(int(a[2:].replace('.',''))-int(b[2:].replace('.',''))),[(rp(a),rp(b)) for a,b in [(2000,1000),(2000,1500),(5000,2000),(5000,3800),(10000,6500)]])
choose('Cukup untuk dua barang?','Kamu punya Rp5.000. Apakah uangmu pas, kurang, atau ada sisa untuk dua barang?','Jumlahkan kedua harga, lalu bandingkan dengan Rp5.000.',[(f'Harganya {rp(x)} dan {rp(y)}.',['Pas','Kurang','Ada sisa'],'Pas' if x+y==5000 else 'Kurang' if x+y>5000 else 'Ada sisa') for x,y in [(2000,3000),(1500,2500),(3500,2000),(1200,3800),(2800,2600)]])
story('Persiapan hari kegiatan','Pilih satuan yang sesuai. Periksa apakah waktu, ukuran, atau uang yang ditanyakan.',[
('Kegiatan mulai pukul 08.35 dan berlangsung 40 menit. Pukul berapa kegiatan berakhir?','09.15'),('Ada tali 3 m. Sebanyak 85 cm dipakai untuk spanduk dan 65 cm untuk kotak. Berapa cm sisanya?','150 cm'),('Kamu membeli 2 map seharga Rp1.500 per map dan 1 pena seharga Rp2.500. Kamu membayar Rp10.000. Berapa kembaliannya?','Rp4.500')])

for _g,_chs in chapters.items():
    assert len(_chs)==6
    for _ch in _chs:
        assert len(_ch['pages'])==10
        assert len(set(x['kind'] for x in _ch['pages']))>=6

