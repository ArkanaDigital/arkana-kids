import tk,satu,tiga,lima
from collections import Counter
from pathlib import Path
import json,os
db={**tk.chapters,**satu.chapters,**tiga.chapters,**lima.chapters}
q=[pg for c in db.values() for ch in c for pg in ch['pages']]
assert len(db)==7 and all(len(cs)==6 for cs in db.values())
assert all(len(ch['pages'])==10 and len(set(pg['kind'] for pg in ch['pages']))>=6 for cs in db.values() for ch in cs)
assert len(q)==420 and len(set(str([x['kind'],x['rows']]) for x in q))==420
names=dict(calc='Berhitung',choice='Pilih jawaban',table='Isi tabel',chain='Jalur pendek',trail='Jalur panjang',judge='Cek hitungan',order='Urutan',match='Pasangkan',pattern='Pola',gap='Isian',compare='Bandingkan',story='Soal cerita',blocks='Balok',pick='Lebih besar',sign='Pilih tanda',count='Membilang',dots='Titik',fill='Pasangan 10',gold='Puluhan',fork='Dua jalur',draw='Gambar titik',bridge='Lewat 10')
def join(values):return ' · '.join(str(x) for x in values)
def key(pg):
 typ=pg['kind'];rs=pg['rows'];ans=[]
 for r in rs:
  val=r[-1]
  if typ=='judge':ans.append('Benar' if str(val)==str(r[1]) else 'Salah ('+str(val)+')')
  elif typ=='fork':
   q='atas' if r[1]==val[1] else 'bawah'
   ans.append(join(val[:2])+' dan '+join(val[2:])+' ('+q+')')
  elif typ=='count':ans.append(str(r[0]))
  elif typ=='choice':ans.append(str(val))
  elif isinstance(val,(list,tuple)):ans.append(join(val))
  else:ans.append(str(val))
 return ans
if __name__=='__main__':
 print('Total row count',sum(len(x['rows']) for x in q))
 for a in sorted(q,key=lambda x:len('  |  '.join(key(x))),reverse=True)[:6]:print(key(a))
for a in q:
 if a['title']=='Bangun menaramu':
  a.update(title='Lingkaran kecil',ask='Lihat angka di kiri. Gambar lingkaran sebanyak angka itu, satu per petak.')
 if a['title']=='Satu per satu':a['hint']='Sentuh setiap balok satu kali. Sebutkan angkanya sambil menghitung.'
 if a['title']=='Pilih jalan pulang':a['hint']='Cari hasil yang sama dengan angka tujuan di sebelah kanan.'
 if a['title']=='Susun dan jumlahkan':a['hint']='Periksa kolom satuan di paling kanan, lalu puluhan, ratusan, dan ribuan.'
 if a['kind']=='calc' and a['title'] in ['Penjumlahan bersusun','Tukar satu puluhan','Tukar satu ratusan','Tambah bilangan tiga angka','Simpan satu puluhan','Tukar puluhan','Susun dan jumlahkan','Kirim dan terima']:
  a['layout']='column_arithmetic'
  if a['ask']=='Hitung dan isi setiap kotak.':a['ask']='Hitung dari kanan ke kiri. Tulis hasilnya di bawah garis.'
 if a['kind']=='compare' and a['title'] in ['Penyebut kembar','Satu bagian saja']:a['layout']='fraction_bars'
 if a['kind']=='table' and a['title']=='Petak berwarna':a['layout']='count_shaded'
