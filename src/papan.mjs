// This module is compiled separately. No WebGL imports in the worksheet paths.
import {
  WebGLRenderer, Scene, OrthographicCamera, MeshBasicMaterial, InstancedMesh,
  Color, Object3D, Float32BufferAttribute, Vector3, Raycaster, Vector2, Box3
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// The boxes never rotate relative to the lights. Bake diffuse shading once on
// the shared rounded edges instead of re-evaluating three lights every pixel.
function litBox(){
  const raw=new RoundedBoxGeometry(1,1,1,1,.085)
  raw.deleteAttribute('uv')
  const shape=mergeVertices(raw)
  raw.dispose()
  const sky=new Color(0xf8fcff), ground=new Color(0xc6deff)
  const sun=new Color(0xfff5df), fill=new Color(0xe6fdff)
  const left=new Vector3(-5,9,5).normalize(), right=new Vector3(3,1,-3).normalize()
  const normal=new Vector3(), shade=new Color(), colors=[]
  for(let i=0;i<shape.attributes.normal.count;i++){
    normal.fromBufferAttribute(shape.attributes.normal,i)
    const a=2.15*Math.max(normal.dot(left),0), b=.62*Math.max(normal.dot(right),0)
    shade.copy(ground).lerp(sky,(normal.y+1)/2).multiplyScalar(1.66)
    for(const channel of ['r','g','b']){
      colors.push((shade[channel]+a*sun[channel]+b*fill[channel])/Math.PI)
    }
  }
  shape.setAttribute('color',new Float32BufferAttribute(colors,3))
  return shape
}

// The board, tiles, inlays and cubes share a single instanced mesh. One draw
// per frame, no dependent assets, no shadow map and no ambient animation.
export function createBoard(canvas, context, change, fallback) {
  const renderer = new WebGLRenderer({canvas, context, alpha:true})
  const scene = new Scene()
  const camera = new OrthographicCamera(-4,4,4,-4,0.1,60)
  const shape = litBox()
  const material = new MeshBasicMaterial({vertexColors:true})
  const parts = new InstancedMesh(shape, material, 160)
  const pose = new Object3D(), tint = new Color()
  const hit = new Raycaster(), pt = new Vector2()
  const column=new Box3(), point=new Vector3()
  parts.frustumCulled = false
  scene.add(parts)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const on = (target, event, fn) => target.addEventListener(event, fn, {signal:listeners.signal})
  const colors = ['#f89730','#0cb59d','#478bee','#eb6260']
  let mission, heights, azimuth, pitch, touch, frame=0, changed=-1, since=0, endTurn
  let aspect, alive=true, dirty=true, active=false, growing=-1
  // Drop resolution only for a sustained slow drag. Always present the
  // settled board at full quality, and never change its CSS touch area.
  let draft=false, separated=false
  const tilt=()=>mission.max>1 || mission.rows===1 ? .72 : 1.04
  function add(x,y,z,w,h,d,hex) {
    const i=parts.count++
    pose.position.set(x,y,z)
    pose.scale.set(w,h,d)
    pose.updateMatrix()
    parts.setMatrixAt(i,pose.matrix)
    parts.setColorAt(i,tint.set(hex))
  }
  function place(){
    const {cols,rows,fullRows,initial}=mission
    const spacing=fullRows?1.16:1
    const levelSpacing=separated?2.15:.94
    const width=cols+.44, depth=(rows-1)*spacing+1.44
    parts.count=0
    growing=-1
    // Depth testing can reject most of the covered board if cubes go first.
    for(let i=0;i<heights.length;i++){
      const row=Math.floor(i/cols), x=i%cols-(cols-1)/2, z=(row-(rows-1)/2)*spacing
      const h=heights[i]
      for(let j=h-1;j>=0;j--){
        const color=fullRows ? colors[row] : mission.max>1 ? colors[j] :
          initial[i] ? '#488cec' : mission.rows===1 ? colors[i%4] : '#0cafa0'
        if(i===changed && j===h-1)growing=parts.count
        add(x,.08+j*levelSpacing+.46,z,.92,.92,.92,color)
      }
      if(!h){
        add(x,.084,z,.302,.01,.061,0xbc955f)
        add(x,.084,z,.061,.01,.302,0xbc955f)
      }
      add(x,0,z,.954,.16,.954,0xfff3ce)
    }
    add(0,-.115,0,width-.18,.08,depth-.18,0x98613a)
    add(0,-.23,0,width,.24,depth,0xffbe64)
    add(0,-.37,0,width-.08,.34,depth-.08,0xb36432)
    for(const attr of [parts.instanceMatrix,parts.instanceColor]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,parts.count*attr.itemSize)
      attr.needsUpdate=true
    }
    dirty=false
  }
  function grow(scale){
    if(growing<0)return
    parts.getMatrixAt(growing,pose.matrix)
    pose.position.setFromMatrixPosition(pose.matrix)
    pose.position.y=.08+(heights[changed]-1)*.94+.46*scale
    pose.scale.setScalar(.92*scale)
    pose.updateMatrix()
    parts.setMatrixAt(growing,pose.matrix)
    parts.instanceMatrix.addUpdateRange(16*growing,16)
    parts.instanceMatrix.needsUpdate=true
  }
  function resize(schedule=true) {
    if(!alive || !active) return
    const w=canvas.clientWidth, h=canvas.clientHeight
    if(!w || !h) return
    // Limit the back buffer on high-density devices and large monitors.
    const density=Math.min(window.devicePixelRatio||1,draft?1.1:1.75,Math.sqrt(620000/(w*h)))
    const width=Math.floor(w*density), height=Math.floor(h*density)
    if(canvas.width!==width || canvas.height!==height)renderer.setSize(width,height,false)
    aspect=w/h
    if(schedule)queue()
  }
  function positionCamera(){
    const {cols,rows,max,fullRows}=mission
    const a=Math.abs(Math.sin(azimuth)), b=Math.abs(Math.cos(azimuth))
    const w=cols+.5, d=(rows-1)*(fullRows?1.16:1)+1.5
    const sin=Math.sin(pitch), cos=Math.cos(pitch)
    const extent=separated ? (Math.max(1,...heights)-1)*2.15+.94 : max*.94
    const height=extent+.63, y=(extent-.45)/2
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
    if(alive && active && mission && !frame && !document.hidden)frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(!alive || !active || document.hidden || !aspect)return
    if(touch?.drag && !draft){
      if(touch.last!==undefined){
        const gap=now-touch.last
        touch.slow=gap>25 && gap<160 ? touch.slow+1 : 0
        if(touch.slow===4 && canvas.width>canvas.clientWidth*1.2){
          draft=true
          resize(false)
        }
      }
      touch.last=now
    }
    if(endTurn){
      const t=motion.matches ? 1 : Math.min(1,Math.max(0,(now-endTurn.start)/210))
      azimuth=endTurn.from+endTurn.delta*(1-(1-t)**3)
      if(t===1)endTurn=null
    }
    if(dirty)place()
    if(changed>=0){
      const t=motion.matches ? 1 : Math.min(1,Math.max(0,(now-since)/165))
      grow(1-.35*(1-t)**3+.05*Math.sin(Math.PI*t))
      if(t===1)changed=-1
    }
    positionCamera()
    renderer.render(scene,camera)
    if(endTurn || changed>=0)queue()
  }
  function pick(e){
    const rect=canvas.getBoundingClientRect()
    pt.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
    hit.setFromCamera(pt,camera)
    // Each stack is one touch target, including the thin gaps between its
    // cubes. Use the closest column along the ray, even after a rotation.
    const {cols,rows,fullRows}=mission
    let selected=-1, nearest=Infinity
    for(let i=0;i<heights.length;i++){
      const x=i%cols-(cols-1)/2, z=(Math.floor(i/cols)-(rows-1)/2)*(fullRows?1.16:1)
      column.min.set(x-.48,-.08,z-.48)
      column.max.set(x+.48,.08+heights[i]*.94,z+.48)
      if(hit.ray.intersectBox(column,point)){
        const distance=point.distanceToSquared(hit.ray.origin)
        if(distance<nearest){nearest=distance;selected=i}
      }
    }
    if(selected>=0)change(selected)
  }
  on(canvas,'pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !mission)return
    canvas.setPointerCapture(e.pointerId)
    touch={x:e.clientX,y:e.clientY,id:e.pointerId,angle:azimuth,drag:false,slow:0}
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
  function finishDrag(){
    touch=null
    if(draft){
      draft=false
      resize()
    }
  }
  on(canvas,'pointerup',e=>{
    if(touch?.id!==e.pointerId)return
    if(!separated && !touch.drag && Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<=7)pick(e)
    finishDrag()
  })
  on(canvas,'lostpointercapture',finishDrag)
  on(canvas,'webglcontextlost',()=>{if(alive)fallback()})
  on(document,'visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0}
    else queue()
  })
  const observer=new ResizeObserver(()=>resize())
  observer.observe(canvas)
  return {
    pause(){
      active=false
      draft=false
      cancelAnimationFrame(frame)
      frame=0
      touch=endTurn=null
    },
    setup(next,values){
      active=true
      draft=false
      separated=false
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
    layers(enabled){
      // Inspection is read-only. The same instances spread apart vertically.
      finishDrag()
      separated=enabled
      changed=-1
      dirty=true
      endTurn=null
      pitch=enabled ? .19 : tilt()
      queue()
    },
    overhead(enabled){
      endTurn=null
      finishDrag()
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
