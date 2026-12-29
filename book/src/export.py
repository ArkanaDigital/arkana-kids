from base import db,code,pageof,keypage,shuffled,names,checks,doc,lvl
import csv,zipfile,os,sys,fitz,json,collections
from pathlib import Path
work=Path(__file__).resolve().parents[1]/'build'
kit=work/'kit';prd=kit/'Cetak';api=kit/'Data-PWA'
cfile=api/'aplikasi'/'buku.json'
afile=api/'server'/'kunci.json'
def item(typ,row):
 ans=row[-1]
 if typ in ('chain','trail','bridge'): q=dict(start=row[0],operations=row[1])
 elif typ=='gold':q=dict(bags=row[0]//10,loose=row[0]%10,operations=row[1],units_per_bag=10)
 elif typ=='draw':q=dict(target=row[0],grid=[2,5])
 elif typ=='count':q=dict(blocks=row[0],options=row[1]);ans=row[0]
 elif typ=='choice':q=dict(text=row[0],options=row[1])
 elif typ=='story':q=dict(text=row[0])
 elif typ=='order':q=dict(values=row[0])
 elif typ=='table':q=dict(cells=row[0])
 elif typ=='pattern':q=dict(values=row[0],slots=2)
 elif typ in ('dots','blocks'):q=dict(start=row[0],change=row[1])
 elif typ=='sign':q=dict(nodes=row[0],options=[['+'+a[1:],'−'+a[1:]] for a in ans])
 elif typ in ('compare','pick'):q=dict(left=row[0],right=row[1])
 elif typ=='gap':q=dict(prefix=row[0],suffix=row[1])
 elif typ=='fill':q=dict(filled=row[0],capacity=row[1])
 elif typ in ('match','calc'):q=dict(expression=row[0])
 elif typ=='judge':
  q=dict(expression=row[0],proposal=row[1]);ans=dict(valid=str(ans)==str(row[1]),correct=ans)
 elif typ=='fork':
  q=dict(start=row[0],target=row[1],upper=row[2][:2],lower=row[2][2:])
  ans=dict(upper=ans[:2],lower=ans[2:],selected='upper' if row[1]==ans[1] else 'lower')
 else:raise Exception(t)
 return q,ans
def export():
 from shutil import copyfile
 for folder in [api/'aplikasi',api/'server',prd]:folder.mkdir(parents=True,exist_ok=True)
 repo=work.parents[1]
 copyfile(repo/'web/percobaan.json',api/'aplikasi/percobaan.json')
 copyfile(repo/'web/kode.mjs',api/'aplikasi/kode.mjs')
 copyfile(repo/'content/uji.mjs',api/'uji.mjs')
 copyfile(repo/'content/README.md',api/'README.md')
 copyfile(repo/'book/BACA-DULU.txt',kit/'BACA-DULU.txt')
 data=dict(edition='JA1',language='id-ID',version=1,title='Jejak Angka',levels=[],types=names,worksheets={})
 keys={};n=0
 with (api/'indeks.csv').open('w',encoding='utf-8-sig',newline='') as f:
  writer=csv.writer(f)
  writer.writerow(['id','jenjang','bab','materi','lembar','judul','halaman','halaman_kunci','model','butir'])
  for g,cc in db.items():
   lev=dict(name=lvl(g),grade=g,chapters=[],page=9+g*62)
   data['levels'].append(lev)
   for k,ch in enumerate(cc,1):
    ids=[]
    lev['chapters'].append(dict(number=k,title=ch['name'],goal=ch['goal'],optional=g==0 and k>3,worksheets=ids))
    for i,pg in enumerate(ch['pages'],1):
     id=code(g,k,i);ids.append(id)
     typ=pg['kind'];page=pageof(g,k,i)
     val=dict(id=id,grade=g,chapter=k,sheet=i,page=page,answer_page=keypage(g,k),kind=typ,title=pg['title'],instruction=pg['ask'],hint=pg['hint'],questions=[])
     if 'headers' in pg:val['headers']=pg['headers']
     if 'layout' in pg:val['layout']=pg['layout']
     if typ=='match':val['options']=shuffled(id,pg['rows'])
     if typ=='trail':
      val['columns']=3 if len(pg['rows'][0][1])==8 else 4
      val['checkpoints']={str(j):pg['rows'][0][2][j-1] for j in checks(g,len(pg['rows'][0][1]))}
     writer.writerow([id,lvl(g),k,ch['name'],i,val['title'],page,val['answer_page'],typ,len(pg['rows'])])
     data['worksheets'][id]=val
     keys[id]={}
     for z,r in enumerate(pg['rows'],1):
      qid=id+f'-{z:02d}'
      payload,solution=item(typ,r)
      keys[id][qid]=solution
      val['questions'].append(dict(id=qid,**payload));n+=1
 assert len(keys)==len(data['worksheets'])==420
 cfile.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
 afile.write_text(json.dumps(keys,indent=2,ensure_ascii=False)+'\n')
 print('Rows:',n,'kinds:',len(set(p['kind'] for p in data['worksheets'].values())))
def press():
 src=fitz.open(doc)
 for title,pairs in [('Isi-A4',[(2,529)]),('Sampul-A4',[(0,1),(530,531)])]:
  pdf=fitz.open()
  for n,(lo,hi) in enumerate(pairs):
   pdf.insert_pdf(src,from_page=lo,to_page=hi,links=False,annots=False,final=n==len(pairs)-1)
  pdf.set_metadata(dict(title='Jejak Angka | '+title,author='Jejak Angka'))
  for ix,page in enumerate(pdf):
   if title=='Isi-A4' and ix%2==0:assert ix+3<=530
   page.set_trimbox(page.rect)
  file=prd/(title+'.pdf')
  pdf.save(file,garbage=4,deflate=True)
  saved=fitz.open(file)
  orig=[i for lo,hi in pairs for i in range(lo,hi+1)]
  assert len(saved)==len(orig)
  for i,j in enumerate(orig):
   assert src[j].get_text()==saved[i].get_text(),(title,i,j)
   if i%15==0 or len(orig)<6:assert src[j].get_pixmap().digest==saved[i].get_pixmap().digest
  print(title,len(saved),file.stat().st_size)
def archive():
 fn=work/'Jejak-Angka-Produksi.zip'
 with zipfile.ZipFile(fn,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for file in sorted(kit.rglob('*')):
   if file.is_file():z.write(file,file.relative_to(kit))
 with zipfile.ZipFile(fn) as z:assert z.testzip() is None;print(fn,fn.stat().st_size,z.namelist())
if __name__=='__main__':
 if 'db' in sys.argv:export()
 if 'press' in sys.argv:press()
 if 'zip' in sys.argv:archive()
