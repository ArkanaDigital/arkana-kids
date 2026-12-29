// This module is compiled separately. No WebGL imports in the worksheet paths.
import {
  WebGLRenderer, Scene, OrthographicCamera, MeshBasicMaterial, InstancedMesh,
  Color, Object3D, Vector3, Raycaster, Vector2, Box3, DataTexture, RepeatWrapping,
  SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter,
  MeshLambertMaterial, HemisphereLight, DirectionalLight, Fog, PCFShadowMap
} from 'three'
import { createTextureSet, grade } from '../web/lapisan.mjs'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// Keep the separate UV seams on each rounded face when welding the vertices.
// Hull planks show more wear than the painted playing pieces.
function boardSurface(textures){
  const material=new MeshLambertMaterial({
    map:textures.map,normalMap:textures.normalMap,normalScale:new Vector2(.85,.85)
  })
  material.onBeforeCompile=shader=>{
    shader.uniforms.hullMap={value:textures.agedMap}
    shader.vertexShader='varying float vHull;\n'+shader.vertexShader.replace(
      '#include <uv_vertex>', `#include <uv_vertex>
        vHull = float(instanceMatrix[3].y < -0.08);
        if (vHull > 0.5) {
          vMapUv.x *= max(instanceMatrix[0].x, instanceMatrix[2].z);
          vNormalMapUv = vMapUv;
        }`)
    shader.fragmentShader='uniform sampler2D hullMap; varying float vHull;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>', `diffuseColor *= vHull > 0.5
        ? texture2D(hullMap, vMapUv) : texture2D(map, vMapUv);`)
  }
  return grade(material,'pulau')
}

// Reflect the actual board around its waterline, reusing the instance buffers.
// Depth testing hides the portion behind the raft. A shallow fade and ripples
// keep mirrored cubes distinct from the ones the child is counting.
function reflection(parts){
  const surface=new MeshBasicMaterial({color:0x96dfe8,transparent:true,opacity:.30})
  surface.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vMirror;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', `#include <project_vertex>
        vMirror = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;`)
    shader.fragmentShader='varying vec3 vMirror;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
        float depthBelow = -0.54 - vMirror.y;
        if (depthBelow < 0.0 || depthBelow > 2.25) discard;
        float ripple = sin(41.0 * vMirror.z + 23.0 * depthBelow + 2.1 * vMirror.x);
        diffuseColor.a *= (1.0 - smoothstep(0.0, 2.25, depthBelow)) * (0.76 + 0.24 * ripple);`)
  }
  const mirror=new InstancedMesh(parts.geometry,surface,0)
  mirror.instanceMatrix=parts.instanceMatrix
  mirror.scale.y=-1
  mirror.position.y=-1.08
  mirror.frustumCulled=false
  return mirror
}

// A directional depth map only needs updating when the layout changes.
// Orbiting the camera and resizing the canvas reuse the previous shadow.
function lighting(renderer,scene){
  const sun=new DirectionalLight(0xfff5df,2.45)
  sun.position.set(-6,13,6)
  sun.target.position.y=1.8
  sun.castShadow=true
  const {shadow}=sun
  const size=navigator.deviceMemory<=2 ? 256 : 512
  shadow.mapSize.set(size,size)
  shadow.intensity=.74
  shadow.bias=-.0003
  shadow.normalBias=.023
  shadow.radius=1.5
  Object.assign(shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:29})
  shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const rim=new DirectionalLight(0xe6fdff,.68)
  rim.position.set(3,1,-3)
  scene.add(new HemisphereLight(0xf8fcff,0xc6deff,1.87),sun,sun.target,rim)
  scene.fog=new Fog(0xc0f1ee,17.5,35)
  return shadow
}

