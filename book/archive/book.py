import math,os,sys
from math import sin,cos,pi
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics as M
from reportlab.pdfbase.ttfonts import TTFont
from isi import *
from pathlib import Path
root=str(Path(__file__).resolve().parents[1])
Path(root,'build').mkdir(exist_ok=True)
doc=root+'/build/Jejak-Angka.pdf'
art=root+'/assets/objek.png'
for f,n in {'N':'nunito/Nunito_400Regular','B':'nunito/Nunito_700Bold','P':'poppins/Poppins_700Bold','F':'fraunces/Fraunces_700Bold','D':'dm-sans/DMSans_700Bold'}.items():
 M.registerFont(TTFont(f,root+'/fonts/'+n+'.ttf'))
W,H=A4; mid=W/2; L=42; R=W-L
c=canvas.Canvas(doc,pagesize=A4,pageCompression=1)
c.setCreator('Jejak Angka')
c.setTitle('Jejak Angka | Enam petualangan tambah dan kurang')
c.setAuthor('Bahan belajar matematika anak')
c.setSubject('Permainan hitung bertahap dengan benda, gambar dan jalur angka')
NAVY='#1E3455';INK='#203451';T='#08736F';O='#B34420';GOLD='#FFC54B'
MT='#E1F5EE'; PE='#FFF0E2'; Y='#FFF4CE'; LT='#EAF2FB'; SKY='#316AA0'; PUR='#625393'
WHT='#FFFFFF'; GR='#53687B'; LINE='#8B9DAD'; DOT='#B6C6D0'; HINT='#F4F8FB'
accent=[T,T,SKY,O,T,SKY,O]
tones=[MT,MT,LT,PE,MT,LT,PE]
p=0; k=0;A=T; pale=MT
def draw(f,s,lw):
 if f:c.setFillColor(HexColor(f))
 if s:c.setStrokeColor(HexColor(s));c.setLineWidth(lw)
 return {'fill':int(bool(f)),'stroke':int(bool(s))}
def rect(x,y,w,h,r=0,f=None,s=None,lw=1):
 kw=draw(f,s,lw)
 if r:c.roundRect(x,H-y-h,w,h,r,**kw)
 else:c.rect(x,H-y-h,w,h,**kw)
def circ(x,y,r,f=None,s=None,lw=1):c.circle(x,H-y,r,**draw(f,s,lw))
def line(x1,y1,x2,y2,s=DOT,lw=1,dash=None):
 c.saveState()
 if dash:c.setDash(*dash)
 draw(None,s,lw);c.line(x1,H-y1,x2,H-y2);c.restoreState()
def poly(pts,f=None,s=None,lw=1,z=True):
 q=c.beginPath()
 for i,(x,y) in enumerate(pts):(q.lineTo if i else q.moveTo)(x,H-y)
 if z:q.close()
 c.drawPath(q,**draw(f,s,lw))
def txt(x,y,v,size=16,font='B',col=INK,align='l',mx=None):
 v=str(v)
 w=M.stringWidth(v,font,size)
 if mx and w>mx:
  ratio=mx/w
  if ratio<.90:print('Fit',p,v,round(ratio,2))
  size*=ratio;w=mx
 xx=x-({'l':0,'c':.5,'r':1}[align])*w
 if xx<27 or xx+w>W-27 or y>H-25:print('EDGE',p,v,round(xx),round(xx+w),round(y))
 c.setFont(font,size);c.setFillColor(HexColor(col));c.drawString(xx,H-y,v)
def center(x,y,v,size=16,font='B',col=INK,mx=None):txt(x,y,v,size,font,col,'c',mx)
def textlines(x,y,t,size=16,gap=22,font='B',col=INK,mx=None):
 for j,v in enumerate(t.split('\n')):txt(x,y+j*gap,v,size,font,col,'l',mx)
def note(x,y,t,w,size=14,gap=19,font='N',col=INK):
 for s in t.split('\n'):
  row=''
  for word in s.split():
   nv=(row+' '+word).strip()
   if M.stringWidth(nv,font,size)>w and row:txt(x,y,row,size,font,col);y+=gap;row=word
   else:row=nv
  if row:txt(x,y,row,size,font,col);y+=gap
 return y
