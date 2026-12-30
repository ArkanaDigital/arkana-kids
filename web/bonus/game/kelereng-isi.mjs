// Fisika dan susunan Luncur Kelereng, tanpa gambar, supaya tiap susunan bisa diuji.
export const gelanggang={l:1.9,t:3.7,r:.13}
const sudut=[-.5,-.35,0,.35,.5]
/** Ketukan memutar papan ke kemiringan berikutnya. */
export const putarBerikut=a=>sudut[(sudut.reduce((n,s,i)=>Math.abs(s-a)<Math.abs(sudut[n]-a)?i:n,0)+1)%sudut.length]
/** papan: [x, y, miring, panjang]. jawab: satu susunan yang pasti sampai, dipakai uji dan contoh. */
export const susunan=[
  {corong:-1.1,lonceng:[1.3,.55],papan:[[.9,2.6,-.35,1.7]],jawab:[[-.7,2.4,-.35]]},
  {corong:1.1,lonceng:[-1.3,.55],papan:[[.9,2.4,-.35,1.7]],jawab:[[.7,2.4,.35]]},
  {corong:-1.3,lonceng:[-1.2,.5],papan:[[-.9,2.9,-.35,1.5],[-.7,1.7,.35,1.5]],jawab:[[-.9,2.9,-.35],[.45,1.9,.35]]},
  {corong:0,lonceng:[1.45,.5],papan:[[-.3,3,.35,1.3],[1,1.6,0,1.5]],jawab:[[.33,2.98,-.5],[-.4,.92,-.35]]},
  {corong:1.3,lonceng:[1.2,.45],papan:[[1.1,3.1,0,1.4],[-1,2,0,1.4],[.6,1.1,.35,1.4]],jawab:[[-.02,1.56,-.35],[-.54,1.19,-.5],[-.68,2.59,.35]]}
]
/** Majukan kelereng. b: {x,y,vx,vy}. Mengembalikan {kena, bentur}. */
export function langkahKelereng(b,papan,lonceng,dt){
  const {l,r}=gelanggang,n=Math.max(1,Math.ceil(dt/.004)),h=dt/n
  let bentur=0
  for(let i=0;i<n;i++){
    b.vy-=5.2*h;b.x+=b.vx*h;b.y+=b.vy*h
    if(b.x<-l+r){b.x=-l+r;b.vx=Math.abs(b.vx)*.45}
    if(b.x>l-r){b.x=l-r;b.vx=-Math.abs(b.vx)*.45}
    for(const {x,y,a,p} of papan){
      const c=Math.cos(a),s=Math.sin(a),u=(b.x-x)*c+(b.y-y)*s,v=-(b.x-x)*s+(b.y-y)*c
      // Papan setebal .13 dengan permukaan atas di v=0.
      const qu=Math.max(-p/2,Math.min(p/2,u)),qv=Math.max(-.13,Math.min(0,v)),du=u-qu,dv=v-qv,d=Math.hypot(du,dv)
      if(d>=r||d<1e-6)continue
      const nu=du/d,nv=dv/d,nx=nu*c-nv*s,ny=nu*s+nv*c,vn=b.vx*nx+b.vy*ny
      b.x+=nx*(r-d);b.y+=ny*(r-d)
      if(vn<0){bentur=Math.max(bentur,-vn);const e=vn<-.7?1.24:1;b.vx-=e*vn*nx;b.vy-=e*vn*ny}
    }
    if(Math.hypot(b.x-lonceng[0],b.y-lonceng[1])<.36)return {kena:true,bentur}
    if(b.y<r)break
  }
  return {kena:false,bentur}
}
/** Jalankan sampai selesai. Dipakai uji. */
export function coba({corong,lonceng},papan){
  const b={x:corong,y:gelanggang.t+.12,vx:0,vy:0};let diam=0
  for(let t=0;t<20;t+=1/60){if(langkahKelereng(b,papan,lonceng,1/60).kena)return true;diam=Math.hypot(b.vx,b.vy)<.05?diam+1/60:0;if(b.y<gelanggang.r+.02||diam>.8)return false}
  return false
}