export function createBoard(canvas, context, change, fallback, project) {
  const renderer = new WebGLRenderer({canvas, context, alpha:true})
  const scene = new Scene()
  const camera = new OrthographicCamera(-4,4,4,-4,0.1,60)
  const textures = createTextureSet({DataTexture,RepeatWrapping,SRGBColorSpace,
    LinearFilter,LinearMipmapLinearFilter})
  const raw = new RoundedBoxGeometry(1,1,1,1,.085)
  const shape = mergeVertices(raw)
  raw.dispose()
  const material = boardSurface(textures)
  const parts = new InstancedMesh(shape, material, 160)
  parts.castShadow = parts.receiveShadow = true
  const mirror = reflection(parts)
  const shadow = lighting(renderer,scene)
  const pose = new Object3D(), tint = new Color()
  const hit = new Raycaster(), pt = new Vector2()
  const column=new Box3(), point=new Vector3()
  parts.frustumCulled = false
  scene.add(parts,mirror)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const on = (target, event, fn) => target.addEventListener(event, fn, {signal:listeners.signal})
  const colors = ['#f89730','#0cb59d','#478bee','#eb6260']
  let mission, heights, azimuth, pitch, touch, frame=0, changed=-1, since=0, endTurn
  let aspect, alive=true, dirty=true, active=false, growing=-1
  // Drop resolution only for a sustained slow drag. Always present the
  // settled board at full quality, and never change its CSS touch area.
  const cubes=[]
  let draft=false, separated=false, response=0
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
    cubes.length=0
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
        const y=.54+j*levelSpacing
        cubes.push({i,j,x,y,slot:parts.count})
        add(x,y,z,.92,.92,.92,color)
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
    mirror.instanceColor=parts.instanceColor
    mirror.count=parts.count
    dirty=false
  }
  function grow(scale,lift){
    if(growing<0)return
    parts.getMatrixAt(growing,pose.matrix)
    pose.position.setFromMatrixPosition(pose.matrix)
    pose.position.y=.08+(heights[changed]-1)*.94+.46*scale+lift
    pose.scale.setScalar(.92*scale)
    pose.updateMatrix()
    parts.setMatrixAt(growing,pose.matrix)
    parts.instanceMatrix.addUpdateRange(16*growing,16)
    parts.instanceMatrix.needsUpdate=true
  }
  // Each column hops as one stack. Keep the instance buffer, shadows and
  // decals in sync instead of running a separate animation on the DOM.
  function react(now){
    const elapsed=motion.matches ? 1000 : now-since
    const attr=parts.instanceMatrix
    for(const {i,x,y,slot} of cubes){
      const t=Math.max(0,Math.min(1,(elapsed-(i%5)*34)/420))
      const offset=16*slot+12
      attr.array[offset]=x+(response<0 ? .115*Math.sin(4*Math.PI*t)*(1-t):0)
      attr.array[offset+1]=y+(response>0 ? .24*Math.sin(Math.PI*t):0)
    }
    attr.addUpdateRange(0,16*parts.count)
    attr.needsUpdate=true
    if(elapsed>=556)response=0
  }
  // A projected face belongs to a visible cube, never to a hidden one in
  // the next row. Pass the true depth and rendered size for occlusion tests.
  function faces(){
    if(!project)return
    const data=parts.instanceMatrix.array
    const unit=canvas.clientHeight/(2*camera.top)
    const sideX=Math.abs(Math.sin(azimuth))>Math.abs(Math.cos(azimuth))
    const dir=Math.sign(sideX?Math.sin(azimuth):Math.cos(azimuth))
    const stacked=mission.max>1 && !separated
    for(const c of cubes){
      const offset=16*c.slot
      const w=data[offset]
      point.fromArray(data,offset+12)
      if(stacked && c.j<heights[c.i]-1){
        // In a solid block a face can only appear on an exposed wall.
        const adjacent=c.i+dir*(sideX?1:mission.cols)
        const sameRow=Math.floor(c.i/mission.cols)===Math.floor(adjacent/mission.cols)
        if(pitch>1.5 || ((!sideX || sameRow) && heights[adjacent]>c.j)){
          c.size=0
          continue
        }
        point[sideX?'x':'z']+=dir*w*.5
      }else if(stacked)point.y+=.47*w
      else if(pitch>.9)point.y+=.23*w
      point.project(camera)
      c.x2=(1+point.x)*camera.right*unit
      c.y2=(1-point.y)*camera.top*unit
      c.size=w*unit*(stacked && pitch<1.5 ? .84 : 1)
      c.depth=point.z
    }
    project(cubes)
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
    if(dirty || changed>=0 || response)renderer.shadowMap.needsUpdate=true
    if(dirty)place()
    if(response)react(now)
    if(changed>=0){
      const t=motion.matches ? 1 : Math.min(1,Math.max(0,(now-since)/260))
      const fall=Math.min(1,t/.55)
      const bounce=Math.sin(Math.PI*Math.max(0,t-.55)/.45)
      grow(1-.12*(1-fall)-.045*bounce,.42*(1-fall*fall)+.105*bounce)
      if(t===1)changed=-1
    }
    positionCamera()
    // The overhead camera occludes every reflection. Skip these fragments
    // during a slow drag and in the exploded layer diagram as well.
    mirror.visible=!draft && !separated && pitch<1.5
    renderer.render(scene,camera)
    faces()
    if(endTurn || changed>=0 || response)queue()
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
    return selected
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
    if(!separated && !touch.drag && Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<=7){
      const cell=pick(e)
      if(cell>=0)change(cell)
    }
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
    pick,
    react(success){
      if(motion.matches || separated || !active)return
      changed=-1
      dirty=true
      response=success?1:-1
      since=performance.now()
      queue()
    },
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
      response=0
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
      response=0
      heights=values
      dirty=true
      changed=values[index] && !motion.matches ? index : -1
      since=performance.now()
      queue()
    },
    layers(enabled){
      // Inspection is read-only. The same instances spread apart vertically.
      finishDrag()
      response=0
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
      shadow.dispose()
      mirror.dispose()
      mirror.material.dispose()
      textures.dispose()
      parts.dispose()
      shape.dispose()
      material.dispose()
      renderer.dispose()
      if(!context.isContextLost())renderer.forceContextLoss()
    }
  }
}