def vignette(i,x,y,w):
 # Place an individual square in a PDF clipping frame. Original PNG stays unchanged.
 col=(i-1)%2;row=(i-1)//2; x-=w/2;y-=w/2
 c.saveState();q=c.beginPath();q.rect(x,H-y-w,w,w);c.clipPath(q,stroke=0,fill=0)
 c.drawImage(art,x-col*w,H-y-(3-row)*w,width=w*2,height=w*3)
 c.restoreState()
def star(x,y,r=13,s=NAVY,f=None,lw=1.45):
 poly([(x+r*(.49 if i%2 else 1)*sin(i*pi/5),y-r*(.49 if i%2 else 1)*cos(i*pi/5)) for i in range(10)],f,s,lw)
def spark(x,y,r=9,col=GOLD):
 poly([(x+r*(.28 if i%2 else .82)*sin(i*pi/4),y-r*(.28 if i%2 else 1)*cos(i*pi/4)) for i in range(8)],col)
def wave(x,y,n=3,d=13,col=T,w=1.8):
 q=c.beginPath();q.moveTo(x,H-y)
 for i in range(n):q.curveTo(x+(i+.25)*d,H-y-6,x+(i+.75)*d,H-y-6,x+(i+1)*d,H-y)
 c.drawPath(q,**draw(None,col,w))
def badge(x,y,i,sz=13,fill=None):
 circ(x,y,sz,fill or A)
 center(x,y+sz*.36,i,sz*1.03,'P',WHT)
def begin(page,chapter=0):
 global p,k,A,pale
 p=page;k=chapter;A=accent[k];pale=tones[k]
 c.setLineJoin(1);c.setLineCap(1)
 if page in info:c.bookmarkPage('p'+str(p));c.addOutlineEntry(('Bab '+str(k)+'   •   '+Chapter[k][0] if k and (p-3)%3==0 else info[p][0]),'p'+str(p),0 if (not k or (p-3)%3==0) else 1)
def footer(custom=None):
 if p>1:
  line(L,773,R,773,'#B5C7CE',.95)
  txt(L,798,'JEJAK ANGKA',11,'P',NAVY)
  if 3<=p<=20:
   star(238,793,10,NAVY,None,1.3);txt(255,798,'Aku sudah mencoba',12,'B',GR)
  elif custom:center(mid,798,custom,11.4,'B',GR)
  txt(R-25,798,'HAL.',10,'P',GR,'r');center(R-10,799,str(p),13.5,'P',NAVY)
 c.showPage()
def header(page):
 ch=(page-3)//3+1;begin(page,ch)
 j=(page-3)%3+1; cname,limit=Chapter[k]
 if page==19:limit=30
 vignette(k,500,89,108)
 t='BAB '+str(k)+'   /   '+cname.upper()
 if k==6:t+='   /   BONUS'
 t+='   /   0–'+str(limit)
 txt(L,54,t,11.8,'P',A)
 for i in range(3):circ(377+15*i,49,4.25,A if i<j else None,A,1.15)
 title,desc=info[p]; txt(L,95,title,28,'P',NAVY,'l',393)
 textlines(L,126,desc,16.2,21.2,'B',INK,399)
 line(L,169,R,169,DOT,.95)
def divider(y):line(L,y,R,y,DOT,1,[3,4])
def example(y,h=79,width=511):
 rect(L,y,width,h,14,HINT)
 txt(56,y+h/2+4,'CONTOH',11.3,'P',A)
def caption(y,txt1):
 center(mid,y,txt1,14.7,'B',GR,506)
def node(x,y,v=None,r=28,kind='c',mode=None,fs=None):
 col={None:NAVY,'start':A,'help':SKY,'end':A,'fix':O,'soft':LINE}[mode]
 f={None:WHT,'start':pale,'help':LT,'end':WHT,'fix':WHT,'soft':WHT}[mode]
 lw=2.1 if mode!='soft' else 1.4
 if kind=='s':rect(x-r,y-r,r*2,r*2,max(6,r*.26),f,col,lw)
 else:circ(x,y,r,f,col,lw)
 if mode=='end':
  if kind=='s':rect(x-r-4,y-r-4,2*r+8,2*r+8,r*.33,None,col,1.1)
  else:circ(x,y,r+4,None,col,1.15)
 if v is not None and v!='':
  fs=fs or min(29,r*1.1)
  center(x,y+fs*.35,v,fs,'P',NAVY,r*1.80)
