import math,os,sys,json,random,re,itertools,copy,collections,hashlib
from pathlib import Path
import ilustrasi as ill, peraga
from math import sin,cos,pi
from reportlab.pdfgen import canvas
from reportlab import rl_config
# Keep image streams binary. ASCII85 expands a heavily illustrated book.
rl_config.useA85 = 0
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics as M
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode import qrencoder
root=str(Path(__file__).resolve().parents[1])
art=root+'/assets/cetak/objek.jpg'
hero=root+'/assets/cetak/pulau.jpg'
doc=root+'/build/Jejak-Angka-TK-SD.pdf'
for f,n in {'N':'nunito/Nunito_400Regular','B':'nunito/Nunito_700Bold','P':'poppins/Poppins_700Bold','F':'fraunces/Fraunces_700Bold','D':'dm-sans/DMSans_700Bold','Z':'dm-mono/DMMono_400Regular'}.items():
 M.registerFont(TTFont(f,root+'/fonts/'+n+'.ttf'))
W,H=A4;mid=W/2;L=42;R=W-L
NAVY='#192E4C';INK='#203451';T='#08736F';O='#B34420';GOLD='#FFC54B'
MT='#E1F5EE';PE='#FFF0E2';Y='#FFF4CE';LT='#EAF2FB';SKY='#316AA0';PUR='#625393'
WHT='#FFFFFF';GR='#475D71';LINE='#8295A8';DOT='#AEC0CC';HINT='#F3F7FA'
accent=[T,SKY,O,'#187442','#4F5597','#A13C52','#176891']
tones=[MT,LT,PE,'#E4F4E9','#EFEEFA','#FCEDF0','#E3F2FA']
p=0;k=0;g=0;A=T;pale=MT;qa=[]
def setup(path=doc):
 global c
 c=canvas.Canvas(path,pagesize=A4,pageCompression=1,initialFontName='N')
 c.setLineCap(1);c.setLineJoin(1)
 c.setCreator('Jejak Angka')
 c.setAuthor('Jejak Angka')
 c.setTitle('Jejak Angka | Buku Latihan Matematika TK sampai Kelas 6 SD')
 c.setSubject('420 lembar latihan bertahap dalam 42 bab untuk belajar berhitung dan bernalar.')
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
  if size*ratio<10.1 or ratio<.70:qa.append((p,'small',v,round(size*ratio,2)))
  size*=ratio;w=mx
 xx=x-({'l':0,'c':.5,'r':1}[align])*w
 if xx<27 or xx+w>W-27 or y>H-25:qa.append((p,'edge',v,round(xx),round(xx+w),round(y)))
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
 if isinstance(val,int):s=f(val)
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
def cube(x,y,s,palette=0):
 a=s*.5;d=s*.21
 front,top,side=[('#FFE8AA','#FFFAE7','#FFBD6E'),('#74D2C1','#CEFFF0','#24948D'),
                 ('#FFB392','#FFE3CB','#EC7040'),('#A3D9FD','#DDF5FF','#5289BD')][palette]
 poly([(x-a,y-a+d/2),(x+a-d,y-a+d/2),(x+a-d,y+a),(x-a,y+a)],front,NAVY,1.3)
 poly([(x-a,y-a+d/2),(x-a+d,y-a-d/2),(x+a,y-a-d/2),(x+a-d,y-a+d/2)],top,NAVY,1.3)
 poly([(x+a-d,y-a+d/2),(x+a,y-a-d/2),(x+a,y+a-d),(x+a-d,y+a)],side,NAVY,1.3)
def cubes(x,y,n,s=34,deln=0):
 for j in range(n):
  a=x+(j-(n-1)/2)*(s+7)
  cube(a,y,s,((j+p)%4 if g==0 and 11<=p<=70 and y>281 else 0))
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
def gold(x,y,n,factor=1):
 count=n//10;ones=n%10
 # Print the same addition of tens and ones shown on screen.
 start=x-((count-1)*57+((ones-1)*39+50 if ones else 0))*factor/2
 for i in range(count):
  d=start+i*57*factor
  if i:center(d-28.5*factor,y+7*factor,'+',15*factor,'P',T)
  c.saveState();c.translate(d,H-y);c.scale(factor,factor)
  draw(Y,NAVY,1.45);q=c.beginPath();q.moveTo(-7,11);q.lineTo(-13,21);q.lineTo(13,21);q.lineTo(7,11)
  q.curveTo(26,-3,26,-20,10,-20);q.lineTo(-10,-20);q.curveTo(-26,-20,-26,-3,-7,11);q.close()
  c.drawPath(q,stroke=1,fill=1);c.setLineWidth(2.1);c.line(-9,11,9,11)
  c.setFillColor(HexColor(NAVY));c.setFont('P',14);c.drawCentredString(0,-12,'10')
  c.restoreState()
 for i in range(ones):
  d=start+((count-1)*57+50+i*39)*factor
  center(d-(19.5 if i else 21)*factor,y+7*factor,'+',15*factor,'P',T)
  circ(d,y+2*factor,12*factor,'#FFDF83',NAVY,1.25)
  circ(d,y+2*factor,9.4*factor,None,'#AD680C',.75)
  center(d,y+7*factor,'1',14*factor,'P',NAVY)
def wrap(s,w,sz,font='B'):
 words=s.split();ls=[];a=''
 for t in words:
  b=(a+' '+t).strip()
  if a and M.stringWidth(b,font,sz)>w:ls.append(a);a=t
  else:a=b
 return ls+[a]
def block(x,y,s,w,sz=16,font='B',color=INK,nmax=2,spacing=1.29,align='l'):
 sz0=sz
 while len(wrap(s,w,sz,font))>nmax and sz>9:sz-=.25
 if sz<sz0*.8:qa.append((p,'wrap',s,sz))
 a=wrap(s,w,sz,font)
 for j,t in enumerate(a):
  txt(x,y+sz*.34+(j-(len(a)-1)/2)*sz*spacing,t,sz,font,color,align,w)
