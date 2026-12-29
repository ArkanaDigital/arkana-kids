from catalog import *
from base import doc,code,pageof,keypage
from fractions import Fraction as F
from collections import Counter
from statistics import mode
import math,fitz,re,ast,operator as op
def norm(a):return str(a).replace('Rp','').replace('.','').replace(',','.').replace('−','-').replace('×','*').replace('÷','/').replace(' dari ','*').replace('%','/100')
def number(a):return F(norm(a))
def dur(t):
 a,b=t.split('.');return 60*int(a)+int(b)
def ev(t):
 x=ast.parse(norm(t),mode='eval').body
 def run(v):
  if type(v)==ast.Constant:return F(str(v.value))
  if type(v)==ast.UnaryOp:return -run(v.operand)
  return {ast.Sub:op.sub,ast.Add:op.add,ast.Mult:op.mul,ast.Div:op.truediv}[type(v.op)](run(v.left),run(v.right))
 return run(x)
def table(key,v,a):
 to=lambda t:tuple(map(number,t))
 if key=='262':return dur(v[0])+int(v[1])==dur(a)
 if key=='343':return dur(v[1])-dur(v[0])==int(a)
 if key=='438':
  n=int(v[0]);return int(a)==sum(n%i==0 for i in range(1,math.isqrt(n)+1))
 if key=='663':return mode([int(x) for s in v for x in s.split(',')])==int(a)
 if key in ['461','464','468','563','569','634']:v=v[1:]
 vv=to(v);x,y=vv[:2];z=0 if len(vv)==2 else vv[2]
 ans=number(str(a).removesuffix('%'))
 test={'115':y+1,'125':x+y,'134':x-y,'142':x-y,'153':x*10+y,'163':x+y,'167':x+y,
 '212':x*100+y*10+z,'223':x+y,'235':x-y,'242':x*y,'252':x/y if y else -1,'264':x*100+y,'268':x-y,
 '312':x*100+y*10+z,'328':x+y-z,'335':x/y if y else -1,'348':y-x,'353':y/x if x else -1,'363':x-y*100,'369':x*y+z,
 '411':1000*x+100*y+z,'429':x*y-z,'432':x*y,'446':x/y if y else -1,'452':2*x+2*y,'455':x*y,'461':x+y,'464':abs(x-y),'468':x+y-25,
 '516':x*y+z,'525':math.gcd(int(x),int(y)),'526':math.lcm(int(x),int(y)),'552':x*y,'556':x*y*z,'563':x-y,'569':120-x-y,
 '616':(y-6)/x if x else -1,'623':x*y,'634':y/x if x else -1,'636':z*x/(x+y) if x+y else -1,'639':x*y/1000,'646':100*x/y if y else -1,'653':x*y,'657':x/y if y else -1}
 return test[key]==ans
stats=Counter();skip=Counter()
for g,chs in db.items():
 for k,ch in enumerate(chs,1):
  for i,pg in enumerate(ch['pages'],1):
   typ=pg['kind'];ident=code(g,k,i)
   for r in pg['rows']:
    a=r[-1]
    if typ=='table':
     assert table(str(g)+str(k)+str(i),r[0],a),(ident,r)
    elif typ in ['trail','chain','bridge','gold']:
     v=number(r[0]);aa=a[1:] if typ=='gold' else a
     for mv,t in zip(r[1],aa):
      v={'+':op.add,'−':op.sub,'×':op.mul,'÷':op.truediv}[mv[0]](v,number(mv[1:]))
      assert number(t)==v,(ident,mv,r)
     assert len(r[1])==len(aa)
    elif typ=='calc':assert ev(r[0])==number(a),(ident,r)
    elif typ=='pattern':
     nums=list(map(number,r[0]+a));assert len(set(nums[h+1]-nums[h] for h in range(5)))==1,(ident,r)
    elif typ=='order':
     x=list(map(number,r[0]));y=list(map(number,a))
     assert sorted(x)==y or sorted(x,reverse=True)==y,(ident,r)
    elif typ=='judge':
     try:val=ev(r[0]);pr=number(r[1]);sv=number(a)
     except (ValueError,SyntaxError,KeyError):skip[typ]+=1;continue
     assert sv==val and ((pr==val)==(str(r[1])==str(a))),(ident,r)
    elif typ=='compare':
     try:x,y=ev(r[0]),ev(r[1])
     except (ValueError,SyntaxError,KeyError):skip[typ]+=1;continue
     assert ('<' if x<y else '>' if x>y else '=')==a,(ident,r)
    elif typ=='gap':
     try:
      left,right=(r[0]+str(a)+r[1]).split('=');x,y=ev(left.strip()),ev(right.strip())
     except (ValueError,SyntaxError,KeyError):skip[typ]+=1;continue
     assert x==y,(ident,r)
    elif typ=='sign':assert [x+number(inc) for x,inc in zip(r[0],a)]==r[0][1:],(ident,r)
    elif typ=='blocks' or typ=='dots':assert r[0]+r[1]==a
    elif typ=='fill':assert r[0]+a==10
    elif typ=='count':assert r[0]==r[1]['ABC'.index(a)]
    elif typ=='pick':assert a==max(r[:2])
    else:skip[typ]+=1;continue
    stats[typ]+=1
print('Numerics verified',stats, sum(stats.values()),'other tasks',skip)
src=fitz.open(doc);root=Path(doc).parent
inside=fitz.open(root/'kit/Cetak/Isi-A4.pdf')
cover=fitz.open(root/'kit/Cetak/Sampul-A4.pdf')
for j,pg in enumerate(src):
 other=cover[j if j<2 else j-528] if j<2 or j>=530 else inside[j-2]
 def pix(p):return p.get_pixmap(matrix=fitz.Matrix(.64,.64),colorspace=fitz.csGRAY)
 pic=pix(pg)
 assert not pic.is_monochrome or pic.color_count()>1
 assert pic.digest==pix(other).digest,j+1
print('All 532 page renderings match press package.')