def arrow(x,y,u,v,pad=30,pad2=None,col=NAVY,lw=2.1,head=9):
 dx=u-x;dy=v-y;d=math.hypot(dx,dy);a=dx/d;b=dy/d
 z=pad2 if pad2 is not None else pad
 x+=pad*a;y+=pad*b;u-=z*a;v-=z*b
 line(x,y,u-head*.64*a,v-head*.64*b,col,lw)
 poly([(u,v),(u-head*a-.50*head*b,v-head*b+.50*head*a),(u-head*a+.50*head*b,v-head*b-.50*head*a)],col,col,.5)
def op(x,y,val,fs=21):
 if isinstance(val,int):s=fmt(val)
 else:s=val
 center(x,y,s,fs,'P',T if str(s).startswith('+') else O if str(s).startswith('−') else NAVY)
def row(xs,y,ns,ops,r=28,kind='c',fs=22,mode='start',last=None,numfs=None):
 for i,x in enumerate(xs):
  node(x,y,ns[i],r,kind,mode if i==0 else last if i==len(xs)-1 else None,numfs)
  if i:
   a=xs[i-1];arrow(a,y,x,y,r+5,r+7)
   if ops[i-1] is not None:op((a+x)/2,y-10,ops[i-1],fs)
def numberline(y,lo,hi,start=54,end=541):
 for i in range(lo,hi+1):
  x=start+(i-lo)*(end-start)/(hi-lo)
  if i==lo:line(x,y,end,y,GR,1.4)
  line(x,y-5,x,y+5,GR,1.4)
  center(x,y+25,i,15 if hi-lo<=10 else 13,'P',A if i%5==0 else NAVY)
def cube(x,y,s):
 a=s*.5;d=s*.21
 poly([(x-a,y-a+d/2),(x+a-d,y-a+d/2),(x+a-d,y+a),(x-a,y+a)],'#FFE8AA',NAVY,1.3)
 poly([(x-a,y-a+d/2),(x-a+d,y-a-d/2),(x+a,y-a-d/2),(x+a-d,y-a+d/2)],'#FFFAE7',NAVY,1.3)
 poly([(x+a-d,y-a+d/2),(x+a,y-a-d/2),(x+a,y+a-d),(x+a-d,y+a)],'#FFBD6E',NAVY,1.3)
def cubes(x,y,n,s=34,deln=0):
 for j in range(n):
  a=x+(j-(n-1)/2)*(s+7)
  cube(a,y,s)
  if j>=n-deln:
   line(a-s*.45,y-s*.53,a+s*.45,y+s*.47,O,2.8)
   line(a-s*.45,y+s*.47,a+s*.45,y-s*.53,O,2.8)