def seqx(a,b,n):return [a+j*(b-a)/(n-1) for j in range(n)]
def lvl(i):return 'TK B' if not i else 'Kelas '+str(i)+' SD'
def code(g,k,i):return 'JA1-'+('TK' if g==0 else 'S'+str(g))+f'-{k:02d}-{i:02d}'
def pageof(g,k=1,i=1):return 11+g*62+10*(k-1)+i-1
def keypage(g,k):return 443+g*6+k-1
def enter(grade,ch=0,cover=False):
 global p,g,k,A,pale
 g=grade;k=ch;p=c.getPageNumber();A=accent[g];pale=tones[g]
 c.saveState()
 if not cover:
  c.translate(25 if p%2 else -4,0);c.scale(.965,1)
 c.setLineJoin(1);c.setLineCap(1)
 c.bookmarkPage('p'+str(p))
def link(x,y,w,h,page):
 c.linkRect('','p'+str(page),(x,H-y-h,x+w,H-y),relative=1,thickness=0)
def section(title,level=0):c.addOutlineEntry(title,'p'+str(p),level,closed=True if level==1 else False)
def leave():
 c.restoreState();c.showPage()
def bottom(label=None):
 line(L,758,R,758,DOT,1)
 x=R-18 if p%2 else L+18
 center(x,795,p,15.5,'P',NAVY)
 if label is not None:
  center(mid,794,label,11.5,'B',GR)
  link(mid-119,774,238,32,5 if g<4 else 6)
def done(label):bottom(label);leave()
def qr(data,x,y,d=1.94,version=1):
 enc=qrencoder.QRCode(version,qrencoder.QRErrorCorrectLevel.Q if version==1 else qrencoder.QRErrorCorrectLevel.M)
 enc.addData(data);enc.make()
 assert enc.moduleCount==17+4*version
 q=c.beginPath()
 for i,r in enumerate(enc.modules):
  j=0
  while j<enc.moduleCount:
   if not r[j]:j+=1;continue
   start=j
   while j<enc.moduleCount and r[j]:j+=1
   q.rect(x+start*d/.965,H-y-(i+1)*d,(j-start)*d/.965+.02,d+.015)
 c.setFillColorRGB(0,0,0);c.drawPath(q,fill=1,stroke=0)
def sheetfoot(data):
 bottom()
 x=L+8 if p%2 else R-50
 qr(data,x,769)
 if p%2:txt(x+55,795,data,11.4,'Z',GR);a=278
 else:txt(x-13,795,data,11.4,'Z',GR,'r');a=114
 link(x if p%2 else x-127,768,169,44,9+g*62)
 star(a,789,10,A,None,1.3);txt(a+16,794,'Sudah kucoba',12,'B',GR)
 star(a+123,789,10,A,None,1.3);txt(a+139,794,'Bisa sendiri',12,'B',GR)
 leave()
def head(grade,ch,i,name,pg):
 enter(grade,ch)
 if p!=pageof(grade,ch,i):raise ValueError((p,grade,ch,i))
 if i==1:section('Bab '+str(k)+'   '+name,1)
 small=lvl(g).upper()+'   /   BAB '+str(k)+'   /   '+name.upper()
 if g==0 and k>=4:small+='   /   BONUS'
 txt(L,51,small,11.5,'P',A,'l',297)
 label='LEMBAR '+str(i).zfill(2)+' / 10'
 txt(R,51,label,11.1,'P',A,'r')
 link(L,30,304,32,9+62*g)
 labpage=487+6*g+k-1
 rect(349,34,93,25,9,pale)
 center(395,51,'COBA HLM. '+str(labpage),10.7,'P',A)
 link(348,31,94,30,labpage)
 if g<=3:
  ill.place(sys.modules[__name__],ill.chapter(g,k),478,109,151,103)
  txt(L,92,pg['title'],25.5,'P',NAVY,'l',358)
  block(L,129,pg['ask'],355,16.3 if g<2 else 15.8)
  rect(L,165,R-L,49,10,HINT)
  line(L+2,173,L+2,206,A,3)
  block(60,189,pg['hint'],475,14.5 if g<2 else 14.1,'B',NAVY)
  peraga.draw(sys.modules[__name__],g,k,i,pg,218)
  return
 vignette(k,512,110,82)
 txt(L,92,pg['title'],26.5,'P',NAVY,'l',422)
 block(L,129,pg['ask'],413,16.8 if g<2 else 16.2)
 rect(L,166,R-L,55,10,HINT)
 line(L+2,175,L+2,212,A,3)
 block(60,193,pg['hint'],475,14.8 if g<2 else 14.25,'B',NAVY)
def circnum(n,y,x=56):
 circ(x,y,11.5,pale,A,.8);center(x,y+4.25,n,12,'P',A)
def blank(x,y,w=74,h=49):
 rect(x-w/2,y-h/2,w,h,8,None,NAVY,1.6)
def div(y):line(L,y,R,y,DOT,.94,[2,4])
def details(a,cx,y,sz,mx,col=NAVY):
 center(cx,y+sz*.34,a,sz,'D',col,mx)
def trail(data):
 n,ops,answers=data
 cols=3 if len(ops)==8 else 4
 rows=len(answers+[0])//cols
 assert len(ops)+1==cols*rows
 vals=[n]+answers
 ck=checks(g,len(ops))
 pts=[];rad=29 if rows<5 else 26
 for j in range(rows):
  xx=seqx(87,508,cols)
  for t,x in enumerate(xx if j%2==0 else xx[::-1]):
   y=seqx(336 if g<=3 else 285,692 if g<=3 else 686,rows)[j]+([0,8,-2,3] if j%2==0 else [0,-7,4,-4])[t]
   pts.append((x,y))
 if g<=3:ill.trail(sys.modules[__name__],p,pts,cols,rows)
 kind='s' if k%2==0 else 'c'
 for z,((x,y),(u,v)) in enumerate(zip(pts,pts[1:])):
  arrow(x,y,u,v,rad+5,rad+7+(4 if z==len(ops)-1 else 0),NAVY,1.9,8)
  h=ops[z]
  if abs(x-u)>80:
   center((x+u)/2,(y+v)/2-9,h,21 if g<=2 else 18.5,'D',O if h[0]=='−' else T,68)
  else:center(x+(43 if x<mid else -43),(y+v)/2+6,h,20 if g<=2 else 18.5,'D',O if h[0]=='−' else T,73)
 for i,(x,y) in enumerate(pts):
  mode='start' if not i else 'end' if i==len(ops) else 'help' if i in ck else None
  v=vals[i] if not i or i in ck else None
  node(x,y,v,rad,kind,mode,25 if len(str(v))<=2 else 18 if len(str(v))<=4 else 16)
  if not i:center(x,y-rad-10,'MULAI',10.2,'P',A)
  if i==len(ops):center(x,y+rad+21,'FINIS',10.2,'P',A)
