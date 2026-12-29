"""Layout rules for the illustrated worksheets and the web asset catalogue.

Each source atlas is embedded once. Use clipping rectangles in the PDF so
that the illustrated pages share high-resolution artwork.
"""
from pathlib import Path
from math import sin,cos,pi

ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'assets'/'ilustrasi'
# Six landscape miniatures per chapter atlas, sixteen spots per object atlas.
ATLASES=['tk','kelas-1','kelas-2','kelas-3','benda-a','benda-b']
OBJECTS=('roti gelas alas biskuit senter lentera dus baterai buku pensil botol kursi '
         'pita kertas tali penghapus koin map kartu meja jam pena rak ubin '
         'mobil manik tepung loker dompet balok meteran timbangan').split()
STORIES={
 34:'roti gelas alas',39:'biskuit gelas senter',57:'lentera dus baterai',
 91:'buku pensil dus',101:'botol kursi dus',126:'pita kertas tali',132:'pita penghapus koin',
 154:'buku map dus',164:'kertas buku dus',174:'kartu kursi rak',184:'pensil buku kartu',194:'jam tali pena',
 206:'pensil rak dus',216:'buku dus botol',226:'meja ubin pita',236:'jam buku mobil',246:'pita manik kartu',256:'pita tepung tali'
}
# Additional essay and trail art depicts the setting, never a counted quantity.
TRAILS={20:'balok',30:'dus',40:'lentera senter',50:'tali dus',59:'senter baterai',60:'lentera',
 69:'koin dompet',70:'koin',92:'pensil buku',102:'mobil dus',112:'ubin',122:'loker pensil',
 144:'mobil dus',163:'rak map',183:'pensil kartu',215:'buku mobil',254:'meteran'}
def rows(page):
 return STORIES.get(page,'').split()
def chapter(g,k):
 return ATLASES[g]+'-'+str(k)

def place(b,id,x,y,w,h):
 name,sx,sy,sw,sh=FRAMES[id]
 factor=min(w/sw,h/sh)
 left=x-sw*factor/2;top=y-sh*factor/2
 canvas=b.c
 canvas.saveState()
 clip=canvas.beginPath()
 clip.rect(left,b.H-top-sh*factor,sw*factor,sh*factor)
 canvas.clipPath(clip,stroke=0,fill=0)
 canvas.drawImage(str(ART/(name+'.jpg')),left-sx*factor,b.H-top-(1254-sy)*factor,
                  width=1254*factor,height=1254*factor)
 canvas.restoreState()

def frames():
 result={}
 for i,name in enumerate(ATLASES):
  xs,ys=BORDERS[name]
  for j in range(len(ys)-1):
   for k in range(len(xs)-1):
    t=j*(len(xs)-1)+k
    key=chapter(i,t+1) if i<4 else OBJECTS[(i-4)*16+t]
    result[key]=[name,xs[k],ys[j],xs[k+1]-xs[k],ys[j+1]-ys[j]]
 return result

# Boundaries are in the coordinate system of the original 1:1 artboard.
BORDERS={name:([0,627,1254],[0,418,836,1254]) if i<4 else ([0,314,627,941,1254],[0,314,627,941,1254])
         for i,name in enumerate(ATLASES)}
BORDERS['tk']=([0,619,1254],[0,429,822,1254])
BORDERS['kelas-1']=([0,624,1254],[0,432,841,1254])
BORDERS['kelas-2']=([0,617,1254],[0,433,841,1254])
BORDERS['kelas-3']=([0,622,1254],[0,406,839,1254])
FRAMES=frames()

def trail(b,page,points,cols,nrows):
 # Put objects between the rows, on the side away from each vertical turn.
 theme=TRAILS[page].split()
 for r in range(nrows-1):
  left=points[r*cols:(r+1)*cols];right=points[(r+1)*cols:(r+2)*cols]
  cy=(max(y for x,y in left)+min(y for x,y in right))/2
  h=min(87, (min(y for x,y in right)-max(y for x,y in left))-57)
  if h<25:continue
  x=180 if r%2==0 else 418
  place(b,theme[r%len(theme)],x,cy,h*1.35,h)
  for sign in (-1,1):
   b.spark(x+sign*(h*.67+7),cy+sign*h*.15,min(7,h*.12),b.GOLD)
   b.spark(x+sign*(h*.81+14),cy-sign*h*.17,min(5,h*.10),b.A)

def clock(b,x,y,value,r=21):
 hour,minute=map(int,str(value).split('.'))
 b.circ(x,y,r+1,'#FFF4CD',b.NAVY,1)
 b.circ(x,y,r-1,b.WHT,b.GOLD,1.15)
 def hand(angle,start,end,c,lw):
  dx,dy=sin(angle*2*pi),-cos(angle*2*pi)
  b.line(x+dx*start,y+dy*start,x+dx*end,y+dy*end,c,lw)
 for i in range(12):hand(i/12,r-5 if i%3==0 else r-4,r-2.5,b.NAVY,1.4 if i%3==0 else .8)
 hand((hour+minute/60)/12,0,r*.46,b.NAVY,2.6)
 hand(minute/60,0,r*.72,b.O,1.5)
 b.circ(x,y,1.8,b.NAVY)

def ribbon(b,x,y,n,unit,col):
 n=int(n)
 for i in range(n):
  b.rect(x-unit*n/2+i*unit,y-6,unit,12,0,col if i%2==0 else b.WHT,b.NAVY,.85)

def dots(b,x,y,n,shade):
 n=int(n)
 for i in range(n):
  b.circ(x+(i%10-(min(n,10)-1)/2)*12+(2 if i%10>=5 else -2),y+(i//10)*11-(5 if n>10 else 0),4.4,shade,b.NAVY,.6)

def small_calc(b,expr,x,y):
 a,op,d=expr.split()
 a=int(a);d=int(d)
 if op=='+':
  left=x-47;right=x+47
  for m,pos,col in [(a,left,b.T),(d,right,b.GOLD)]:
   b.rect(pos-40,y-17,80,34,6,b.WHT,b.DOT,.9)
   for i in range(m):
    b.circ(pos+((i%5)-2)*14,y+(i//5-.5)*14,5,col,b.NAVY,.6)
  b.center(x,y+4.6,'+',12,'P',b.T)
 else:
  for i in range(a):
   b.cube(x+(i%10-(min(a,10)-1)/2)*16,y+(i//10)*20-(9 if a>10 else 0),12)
  # Let the child cross out the indicated amount.