def tenframe(x,y,n,s=32,extra=0):
 for i in range(10):
  a=x+s*(i%5);b=y+s*(i//5)
  rect(a,b,s,s,0,WHT,GR,1.1)
  if i<n or i<n+extra:
   circ(a+s/2,b+s/2,s*.295,A if i<n else Y,A if i<n else O,1.2)
   if i>=n+extra:
    line(a+s*.17,b+s*.17,a+s*.83,b+s*.83,O,2.7)
    line(a+s*.17,b+s*.83,a+s*.83,b+s*.17,O,2.7)
def tick(x,y):
 line(x-5,y-2,x-1,y+3,T,2.3);line(x-1,y+3,x+6,y-6,T,2.3)
def cover():
 begin(1)
 c.bookmarkPage('p1');c.addOutlineEntry('Jejak Angka','p1',0)
 center(mid,59,'MATEMATIKA    /    TK B DAN AWAL SD',12,'P',T)
 line(71,54,145,54,T,1.55);line(W-145,54,W-71,54,T,1.55)
 x0=mid+(M.stringWidth('Angka','P',67)-M.stringWidth('Jejak','P',67))/(-2)
 for offset,v,al,col in [(-9,'Jejak','r',NAVY),(9,'Angka','l',T)]:
  txt(x0+offset+1.7,143,v,67,'P','#FFDA86',al)
  txt(x0+offset,139,v,67,'P',col,al)
 spark(56,111,13);spark(532,127,14);spark(547,101,7,O);spark(68,91,6,O)
 center(mid,183,'Enam petualangan tambah dan kurang',22,'F',NAVY)
 center(mid,217,'Warnai satu bintang setiap kali kamu menuntaskan satu bab.',14.3,'B',GR)
 locs=[(122,317),(298,317),(473,317),(473,531),(298,531),(122,531)]
 for j,(x,y) in enumerate(locs):
  if j<5:
   xx,yy=locs[j+1]
   if yy==y:
    sig=1 if xx>x else -1
    line(x+sig*66,y,xx-sig*66,yy,'#6D8CA2',2,[1,5])
    arrow(x,y,xx,yy,80,78,NAVY,1.4,7)
   else:
    line(x+67,y,x+67,yy,'#6D8CA2',2,[1,6])
    arrow(x+67,y,x+67,yy,85,107,NAVY,1.5,8)
 for i,(x,y) in enumerate(locs,1):
  vignette(i,x,y,128)
  label=Chapter[i][0]
  center(x,y+84,str(i)+'. '+label,15,'P',NAVY,158)
  star(x,y+109,13,accent[i],None,1.7)
  c.linkRect('', 'p'+str(3+(i-1)*3),(x-75,H-y-126,x+75,H-y+66),relative=0,thickness=0)
 rect(64,693,W-128,72,18,None,NAVY,1.7)
 txt(85,737,'Namaku',19,'P',NAVY)
 line(189,742,507,742,LINE,1.3,[2,4])
 wave(mid-22,785,3,14,T,2)
 footer()
def lesson():
 begin(2)
 txt(L,55,'SEBELUM BERANGKAT',12,'P',T)
 txt(L,99,'Cara bermain',33,'P',NAVY)
 vignette(1,507,82,93)
 textlines(L,135,'Siapkan 5 balok. Taruh 2 balok di depanmu.\nIkuti panah dari kiri ke kanan.',16.5,22,'B',INK,396)
 for i,(sign,label) in enumerate([('+','Tambahkan balok.'),('−','Ambil balok.')]):
  x=44+273*i
  circ(x+19,210,19,[MT,PE][i]);center(x+19,219,sign,26,'P',[T,O][i])
  txt(x+50,216,label,17.7,'B',INK)
 divider(253)
 txt(L,289,'Coba bersama',20,'P',NAVY)
 xs=[95,298,501]
 row(xs,360,[2,4,3],[2,-1],31,fs=25)
 for x,n,t in zip(xs,[2,4,3],['Mulai dengan 2.','Tambah 2, jadi 4.','Ambil 1, sisa 3.']):
  cubes(x,435,n,26);center(x,483,t,15.8,'B',INK,157)
 divider(517)
 txt(L,559,'Sekarang giliranmu!',21,'P',NAVY)
 txt(L,592,'Mulai dengan 3 balok. Tulis hasil di setiap lingkaran kosong.',16,'B',INK,'l',510)
 row(xs,665,[3,None,None],[2,-1],32,fs=25,last='end')
 caption(743,'Pakai hasil sebelumnya untuk menghitung langkah berikutnya.')
 footer('Ayo coba bersama')
def basic(pg):
 header(pg)
 example(192,100)
 if pg==3:
  cubes(175,242,1,25);center(236,250,'+',24,'P',T);cubes(302,242,1,25)
  center(383,249,'=',23,'P');node(461,242,2,23,'s')
 else:
  cubes(210,242,3,26,1);center(371,250,'3 − 1 =',22,'P');node(461,242,2,23,'s')
 for j,(a,b) in enumerate(basics[pg]):
  y=372+144*j;badge(57,y,j+1)
  if pg==3:
   cubes(150,y,a,34);center(227,y+9,'+',28,'P',T);cubes(318,y,b,34)
   center(429,y+8,'=',26,'P')
  else:
   cubes(224,y,a,38)
   center(414,y+9,f'{a} − {abs(b)} =',24,'P')
  node(504,y,None,32,'s')
  if j<2:divider(y+72)
 caption(743,'Coba susun balokmu sendiri. Berapa jumlahnya?' if pg==3 else 'Kalau semua balok diambil, tulis 0.')
 footer()
def shortfirst(pg):
 header(pg)
 if pg==5:
  example(191,82)
  row([177,324,471],232,[2,4,3],[2,-1],21,fs=18)
  for i,(n,ops) in enumerate(short[5]):
   y=345+134*i;badge(57,y,i+1)
   row([130,311,492],y,[n,None,None],ops,32,fs=25)
   if i<2:divider(y+67)
  caption(691,'Di garis angka, geser ke kanan untuk + dan ke kiri untuk −.')
  numberline(718,0,5,94,W-94)
 if pg==9:
  for i,(n,ops) in enumerate(short[9]):
   y=212+188*i;badge(57,y-4,i+1)
   txt(82,y+2,stories[i],17,'B',INK,'l',467)
   row([111,299,487],y+84,[n,None,None],ops,31,fs=24,last='end')
   if i<2:divider(y+143)
  caption(746,'Ceritakan kembali satu jalur dengan kata-katamu sendiri.')
 footer()
def cargo(pg):
 header(pg)
 example(189,104)
 tenframe(137,215,4 if pg==6 else 7,26,2 if pg==6 else 3)
 if pg==6:
  center(402,249,'4 + 2 = 6',22,'P',INK);center(402,275,'Ada 2 titik baru.',13,'B',GR)
 else:
  center(402,249,'7 + 3 = 10',22,'P',INK);center(402,275,'Tambahkan 3 titik.',13,'B',GR)
 for i,(n,d) in enumerate(frames[pg]):
  y=371+i*151;badge(56,y,i+1)
  tenframe(91,y-39,n,39)
  if pg==6:
   center(388,y+8,f'{n} {fmt(d)[0]} {abs(d)} =',24,'P')
   node(509,y,None,31,'s')
  else:
   center(347,y+8,f'{n} +',24,'P')
   node(418,y,None,29,'s')
   center(506,y+8,'= 10',24,'P')
  if i<2:divider(y+75)
 caption(745,'Satu gerbong punya 10 petak.' if pg==6 else 'Hitung titik lama dan titik baru. Apakah jumlahnya 10?')
 footer()
def postag(x,y,s):
 center(x,y,s,10.4,'P',A)
def track(pg):
 header(pg)
 n,ops,ncol,helped=paths[pg];ns=seq(n,ops)
 nr=len(ns)//ncol
 # Alternate direction at every bend, keeping the track unbroken.
 rad=31 if nr<=3 else 28.5 if nr<5 else 26.7
 xs=[83+i*(W-166)/(ncol-1) for i in range(ncol)]
 first=245 if nr<5 else 241;bottom=637 if pg in [8,11] else 685 if nr<5 else 698
 pitch=(bottom-first)/(nr-1)
 pts=[]
 for j in range(nr):
  order=j%2==0
  ys=first+pitch*j
  for i in range(ncol):
   q=xs[i if order else -1-i]
   if nr==3 and ncol==3:
    q+=[0,27,-6][j] if i!=ncol-1 and i!=0 else (19 if j==1 else 0)
   offset=0
   if pg in (8,11,14,20):offset=([0,12,-4,5][i] if j%2==0 else [0,-9,8,1][i])*(1 if nr<5 else .7)
   pts.append((q,ys+offset))
 kind='s' if pg in [11,19] else 'c'
 for i,((x,y),(u,v)) in enumerate(zip(pts,pts[1:])):
  end=(i+1==len(ops))
  arrow(x,y,u,v,rad+5,rad+7+(4 if end else 0),NAVY,2.05,8.8)
  if abs(x-u)>70:
   op((x+u)/2,(y+v)/2-10,ops[i],21.4)
  else:
   off=(37 if x<mid else -37)
   op((x+u)/2+off,(y+v)/2+7,ops[i],21.4)
 for i,(x,y) in enumerate(pts):
  last=i==len(ns)-1
  mode='start' if i==0 else 'end' if last else 'help' if i in helped else None
  node(x,y,ns[i] if i==0 or i in helped else None,rad,kind,mode,25 if nr<5 else 23)
  if not i:postag(x,y-rad-13,'MULAI')
  if last:postag(x,y+rad+21,'FINIS' if pg!=19 else 'KODE')
 if pg in (8,11):numberline(721,0,10,64,531)
 footer()
def signs():
 header(10)
 example(193,98)
 row([190,454],249,[4,6],[None],23)
 op(278,232,2,20);op(360,232,-2,20)
 c.ellipse(252,H-242,304,H-204,**draw(None,SKY,1.8))
 for i,(n,ops) in enumerate(short[10]):
  y=373+136*i;badge(57,y,i+1)
  xs=[120,310,500]
  row(xs,y,seq(n,ops),[None,None],28)
  for j,v in enumerate(ops):
   xc=(xs[j]+xs[j+1])/2
   op(xc-29,y-17,abs(v),21);op(xc+29,y-17,-abs(v),21)
  if i<2:divider(y+60)
 caption(736,'Apakah angkanya menjadi lebih besar atau lebih kecil?')
 footer()
def bridge(pg):
 header(pg);pos=pg==12
 example(188,105)
 if pos: n,ops=6,[4,2]
 else:n,ops=14,[-4,-2]
 vals=seq(n,ops)
 row([160,325,489],234,vals,ops,20,fs=18)
 center(325,279,'6 + 6 sama dengan 6 + 4 + 2.' if pos else '14 − 6 sama dengan 14 − 4 − 2.',14.8,'B',INK)
 for i,(n,ops) in enumerate(short[pg]):
  y=334+i*147;badge(57,y-3,i+1)
  txt(83,y+3,f'{n} {fmt(ops[0])[0]} {abs(sum(ops))}',21,'P')
  row([111,298,485],y+61,[n,None,None],ops,29,fs=22)
  if i<2:divider(y+110)
 caption(744,'Coba jelaskan mengapa kamu singgah di 10.')
 footer()
def fork():
 header(15)
 for i,(n,target,choices) in enumerate(forks):
  y=275+i*190
  badge(56,y-54,i+1)
  node(98,y,n,27,'c','start')
  for j,(a,b) in enumerate(choices):
   z=y-42+j*84
   arrow(98,y,278,z,32,34)
   op(183,(y+z)/2+(-11 if j==0 else 25),a,20)
   node(278,z,None,26.5)
   arrow(278,z,421,z,32,34)
   op(350,z-10,b,20)
   node(421,z,None,26.5)
  line(469,y-52,469,y+52,LINE,1.1,[2,3])
  center(513,y-19,'TUJUAN',11.2,'P',A)
  center(513,y+16,target,27,'P',NAVY)
  if i<2:divider(y+95)
 footer()
def wrong():
 header(16)
 example(190,95)
 row([168,285],236,[5,9],[2],21,fs=18)
 circ(285,236,27,None,O,1.8)
 txt(343,242,'Ganti jadi',15.6,'B',NAVY)
 node(486,236,7,22,'s','fix')
 for i,(n,ops) in enumerate(short[16]):
  y=368+139*i;badge(54,y,i+1,12)
  ns=seq(n,ops);w,val=bad[i];ns[w]=val
  row([109,215,321,427],y,ns,ops,23,fs=18,numfs=21.5)
  line(469,y-36,469,y+36,DOT,1.2,[2,3])
  node(518,y,None,28.5,'s','fix')
  center(518,y-39,'GANTI',10.4,'P',O)
  if i<2:divider(y+68)
 caption(741,'Cek lagi dari angka awal setelah kamu mengganti angkanya.')
 footer()
def gold(x,y,n,factor=1):
 count=n//10;ones=n%10
 start=x-((count-1)*46+ones*27+(35 if ones else 0))*factor/2
 for i in range(count):
  d=start+i*46*factor
  c.saveState();c.translate(d,H-y);c.scale(factor,factor)
  draw(Y,NAVY,1.45);q=c.beginPath();q.moveTo(-7,11);q.lineTo(-13,21);q.lineTo(13,21);q.lineTo(7,11)
  q.curveTo(26,-3,26,-20,10,-20);q.lineTo(-10,-20);q.curveTo(-26,-20,-26,-3,-7,11);q.close()
  c.drawPath(q,stroke=1,fill=1);c.setLineWidth(2.1);c.line(-9,11,9,11)
  c.setFillColor(HexColor(NAVY));c.setFont('P',14);c.drawCentredString(0,-12,'10')
  c.restoreState()
 for i in range(ones):
  d=start+((count-1)*46+42+i*27)*factor
  circ(d,y,11*factor,'#FFDF83',NAVY,1.3);circ(d,y,7.7*factor,None,'#AD680C',1)
def treasure():
 header(18)
 example(188,90)
 gold(222,232,12,1.03)
 center(415,242,'10 + 2 = 12',22,'P',NAVY)
 for i,(n,ops) in enumerate(short[18]):
  y=332+i*154;badge(57,y-1,i+1)
  gold(300,y,n,1)
  row([109,298,487],y+67,[None]*3,ops,28.75,fs=21)
  if i<2:divider(y+113)
 footer()
def own():
 begin(21)
 txt(L,54,'KREASI SENDIRI',12,'P',T)
 txt(L,98,'Jalur buatanku',30,'P',NAVY)
 vignette(6,505,85,98)
 textlines(L,132,'Pilih angka awal. Tulis + atau − beserta angka\ndi atas setiap panah. Isi hasilnya di lingkaran.',16.3,22,'B',INK,402)
 example(188,91)
 row([172,282,392,502],236,[4,6,3,7],[2,-3,4],20,fs=17)
 for i in range(2):
  y=393+174*i
  txt(L,y-71,'JALUR '+str(i+1),12,'P',T)
  xs=[80,225,370,515]
  row(xs,y,[None]*4,[None]*3,30,fs=22,last='end')
  for j in range(3):
   xc=(xs[j]+xs[j+1])/2
   line(xc-29,y-14,xc+29,y-14,GR,1.3,[2,3])
  if i==0:divider(y+59)
 rect(L,645,R-L,99,15,None,T,1.5)
 star(79,694,19,A)
 txt(116,684,'Tantang temanmu',18,'P',NAVY)
 textlines(116,709,'Tutupi hasilmu. Minta teman mengikuti panah.\nApakah kalian sampai di angka yang sama?',14.7,19,'B',GR,415)
 footer('Boleh dicetak berkali-kali')
def adult(pg,title,label):
 begin(pg)
 c.bookmarkPage('p'+str(pg));c.addOutlineEntry(title,'p'+str(pg),0)
 txt(L,54,label,12,'P',T)
 txt(L,98,title,29,'P',NAVY)
def guide():
 adult(22,'Panduan pendamping','UNTUK ORANG TUA DAN GURU')
 txt(L,134,'Satu lembar untuk satu sesi singkat',18.6,'P',T)
 note(L,160,'Siapkan pensil dan 10 balok besar. Mulai dengan 5–10 menit. Bacakan perintahnya. Anak boleh menunjuk atau menjawab lisan, lalu Anda yang menulis angkanya.',505,14.6,20,'N')
 yy=237
 for i,(name,s) in enumerate([('Coba dengan benda','Taruh 3 balok. Tambahkan 2, lalu ambil 1. Tanyakan, “Ada berapa sekarang?” Beri waktu untuk menyentuh dan menghitung tiap balok.'),('Hubungkan dengan gambar','Ajak anak menggambar satu titik untuk setiap balok. Saat balok diambil, coret titiknya. Jika habis, tunjukkan cara menulis 0.'),('Ikuti panah','Baca tanda dan angkanya bersama. Tanyakan, “Dari angka berapa kita mulai lagi?” Jika hasil meleset, kembali ke pos terakhir yang sudah benar.')]):
  badge(57,yy-4,i+1,13)
  txt(82,yy+1,name,16,'P',NAVY)
  end=note(82,yy+23,s,470,13.8,18,'N')
  yy=end+19
 yy+=2
 line(L,yy-10,R,yy-10,DOT,1.1)
 txt(L,yy+17,'Kapan lanjut?',18,'P',T)
 for i,(t,s) in enumerate([('Bab 1–3','Mulai dari 0–5, lalu 0–10. Lanjut saat anak bisa menghitung dua langkah dan menjelaskan apa yang berubah.'),('Bab 4–5','Jika sudah lancar sampai 10, coba angka sampai 20. Buat 2 kelompok, masing-masing 10 balok.'),('Bab 6','Bonus sampai 40. Siapkan 4 kelompok, masing-masing 10 balok. Lewati dulu jika anak masih perlu berlatih sampai 20.')]):
  y=yy+46+i*52
  txt(L,y,t,13.6,'P',NAVY)
  end=note(127,y,s,425,13.1,17.3,'N')
 if end>713:print('guide ends',end)
 txt(L,716,'Cetak A4 pada ukuran 100%. Lembar anak ada di halaman 2–21.',12.3,'B',GR)
 txt(L,742,'Permainan ini terinspirasi dari unggahan Instagram @digitalmastery.',11.4,'N',GR)
 c.linkURL('https://www.instagram.com/p/DhdBCFvGGWN/?img_index=3',(L,H-747,491,H-729),relative=0,thickness=0)
 footer('Panduan')
def joined(a):return '  •  '.join(map(str,a))
def progression(a):return '   /   '.join(map(str,a))
def answer(pg):
 if pg==2:return 'Giliranmu','Setelah menambah 2, ada 5 balok. Setelah mengambil 1, tersisa 4.'
 if pg in (3,4,6,7):
  items=(basics if pg<5 else frames)[pg]
  if pg==7:return 'Titik baru',progression([f'{n} + {d} = 10' for n,d in items])
  return 'Hasil tiap baris',progression([f'{n} {fmt(d)[0]} {abs(d)} = {n+d}' for n,d in items])
 if pg in paths:
  n,ops,col,h=paths[pg];a=seq(n,ops)[1:]
  if len(a)>12:return 'Urutan hasil',joined(a[:9])+'\n'+joined(a[9:])
  return 'Urutan hasil',joined(a)
 if pg==10:return 'Tanda pada panah',progression([' lalu '.join(map(fmt,op)) for n,op in short[pg]])
 if pg in [5,9,12,13,18]:return ('Isi ketiga lingkaran' if pg==18 else 'Isi kedua lingkaran'),progression([joined(seq(n,op)[0 if pg==18 else 1:]) for n,op in short[pg]])
 if pg==15:
  return 'Jalur yang cocok','\n'.join([f'{i+1}.  Atas {joined(seq(n,ops[0])[1:])}     |     Bawah {joined(seq(n,ops[1])[1:])}     |     Pilih '+('atas' if seq(n,ops[0])[-1]==target else 'bawah')+'.' for i,(n,target,ops) in enumerate(forks)])
 if pg==16:
  return 'Perbaikan',progression([f'{v} ganti {seq(n,op)[m]}' for (m,v),(n,op) in zip(bad,short[pg])])
 if pg==21:return 'Jawaban bebas','Cek tiap langkah. Hasilnya menjadi angka awal untuk langkah berikutnya.'
def keys(pg,first,last):
 adult(pg,'Kunci jawaban '+str(pg-22),'UNTUK PENDAMPING    /    HALAMAN '+str(first)+'–'+str(last))
 textlines(L,130,'Urutan hasil mengikuti panah dan mencakup pos yang sudah terisi.\nTanda / memisahkan soal. Tanda • memisahkan langkah dalam satu soal.',13.6,19,'B',GR,510)
 parts=[]
 for i in range(first,last+1):
  typ,v=answer(i)
  parts.append((i,typ,v))
 fs=14.1 if pg==23 else 13.8
 total=sum(1 for i,t,v in parts)+sum(v.count('\n')*.315 for i,t,v in parts)
 sh=587/total
 y=182
 for i,t,v in parts:
  d=sh+v.count('\n')*sh*.315
  line(L,y-8,R,y-8,DOT,.85)
  badge(60,y+16,i,14,accent[0 if i in [2,21] else (i-3)//3+1])
  txt(87,y+10,info[i][0],13.25,'P',NAVY,'l',287)
  txt(R,y+10,t,11.6,'B',GR,'r')
  textlines(87,y+31,v,fs,sh*.315,'B',INK,464)
  y+=d
 footer('Kunci jawaban')
cover();lesson();basic(3);basic(4);shortfirst(5);cargo(6);cargo(7);track(8);shortfirst(9);signs();track(11)
bridge(12);bridge(13);track(14);fork();wrong();track(17);treasure();track(19);track(20);own();guide();keys(23,2,11);keys(24,12,21)
c.save()
