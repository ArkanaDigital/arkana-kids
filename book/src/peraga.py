"""Small worked visual examples for the first four levels.

Each row below follows a chapter's ten sheets. The examples are independent
of the answer key. Use the same drawing functions when exporting the web view.
"""
from math import cos, sin, pi

# Blue-green and ochre remain distinguishable in monochrome.
INK, SEA, GOLD, CLAY, SKY = '#203451','#08736F','#FFCA54','#A54525','#316AA0'
MINT, CREAM, BLUE, WHITE = '#DEF4ED','#FFF4D4','#E8F2FF','#FFFFFF'

# C cubes, F ten-frame, R route, H tower order, G tens bags, T compare,
# D digit tiles, B part-whole bar, U groups, A array, N number line,
# K clock, M money, P fractions, L length, W weight, fork double path.
EXAMPLES = (
    (
        (('C',4),('C',2),('F',3),('H',1,2,4),('C',2,1),('C',1,3),
         ('C',3,-1),('C',2,-2),('R',2,1,1),('R',3,-2,1,2)),
        (('F',5,2),('F',7),('H',3,5,8),('T',2,5),('F',5,3),
         ('F',6,-3),('F',9,1),('F',8,2),('R',5,2,-1),('R',6,-2,3,1)),
        (('C',3,3),('F',4,3),('C',5,-2),('F',3,3),('R',1,3,2),
         ('R',6,-2,3),('R',8,-3,2,-1),('F',3,2),('R',2,4,-1),('R',7,-4,2,3)),
        (('G',12),('H',11,14,16),('T',8,10),('F',5,5),('R',6,4,2),
         ('R',16,-6,-2),('R',7,3,3),('R',12,5,-3),('R',9,-3,4),('R',5,4,2,5)),
        (('T',13,17),('R',13,-3,-2),('R',11,3),('R',10,-3,5),('R',6,4,3,1),
         ('fork',9,2,4,1),('R',11,5,-3),('fork',15,-4,2,0),('R',16,-6,2,-3),('R',8,5,1,-4)),
        (('G',23),('H',17,26,35),('G',34),('G',22),('R',16,10,10),
         ('R',36,-10,-2),('R',27,-10,4),('fork',24,10,-3,0),('R',20,6,-2,4),('R',18,5,3,-7)),
    ),
    (
        (('C',2,'dua'),('C',4,'empat'),('N',11,1),('G',12,'dua belas'),('N',2,1),
         ('T',5,9),('H',2,4,5),('H',8,6,5),('R',5,1,-1,1),('N',5,1)),
        (('C',3,1),('C',2,4),('C',6,0),('F',7,3),('D',12),
         ('R',6,4,3),('R',9,1,4),('F',3,4),('F',5,4),('R',4,6,5,3)),
        (('C',4,-2),('F',8,-5),('C',6,-6),('F',10,-3),('R',14,-4,-2),
         ('R',12,-2,-3),('N',8,1),('R',13,-3,-1),('T',6,9),('R',9,-3,3,-4)),
        (('F',4,6),('B',2,10,'−'),('B',7,4),('B',6,8),('N',11,2),
         ('N',19,-2),('N',14,-3),('R',8,5,-5),('N',1,4),('R',6,3,-1,3)),
        (('U',2,10,'add'),('N',14,10),('D',34),('D',68),('D',83),
         ('D',47,45),('H',23,32,36),('H',85,80,58),('R',36,10,10),('R',49,1,10,-1)),
        (('L',6),('T',9,5),('B',3,5),('L',8),('M',2,100),
         ('M',6,100),('F',2,3),('R',9,-4,2),('M',4,100,500),('M',3,100)),
    ),
    (
        (('B',100,100),('D',425),('D',452),('D',346),('D',312,321),
         ('H',187,207,270),('N',112,100),('R',399,1,10),('D',705),('R',365,100,-10,1)),
        (('B',30,40),('R',32,10,5),('R',28,2,3),('R',48,20,6),('R',57,30,6),
         ('R',56,20,5),('R',246,100,70,2),('B',124,76),('B',170,30),('R',125,75,32)),
        (('B',70,20,'−'),('R',69,-20,-3),('R',34,-4,-3),('R',52,-10,-8),('B',133,43,'−'),
         ('R',341,-100,-70),('R',405,-20,-6),('B',146,23),('R',285,-40,40),('B',185,65,'−')),
        (('U',3,4),('U',2,4),('N',0,5),('U',4,5),('A',2,6),
         ('A',3,7),('A',2,4,'swap'),('A',4,6),('U',5,7,'÷'),('U',4,4)),
        (('U',3,2,'÷'),('U',2,5,'÷'),('U',6,2,'size'),('U',5,6,'÷'),('U',2,8,'÷'),
         ('U',4,6,'÷'),('U',4,7,'÷'),('U',5,6,'size'),('U',3,6,'÷'),('U',4,5,'÷')),
        (('K',7,0,45),('K',7,50,20),('K',8,45,25),('L',215,'cm'),('L',200,'cm'),
         ('L',150,'cm'),('M',4,500),('M',5,1000,3200),('M',5,1000,4500),('K',9,35,30)),
    ),
    (
        (('D',602),('D',341),('D',580),('D',426),('D',608,680),
         ('H',371,713,731),('N',216,10),('R',391,9,10),('D',804),('D',403)),
        (('R',215,300,40,2),('R',563,-200,-40,-1),('R',127,10,6),('R',62,-2,-6),('B',236,64),
         ('B',239,161),('B',263,129,'−'),('R',110,60,-30),('R',487,200,-2),('R',346,72,-50)),
        (('U',3,5),('A',5,8),('N',2,3),('A',6,7),('U',4,8,'÷'),
         ('U',3,8,'size'),('A',3,6,'swap'),('U',3,4,'÷'),('U',4,6),('A',4,9)),
        (('K',8,0,60),('K',9,0,125),('K',7,50,25),('K',8,40,35),('K',10,0,37),
         ('M',3,1000),('M',3,500),('M',5,1000,3500),('M',4,500,1700),('K',14,5,45)),
        (('P',2,6),('P',2,5,'dua perlima'),('P',3,7),('P',2,5,4,5),('P',1,6,4,6),
         ('P',1,3,1,5),('P',1,3,1,8),('P',1,5,'whole'),('U',3,5,'÷'),('P',3,8,'whole')),
        (('L',204,'cm'),('L',407,'cm'),('L',348,'cm'),('L',308,'cm'),('W',500,500),
         ('W',720,280),('W',350,350),('B',230,70,'−'),('W',100,100,40),('L',250,'cm')),
    ),
)