// The arena adds geometry factories but shares the same lazy Three.js runtime.
export {BoxGeometry,BufferGeometry,ConeGeometry,CylinderGeometry,Float32BufferAttribute,
  Group,DodecahedronGeometry,LatheGeometry,Mesh,MeshBasicMaterial,OctahedronGeometry,Quaternion,SphereGeometry,
  TorusGeometry,Vector2,Vector3,Box3,Color,Scene,OrthographicCamera,WebGLRenderer,
  MeshLambertMaterial,HemisphereLight,DirectionalLight} from 'three'
export {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export {DataTexture,RepeatWrapping,SRGBColorSpace,LinearFilter,LinearMipmapLinearFilter,
  RGBAFormat,UnsignedByteType,PlaneGeometry,CircleGeometry,DoubleSide,Fog,ShadowMaterial,
  MeshStandardMaterial,InstancedMesh,Matrix4,Object3D,PCFShadowMap,FrontSide,BackSide,Texture,
  CanvasTexture} from 'three'

// The adventure worlds and the orbit map draw with this same runtime.
export {AdditiveBlending,NormalBlending,MultiplyBlending,CustomBlending,OneFactor,ZeroFactor,SrcAlphaFactor,
  OneMinusSrcAlphaFactor,AlwaysDepth,LessEqualDepth,
  BufferAttribute,InstancedBufferAttribute,InstancedBufferGeometry,CapsuleGeometry,CatmullRomCurve3,ClampToEdgeWrapping,CubicBezierCurve3,
  CurvePath,DepthTexture,DynamicDrawUsage,EquirectangularReflectionMapping,Euler,ExtrudeGeometry,
  FloatType,Frustum,HalfFloatType,IcosahedronGeometry,Layers,LinearSRGBColorSpace,LineCurve3,MathUtils,Matrix3,
  MeshDepthMaterial,NearestFilter,NoBlending,NoToneMapping,Path,PerspectiveCamera,Plane,PMREMGenerator,PointLight,
  Points,QuadraticBezierCurve3,Ray,Raycaster,RedFormat,RingGeometry,ShaderChunk,ShaderMaterial,Shape,ShapeGeometry,
  Sphere,SpotLight,TorusKnotGeometry,TubeGeometry,UnsignedIntType,Vector4,WebGLRenderTarget} from 'three'
export {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