def checks(grade,size):
 return [] if grade else {8:[4],11:[4,8],15:[5,10],19:[5,10,15]}[size]
def column_calc(rs):
 line(mid,290 if g<=3 else 241,mid,729,DOT,.95,[3,5])
 h=(458 if g<=3 else 508)/(len(rs)/2)
 for j,(expr,ans) in enumerate(rs):
  a,sg,b=expr.split()
  aa=str(a).replace('.','');bb=str(b).replace('.','')
  col=max(len(aa),len(bb),len(str(ans).replace('.','')),3)
  y=(284 if g<=3 else 231)+(j//2+.5)*h
  if j and not j%2:div(y-h*.5)
  x=54+262*(j%2);circnum(j+1,y-18,x)
  w=29 if col<=4 else 26
  right=x+151+col*w*.5;left=right-w*col
  for t in range(1,col):line(left+t*w,y-50,left+t*w,y+46,DOT,.8,[1,4])
  for n,s in enumerate([aa,bb]):
   for idx,ch in enumerate(reversed(s)):
    center(right-w*(idx+.5),y+n*28-21,ch,21,'D',NAVY)
  center(left-18,y+5,sg,20,'P',A)
  line(left-31,y+16,right+1,y+16,NAVY,1.45)
  for m in range(col):line(left+m*w+3,y+48,left+(m+1)*w-3,y+48,LINE,.95)

def many(r):
 q=len(r)//2
 line(mid,295 if g<=3 else 251,mid,721,DOT,.92,[2,5])
 for j,(a,b) in enumerate(r):
  x=56+262*(j%2);h=(456 if g<=3 else 505)/q;y=(285 if g<=3 else 234)+(j//2+.5)*h
  if j%2==0 and j>0:div(y-h/2)
  if g==1:
   ill.small_calc(sys.modules[__name__],a,x+116,y-29)
   y+=19
  circnum(j+1,y,x)
  bw=76 if len(str(b))<=4 else 88 if len(str(b))<=6 else 107
  e=x+231-bw
  left=str(a)+' ='
  t=21.5 if g<=2 else 18.2
  center((x+19+e-6)/2,y+6.6,left,t,'D',NAVY,e-25-x)
  blank(x+232-bw/2,y,bw,52 if g<=2 else 46)
def dataTable(q):
 values=q['rows'];cols=q['headers'];N=len(cols)
 x=L+34;w=(R-x)/N;y0=292 if g<=3 else 250;y1=731 if g<=3 else 714;h=49 if g<=3 else 52
 dy=(y1-y0-h)/len(values)
 rect(x,y0,w*N,h,0,pale)
 for j,label in enumerate(cols):center(x+(j+.5)*w,y0+32,label,14.4,'P',NAVY,w-11)
 for j,(vs,ans) in enumerate(values):
  y=y0+h+dy*(j+.5);circnum(j+1,y,54)
  if q.get('layout')=='count_shaded':
   details(vs[0],x+.5*w,y,19,w-14)
   bars(x+w+12,y-12,w-24,24,int(vs[0]),int(vs[1]),A)
  else:
   for n,v in enumerate(vs):
    cx=x+(n+.5)*w
    if p in (186,229) and '.' in str(v):
     ill.clock(sys.modules[__name__],cx-40,y,v)
     details(v,cx+25,y,18,85)
    elif p==125:
     details(v,cx,y-11,18,w-14)
     ill.ribbon(sys.modules[__name__],cx,y+12,v,12,MT if n==0 else '#FFCF64')
    elif p==129:
     details(v,cx,y-12,17,w-14)
     for u in range(v):
      dx=cx+(u-(v-1)/2)*min(16,(w-22)/v)
      circ(dx,y+11,6.6,GOLD,NAVY,.85);circ(dx,y+11,4,None,O,.6)
    else:details(v,cx,y,19,w-14)
 for j in range(N+1):line(x+j*w,y0,x+j*w,y1,GR,1.15 if j in [0,N-1,N] else .78)
 line(x,y0,R,y0,GR,1.1)
 for j in range(len(values)+1):line(x,y0+h+dy*j,R,y0+h+dy*j,GR,1 if j==0 else .9)
def shuffled(data,rows):
 rng=random.Random(data);n=len(rows);indices=list(range(n))
 while True:
  rng.shuffle(indices)
  if all(i!=j for i,j in enumerate(indices)):return [rows[j][-1] for j in indices]
def fold(t,ops):
 return t if isinstance(t,str) else str(t)
def sticks(x,y,n):
 if n<6:cubes(x,y,n,31)
 else:cubes(x,y-20,5,27);cubes(x,y+20,n-5,27)
def tkrow(typ,r,y,j,h):
 if typ=='count':
  n,opts,key=r
  sticks(198,y,n)
  for x,m in zip([337,419,501],opts):details(m,x,y,26,65)
 elif typ=='draw':
  details(r[0],139,y,29,70)
  tenframe(253,y-39,0,39)
 elif typ=='blocks':
  n,d,jj=r
  if d>0:
   sz=27 if max(n,d)>=4 else 34
   cubes(152,y,n,sz);center(245,y+9,'+',26,'P',T);cubes(342,y,d,sz)
   center(453,y+8,'=',24,'P')
  else:
   cubes(206,y,n,31);center(401,y+9,f'{n} − {abs(d)} =',22,'P')
  blank(512,y,63,63)
 elif typ in ['fill','dots']:
  n,d,jj=r;tenframe(93,y-39,n,39)
  if typ=='dots':
   center(388,y+8,f'{n} {f(d)[0]} {abs(d)} =',24,'P');blank(507,y,61,61)
  else:
   center(342,y+8,f'{n} +',22,'P');blank(415,y,59,59);center(508,y+8,'= 10',22,'P')
 elif typ=='pick':
  for x,m in zip([194,405],r[:2]):
   details(m,x,y-22,26,88)
   tens,ones=divmod(int(m),10)
   cell=8 if tens>=3 else 10
   for v in range(tens):
    sx=x+(v-(tens-1)/2)*(5*cell+5)-2.5*cell
    for u in range(10):rect(sx+(u%5)*cell,y+5+u//5*cell,cell,cell,0,'#94DDCB',INK,.8)
   if ones:
    for u in range(ones):
     circ(x+(u-(ones-1)/2)*11,y+(35 if tens else 12),4,GOLD,NAVY,.75)
  line(mid,y-25,mid,y+25,DOT,1,[2,4])
 elif typ=='sign':
  ns,ops=r;xs=[118,310,502];row(xs,y+8,ns,[None,None],27)
  for z,v in enumerate(ops):
   xc=(xs[z]+xs[z+1])/2
   op(xc-29,y-11,abs(int(v[1:])),20);op(xc+29,y-11,-abs(int(v[1:])),20)
 elif typ=='gold':
  n,ops,a=r;gold(301,y-39,n,1)
  center(112,y-10,'Awal',13,'P',T)
  center(488,y-10,'Akhir',13,'P',T)
  row([112,300,488],y+29,[None]*3,ops,28,fs=21,last='end')
 elif typ=='bridge':
  n,ops,a=r;dd=a[-1]-n
  txt(83,y-34,f'{n} {f(dd)[0]} {abs(dd)}',20,'P')
  row([112,300,488],y+26,[n,None,None],ops,29,fs=23)
 elif typ=='fork':
  n,t,ops,ans=r
  node(101,y,n,24,'c','start')
  for idx in range(2):
   z=y-37+idx*74
   arrow(101,y,271,z,29,31)
   op(183,(y+z)/2+(-10 if idx==0 else 25),ops[idx*2],19)
   node(271,z,None,25.5)
   arrow(271,z,417,z,31,33)
   op(343,z-9,ops[idx*2+1],20)
   node(417,z,None,25.5)
  line(470,y-47,470,y+47,DOT,1.2,[2,4])
  center(513,y-15,'TUJUAN',11,'P',A);center(513,y+17,t,25,'P',NAVY)
 else:raise ValueError(typ)
def f(n):return ('+' if n>0 else '−')+str(abs(n))
def contents(data,pg):
 typ=pg['kind'];rs=pg['rows']
 if pg.get('layout')=='column_arithmetic':return column_calc(rs)
 if typ=='calc':return many(rs)
 if typ=='table':return dataTable(pg)
 if typ=='trail':return trail(rs[0])
 if typ=='match':right=shuffled(data,rs)
 h=(456 if g<=3 else 505)/len(rs)
 for j,r in enumerate(rs):
  y=(285 if g<=3 else 233)+h*(j+.5)
  if j and typ!='match':div(y-h/2)
  if typ=='fork':off=-49
  elif typ in ['choice','story']:off=-(h/2-25)
  elif typ=='order':off=-29
  else:off=0
  circnum(j+1,y+off,55)
  if typ=='gap':
   a,b,ans=r
   fs=23 if g<3 else 19
   ww=max(74,min(133,len(str(ans))*14+24))
   aa=M.stringWidth(str(a),'D',fs);bb=M.stringWidth(str(b),'D',fs)
   rat=min(1,(443-ww)/(aa+bb or 1));fs*=rat
   if fs<12:qa.append((p,'gap',r,fs))
   x=314+(aa-bb)*rat/2
   txt(x-ww/2-12,y+fs*.35,a,fs,'D',NAVY,'r')
   blank(x,y,ww,51);txt(x+ww/2+12,y+fs*.35,b,fs,'D',NAVY)
  elif typ=='compare':
   a,b,ans=r
   if pg.get('layout')=='fraction_bars':
    for x0,frac in [(171,a),(455,b)]:
     u,v=map(int,frac.split('/'));bars(x0-77,y+6,154,20,v,u,A);details(frac,x0,y-15,19.4,180)
   else:
    if p in (78,124):
     for x,val in ((171,a),(455,b)):
      details(val,x,y-14,20,181)
      if p==78:ill.dots(sys.modules[__name__],x,y+13,val,GOLD)
      else:ill.ribbon(sys.modules[__name__],x,y+12,val,9,'#83D6C6')
    else:
     details(a,171,y,22 if g<3 else 19,181);details(b,455,y,22 if g<3 else 19,182)
   blank(313,y,57,50)
  elif typ=='choice':
   s,opts,ans=r
   txt(81,y+off+5.3,s,17.3 if g<3 else 16.3,'B',NAVY,'l',469)
   for l,o in enumerate(opts):
    x=96+l*156
    center(x,y+24,'ABC'[l],14,'P',A)
    txt(x+20,y+25.5,o,17.7,'D',NAVY,'l',120)
  elif typ=='order':
   xs,ans=r;px=seqx(124 if g<=3 else 110,504 if g<=3 else 510,len(xs))
   for a,b in zip(px,xs):
    if p in (241,243):
     u,v=map(int,b.split('/'))
     details(b,a,y-43,18.8,88)
     bars(a-44,y-29,88,14,v,u,T)
    elif p in (23,119,120,140,202):
     rect(a-35,y-52,70,44,6,pale,A,1.3)
     if p==23:
      for dx in (-22,22):circ(a+dx,y-8,5,NAVY)
     else:
      for dy in (-45,-39):line(a-28,y+dy,a-20,y+dy,A,.9)
      circ(a+27,y-28,1.9,A)
     details(b,a,y-29,19,45)
    else:details(b,a,y-29,20.5 if g<3 else 18.8,88)
    blank(a,y+26,min(94,372/len(xs)),48 if len(rs)==4 else 55)
  elif typ=='judge':
   a,b,ans=r
   txt(82,y+6,f'{a} = {b}',19.8 if g<3 else 17.4,'D',NAVY,'l',219)
   center(344,y+5,'Benar',14,'B',T);center(407,y+5,'Salah',14,'B',O)
   blank(497,y,103,48)
  elif typ=='story':
   if g<=3:
    q,ans=r;t=y+off;sz=16.4 if g<=2 else 15.9
    obj=ill.rows(p)[j]
    if obj=='jam':
     ill.clock(sys.modules[__name__],121,y-8,'08.35' if p==194 else '16.25',35)
    else:
     ill.place(sys.modules[__name__],obj,121,y-7,88,91)
    ss=wrap(q,370,sz,'B')
    while len(ss)>3 and sz>13:sz-=.2;ss=wrap(q,370,sz,'B')
    assert len(ss)<=3,(p,q,ss)
    textlines(176,t+5.4,'\n'.join(ss),sz,sz*1.29,'B',NAVY)
    for yy in (y+25,y+59):line(176,yy,R,yy,LINE,1,[1,3])
    continue
   q,ans=r;t=y+off;sz=17.2 if g<=2 else 16.15
   ss=wrap(q,464,sz,'B')
   while len(ss)>2 and sz>12.5:sz-=.25;ss=wrap(q,464,sz,'B')
   if len(ss)>2:qa.append((p,'story',q,sz))
   textlines(81,t+5.4,'\n'.join(ss),sz,sz*1.32,'B',NAVY)
   lines=2 if h<150 else 3
   for yy in seqx(t+62,y+h/2-16,lines):line(82,yy,R,yy,LINE,.93,[1,3])
  elif typ=='chain':
   a,ops,ans=r;m=len(ops)
   xx=seqx(111,512,m+1)
   rad=29 if m<=3 else 26
   fs=22 if g<3 else 19
   node(xx[0],y,a,rad,'s','start',min(fs,1.72*rad/max(1,len(str(a)))*1.5))
   for t,mv in enumerate(ops):
    u=xx[t];v=xx[t+1]
    node(v,y,None,rad,'s')
    arrow(u,y,v,y,rad+4,rad+6,NAVY,1.8,7.7)
    center((u+v)/2,y-10,mv,20 if g<3 else 17,'D',O if str(mv).startswith('−') else T,min(v-u-2*rad-2,94))
  elif typ=='match':
   details(r[0],171,y,20,193);details(right[j],470,y,20,151)
   for x in [274,383]:circ(x,y,4.7,WHT,A,1.7)
  elif typ=='pattern':
   a,b=r
   for i,x in enumerate(seqx(106,516,6)):
    if i>=4:blank(x,y,72,50)
    else:details(a[i],x,y,18.7,70)
  else:tkrow(typ,r,y,j,h)
def sheet(g,ch,i,name,pg):
 data=code(g,ch,i)
 head(g,ch,i,name,pg)
 contents(data,pg)
 sheetfoot(data)
from catalog import db,key,names
def front():
 enter(0,cover=True);section('Jejak Angka')
 center(mid,66,'BUKU LATIHAN MATEMATIKA',14.2,'P',T)
 line(60,60,148,60,T,1.5);line(W-148,60,W-60,60,T,1.5)
 s=76
 a=mid+(M.stringWidth('Jejak','P',s)-M.stringWidth('Angka','P',s))/2
 for o,t,align,col in [(-10,'Jejak','r',NAVY),(10,'Angka','l',T)]:
  txt(a+o+2,167,t,s,'P','#FFD679',align)
  txt(a+o,163,t,s,'P',col,align)
 center(mid,219,'TK B sampai kelas 6 SD',24,'F',NAVY)
 c.drawImage(hero,42,H-591,W-84,(W-84)/1.5)
 center(mid,653,'420 lembar latihan bertahap',26,'P',NAVY)
 center(mid,692,'42 percobaan dengan benda di rumah dan permainan interaktif',16.8,'B',GR)
 line(70,724,W-70,724,DOT,1)
 for i,t in enumerate(['7 jenjang','42 bab','Kunci jawaban']):
  center([120,282,461][i],764,t,15.5,'P',T)
  if i<2:spark([198,364][i],758,8,GOLD)
 leave()
def label(x,y,s,cl=None):txt(x,y,s,11.6,'P',cl or A)
def owner():
 enter(0)
 center(mid,97,'BUKU INI MILIK',13.2,'P',A)
 line(90,175,W-90,175,NAVY,1.2,[2,4])
 center(mid,209,'Tulis namamu di sini.',15.5,'B',GR)
 vignette(4,mid,347,185)
 center(mid,505,'Tujuanku tahun ini',22,'F',NAVY)
 for yy in [563,612]:line(82,yy,W-82,yy,LINE,1.1,[2,4])
 center(mid,706,'Jejak Angka   •   Edisi 1',13.5,'P',T)
 center(mid,733,'Buku latihan matematika untuk TK B sampai kelas 6 SD',12.5,'B',GR)
 leave()
def intitle(tag,title):
 label(L,54,tag)
 txt(L,100,title,30,'P',NAVY,'l',510)
def directions():
 enter(0);section('Cara menggunakan buku')
 intitle('UNTUK ORANG TUA DAN GURU','Mulai dari yang sudah bisa')
 textlines(L,145,'Pilih jenjang yang paling dekat dengan kemampuan anak.\nCoba satu lembar dulu. Perhatikan cara anak menemukan hasilnya.',16.5,23,'B',NAVY,505)
 for i,(t,bod) in enumerate([
 ('Sebelum mulai','Ajak anak membaca basmalah. Siapkan pensil, penghapus, dan beberapa balok. Untuk anak yang belum lancar membaca, bacakan satu perintah setiap kali.'),
 ('Lihat, coba, lalu ceritakan','Ikuti tanda COBA di tiap lembar ke halaman 487–528. Ajak anak menduga, memindahkan benda, lalu menguji cara kedua. Pindai QR percobaan jika ingin bermain di HP.'),
 ('Pilih langkah berikutnya','Jika anak masih menebak, kembali ke contoh dengan bilangan lebih kecil. Jika sudah bisa menjelaskan caranya, lanjutkan. Anak boleh berhenti dan kembali besok.'),
 ('Beri tanda pada kemajuan','Warnai bintang “Sudah kucoba” setelah mencoba. Warnai “Bisa sendiri” saat anak sudah bisa tanpa bantuan. Tandai juga lembar yang selesai di peta kemajuan setiap jenjang.')]):
  y=226+121*i;badge(59,y-4,i+1,14)
  txt(87,y+2,t,17.3,'P',NAVY)
  z=note(87,y+28,bod,460,14.5,19.3,'B',GR)
  if z>y+118:qa.append((p,'guide',z-y,t))
 rect(L,687,511,59,12,HINT)
 block(L+14,716,'Bab 4–6 di TK B adalah pengayaan. Anak boleh langsung mencoba kelas 1 setelah lancar di bab 1–3. Tidak perlu menunggu sampai bisa berhitung hingga 40.',485,13.4)
 done('Panduan pendamping')
def how():
 enter(0);section('Cara membaca jalur dan kunci')
 intitle('COBA BERSAMA','Ikuti satu panah dulu')
 textlines(L,140,'Letakkan 2 balok di meja. Tambah 2 balok, lalu ambil 1.\nBerapa balok yang tersisa?',17,24,'B',INK)
 xs=[101,mid,495]
 row(xs,242,[2,4,3],['+2','−1'],32,fs=24)
 for x,n,s in zip(xs,[2,4,3],['Mulai dengan 2.','Tambah 2, jadi 4.','Ambil 1, sisa 3.']):
  cubes(x,321,n,27);center(x,370,s,15,'B',NAVY)
 divider1=405
 line(L,divider1,R,divider1,DOT)
 for i,(t,bod) in enumerate([('Kalau jalurnya berbelok','Gunakan hasil terakhir sebagai angka awal langkah berikutnya. Ikuti arah panah meski mengarah ke kiri. Angka yang sudah tercetak di tengah jalur membantu mengecek hitungan.'),
 ('Cara membaca kunci','Cari jenjang, bab, lalu nomor lembar. Garis tegak memisahkan soal. Titik tengah memisahkan langkah. Pada jalur, kunci memuat semua hasil, termasuk pos bantu.'),
 ('Kode kecil di bawah halaman','Kode QR berisi identitas lembar. Misalnya, JA1-S2-03-04 berarti edisi 1, kelas 2, bab 3, lembar 4. Gunakan kode ini untuk mencatat latihan. Buku bisa dipakai tanpa ponsel.')]):
  y=445+111*i
  txt(L,y,t,17.3,'P',A)
  note(L,y+26,bod,507,14.6,19.2,'B',INK)
 done('Panduan pendamping')
def toc(second=False):
 enter(4 if second else 0);section('Daftar isi '+('kelas 4–6' if second else 'TK B dan kelas 1–3'))
 intitle('DAFTAR ISI     /     '+('2' if second else '1')+' DARI 2','Kelas 4 sampai 6 SD' if second else 'TK B sampai kelas 3 SD')
 for ii,a in enumerate(([4,5,6] if second else [0,1,2,3])):
  y=146+152*ii
  txt(L,y,lvl(a),18.5,'P',accent[a])
  txt(R,y-1,'Pembuka   '+str(9+a*62)+'      /      Kunci   '+str(443+a*6),12.2,'B',GR,'r')
  link(L,y-23,332,30,9+a*62);link(380,y-23,173,30,443+a*6)
  line(L,y+12,R,y+12,accent[a],1.15)
  for h,chapter in enumerate(db[a]):
   x=L+264*(h//3);yy=y+41+(h%3)*30
   txt(x,yy,str(h+1),12.6,'P',accent[a])
   txt(x+19,yy,chapter['name'],13.5,'B',NAVY,'l',186)
   txt(x+246,yy,str(pageof(a,h+1)),13.4,'P',GR,'r')
   link(x,yy-17,246,25,pageof(a,h+1))
 if second:
  y=602
  txt(L,y,'Halaman pendamping',18,'P',A)
  line(L,y+12,R,y+12,A,1)
  for j,(s,n) in enumerate([('Panduan belajar',3),('Alat bantu hitung',7),('Kunci jawaban',443),('Jalur buatanku',485),('Catatan belajarku',486),('Percobaan per bab',487),('Kartu dan catatan',529),('Piagam',531)]):
   x=L+264*(j//4);yy=y+37+(j%4)*29
   txt(x,yy,s,13.5,'B',NAVY);txt(x+246,yy,str(n),13.4,'P',GR,'r')
   link(x,yy-17,246,25,n)
 done('Di PDF, ketuk judul bab untuk langsung membuka halamannya.')
def refpages():
 enter(0);section('Alat bantu hitung')
 intitle('ALAT BANTU     /     1 DARI 2','Garis angka dan petak')
 block(L,145,'Mulai di angka 4. Geser tiga langkah ke kanan untuk menambah 3. Kamu sampai di angka 7. Sekarang mundur dua langkah. Di mana kamu berhenti?',501,16,'B',INK,3)
 for i in range(4):numberline(216+i*71,i*10,(i+1)*10,61,533)
 txt(L,515,'Dua kelompok sepuluh',21,'P',NAVY)
 textlines(L,550,'Letakkan satu balok di setiap petak. Penuhi sepuluh petak\npertama dulu. Lalu lanjut ke kelompok berikutnya.',16,22,'B',INK)
 tenframe(65,608,0,40);tenframe(330,608,0,40)
 center(165,720,'Kelompok pertama',14.4,'B',T)
 center(430,720,'Kelompok kedua',14.4,'B',T)
 done('Alat bantu hitung')
 enter(4)
 intitle('ALAT BANTU     /     2 DARI 2','Bagian yang sama besar')
 textlines(L,139,'Setiap pita panjangnya sama. Bagian yang diarsir juga sama\npanjangnya. Yang berubah hanya banyak potongannya.',16,22,'B',NAVY)
 for j,k0 in enumerate([2,4,6,8,10]):
  y=209+j*58;txt(58,y+23,f'{k0//2}/{k0}',19.3,'D',NAVY)
  bars(143,y,398,32,k0,k0//2,A)
 txt(L,541,'Dari pecahan ke persen',20,'P',NAVY)
 block(L,588,'Persen berarti per seratus. Jika separuh dari 100 petak diarsir, ada 50 petak yang diarsir. Jadi 1/2 = 50/100 = 0,5 = 50%.',500,15.6,'B',NAVY,3)
 for j in range(10):
  for i in range(10):rect(57+i*10,637+j*10,10,10,0,'#8296BA' if i<5 else WHT,NAVY,.6)
 for i,t in enumerate(['1/4 = 0,25 = 25%','1/2 = 0,5 = 50%','3/4 = 0,75 = 75%']):
  txt(215,659+31*i,t,17,'D',NAVY)
 done('Alat bantu hitung')
def bars(x,y,w,h,n,paint,col):
 bw=w/n
 for i in range(n):
  rect(x+i*bw,y,bw,h,0,pale if i<paint else WHT,NAVY,1)
  if i<paint:
   for z in range(0,int(bw+h),6):
    xx=max(0,z-h);yy=min(h,z);u=min(z,bw);v=max(0,z-bw)
    if u>xx:line(x+i*bw+xx,y+yy,x+i*bw+u,y+v,col,.62)
def opener(grade):
 enter(grade)
 section(lvl(g))
 t=9+g*62;assert p==t
 label(L,53,'PETA BELAJAR    /    '+str(g+1)+' DARI 7')
 txt(L,107,lvl(g),38,'P',NAVY)
 txt(R,100,'60 lembar',18,'F',A,'r')
 for h,ch in enumerate(db[g]):
  y=137+h*101
  line(L,y,R,y,DOT,1)
  if g<=3:ill.place(sys.modules[__name__],ill.chapter(g,h+1),101,y+50,119,86)
  else:vignette(h+1,80,y+50,73)
  offset=173 if g<=3 else 132
  txt(offset,y+30,str(h+1)+'. '+ch['name'],16.2,'P',NAVY,'l',461-offset)
  txt(R,y+29,str(pageof(g,h+1))+'–'+str(pageof(g,h+1,10)),13.4,'P',A,'r')
  desc=('Bonus. ' if not g and h>=3 else '')+ch['goal']
  block(offset,y+62,desc,542-offset,13.9,'B',GR,2)
  link(L,y,510,99,pageof(g,h+1))
 done('Daftar isi    /    '+lvl(g))
def learn(grade):
 enter(grade);section('Contoh dan kemajuan',1)
 titles=['Balok yang tersisa','Pasangan sepuluh','Kelompok sama banyak','Sebagian dari satu pita','Luas dan keliling','Samakan penyebut','Berapa nilai satu bagian?']
 prompts=['Ada 3 balok. Tambahkan 2 balok, lalu ambil 1. Berapa balok yang tersisa?','Ada 8 paket. Masuk 5 lagi. Berapa paket sekarang?','Ada 3 rak. Masing-masing memuat 4 kotak. Berapa jumlah kotak?','Satu pita dipotong menjadi 4 bagian sama panjang. Tiga bagian diarsir. Berapa bagian pita yang diarsir?','Setiap petak bersisi 1 cm. Berapa luas dan keliling persegi panjang ini?','Bagaimana menjumlahkan 1/2 dan 1/3 jika tiap bagian berbeda ukuran?','Pita biru dan pita kuning berbanding 2 dengan 3. Total panjang keduanya 35 cm. Berapa panjang pita kuning?']
 label(L,51,lvl(g).upper()+'   /   CONTOH BERSAMA')
 txt(L,94,titles[g],27,'P',NAVY,'l',505)
 block(L,139,prompts[g],501,16.4,'B',NAVY,3)
 if g==0:
  row([100,mid,495],231,[3,5,4],['+2','−1'],27,fs=22)
  for x,n in zip([100,mid,495],[3,5,4]):cubes(x,312,n,23)
  blurb='Hitung lagi setelah menambah atau mengambil balok. Dari 3 menjadi 5. Setelah diambil 1, tersisa 4 balok.'
 if g==1:
  tenframe(67,199,8,34,2);tenframe(344,199,0,34,3)
  center(152,301,'8 + 2 = 10',20,'P',NAVY);center(429,301,'10 + 3 = 13',20,'P',NAVY)
  blurb='Dari 5 paket baru, pakai 2 untuk memenuhi petak pertama. Sisa 3 masuk ke petak berikutnya. Totalnya 13 paket.'
 if g==2:
  for i in range(3):
   cubes(155,210+50*i,4,29)
   line(76,229+50*i,237,229+50*i,NAVY,2)
  textlines(295,231,'4 + 4 + 4 = 12\n3 × 4 = 12\n12 ÷ 3 = 4',21,42,'D',NAVY)
  blurb='Ada 12 kotak. Untuk memeriksa, bagikan kembali ke 3 rak sama banyak. Setiap rak mendapat 4 kotak.'
 if g==3:
  bars(69,202,453,58,4,3,A)
  for j in range(4):center(69+(j+.5)*453/4,295,'1/4',18,'D',NAVY)
  blurb='Tiga dari empat bagian sama besar diarsir. Kita menulisnya 3/4 dan membacanya “tiga perempat”.'
 if g==4:
  for y in range(3):
   for x in range(5):rect(78+37*x,205+y*37,37,37,0,pale,A,1.25)
  textlines(301,218,'Luas\n5 × 3 = 15 cm²\nKeliling\n2 × (5 + 3) = 16 cm',16.6,31,'D',NAVY)
  blurb='Untuk luas, hitung petak yang menutupi bagian dalam. Untuk keliling, telusuri panjang keempat sisi luarnya.'
 if g==5:
  for j,(a,s) in enumerate([(3,'1/2 = 3/6'),(2,'1/3 = 2/6'),(5,'3/6 + 2/6 = 5/6')]):
   bars(60,191+j*51,255,35,6,a,A);txt(338,215+j*51,s,17.5,'D',NAVY)
  blurb='Masing-masing pita dibagi menjadi 6 bagian sama besar. Tiga bagian ditambah dua bagian menjadi lima perenam.'
 if g==6:
  for j,(n,s) in enumerate([(2,'Biru'),(3,'Kuning')]):
   txt(54,235+63*j,s,16,'P',NAVY)
   for i in range(n):
    rect(164+110*i,204+j*63,110,50,0,LT if j==0 else Y,NAVY,1.1)
    center(219+i*110,235+j*63,'7 cm',16.5,'D',NAVY)
  blurb='Ada 2 + 3 = 5 bagian. Satu bagian panjangnya 35 ÷ 5 = 7 cm. Pita kuning terdiri dari 3 bagian, jadi panjangnya 3 × 7 = 21 cm.'
 block(L,382,blurb,506,15.5,'B',NAVY,3)
 line(L,432,R,432,LINE,1)
 txt(L,473,'Peta kemajuanku',20.5,'P',A)
 txt(L,501,'Warnai satu lingkaran setiap kali kamu selesai mengerjakan satu lembar.',14.5,'B',GR,'l',505)
 for h in range(6):
  y=539+h*38;txt(L,y+4,'Bab '+str(h+1),13.1,'P',NAVY)
  for i in range(10):
   x=131+i*44.7;circ(x,y,13.6,WHT,A,1.12)
   center(x,y+4.4,i+1,12.5,'D',NAVY)
   link(x-15,y-15,30,30,pageof(g,h+1,i+1))
 done('Di PDF, ketuk nomor lembar untuk membuka latihan.')
def keypagecontent(grade,ch,chapter):
 enter(grade,ch)
 if p==443:section('Kunci jawaban')
 if k==1:section(lvl(g)+'   /   Kunci jawaban',1)
 assert p==keypage(g,k)
 label(L,51,'KUNCI JAWABAN   /   '+lvl(g).upper()+'   /   BAB '+str(k))
 txt(L,88,chapter['name'],24,'P',NAVY,'l',475)
 txt(L,114,'Garis tegak memisahkan soal. Titik tengah memisahkan langkah dalam satu soal.',13.2,'B',GR,'l',508)
 for i,pg in enumerate(chapter['pages'],1):
  y=135+(i-1)*61.3
  line(L,y,R,y,DOT,.82)
  badge(58,y+26,i,12)
  txt(83,y+18,pg['title'],13.25,'P',NAVY,'l',317)
  txt(R,y+18,'hlm. '+str(pageof(g,k,i)),11.8,'B',A,'r')
  a=key(pg)
  if pg['kind']=='draw':a=[v+' titik' for v in a]
  text='    |    '.join(a)
  if M.stringWidth(text,'B',13.8)<=462:
   txt(83,y+41,text,13.8,'B',INK)
  else:
   if len(a)>1:
    pivot=(len(a)+1)//2
    t1='   |   '.join(a[:pivot]);t2='   |   '.join(a[pivot:])
   else:
    aa=a[0].split(' · ');pivot=(len(aa)+1)//2
    t1=' · '.join(aa[:pivot]);t2=' · '.join(aa[pivot:])
   for zz,tt in enumerate([t1,t2]):txt(83,y+35+16*zz,tt,13.1,'B',INK,'l',465)
  link(L,y+1,R-L,59,pageof(g,k,i))
 done('Di PDF, ketuk judul latihan untuk kembali ke soal.')
def endpages():
 enter(0);section('Jalur buatanku')
 intitle('KREASI MANDIRI','Jalur buatanku')
 block(L,149,'Pilih bilangan awal. Tulis operasi di atas setiap panah. Minta temanmu mengisi hasilnya, lalu periksa bersama.',508,16.5,'B',NAVY,3)
 rect(L,205,R-L,91,10,HINT)
 txt(58,255,'CONTOH',11,'P',T)
 row([170,282,395,508],251,[4,6,3,7],['+2','−3','+4'],20,fs=17)
 for j in range(3):
  y=391+147*j
  txt(L,y-52,'JALUR '+str(j+1),12,'P',T)
  xs=[79,223,368,512]
  row(xs,y,[None]*4,[None]*3,30,fs=22,last='end')
  for h in range(3):line(xs[h]+40,y-14,xs[h+1]-40,y-14,LINE,1.4,[2,3])
  if j<2:div(y+53)
 done('Berbagi tantangan')
 enter(0);section('Catatan belajarku')
 intitle('REFLEKSI','Catatan belajarku')
 txt(L,140,'Pilih tiga latihan yang membuatmu ingin mencoba lagi.',16,'B',NAVY)
 for j in range(3):
  y=197+j*187;badge(58,y-5,j+1,13);txt(87,y,'Judul atau kode lembar',14,'P',T)
  line(280,y+3,R,y+3,LINE,1,[2,4])
  txt(87,y+39,'Hal yang sudah kupahami',14,'B',NAVY)
  line(87,y+73,R,y+73,LINE,1,[2,4])
  txt(87,y+112,'Cara yang ingin kucoba lagi',14,'B',NAVY)
  line(87,y+145,R,y+145,LINE,1,[2,4])
 done('Aku berlatih sedikit demi sedikit.')
 import percobaan
 percobaan.insert(sys.modules[__name__])
 enter(0);section('Piagam')
 rect(45,48,W-90,H-96,21,None,T,2.2)
 rect(53,56,W-106,H-112,16,None,T,.8)
 for x in [87,W-87]:
  for y in [89,753]:star(x,y,15,T,Y,1.2)
 vignette(6,mid,170,150)
 center(mid,303,'Piagam Penjelajah Angka',29,'F',NAVY,440)
 center(mid,356,'Diberikan kepada',17,'B',GR)
 line(114,432,481,432,LINE,1.3,[2,3])
 center(mid,488,'atas ketekunan berlatih dan keberanian',16.6,'B',NAVY)
 center(mid,514,'mencoba cara baru dalam matematika.',16.6,'B',NAVY)
 center(mid,584,'Jenjang atau bab yang diselesaikan',13.7,'P',T)
 line(135,622,460,622,LINE,1.2,[2,3])
 for x,s in [(180,'Tanggal'),(417,'Pendamping')]:
  line(x-84,705,x+84,705,LINE,1.1,[1,4]);center(x,729,s,14,'B',GR)
 leave()
 enter(0,cover=True)
 center(mid,96,'Jejak Angka',40,'P',NAVY)
 center(mid,143,'Satu panah, satu langkah.',23,'F',T)
 block(mid,216,'Dua balok ditambah dua, lalu satu diambil. Bisakah kamu menunjukkan caranya? Di buku ini, anak belajar menjelaskan apa yang berubah pada setiap langkah.',450,17,'B',INK,4,1.4,'c')
 xs=[99,mid,496];row(xs,340,[2,4,None],['+2','−1'],30,fs=24,last='end')
 for x,v in zip(xs,[1,2,4]):vignette(v,x,458,110)
 line(65,551,W-65,551,DOT)
 for y,s in enumerate(['420 lembar latihan dalam 42 bab, dari TK B sampai kelas 6 SD.','Jalur hitung, pola, soal cerita, pecahan, pengukuran, dan data.','42 percobaan, QR permainan, dan kunci jawaban.']):
  center(mid,597+y*34,s,15.6,'B',NAVY,472)
 wave(mid-24,720,3,16,T,2)
 center(mid,766,'MATEMATIKA    /    EDISI 1',11.5,'P',GR)
 leave()
def main():
 Path(doc).parent.mkdir(exist_ok=True)
 setup()
 front();owner();directions();how();toc();toc(True);refpages()
 for grade,chs in db.items():
  opener(grade);learn(grade)
  for chnum,ch in enumerate(chs,1):
   for i,pg in enumerate(ch['pages'],1):sheet(grade,chnum,i,ch['name'],pg)
 for grade,chs in db.items():
  for chnum,ch in enumerate(chs,1):
   keypagecontent(grade,chnum,ch)
 endpages();assert p==532
 c.save()
 print('Saved',doc,'pages',p,os.stat(doc).st_size,'warnings',qa)
if __name__=='__main__':main()
