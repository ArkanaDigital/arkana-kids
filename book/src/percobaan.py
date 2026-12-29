"""The 42 tabletop activities and digital extensions share a single catalogue."""
import json
from pathlib import Path
from reportlab.graphics.barcode import qrencoder

cards=json.loads((Path(__file__).resolve().parents[2]/'web/percobaan.json').read_text())
assert len(cards)==42
games=dict(pulau='Pulau Kubus',pasar='Pasar Ceria',laut='Laut Bintang',timbang='Timbang Tepat',
           kereta='Kereta Angka',angkasa='Roket Angka',ingatan='Kotak Kejutan',pola='Jejak Pola',kastel='Kastel Ajaib')
def url(i):
 a=cards[i]
 game=a['game']
 return 'https://arkana-kids.maple-eagle-2476.chatgpt.site/#/'+('pulau' if game=='pulau' else 'main/'+game)+f"/{i//6}/{a['n']}"

def model(d,kind,cx,y,tone):
 # All marks are vector outlines so a child can trace them in a monochrome copy.
 def grid(cols,rows,w,h):
  for j in range(rows):
   for k in range(cols):
    d.rect(cx-cols*w/2+k*w,y-rows*h/2+j*h,w,h,0,None,d.LINE,.65)
 if kind=='ten':
  for r in range(2):
   for j in range(5):d.rect(cx-87+j*35,y-35+36*r,33,34,5,None,tone,1.3)
 elif kind=='twenty':grid(10,2,19,29)
 elif kind=='multiples':grid(6,4,24,22)
 elif kind=='clock':
  d.circ(cx,y,48,d.WHT,tone,1.6)
  for n in range(1,13):
   angle=n*d.pi/6
   d.center(cx+37*d.sin(angle),y-37*d.cos(angle)+4,n,10.8,'P',d.NAVY)
  d.circ(cx,y,2.5,tone)
 elif kind=='grid':grid(10,5,18,18)
 elif kind=='percent':grid(10,10,9.2,9.2)
 elif kind=='parts':
  for b in [-32,6]:d.rect(cx-93,y+b,186,26,1,None,tone,1.2)
 elif kind=='track':
  d.line(cx-95,y,cx+95,y,tone,1.8)
  for j in range(11):
   x=cx-95+j*19
   d.line(x,y-6,x,y+6,tone,1.3)
   d.center(x,y+22,j*5 if d.g==5 else j,11,'P',d.NAVY)
 elif kind in ('place','table'):
  hdr=['Rb','R','P','S'] if kind=='place' else ['1','2','3']
  w=188/len(hdr)
  for i,h in enumerate(hdr):d.center(cx-94+(i+.5)*w,y-25,h,11,'P',tone)
  y+=13
  grid(len(hdr),2,w,29)
 elif kind=='group':
  for j in range(3):d.rect(cx-95+j*66,y-37,58,74,10,None,tone,1.1)
 else:
  for j in [-1,0,1]:
   d.rect(cx+70*j-27,y-19,54,38,9,None,tone,1.25)
   if j!=1:d.arrow(cx+70*j,y,cx+70*j+70,y,30,30,tone,1.3,5)
   if j!=1:d.line(cx+70*j+13,y-33,cx+70*j+57,y-33,d.LINE,1,[2,3])

