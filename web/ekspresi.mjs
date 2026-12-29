// The toy body and its little joints share the same world-space pose.
// One instanced mesh draws the whole cast. No extra lights, textures, or
// animation loop for the face. A frame is requested only during an interaction.
import {Color,InstancedMesh,Matrix4,MeshLambertMaterial,SphereGeometry} from './vendor/papan-3d.mjs'
import {body} from './hidup.mjs'

const ink=0x171638,navy=0x242755,shoe=0x294885,cream=0xfff9f0,blush=0xff637b
const colors=new Map()
function paint(hex){
  if(!colors.has(hex))colors.set(hex,new Color(hex))
  return colors.get(hex)
}

export function cast(scene){
  // Maximum 16 toys plus a travelling parcel. All joints are rounded solids.
  const mesh=new InstancedMesh(new SphereGeometry(1,10,6),new MeshLambertMaterial(),17*36)
  mesh.frustumCulled=false
  mesh.count=0
  scene.add(mesh)
  const matrix=new Matrix4()
  let ox,oy,oz,c,s,unit
  function oval(x,y,z,w,h,d,color,angle=0){
    const u=Math.cos(angle),v=Math.sin(angle)
    // Transform the local right and up vectors with the toy's roll.
    const a=c*u-s*v,b=s*u+c*v
    matrix.set(
      a*w*unit,-b*h*unit,0,ox+unit*(c*x-s*y),
      b*w*unit, a*h*unit,0,oy+unit*(s*x+c*y),
      0,0,d*unit,oz+z*unit,
      0,0,0,1)
    mesh.setMatrixAt(mesh.count,matrix)
    mesh.setColorAt(mesh.count++,paint(color))
  }
  function link(ax,ay,bx,by,z,r,color){
    oval((ax+bx)/2,(ay+by)/2,z,Math.hypot(bx-ax,by-ay)/2+r*.58,r,r,color,Math.atan2(by-ay,bx-ax))
  }
  function pose(model,actor,mood,phase,beat,small){
    const [fy,shoulder,base,k,fx]=body(model)
    const {position,rotation,scale}=actor
    const tower=model==='menara'
    unit=scale.x/82
    if(!unit)return
    ox=position.x;oy=position.y;oz=position.z+unit*48
    c=Math.cos(rotation.z);s=Math.sin(rotation.z)
    const sway=Math.sin(rotation.y+.27)
    const x=fx-50+7*sway
    const y=tower?-scale.y/(unit*2)+33:52-fy
    const legY=tower?-scale.y/(unit*2)+8:50-base
    const joy=mood==='win'||mood==='land'&&phase<.72
    const held=mood==='drag',oops=mood==='heavy',wave=mood==='wave'
    const f=k*(small?1.14:1)
    const reach=held?1:joy?.86:wave?.74:oops?-.18:0
    for(const sign of [-1,1]){
      const a=sign*shoulder,b=y-4
      const angle=-.8+reach*1.84+beat*(held?.48:.28)*sign
      const hx=a+sign*(4+11*Math.cos(angle)),hy=b+14*Math.sin(angle)
      const elbow=a+sign*8,mid=(b+hy)/2-1.7
      link(a-sign*1.8,b,elbow,mid,31,2.55,navy)
      link(elbow,mid,hx,hy,32,2.5,ink)
      oval(hx,hy,36,6.9,7.4,5.7,navy)
      oval(hx,hy+.25,38.4,5.7,6.3,4.9,cream)
      oval(hx-3.8*sign,hy+2,39,3.1,3.5,3.3,cream)
      const footX=sign*(15+(held?6:0))+beat*4
      const footY=legY-10+(held||joy?sign*beat*4:0)
      link(sign*9,legY+3,footX,footY,18,2.9,ink)
      oval(footX,footY,21,8.2,5.2,6.9,ink)
      oval(footX,footY+1.1,23,7.65,4.55,6.5,shoe)
      oval(footX-1.6,footY+2.8,29,2.7,1.18,.82,0xb8e8ff)
      const ex=x+sign*f*11,ey=y+2
      oval(x+sign*17*f,y-5*f,65,5.8*f,3.4*f,1.9,blush)
      if(joy){
        link(ex-5*f,ey-1,ex,ey+4*f,71,2.1*f,ink)
        link(ex,ey+4*f,ex+5*f,ey-1,71,2.1*f,ink)
      }else{
        const eyeH=(held?9:oops?7:8.1)*f
        oval(ex,ey,66,7.3*f,eyeH+1.1,3.2,cream)
        oval(ex,ey,68,6.25*f,eyeH,3.5,ink)
        oval(ex-2*f,ey+2.7*f,72,2.45*f,2.65*f,1.1,0xffffff)
        oval(ex+2*f,ey-3.4*f,72,1.25*f,1.35*f,.9,0x74ddff)
        if(oops)link(ex-sign*4,ey+12,ex+sign*3,ey+10,70,1.5,navy)
      }
    }
    if(held||oops){
      oval(x,y-9*f,68,4.1*f,5.6*f,2.3,0x331733)
      oval(x,y-11.5*f,71,2.45*f,1.75*f,.8,0xff788b)
    }else{
      // Raised corners, curved smile and a small pink tongue.
      for(const sign of [-1,1]){
        link(x+sign*7*f,y-5*f,x+sign*3.7*f,y-9.5*f,68,1.9*f,ink)
        link(x+sign*4.1*f,y-9.4*f,x,y-10.8*f,68,2*f,ink)
      }
      if(joy){
        oval(x,y-8.4*f,68,6*f,4.3*f,2.3,0x331733)
        oval(x,y-10.5*f,71,3.65*f,1.75*f,.8,0xff788b)
      }
    }
  }
  return {
    pose,
    start(){mesh.count=0},
    finish(){
      mesh.visible=mesh.count>0
      if(!mesh.visible)return
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    },
    dispose(){mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()}
  }
}