def draw(b, grade, chapter, sheet, pg, top):
    """Draw within (43, top + 2)–(552, top + 58), never reading solutions."""
    if not 0 <= grade <= 3:
        return
    kind, *args = EXAMPLES[grade][chapter-1][sheet-1]
    y = top + 30
    color = b.accent[grade]
    pale = b.tones[grade]
    b.rect(44, y-27, 507, 54, 11, '#FFFCF4', '#D8DFD9', .85)
    b.rect(53, y-14, 69, 28, 9, pale)
    b.center(87.5, y+4.5, 'Contoh', 12, 'P', color)

    def text(x, t, size=18, dy=0, col=INK, width=None):
        b.center(x, y+dy+size*.34, t, size, 'D', col, width)

    def box(x, w, label, fill=MINT, dy=0, h=34, size=17, fg=INK):
        b.rect(x-w/2, y+dy-h/2, w, h, 7, fill, INK, 1.05)
        text(x, label, size, dy, fg, w-6)

    def result(label, x=440, size=19, width=187):
        text(x,label,size,0,INK,width)

    def equation(a, d):
        return f'{a} {"+" if d >= 0 else "−"} {abs(d)} = {a+d}'

    if kind == 'C':
        n = args[0]
        d = args[1] if len(args) > 1 else None
        if not isinstance(d, int):
            b.cubes(225, y, n, 26)
            b.arrow(323,y,373,y,0,0,SEA,1.8,7)
            result(str(n) + ('   '+d if d else ''),450,22,152)
        else:
            if d > 0:
                b.cubes(180, y, n, 18)
                text(230, '+', 20, col=SEA)
                b.cubes(289, y, d, 18)
            else:
                b.cubes(233, y, n, 23, -d)
            result(equation(n,d), 447,20,170)
    elif kind == 'F':
        n = args[0]
        d = args[1] if len(args) > 1 else 0
        b.tenframe(185,y-20,n,20,max(d,0))
        for i in range(n+d,n):
            x, v = 195+i%5*20, y-10+i//5*20
            b.line(x-6,v-6,x+6,v+6,WHITE,3.2)
            b.line(x-6,v-6,x+6,v+6,CLAY,1.7)
            b.line(x+6,v-6,x-6,v+6,WHITE,3.2)
            b.line(x+6,v-6,x-6,v+6,CLAY,1.7)
        b.arrow(312,y,363,y,0,0,SEA,1.7,7)
        result(equation(n,d) if d else str(n)+' titik',451,20,165)
    elif kind == 'H':
        # The sorted sequence doubles as a staircase, including large labels.
        for i, value in enumerate(args):
            h = 25+8*(i if args[0]<args[-1] else 2-i)
            x = 199+136*i
            box(x,75,value,(MINT,CREAM,BLUE)[i],20-h/2,h,18)
            if i:
                b.arrow(x-87,y+4,x-49,y+4,0,0,INK,1.45,6)
    elif kind == 'R':
        n = args[0]
        steps = args[1:]
        xs = b.seqx(179,497,len(args))
        for i,x in enumerate(xs):
            if i:
                d = steps[i-1]
                n += d
                tx = (xs[i-1]+x)/2
                b.arrow(xs[i-1]+32,y+7,x-32,y+7,0,0,INK,1.5,6)
                text(tx,b.f(d),14,-6,CLAY if d<0 else SEA)
            box(x,54,n,MINT if i==0 else CREAM if i==len(steps) else WHITE)
    elif kind == 'fork':
        start, up, down, target = args
        box(176,56,start)
        for i,d in enumerate((up,down)):
            offset = 12 if i else -12
            b.arrow(205,y,276,y+offset,0,0,INK,1.35,6)
            text(243,b.f(d),13,offset*1.29,CLAY if d<0 else SEA)
            box(303,45,start+d,CREAM if i==target else WHITE,offset,21,13)
            if i==target:
                b.tick(343,y+offset)
        result('Tujuan  '+str(start+(up,down)[target]),449,17,160)
    elif kind == 'G':
        n = args[0]
        b.gold(244,y,n,.67 if n>=30 else .83)
        result(f'{n//10*10} + {n%10} = {n}' if len(args)==1 else f'{n}   {args[1]}',441,19,182)
    elif kind == 'T':
        a,c = args
        pitch = min(18,173/max(a,c))
        for n,dy,fill in ((a,-10,MINT),(c,10,CREAM)):
            for i in range(n):
                b.rect(149+i*pitch,y+dy-7,pitch,14,1,fill,INK,.9)
        if grade==0:
            result(f'{max(a,c)} lebih besar dari {min(a,c)}',434,16,194)
        else:
            result(f'{a} {">" if a>c else "<"} {c}')
    elif kind=='N':
        start,step=args
        xs=b.seqx(162,516,5)
        b.line(xs[0],y,xs[-1],y,INK,1.4)
        for i,x in enumerate(xs):
            b.circ(x,y,4,GOLD,INK,1.2)
            text(x,start+i*step,15,15)
            if i:
                text((x+xs[i-1])/2,b.f(step),14,-12,SEA if step>0 else CLAY)
    elif kind=='D':
        n=args[0]
        terms=[]
        for i,digit in enumerate(str(n)):
            x=173+63*i
            h=len(str(n))-i-1
            b.rect(x-29,y-21,58,42,7,[MINT,CREAM,BLUE][h])
            text(x,['satuan','puluhan','ratusan'][h],12,-10)
            text(x,digit,17,8)
            terms.append(str(int(digit)*10**h))
        if len(args)>1:
            m=args[1]
            result(f'{n} {">" if n>m else "<"} {m}')
        else:
            result(' + '.join(terms)+' = '+str(n),436,17,195)
    elif kind=='B':
        a,c=args[:2]
        w=190*a/(a+c)
        for x,width,col,n in ((147,w,MINT,a),(147+w,190-w,CREAM,c)):
            b.rect(x,y-19,width,38,0,col,INK,1.1)
            text(x+width/2,n,15,width=width-3)
        result(equation(a+c,-c) if len(args)>2 else equation(a,c),443,17,188)
    elif kind=='U':
        count, units = args[:2]
        width=206/count
        for j in range(count):
            x=139+(j+.5)*width
            b.rect(x-width/2+2,y-20,width-4,40,6,CREAM if j%2 else MINT,INK,.95)
            cols=min(5,(units+1)//2 if units>3 else units)
            rows=(units+cols-1)//cols
            pitch=min(15,(width-10)/cols)
            for q in range(units):
                cx=x+(q%cols-(cols-1)/2)*pitch
                cy=y+(q//cols-(rows-1)/2)*15
                b.circ(cx,cy,.32*pitch,CLAY if j%2 else SEA)
        if len(args)==2:
            result(f'{count} × {units} = {count*units}',445)
        elif args[2]=='add':
            result(f'{units} + {units} = {2*units}',445)
        elif args[2]=='size':
            result(f'{count*units} ÷ {units} = {count}',445)
        else:
            result(f'{count*units} ÷ {count} = {units}',445)
    elif kind=='A':
        rows,cols=args[:2]
        def array(x,n,m,fill):
            step=min(19,42/n,174/m,42/m if len(args)>2 else 19)
            for j in range(n):
                for i in range(m):
                    b.rect(x+(i-m/2)*step+1,y+(j-n/2)*step+1,step-2,step-2,1,fill,INK,.8)
        if len(args)>2:
            array(193,rows,cols,MINT)
            array(451,cols,rows,CREAM)
            text(322,f'{rows} × {cols} = {cols} × {rows}',17)
        else:
            array(235,rows,cols,CREAM)
            result(f'{rows} × {cols} = {rows*cols}')
    elif kind=='K':
        hour,minute,duration=args
        def clock(x,t):
            b.circ(x,y,21,WHITE,SEA,2)
            def radial(a,u,v,col,thick):
                dx,dy=sin(a*2*pi),-cos(a*2*pi)
                b.line(x+u*dx,y+u*dy,x+v*dx,y+v*dy,col,thick)
            for i in range(12):
                radial(i/12,15.5,18.5,INK,1.2)
            radial(t/720,0,10,INK,3)
            radial(t/60,0,15,CLAY,1.9)
            b.circ(x,y,2.4,INK)
            text(x+59,f'{t//60:02d}.{t%60:02d}',17)
        t=hour*60+minute
        clock(158,t)
        clock(428,t+duration)
        b.arrow(264,y+9,390,y+9,0,0,SEA,1.6,6)
        text(327,f'+{duration} menit',15,-7,SEA)
    elif kind=='M':
        n,value=args[:2]
        def nominal(v):
            return f'{v:,}'.replace(',','.')
        for j in range(n):
            x=248+(j-(n-1)/2)*min(39,204/n)
            if value<1000:
                b.circ(x,y,16,GOLD,INK,1.2)
                b.circ(x,y,14,None,CLAY,.7)
            else:
                b.rect(x-18,y-14,36,28,4,MINT,SEA,1.2)
            text(x,nominal(value),11)
        total=n*value
        if len(args)>2:
            price=args[2]
            text(450,'Harga Rp'+nominal(price),14,-10)
            text(450,('Sisa' if total>=price else 'Kurang')+' Rp'+nominal(abs(total-price)),15,10,SEA)
        else:
            result('Rp'+nominal(total),444)
    elif kind=='P':
        n,d=args[:2]
        if len(args)==4:
            m,e=args[2:]
            b.bars(145,y-18,186,15,d,n,SEA)
            b.bars(145,y+3,186,15,e,m,CLAY)
            sign='<' if n*e<m*d else '>'
            result(f'{n}/{d}   {sign}   {m}/{e}')
        elif len(args)==3 and args[2]=='whole':
            for i in range(d):
                w=186/d
                b.rect(145+i*w,y-14,w,28,0,SEA if i<n else GOLD,INK,1)
            result(f'{n}/{d} + {d-n}/{d} = 1')
        else:
            b.bars(145,y-14,186,28,d,n,SEA)
            result(f'{n}/{d}   '+(args[2] if len(args)==3 else f'{n} dari {d} bagian'),435,16,191)
    elif kind=='L':
        length=args[0]
        if len(args)==1:
            for i in range(length):
                b.rect(140+192*i/length,y-14,192/length,28,1,MINT if i%2 else CREAM,INK,1)
            result(f'{length} petak')
        else:
            meters, cm=divmod(length,100)
            scale=184/length
            b.rect(142,y-14,184,28,0,CREAM,INK,1)
            for i in range(meters):
                b.rect(142+i*100*scale,y-14,100*scale,28,0,MINT,INK,1)
                text(142+(100*i+50)*scale,'1 m',12)
            lhs=f'{meters} m'+(f' {cm} cm' if cm else '')
            result(f'{lhs} = {length} cm',436,16,193)
    elif kind=='W':
        for j,weight in enumerate(args):
            x=245+(j-(len(args)-1)/2)*74
            if j:
                text(x-37,'+',16)
            b.rect(x-10,y-21,20,13,4,WHITE,INK,1.5)
            b.poly([(x-20,y-11),(x+20,y-11),(x+26,y+19),(x-26,y+19)],CREAM,INK,1.1)
            text(x,f'{weight} g',12,5)
        result('1 kg' if sum(args)==1000 else str(sum(args))+' g')
    else:
        raise ValueError(kind)


def alt(grade,chapter,sheet):
    """A spoken description derived from the very same example as the graphic."""
    if not 0 <= grade <= 3:
        return ''
    kind,*args=EXAMPLES[grade][chapter-1][sheet-1]
    n=args[0]
    c=args[1] if len(args)>1 else None
    prefix='Contoh. '
    def delta(d):
        return ('tambah ' if d>=0 else 'kurang ')+str(abs(d))
    def compare(left,right):
        return 'lebih besar dari' if left>right else 'lebih kecil dari'
    if kind in ('C','F'):
        unit='balok' if kind=='C' else 'titik'
        if isinstance(c,int):
            return prefix+f'{n} {unit} {delta(c)} menjadi {n+c} {unit}.'
        return prefix+f'{n} {unit}.'+(f' Dibaca {c}.' if c else '')
    if kind=='H':
        return prefix+'Urutan tangga bilangan, '+', '.join(map(str,args))+'.'
    if kind=='R':
        desc=prefix+f'Mulai dari {n}.'
        for d in args[1:]:
            n+=d
            desc+=f' {delta(d).capitalize()} menjadi {n}.'
        return desc
    if kind=='fork':
        _,up,down,target=args
        return prefix+f'Dari {n}, jalur atas {delta(up)} menjadi {n+up}. Jalur bawah {delta(down)} menjadi {n+down}. Tujuannya {n+(up,down)[target]}.'
    if kind=='G':
        return prefix+f'Ada {n//10} kantong dan {n%10} keping lepas. Tiap kantong berisi 10 keping. Jumlahnya {n} keping.'+(f' Dibaca {c}.' if c else '')
    if kind=='T':
        return prefix+f'Baris atas berisi {n} petak. Baris bawah berisi {c} petak. {n} {compare(n,c)} {c}.'
    if kind=='N':
        return prefix+f'Setiap langkah {delta(c)}. '+', '.join(str(n+j*c) for j in range(5))+'.'
    if kind=='D':
        names=['ratusan','puluhan','satuan'][-len(str(n)):]
        parts=', '.join(f'{d} {name}' for d,name in zip(str(n),names))
        return prefix+f'{n} terdiri dari {parts}.'+(f' {n} {compare(n,c)} {c}.' if c else '')
    if kind=='B':
        if len(args)>2:
            return prefix+f'Batang sepanjang {n+c} dikurangi {c}, tersisa {n}.'
        return prefix+f'Dua bagian batang, {n} dan {c}. Jumlahnya {n+c}.'
    if kind in ('U','A'):
        desc=prefix+(f'{n} kelompok berisi {c} titik tiap kelompok.' if kind=='U' else f'{n} baris berisi {c} petak tiap baris.')
        if args[-1]=='size':return desc+f' {n*c} dibagi {c} sama dengan {n}.'
        if args[-1]=='÷':return desc+f' {n*c} dibagi {n} sama dengan {c}.'
        if args[-1]=='swap':return desc+f' Ada {n*c} petak, sama dengan {c} baris berisi {n} petak.'
        return desc+f' Jumlahnya {n*c}.'
    if kind=='K':
        end=60*n+c+args[2]
        return prefix+f'Mulai pukul {n:02d}.{c:02d}. Setelah {args[2]} menit, pukul {end//60:02d}.{end%60:02d}.'
    if kind=='M':
        total=n*c
        desc=prefix+f'Ada {n} '+('koin' if c<1000 else 'lembar')+f' masing-masing {c} rupiah. Total {total} rupiah.'
        if len(args)>2:
            price=args[-1]
            desc+=f' Harga {price} rupiah. '+('Sisa' if total>=price else 'Kurang')+f' {abs(total-price)} rupiah.'
        return desc
    if kind=='P':
        if len(args)==4:
            m,d=args[2:]
            return prefix+f'Dua pita sama panjang. {n} per {c} {compare(n*d,m*c)} {m} per {d}.'
        if args[-1]=='whole':
            return prefix+f'{n} per {c} ditambah {c-n} per {c} menjadi satu utuh.'
        return prefix+f'{n} dari {c} bagian sama besar diarsir, yaitu {n} per {c}.'
    if kind=='L':
        if c is None:return prefix+f'Panjang pita {n} petak yang sama besar.'
        return prefix+f'{n//100} meter dan {n%100} sentimeter sama dengan {n} sentimeter.'
    if kind=='W':
        s=' ditambah '.join(f'{v} gram' for v in args)
        return prefix+s+' sama dengan '+('1 kilogram' if sum(args)==1000 else f'{sum(args)} gram')+'.'
    raise ValueError(kind)
