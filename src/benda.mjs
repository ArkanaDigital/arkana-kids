// The toy shelf. All dimensions are local to each design. The factory returns
// independent geometry with one opaque colour per mesh and normals for baking.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const pi=Math.PI, tau=pi*2, half=pi/2
const red=0xef4541, cherry=0xbc2246, pink=0xff76a2, orange=0xff8a28
const sun=0xffcc36, gold=0xe79519, ivory=0xfff2cd, white=0xfffcf1
const mint=0x59deaf, green=0x66b936, pine=0x087f58, sea=0x00a59a
const sky=0x63def4, blue=0x2089db, navy=0x213e67, violet=0x7446c8
const brown=0x884127, cocoa=0x542039, honey=0xd87931, sand=0xffb75b

export const modelIds=Object.freeze([
  'kapal','mercusuar','peti','roket','planet','satelit','bulan','kereta',
  'gerbong','jembatan','kristal','bintang','mahkota','kunci','hadiah','buku',
  'pensil','tas','bola','layang','apel','jeruk','pir','semangka','stroberi',
  'nanas','donat','roti','kue','susu','pohon','batu','kotak','menara','jangkar','payung'
])

// `smooth` above 1 rounds the silhouettes for close-up scenes. The atlas and small boards keep 1.
export function model(id,smooth=1){
  const group=new THREE.Group()
  group.name=id
  const paint=new Map()
  let tilt=0
  const round=n=>Math.round(n*smooth)
  function put(raw,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const geo=raw.index?raw.toNonIndexed():raw
    if(geo!==raw)raw.dispose()
    geo.deleteAttribute('uv')
    geo.clearGroups()
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
    if(!paint.has(color))paint.set(color,new THREE.MeshBasicMaterial({color}))
    group.add(new THREE.Mesh(geo,paint.get(color)))
  }
  function box(c,x,y,z,w,h,d,r=0,rz=0,ry=0,rx=0){
    put(r?new RoundedBoxGeometry(w,h,d,smooth>1?3:1,r):new THREE.BoxGeometry(w,h,d),
      c,x,y,z,rx,ry,rz)
  }
  function ball(c,x,y,z,w,h=w,d=w,n=10,rz=0,ry=0){
    put(new THREE.SphereGeometry(1,round(n),Math.ceil(round(n)*.64)).scale(w,h,d),
      c,x,y,z,0,ry,rz)
  }
  function drum(c,x,y,z,r,h,top=r,n=12,rx=0,rz=0){
    put(new THREE.CylinderGeometry(top,r,h,n<9?n:round(n)),c,x,y,z,rx,0,rz)
  }
  function ring(c,x,y,z,r,t,rx=0,ry=0,rz=0,n=16){
    put(new THREE.TorusGeometry(r,t,round(6),round(n)),c,x,y,z,rx,ry,rz)
  }
  function rod(c,x,y,z,a,b,d,r,n=7){
    const dir=new THREE.Vector3(a-x,b-y,d-z)
    const geo=new THREE.CylinderGeometry(r,r,dir.length(),round(n))
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0,1,0),dir.normalize()))
    put(geo,c,(x+a)/2,(y+b)/2,(z+d)/2)
  }
  function turned(c,profile,n=12){
    put(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),round(n)),c)
  }
  function faces(c,points){
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3))
    geo.computeVertexNormals()
    put(geo,c)
  }
  // Clockwise or counter-clockwise convex outlines, with a centre fan for
  // raised facets. The star uses its own centre inside all five arms.
  function tile(c,xy,depth,z=0,relief=0,centre){
    let area=0
    for(const [i,[x,y]] of xy.entries()){
      const [a,b]=xy[(i+1)%xy.length]
      area+=x*b-y*a
    }
    const pts=area>0?xy:xy.slice().reverse()
    const [cx,cy]=centre||[0,1].map(k=>pts.reduce((s,p)=>s+p[k],0)/pts.length)
    const out=[]
    pts.forEach(([x,y],i)=>{
      const [a,b]=pts[(i+1)%pts.length], f=z+depth/2, h=z-depth/2
      const v=[x,y,f],w=[a,b,f],u=[x,y,h],t=[a,b,h]
      out.push(v,w,[cx,cy,f+relief],t,u,[cx,cy,h],u,t,w,u,w,v)
    })
    faces(c,out)
  }
  function star(c,x,y,z,r,thick){
    tile(c,Array.from({length:10},(_,i)=>{
      const a=pi*i/5, length=i%2?r*.51:r
      return [x+length*Math.sin(a),y+length*Math.cos(a)]
    }),thick,z,r*.23,[x,y])
  }
  function leaf(x,y,z,s=1,side=1){
    ball(green,x+.21*s*side,y+.1*s,z,.29*s,.112*s,.064*s,7,.49*side)
  }
  function wheels(x,y,r){
    for(const side of [-1,1]){
      const z=side*.36
      drum(navy,x,y,z,r,.13,r,12,half)
      drum(sun,x,y,z+side*.075,r*.60,.044,r*.60,10,half)
    }
  }
  switch(id){
    case 'kapal':
      tile(navy,[[-1,.02],[1,.02],[.69,-.32],[-.69,-.32]],.58)
      tile(red,[[-1.04,.1],[1.04,.1],[1,-.015],[-1,-.015]],.63)
      box(sand,-.09,.75,0,.07,1.45,.07)
      tile(red,[[-.14,1.33],[-.14,.18],[-.94,.18]],.05,0,.09)
      tile(ivory,[[0,1.25],[.86,.18],[0,.18]],.045,0,.085)
      tile(sun,[[-.09,1.52],[.48,1.40],[-.09,1.30]],.06)
      for(const x of [-.45,0,.45])drum(sun,x,-.142,.30,.075,.04,.075,9,half)
      break
    case 'mercusuar':
      drum(navy,0,.07,0,.68,.14,.61)
      for(let i=0;i<4;i++)drum(i%2?ivory:red,0,.345+.42*i,0,.536-.058*i,.42,.478-.058*i)
      drum(navy,0,1.86,0,.49,.13)
      drum(sun,0,2.14,0,.30,.44)
      for(const x of [-1,1])for(const z of [-1,1])box(navy,.24*x,2.14,.24*z,.062,.48,.062)
      drum(red,0,2.51,0,.49,.33,.058)
      ball(sun,0,2.74,0,.114,.114,.114,8)
      box(navy,0,.42,.498,.28,.53,.095,.045)
      for(const y of [.96,1.41])drum(navy,0,y,.553-.13*y,.096,.118,.096,10,half)
      break
    case 'peti':
      box(brown,0,.46,0,1.66,.88,1.07,.12)
      drum(honey,0,.89,0,.535,1.65,.535,14,0,half)
      for(const x of [-.63,.63]){
        box(gold,x,.46,0,.14,.9,1.11)
        drum(sun,x,.885,0,.557,.14,.557,14,0,half)
      }
      box(gold,0,.065,0,1.70,.13,1.12,.04)
      box(sun,0,.86,0,1.7,.11,1.14)
      box(sun,0,.79,.604,.4,.42,.11,.042)
      drum(cocoa,0,.83,.67,.079,.06,.079,8,half)
      box(cocoa,0,.74,.669,.081,.13,.06)
      break
    case 'roket':
      tilt=-.32
      turned(white,[[0,.32],[.34,.32],[.485,.76],[.46,1.42],[.34,1.79],[0,1.79]])
      turned(red,[[.34,1.78],[.23,2.03],[.05,2.26],[0,2.28]])
      drum(navy,0,.305,0,.37,.19,.35)
      for(const s of [-1,1])tile(red,[[.27*s,.41],[.79*s,.12],[.77*s,.59],[.39*s,1.01]],.20)
      drum(navy,0,1.24,.444,.283,.115,.283,14,half)
      drum(sky,0,1.24,.515,.21,.048,.21,14,half)
      ball(white,-.066,1.31,.54,.054,.054,.025,7)
      drum(orange,0,-.046,0,.025,.527,.235,9)
      drum(sun,0,.07,.11,.025,.3,.12,8)
      break
    case 'planet':
      tilt=.29
      ball(violet,0,0,0,.69,.69,.69,16)
      ring(pink,0,.29,0,.575,.084,half)
      ring(0xaa84fa,0,-.33,0,.545,.10,half)
      ring(sun,0,0,0,.96,.119,half,0,0,24)
      ring(orange,0,0,0,1.11,.039,half,0,0,22)
      ball(sky,-.84,.49,0,.145,.145,.145,8)
      break
    case 'satelit':
      tilt=-.22
      box(gold,0,0,0,.59,.62,.56,.075)
      box(ivory,0,0,.265,.43,.45,.12,.052)
      for(const s of [-1,1]){
        box(navy,.41*s,0,0,.34,.12,.14)
        box(sky,.89*s,0,0,.82,.68,.1,.04)
        for(let j=0;j<3;j++)for(const y of [-.157,.157])
          box(blue,s*(.64+j*.25),y,.05,.216,.27,.05)
      }
      drum(navy,0,.39,0,.082,.20)
      drum(white,0,.54,0,.11,.2,.408,12,.31)
      rod(navy,0,.54,.02,0,.784,.147,.032)
      ball(red,0,.789,.15,.09,.09,.09,7)
      drum(navy,0,0,.357,.12,.09,.12,10,half)
      break
    case 'bulan':
      ball(0xffe79a,0,0,0,1,1,1,16)
      for(const [x,y,r] of [[-.37,.19,.225],[.31,.755,.16],[.68,.33,.115],
        [.2,-.335,.28],[-.34,-.68,.11],[-.68,.62,.103],[.86,-.21,.068]]){
        const normal=new THREE.Vector3(x,y,Math.sqrt(1-x*x-y*y))
        const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),normal)
        const at=normal.multiplyScalar(.992-r*r*.442)
        put(new THREE.CylinderGeometry(r,r*.94,.062,10).applyQuaternion(q),
          0xe4aa5d,at.x,at.y,at.z)
        put(new THREE.TorusGeometry(r,r*.122,5,10).rotateX(half).applyQuaternion(q),
          0xffcf6d,at.x*1.034,at.y*1.034,at.z*1.034)
      }
      break
    case 'kereta':
      box(red,0,.3,0,2.12,.21,.68,.055)
      box(blue,-.56,.85,0,.78,.93,.74,.07)
      box(red,-.56,1.355,0,.96,.17,.89,.068)
      for(const s of [-1,1])box(sky,-.56,.96,s*.38,.46,.48,.065,.032)
      drum(sea,.344,.675,0,.351,1.092,.351,14,0,half)
      drum(sun,.852,.675,0,.37,.14,.37,14,0,half)
      drum(navy,.97,.675,0,.31,.132,.31,14,0,half)
      drum(navy,.554,1.157,0,.127,.37,.181)
      drum(red,.554,1.362,0,.219,.105)
      wheels(-.54,.255,.317)
      wheels(.18,.186,.224)
      wheels(.711,.186,.224)
      break
    case 'gerbong':
      box(navy,0,.32,0,2.16,.16,.62,.065)
      box(sun,0,.823,0,1.93,.93,.71,.097)
      box(sea,0,1.303,0,2.037,.18,.86,.079)
      box(orange,0,.528,0,1.938,.125,.724)
      for(const x of [-.582,0,.582])for(const s of [-1,1]){
        box(ivory,x,.943,s*.35,.484,.45,.063)
        box(blue,x,.95,s*.379,.405,.363,.055,.022)
      }
      wheels(-.585,.207,.245)
      wheels(.585,.207,.245)
      break
    case 'jembatan':
      box(sand,0,.428,0,2.64,.16,.77,.056)
      for(const x of [-.96,.96]){
        box(navy,x,.176,0,.33,.355,.877,.065)
        box(red,x,.902,0,.187,.848,.879,.039)
        box(sun,x,1.344,0,.235,.107,.937)
      }
      for(const z of [-.367,.367]){
        for(let i=-3;i<3;i++){
          const y=n=>.72+n*n*.06
          rod(cherry,i*.32,y(i),z,(i+1)*.32,y(i+1),z,.052)
          if(i>-3)box(red,i*.32,(.52+y(i))/2,z,.055,y(i)-.51,.055)
        }
        for(const s of [-1,1])rod(cherry,s*.94,1.239,z,s*1.32,.477,z,.049)
      }
      break
    case 'kristal':
      for(const [x,y,r,h,a,c,t] of [[-.48,.69,.33,.91,.55,sea,mint],[.47,.74,.37,1.06,-.46,violet,0xc692ff],
        [0,1.02,.441,1.48,.057,blue,sky]]){
        const z=x===0?.305:0
        const body=new THREE.CylinderGeometry(r,r,h,6).toNonIndexed()
        body.computeVertexNormals()
        put(body,c,x,y,z,0,0,a)
        const tip=new THREE.ConeGeometry(r,.55,6).toNonIndexed()
        tip.computeVertexNormals()
        put(tip,t,x-Math.sin(a)*(h/2+.275),y+Math.cos(a)*(h/2+.275),z,0,0,a)
      }
      break
    case 'bintang':
      star(gold,0,0,0,1,.32)
      star(sun,0,.012,.116,.932,.219)
      break
    case 'mahkota':
      drum(gold,0,.37,0,.73,.614,.88)
      for(let i=0;i<7;i++){
        const a=i*tau/7, delta=pi/7
        const tip=[1.017*Math.sin(a),i===0?1.55:1.32,1.017*Math.cos(a)]
        const at=u=>[.884*Math.sin(u),.659,.884*Math.cos(u)]
        const l=at(a-delta),r=at(a+delta)
        faces(sun,[l,r,tip,tip,r,l])
        ball(sun,...tip,.096,.096,.096,6)
      }
      drum(sun,0,.098,0,.798,.175)
      for(const x of [-.556,0,.556]){
        const gem=new THREE.OctahedronGeometry(1).scale(.151,.196,.136)
        put(gem,x?sky:red,x,.409,x?.597:.825)
      }
      break
    case 'kunci':
      tilt=-.711
      box(gold,0,.741,0,.255,1.43,.171,.065)
      box(sun,-.066,.75,.08,.096,1.43,.033)
      box(gold,.193,.139,0,.57,.234,.215,.036)
      box(gold,.168,.499,0,.463,.178,.204,.03)
      ring(sun,0,1.787,0,.439,.148)
      ring(gold,0,1.787,.096,.421,.075)
      break
    case 'hadiah':
      box(red,0,.585,0,1.426,1.161,1.302,.113)
      box(pink,0,1.172,0,1.564,.297,1.423,.058)
      box(sun,0,.666,0,.282,1.337,1.327)
      box(sun,0,.666,0,1.449,1.337,.25)
      box(sun,0,1.183,0,.29,.325,1.443)
      box(sun,0,1.183,0,1.589,.325,.271)
      for(const s of [-1,1]){
        const bow=new THREE.TorusGeometry(.246,.062,6,12).scale(1.29,.697,1.57)
        put(bow,sun,s*.299,1.55,0,0,0,.54*s)
      }
      ball(orange,0,1.398,0,.19,.16,.19,8)
      break
    case 'buku':
      tilt=-.105
      box(ivory,.03,.94,0,1.33,1.74,.318,.039)
      for(const z of [-.198,.198])box(blue,0,.94,z,1.484,1.853,.109,.031)
      box(navy,-.661,.94,0,.23,1.877,.509,.072)
      for(const y of [.32,1.568])box(sun,-.664,y,0,.245,.091,.52,.025)
      box(sky,.086,.969,.256,.99,1.195,.042,.02)
      star(sun,.087,1.047,.313,.382,.124)
      box(red,.516,.12,.159,.147,.439,.06)
      break
    case 'pensil':
      tilt=-.608
      drum(pink,0,.212,0,.36,.425,.36,10)
      drum(navy,0,.482,0,.378,.209,.378,10)
      for(const y of [.425,.547])drum(sky,0,y,0,.391,.032,.391,10)
      drum(sun,0,1.661,0,.373,2.17,.373,8)
      for(let i=0;i<8;i+=2){
        const a=i*pi/4
        rod(orange,Math.sin(a)*.362,.574,Math.cos(a)*.362,Math.sin(a)*.362,2.733,Math.cos(a)*.362,.048,5)
      }
      drum(ivory,0,3.044,0,.373,.601,.098,8)
      drum(navy,0,3.456,0,.098,.235,0,8)
      break
    case 'tas':
      ring(navy,0,1.517,-.232,.254,.074)
      box(blue,0,.805,0,1.34,1.564,.785,.238)
      box(sea,0,.621,-.057,1.56,.741,.596,.165)
      box(sky,0,.543,.413,1.043,.731,.372,.11)
      box(navy,0,.719,.604,.925,.059,.059,.026)
      box(sun,.324,.64,.634,.093,.18,.087,.025)
      box(orange,0,1.202,.397,.294,.294,.075,.033,.785)
      for(const s of [-1,1])box(navy,s*.45,.748,-.387,.189,1.312,.33,.086)
      break
    case 'bola':
      for(let i=0;i<8;i++){
        const c=[red,ivory,blue,sun,sea,ivory,red,sky][i]
        put(new THREE.SphereGeometry(1,round(4),round(11),i*pi/4,pi/4),c,0,0,0,.49,.14,-.32)
      }
      ball(white,.136,.85,.486,.183,.183,.183,8)
      break
    case 'layang':
      tilt=-.206
      tile(red,[[0,2.55],[.866,1.94],[0,1.94]],.089)
      tile(sun,[[0,2.55],[-.866,1.94],[0,1.94]],.089)
      tile(blue,[[0,.8],[-.866,1.94],[0,1.94]],.089)
      tile(mint,[[0,.8],[.866,1.94],[0,1.94]],.089)
      box(ivory,0,1.67,0,.05,1.794,.104)
      box(ivory,0,1.94,0,1.754,.048,.114)
      rod(navy,0,.833,0,-.2,.39,0,.025)
      rod(navy,-.2,.39,0,.085,-.079,0,.025)
      for(const [x,y,c] of [[-.179,.425,red],[.055,-.027,sun]])
        for(const s of [-1,1])tile(c,[[x,y],[x+.229*s,y+.108],[x+.229*s,y-.131]],.077)
      break
    case 'apel':
      turned(red,[[0,.087],[.195,.013],[.43,0],[.642,.157],[.857,.687],[.873,1.01],
        [.765,1.29],[.553,1.42],[.366,1.428],[.18,1.32],[0,1.276]],14)
      rod(brown,0,1.29,0,-.152,1.834,0,.081)
      leaf(-.113,1.672,0,1.37)
      ball(0xff9b85,-.355,1.14,.739,.107,.165,.036,7,-.37,-.43)
      break
    case 'jeruk':
      ball(orange,0,.881,0,1,.915,1,15)
      drum(pine,0,1.798,0,.199,.077,.09,7)
      leaf(0,1.795,.02,1.64,-1)
      for(const [x,y] of [[.43,-.22],[.61,-.34],[.369,-.42]])
        ball(gold,x,.881+y,Math.sqrt(1-x*x-(y/.915)**2),.041,.044,.038,5)
      break
    case 'pir':
      turned(0xc5dc3b,[[0,0],[.381,0],[.655,.145],[.809,.443],[.808,.731],[.714,.965],
        [.46,1.344],[.379,1.661],[.305,1.815],[.207,1.924],[0,1.98]],14)
      rod(brown,0,1.93,0,.164,2.294,0,.084)
      leaf(.089,2.054,.02,1.386,-1)
      ball(0xf3ee88,-.385,.944,.59,.118,.174,.045,7,-.34,-.4)
      break
    case 'semangka':
      tilt=.151
      for(const [c,r,d] of [[pine,1,.438],[mint,.929,.459],[ivory,.862,.478],[red,.791,.505]]){
        const edge=Array.from({length:15},(_,i)=>[r*Math.cos(pi*i/14),-r*Math.sin(pi*i/14)])
        tile(c,edge.map(([x,y])=>[x,y+(1-r)*.14]),d)
      }
      for(const [x,y] of [[-.565,-.187],[-.24,-.292],[.165,-.176],[.42,-.354],[-.082,-.585]])
        ball(cocoa,x,y,.254,.037,.071,.022,6,1.2*x)
      break
    case 'stroberi':
      turned(red,[[0,0],[.204,.074],[.451,.337],[.685,.797],[.715,1.117],[.583,1.294],
        [.398,1.381],[0,1.34]],12)
      for(let i=0;i<5;i++){
        const a=i*tau/5
        ball(green,.253*Math.sin(a),1.365,.253*Math.cos(a),.177,.093,.435,7,0,a)
      }
      rod(pine,0,1.352,0,.112,1.641,0,.069)
      for(const [y,r,n] of [[.346,.443,3],[.708,.638,4],[1.059,.702,5]]){
        for(let i=0;i<n;i++){
          const a=(i-(n-1)/2)*.619
          ball(sun,Math.sin(a)*r,y,Math.cos(a)*r,.044,.077,.044,5)
        }
      }
      break
    case 'nanas':
      turned(sun,[[0,0],[.431,0],[.651,.267],[.716,.665],[.697,1.067],[.547,1.393],[.272,1.544],[0,1.543]])
      for(let i=0;i<6;i++){
        const a=i*tau/6
        const geo=new THREE.ConeGeometry(.222,.883,5).rotateX(.71)
        put(geo,i%2?green:pine,.28*Math.sin(a),1.76,.28*Math.cos(a),0,a)
      }
      drum(green,0,1.946,0,.244,1.067,0,7)
      for(let i=0;i<3;i++)for(let j=0;j<10;j++){
        const a=(j+i*.5)*tau/10, r=[.65,.704,.64][i]
        put(new THREE.OctahedronGeometry(.141).scale(1,1.213,.521),orange,r*Math.sin(a),.36+i*.385,r*Math.cos(a),0,a)
      }
      break
    case 'donat':
      ring(honey,0,0,0,.675,.33,.197,0,0,22)
      ring(pink,0,.133,.086,.675,.32,.197,0,0,22)
      for(let i=0;i<13;i++){
        const a=i*tau/13, r=i%2?.582:.749
        box([sky,white,sun,cherry][i%4],r*Math.cos(a),.97*r*Math.sin(a)+.079,.384+.192*r*Math.sin(a),
          .173,.065,.055,0,a*2.386)
      }
      break
    case 'roti':
      ball(honey,0,.041,0,1.42,.521,.605,14)
      ball(sand,0,.164,0,1.369,.473,.6,14)
      for(let i=-1;i<=1;i++){
        const groove=new THREE.SphereGeometry(1,8,5).scale(.096,.211,.44).rotateY(.26)
        put(groove,ivory,i*.619,.453-.068*Math.abs(i),.148,.387,0,-i*.13)
      }
      break
    case 'kue':
      drum(sea,0,.068,0,1.071,.13,1.085,16)
      for(let i=0;i<5;i++)drum(i%2?pink:honey,0,.247+.199*i,0,.925,.201,.925,16)
      drum(ivory,0,1.152,0,.989,.235,.969,16)
      for(let i=0;i<10;i++){
        const a=i*tau/10
        ball(white,Math.sin(a)*.731,1.328,Math.cos(a)*.731,.151,.137,.151,6)
      }
      for(const x of [-.295,.295])ball(red,x,1.473,.09,.245,.273,.241,8)
      leaf(.102,1.619,0,.838,-1)
      break
    case 'susu':
      box(white,0,.721,0,1,1.444,.91,.049)
      tile(sky,[[-.5,1.401],[-.055,1.84],[.055,1.84],[.5,1.401]],.91)
      box(blue,0,1.899,0,.115,.172,.91,.024)
      box(blue,0,.165,0,1.015,.336,.925,.035)
      drum(blue,0,.934,.464,.36,.041,.36,16,half)
      tile(white,[[0,1.214],[-.163,.91],[-.107,.773],[.044,.732],[.166,.849],[.143,.953]],.05,.492)
      drum(white,.314,1.629,.109,.159,.16,.159,12,0,-.786)
      break
    case 'pohon':
      drum(brown,0,.435,0,.206,.87,.148,9)
      for(let i=0;i<3;i++){
        const scale=1-i*.163
        drum([pine,0x2aa753,green][i],0,.991+i*.54,0,.945*scale,1.1,i===2?0:.233,10)
      }
      break
    case 'batu':
      for(const [x,y,z,w,h,d,c] of [[-.344,.543,0,.846,.818,.887,0x768ead],
        [.507,.397,.301,.714,.588,.589,0xa0b5cc],[-.33,.119,.711,.424,.355,.335,0xbfcddd]]){
        const geo=new THREE.DodecahedronGeometry(1).scale(w,h,d)
        put(geo,c,x,y,z,.32,x,.167)
      }
      break
    case 'kotak':
      box(brown,0,.602,0,1.239,1.202,1.239,.055)
      for(const t of [-1,1]){
        for(const i of [-1,0,1]){
          box(honey,i*.345,.604,.624*t,.311,.984,.04)
          box(honey,.624*t,.604,i*.345,.04,.984,.311)
          box(honey,i*.345,1.20,0,.311,.045,.982)
        }
        for(const y of [.063,1.157]){
          box(sand,0,y,.637*t,1.413,.172,.142)
          box(sand,.634*t,y,0,.153,.172,1.278)
          box(sand,.634*t,.617,.634*(y>.6?1:-1),.152,1.014,.152)
        }
        box(sand,0,.609,.666*t,.142,1.336,.084,0,.785)
        box(sand,.666*t,.609,0,.136,1.337,.084,0,0,0,.785)
      }
      break
    case 'menara':
      box(sand,0,.651,0,1.72,1.31,.814,.047)
      box(ivory,0,1.507,-.157,.808,1.022,.648,.037)
      drum(blue,0,2.291,-.157,.77,.651,0,4)
      box(brown,0,.369,.434,.512,.746,.094)
      drum(brown,0,.719,.434,.256,.094,.256,14,half)
      box(navy,0,1.628,.174,.181,.346,.093,.043)
      for(const s of [-1,1]){
        drum(ivory,.841*s,.843,.132,.426,1.681,.394,10)
        drum(sun,.841*s,1.709,.132,.446,.156,.446,10)
        drum(red,.841*s,2.104,.132,.495,.677,0,10)
        box(navy,.841*s,1.292,.526,.128,.281,.069,.026)
      }
      box(navy,0,2.738,-.157,.065,.496,.065)
      tile(red,[[0,2.98],[.487,2.852],[0,2.699]],.078,-.156)
      break
    case 'jangkar':
      tilt=.171
      ring(gold,0,1.882,0,.25,.083)
      box(blue,0,.975,0,.231,1.634,.26,.087)
      box(navy,0,1.466,0,1.298,.173,.256,.067)
      for(const s of [-1,1]){
        ball(sun,.64*s,1.465,0,.129,.129,.129,7)
        rod(navy,0,.195,0,s*.531,.374,0,.139)
        rod(navy,s*.481,.343,0,s*.809,.72,0,.139)
        tile(blue,[[s*.423,.682],[s*.979,1.041],[s*.983,.425]],.283)
      }
      star(sun,0,.908,.158,.191,.067)
      break
    case 'payung':
      tilt=-.182
      rod(sand,0,.15,0,0,2.337,0,.065)
      ring(red,.173,.217,0,.177,.067,0,0,0,14)
      box(red,0,.426,0,.13,.49,.131,.052)
      for(let i=0;i<10;i++){
        const a=tau*i/10, arc=tau/10
        const c=i%2?ivory:red
        const canopy=new THREE.SphereGeometry(1.29,3,4,a,arc,0,half)
        put(canopy.scale(1,.574,1),c,0,1.585,0)
        const edge=new THREE.CylinderGeometry(1.29,1.29,.137,3,1,true,a,arc)
        put(edge,c,0,1.516,0)
      }
      ball(sun,0,2.351,0,.118,.111,.118,8)
      break
    default:throw new RangeError('Unknown toy '+id)
  }
  // Keep the object origin at the centre of its footprint. Baking the
  // transforms means the renderer can merge static parts without a scene walk.
  if(tilt)for(const mesh of group.children)mesh.geometry.rotateZ(tilt)
  const bounds=new THREE.Box3().setFromObject(group,true)
  const size=bounds.getSize(new THREE.Vector3())
  const centre=bounds.getCenter(new THREE.Vector3())
  const scale=1/Math.max(size.x,size.y,size.z)
  for(const mesh of group.children){
    mesh.geometry.translate(-centre.x,-bounds.min.y,-centre.z).scale(scale,scale,scale)
  }
  return group
}