def lab(d,i):
 a=cards[i];g,k=divmod(i,6);k+=1
 d.enter(g,k)
 assert d.p==487+i
 if i==0:d.section('42 percobaan di rumah')
 d.section(d.lvl(g)+'   /   '+a['title'],1)
 d.txt(d.L,52,'COBA DI RUMAH    /    '+d.lvl(g).upper()+'    /    BAB '+str(k),11.8,'P',d.A)
 d.txt(d.R,52,'Kembali ke hlm. '+str(d.pageof(g,k)),12,'B',d.A,'r')
 d.link(d.R-128,31,130,31,d.pageof(g,k))
 d.txt(d.L,99,a['title'],26,'P',d.NAVY,'l',398)
 d.block(d.L,136,'Siapkan '+a['tools'][0].lower()+a['tools'][1:]+'.',396,14.5,'B',d.GR)
 if g<=3:d.ill.place(d,d.ill.chapter(g,k),499,113,107,77)
 else:d.vignette(k,504,111,85)
 d.rect(d.L,171,511,54,10,d.pale)
 d.txt(56,193,'Dugaanmu',13,'P',d.A)
 d.txt(56,211,'Lihat A dan B. Apa yang akan berubah? Ceritakan atau gambarkan.',13.2,'B',d.NAVY,'l',475)
 for n,(letter,title,colour) in enumerate([('A','Coba dulu',d.T),('B','Ubah satu hal',d.O)]):
  x=d.L+n*263
  d.rect(x,241,248,284,14,d.WHT,d.DOT,1)
  d.circ(x+26,269,15,colour)
  d.center(x+26,274,letter,14,'P',d.WHT)
  d.txt(x+51,275,title,16.3,'P',colour)
  by=d.note(x+14,307,a[letter.lower()],220,14.6 if g<2 else 14.0,18.7,'B',d.INK)
  assert by<=417,(i,by)
  d.line(x+12,405,x+236,405,d.DOT,1,[2,3])
  model(d,a['layout'],x+124,465,colour)
 d.txt(d.L,554,'Apa yang kamu temukan?',17,'P',d.A)
 d.block(d.L,583,a['reflect'],507,15.3,'B',d.NAVY)
 for y in [625,655]:d.line(d.L,y,d.R,y,d.LINE,1,[2,4])
 d.rect(d.L,670,511,83,10,d.HINT)
 d.txt(54,694,'Coba di Arena',12.3,'P',d.A)
 d.txt(54,718,games[a['game']]+'    /    Misi '+str(a['n']),16.2,'P',d.NAVY)
 d.txt(54,739,'Ketuk di PDF atau pindai QR untuk bermain. Coba dua cara.',12.5,'B',d.GR)
 d.qr(url(i),471,678,1.78,5)
 d.c.linkURL(url(i),(d.L,d.H-754,d.R,d.H-669),relative=1,thickness=0)
 d.done(d.db[g][k-1]['name']+'    /    '+str(i+1)+' dari 42 percobaan')

def extras(d):
 d.enter(0);d.section('Bahan untuk dicetak ulang')
 d.intitle('ALAT PERCOBAAN     /     1 DARI 2','Kartu dan keping')
 d.block(d.L,144,'Salin halaman ini ke kertas lain. Minta orang dewasa menggunting salinannya. Gunakan sisi kosong untuk membuat kartu sendiri.',507,15.8)
 d.txt(d.L,196,'Angka dan nilai tempat',15,'P',d.T)
 for j,labels in enumerate([list(range(10)),[1]*4+[10]*3+[100]*2+[1000]]):
  for i,label in enumerate(labels):
   x=43+51*i;y=214+53*j
   d.rect(x,y,51,53,0,None,d.LINE,.9)
   d.center(x+25.5,y+33,label,16,'P',d.NAVY,46)
 d.txt(d.L,363,'Keping dua motif',15,'P',d.T)
 for r in range(3):
  for i in range(10):
   x=43+51*i;y=378+r*51
   d.rect(x,y,51,51,0,None,d.LINE,.9)
   if i<5:d.circ(x+25.5,y+25.5,14,d.MT,d.T,1.5)
   else:d.star(x+25.5,y+25.5,16,d.O,d.Y)
 d.txt(d.L,572,'Pita pecahan',15,'P',d.T)
 for j in range(3):d.rect(43,590+48*j,510,37,0,None,d.T,1.2)
 d.done('Gunakan bersama pendamping. Simpan keping setelah bermain.')
 d.enter(1);d.section('Percobaan rancanganku')
 d.intitle('ALAT PERCOBAAN     /     2 DARI 2','Percobaan rancanganku')
 d.block(d.L,145,'Pilih satu kegiatan yang kamu suka. Ganti satu hal saja, misalnya jumlah balok, panjang langkah, atau ukuran paket.',502,16)
 for j,title in enumerate(['Hal yang akan kuubah','Dugaanku','Yang terjadi setelah kucoba','Hal lain yang ingin kuji']):
  y=208+132*j
  d.badge(58,y-5,j+1,13);d.txt(85,y,title,16,'P',d.A)
  for z in [39,83]:d.line(85,y+z,d.R,y+z,d.LINE,1,[2,4])
 d.done('Salin halaman ini untuk mencatat percobaan berikutnya.')

def insert(d):
 for i in range(42):lab(d,i)
 extras(d)
