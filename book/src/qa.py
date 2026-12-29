from catalog import *
from base import code,pageof,keypage,doc,art,hero
import ilustrasi as ill, percobaan
import fitz,sys,ctypes as C, re,hashlib
from pathlib import Path
from ctypes import c_void_p as ptr,c_char_p as chars,c_uint as uint,c_int as num
z=C.CDLL('libzbar.so.0')
def zfunc(n,ret,*args):
 f=getattr(z,'zbar_'+n);f.restype=ret;f.argtypes=list(args);return f
scanner=zfunc('image_scanner_create',ptr)()
config=zfunc('image_scanner_set_config',num,ptr,num,num,num)
config(scanner,0,0,0);config(scanner,64,0,1)
new=zfunc('image_create',ptr);fmt=zfunc('image_set_format',None,ptr,C.c_ulong)
sizer=zfunc('image_set_size',None,ptr,uint,uint)
setdata=zfunc('image_set_data',None,ptr,chars,C.c_ulong,ptr)
scan=zfunc('scan_image',num,ptr,ptr);first=zfunc('image_first_symbol',ptr,ptr)
get=zfunc('symbol_get_data',chars,ptr);destroy=zfunc('image_destroy',None,ptr)
def decode(pm):
 ibytes=pm.samples
 img=new();fmt(img,int.from_bytes(b'Y800','little'));sizer(img,pm.width,pm.height)
 setdata(img,ibytes,len(ibytes),None)
 ns=scan(scanner,img);v=get(first(img)).decode('utf8') if ns>0 else ''
 destroy(img);return v
def testdoc(src):
 book=fitz.open(src);assert len(book)==532
 fail=[];total=0;sizes=[];coll=[];badlinks=[];missing=[];dots=0;badprint=[]
 pages={pageof(g,k,i):(g,k,i,pg) for g,chs in db.items() for k,ch in enumerate(chs,1) for i,pg in enumerate(ch['pages'],1)}
 for obj in range(1,book.xref_length()):
  if book.xref_get_key(obj,'Subtype')==('name','/Image'):
   raw=book.extract_image(obj)['image']
   sizes.append(hashlib.sha256(raw).hexdigest())
 assert set(sizes)=={hashlib.sha256(Path(fn).read_bytes()).hexdigest() for fn in (hero,art)}|{hashlib.sha256((ill.ART/(name+'.jpg')).read_bytes()).hexdigest() for name in ill.ATLASES}
 for p,page in enumerate(book,1):
  assert abs(page.rect.width-595)<1 and abs(page.rect.height-842)<1
  text=page.get_text()
  if '\uFFFD' in text or '\x00' in text or '\u25A1' in text:missing.append(p)
  if p in pages:
   g,k,i,pg=pages[p];total+=1
   expect=code(g,k,i)
   if g<4:
    assert 'Contoh' in text, (p,'missing example')
    assert len(page.get_images())>=1, (p,'missing illustration')
    assert (pg['kind']=='story')==bool(ill.rows(p)),(p,'story art')
    assert (pg['kind']=='trail')==(p in ill.TRAILS),(p,'trail art')
   assert expect in text,(p,expect)
   assert pg['title'] in text,(p,text)
   x=50 if p%2 else 462
   pm=page.get_pixmap(matrix=fitz.Matrix(2.5,2.5),clip=fitz.Rect(x,757,x+82,825),colorspace=fitz.csGRAY)
   v=decode(pm)
   if v!=expect:fail.append((p,v,expect))
   assert any(a.get('page') in (485+g*6+k,str(486+g*6+k)) for a in page.get_links()),p
  if 487<=p<=528:
   x=25 if p%2 else -4
   pm=page.get_pixmap(matrix=fitz.Matrix(3,3),clip=fitz.Rect(x+445,668,x+535,753),colorspace=fitz.csGRAY)
   if decode(pm)!=percobaan.url(p-487):fail.append((p,'game'))
   assert any(a.get('uri')==percobaan.url(p-487) for a in page.get_links()),p
  tx=page.get_text('dict',flags=0)
  spans=[]
  for b in tx['blocks']:
   for ln in b['lines']:
    for s in ln['spans']:
     if not s['text'].strip():continue
     x0,y0,x1,y1=s['bbox']
     if x0<27 or x1>569 or y0<25 or y1>820:badprint.append((p,s['text']))
     top=s['origin'][1]-.72*s['size'];bottom=s['origin'][1]+.13*s['size']
     for la,lb,lc,ld,ls in spans:
      if min(lc,x1)-max(la,x0)>2 and min(bottom,ld)-max(top,lb)>2 and p!=1:coll.append((p,ls,s['text']))
     spans.append((x0,top,x1,bottom,s['text']))
  for a in page.get_links():
   dots+=1
   if a.get('kind')==fitz.LINK_GOTO:
    if not 0<=a['page']<532:badlinks.append((p,a))
   elif a.get('kind')==fitz.LINK_URI and 487<=p<=528:assert a['uri']==percobaan.url(p-487)
   elif not str(a.get('page','')).isdigit() or not 1<=int(a['page'])<=532:badlinks.append((p,a))
  if p>=443 and p<=484:
   grade=(p-443)//6;k=(p-443)%6+1
   for i,q in enumerate(db[grade][k-1]['pages'],1):
    assert q['title'] in text,(p,q['title'])
    assert str(pageof(grade,k,i)) in text
 print('QR',total,'failed',len(fail),fail[:9], 'Images',len(sizes),'links',dots,'issues',len(badlinks),badlinks[:1])
 print('Print margins',badprint[:8],len(badprint),'collisions',coll[:10],len(coll),'missing glyphs',missing)
 assert total==420 and not (fail or badlinks or badprint or coll or missing)
if __name__=='__main__':testdoc(sys.argv[1] if len(sys.argv)>1 else doc)
