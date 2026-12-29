// This module is compiled separately. No WebGL imports in the worksheet paths.
import {
  WebGLRenderer, Scene, OrthographicCamera, MeshLambertMaterial, InstancedMesh,
  Color, Object3D, HemisphereLight, DirectionalLight, Raycaster, Vector2
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// The board, tiles, inlays and cubes share a single instanced mesh. One draw
// per frame, no dependent assets, no shadow map and no ambient animation.
export function createBoard(canvas, context, change, fallback) {
  const renderer = new WebGLRenderer({canvas, context, alpha:true, antialias:true})
  const scene = new Scene()
  const camera = new OrthographicCamera(-4,4,4,-4,0.1,60)
  const light = new DirectionalLight(0xfff5df,2.15)
  light.position.set(-5,9,5)
  const fill = new DirectionalLight(0xe6fdff,0.62)
  fill.position.set(3,1,-3)
  scene.add(new HemisphereLight(0xf8fcff,0xc6deff,1.66),light,fill)
  const shape = new RoundedBoxGeometry(1,1,1,1,0.085)
  const material = new MeshLambertMaterial()
  const parts = new InstancedMesh(shape, material, 160)
  const pose = new Object3D(), tint = new Color()
  const hit = new Raycaster(), pt = new Vector2(), ids = []
  parts.frustumCulled = false
  scene.add(parts)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const on = (target, event, fn) => target.addEventListener(event, fn, {signal:listeners.signal})
  const colors = ['#f89730','#0cb59d','#478bee','#eb6260']
  let mission, heights, azimuth, pitch, touch, frame=0, changed=-1, since=0, endTurn
  let aspect, alive=true, dirty=true
  const tilt=()=>mission.max>1 || mission.rows===1 ? .72 : 1.04
  function add(x,y,z,w,h,d,hex,id=-1) {
    const i=parts.count++
    pose.position.set(x,y,z)
    pose.scale.set(w,h,d)
    pose.updateMatrix()
    parts.setMatrixAt(i,pose.matrix)
    parts.setColorAt(i,tint.set(hex))
    ids[i]=id
  }
  function place(scale) {
    const {cols,rows,fullRows,initial}=mission
    const spacing = fullRows ? 1.16 : 1
    const width=cols+.44, depth=(rows-1)*spacing+1.44
    parts.count=0
    add(0,-.37,0,width-.08,.34,depth-.08,0xb36432)
    add(0,-.23,0,width,.24,depth,0xffbe64)
    add(0,-.115,0,width-.18,.08,depth-.18,0x98613a)
    for(let i=0;i<heights.length;i++){
      const row=Math.floor(i/cols), x=i%cols-(cols-1)/2, z=(row-(rows-1)/2)*spacing
      const h=heights[i]
      add(x,0,z,.954,.16,.954,0xfff3ce,i)
      if(!h){
        // Plus-shaped inlay marks each place a child can touch.
        add(x,.084,z,.302,.01,.061,0xbc955f,i)
        add(x,.084,z,.061,.01,.302,0xbc955f,i)
      }
      for(let j=0;j<h;j++){
        const s=i===changed && j===h-1 ? scale : 1
        const color=fullRows ? colors[row] : mission.max>1 ? colors[j] :
          initial[i] ? '#488cec' : mission.rows===1 ? colors[i%4] : '#0cafa0'
        add(x,.08+j*.94+.46*s,z,.92*s,.92*s,.92*s,color,i)
      }
    }
    parts.instanceMatrix.needsUpdate=true
    parts.instanceColor.needsUpdate=true
    parts.boundingSphere=null
    dirty=false
  }
  function resize() {
    if(!alive) return
    const w=canvas.clientWidth, h=canvas.clientHeight
    if(!w || !h) return
    // Limit the back buffer on high-density devices and large monitors.
    const density=Math.min(window.devicePixelRatio||1,1.75,Math.sqrt(620000/(w*h)))
    renderer.setSize(Math.floor(w*density),Math.floor(h*density),false)
    aspect=w/h
    queue()
  }
  function positionCamera(){
    const {cols,rows,max,fullRows}=mission
    const a=Math.abs(Math.sin(azimuth)), b=Math.abs(Math.cos(azimuth))
    const w=cols+.5, d=(rows-1)*(fullRows?1.16:1)+1.5
    const sin=Math.sin(pitch), cos=Math.cos(pitch)
    const height=max*.94+.63, y=(max*.94-.45)/2
    const side=Math.max((w*b+d*a)/aspect,(w*a+d*b)*sin+height*cos,2.75)*.57
    camera.left=-side*aspect
    camera.right=side*aspect
    camera.bottom=-side
    camera.top=side
    camera.position.set(18*Math.sin(azimuth)*cos,18*sin+y,18*Math.cos(azimuth)*cos)
    camera.lookAt(0,y,0)
    camera.updateProjectionMatrix()
  }
  function queue(){
    if(alive && mission && !frame && !document.hidden)frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(!alive || document.hidden || !aspect)return
    if(endTurn){
      const t=motion.matches ? 1 : Math.min(1,Math.max(0,(now-endTurn.start)/210))
      azimuth=endTurn.from+endTurn.delta*(1-(1-t)**3)
      if(t===1)endTurn=null
    }
    if(changed>=0){
      const t=motion.matches ? 1 : Math.min(1,Math.max(0,(now-since)/165))
      place(1-.35*(1-t)**3+.05*Math.sin(Math.PI*t))
      if(t===1)changed=-1
    }else if(dirty)place(1)
    positionCamera()
    renderer.render(scene,camera)
    if(endTurn || changed>=0)queue()
  }
  function pick(e){
    const rect=canvas.getBoundingClientRect()
    pt.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
    hit.setFromCamera(pt,camera)
    for(const result of hit.intersectObject(parts,false)){
      const i=ids[result.instanceId]
      if(i>=0){change(i);return}
    }
  }
  on(canvas,'pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !mission)return
    canvas.setPointerCapture(e.pointerId)
    touch={x:e.clientX,y:e.clientY,id:e.pointerId,angle:azimuth,drag:false}
    endTurn=null
  })
  on(canvas,'pointermove',e=>{
    if(touch?.id!==e.pointerId)return
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y
    if(Math.hypot(dx,dy)>7)touch.drag=true
    if(touch.drag){
      azimuth=touch.angle-dx*4.8/canvas.clientWidth
      queue()
    }
  })
  on(canvas,'pointerup',e=>{
    if(touch?.id!==e.pointerId)return
    if(!touch.drag && Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<=7)pick(e)
    touch=null
  })
  on(canvas,'lostpointercapture',()=>{touch=null})
  on(canvas,'webglcontextlost',()=>{if(alive)fallback()})
  on(document,'visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0}
    else queue()
  })
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  return {
    setup(next,values){
      mission=next
      heights=values
      endTurn=touch=null
      dirty=true
      changed=-1
      azimuth=next.fullRows?0:.47
      pitch=tilt()
      resize()
    },
    update(values, index){
      heights=values
      dirty=true
      changed=values[index] && !motion.matches ? index : -1
      since=performance.now()
      queue()
    },
    overhead(enabled){
      endTurn=touch=null
      azimuth=enabled||mission.fullRows ? 0 : .47
      pitch=enabled?Math.PI/2-.0001:tilt()
      queue()
    },
    rotate(direction){
      const from=azimuth
      const to=direction ? (endTurn?endTurn.from+endTurn.delta:from)+direction*Math.PI/2 : 0
      endTurn={from,delta:to-from,start:performance.now()}
      queue()
    },
    destroy(){
      if(!alive)return
      alive=false
      cancelAnimationFrame(frame)
      observer.disconnect()
      listeners.abort()
      parts.dispose()
      shape.dispose()
      material.dispose()
      renderer.dispose()
      if(!context.isContextLost())renderer.forceContextLoss()
    }
  }
}
