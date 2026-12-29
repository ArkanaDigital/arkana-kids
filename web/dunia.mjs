// This module and the shared Three.js runtime load only on a WebGL game board.
import {WebGLRenderer,Scene,OrthographicCamera,Mesh,MeshLambertMaterial,
  BufferGeometry,Float32BufferAttribute,HemisphereLight,DirectionalLight,
  InstancedMesh,Object3D,ShadowMaterial,PlaneGeometry,MeshBasicMaterial,
  Vector2,PCFShadowMap,Fog,SphereGeometry,DataTexture,RepeatWrapping,SRGBColorSpace,
  LinearFilter,LinearMipmapLinearFilter} from './vendor/papan-3d.mjs'
import {createTextureSet,grade} from './lapisan.mjs'
import {model} from './vendor/benda.mjs'
import {cast} from './ekspresi.mjs'

// One draw per type of toy, including repeated cars, presents and towers.
function bake(name){
  const parts=model(name),positions=[],normals=[],colors=[]
  for(const child of parts.children){
    const {position,normal}=child.geometry.attributes
    const {r,g,b}=child.material.color
    positions.push(...position.array)
    normals.push(...normal.array)
    for(let i=0;i<position.count;i++)colors.push(r,g,b)
    child.geometry.dispose()
    child.material.dispose()
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  // Project along each triangle's dominant axis for wood grain on every side.
  const uv=[]
  for(let i=0;i<positions.length;i+=9){
    const [x,y,z]=normals.slice(i,i+3).map(Math.abs)
    const axis=x>=y&&x>=z?0:y>=z?1:2
    for(let j=i;j<i+9;j+=3)uv.push(positions[j+(axis===0?2:0)],positions[j+(axis===1?2:1)])
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.center()
  return geometry
}

// Orthographic mirror across the horizontal waterline at each toy's base.
// Share geometry, flip Y, clip the far end and soften it into water ripples.
function water(){
  const mat=new MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.46,
    color:0x99e6ff,depthWrite:false})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying float shore;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`#include <project_vertex>
        shore = (instanceMatrix * vec4(transformed,0.0)).y / max(0.1,length(instanceMatrix[1].xyz))+0.45;
        gl_Position.x += 0.004*sin(shore*73.0 + gl_Position.x*14.0);`)
    shader.fragmentShader='varying float shore;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        if(shore<0.0 || shore>0.32)discard;
        diffuseColor.a*=(1.0-smoothstep(.0,.32,shore))*(.8+.2*cos(gl_FragCoord.y*1.65));`)
  }
  return mat
}

export function stage(canvas,context,fail){
  const renderer=new WebGLRenderer({canvas,context,alpha:true})
  const scene=new Scene(), camera=new OrthographicCamera(0,1,1,0,.1,4000)
  camera.position.z=2000
  const sun=new DirectionalLight(0xfff3da,2.65),rim=new DirectionalLight(0xd6e8ff,1.4)
  sun.position.set(-5,9,7)
  rim.position.set(4,5,-7)
  scene.add(new HemisphereLight(0xfffcf5,0xe2cdde,1.96),sun,rim)
  const arcade=canvas.closest('#arcade'),game=arcade.dataset.game
  const friends=cast(scene)
  let grip=null
  const textures=createTextureSet({DataTexture,RepeatWrapping,SRGBColorSpace,LinearFilter,LinearMipmapLinearFilter})
  const coat=(map,strength)=>grade(new MeshLambertMaterial({vertexColors:true,
    map,normalMap:textures.normalMap,normalScale:new Vector2(strength,strength)}),game)
  const material=coat(textures.map,.85),aged=coat(textures.agedMap,1.12)
  const sea=game==='laut',mirror=sea?water():null
  const modest=navigator.deviceMemory<=3||navigator.hardwareConcurrency<=3
  const depth=modest?256:512
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  sun.castShadow=true
  sun.shadow.mapSize.set(depth,depth)
  sun.shadow.bias=-.00055
  sun.shadow.normalBias=.5
  sun.shadow.radius=2
  const ground=new Mesh(new PlaneGeometry(1,1),new ShadowMaterial({opacity:.15,color:0x0a264a,depthWrite:false}))
  ground.receiveShadow=true
  scene.add(ground,sun.target)
  const outerSpace=game==='angkasa'
  scene.fog=new Fog(outerSpace?0x6961b3:sea?0x9ae9fc:0xc9edf8,2030,3150)
  // Distant flecks of light, foam or pollen. Even a dense field costs one draw.
  const mist=new InstancedMesh(new SphereGeometry(1,6,4),
    new MeshBasicMaterial({color:0xfffbdf,transparent:true,opacity:outerSpace?.81:.46,depthWrite:false}),42)
  mist.frustumCulled=false
  scene.add(mist)
  const pose=new Object3D(),batches=new Map(), motion=matchMedia('(prefers-reduced-motion: reduce)')
  let pieces=[],frame=0,live=true,width,height,spin=0,turning=false,shadowDirty=true
  function batch(name){
    if(batches.has(name))return batches.get(name)
    const shape=bake(name)
    const instance=new InstancedMesh(shape,['batu','menara','kotak','jembatan','mercusuar','peti'].includes(name)?aged:material,16)
    instance.frustumCulled=false
    instance.castShadow=instance.receiveShadow=true
    instance.count=0
    scene.add(instance)
    if(sea&&name!=='bintang'){
      const reflection=new InstancedMesh(shape,mirror,16)
      reflection.scale.y=-1
      reflection.count=0
      reflection.frustumCulled=false
      instance.reflection=reflection
      scene.add(reflection)
    }
    batches.set(name,instance)
    return instance
  }
  const rect=()=>canvas.getBoundingClientRect()
  const yaw=name=>['kereta','gerbong','menara'].includes(name)?-.16:-.32
  // Project onto the same centres that keyboard and touch targets use.
  function position(item,root){
    const box=item.element.getBoundingClientRect()
    return {x:box.left+box.width/2-root.left,y:root.bottom-box.top-box.height/2,
      w:box.width*.82,h:box.height*.82}
  }
  function draw(now){
    frame=0
    if(!live||document.hidden||!width||!height||canvas.parentElement.dataset.mode==='2d')return
    let more=false
    const faces=arcade.dataset.faces==='on'
    friends.start()
    for(const p of pieces){
      const t=motion.matches?1:Math.min(1,Math.max(0,(now-p.since)/p.duration))
      const d=1-(1-t)**3, pulse=t===1?0:Math.sin(t*Math.PI)
      if(t<1)more=true
      const {to,from,action,swap,travel,enter,name,group,index}=p
      const held=grip&&(grip.id===p.item.id||p.item.actor&&grip.name===name)
      const age=held&&!motion.matches?Math.max(0,now-grip.since):0
      if(held&&!motion.matches&&age<1700)more=true
      const mood=held?'drag':p.item.mood
      const beat=held?Math.sin(age*.017)*Math.min(1,Math.max(0,1.7-age/1000))*Math.min(1,age/65):
        t===1?0:Math.sin(t*Math.PI*4)*(1-t)
      const unhappy=mood==='heavy'
      const lift=mood==='win'?.39:travel?.28:action?.17:enter?.04:0
      const fly=p.fly, reach=fly?Math.sin(Math.PI*t)**2:0
      const float=lift*to.w*(mood==='win'?Math.abs(Math.sin(t*2*Math.PI))*(1-.36*t):pulse)
      const rebound=!held&&(travel||action||mood==='win')?Math.sin(t*3*Math.PI)*pulse:0
      const scale=(enter?.78+.22*d:1)*(action?1+.065*pulse:1)
      let w=(from.w+(to.w-from.w)*d)*scale,h=(from.h+(to.h-from.h)*d)*scale
      let x=from.x+(to.x-from.x)*d+(fly?reach*width*fly.dx:0)+(unhappy?beat*to.w*.16:0)
      let y=from.y+(to.y-from.y)*d+float+(fly?reach*(height*(-fly.dy)+to.h*.45*(1-reach)):0)
      if(held){
        if(game==='kastel'){
          // A tower grows from its base while the child pulls its roof.
          h=Math.max(to.w*.83,Math.min(to.h-grip.dy*height/7,2*(height-to.y)+to.h))
          y=to.y+(h-to.h)/2
          w=to.w
          x=to.x
        }else{
          const size=Math.min(Math.max(to.w*1.18,width*.126),width*.248,height*.32)
          w=size;h=size
          x=Math.min(width-w*.57,Math.max(w*.57,grip.x*width/10))
          y=Math.min(height-h*.59,Math.max(h*.59,(1-grip.y/7)*height+h*.21))
        }
      }
      p.current.x=x;p.current.y=y;p.current.w=w;p.current.h=h
      pose.position.set(x,y,held?410:travel||fly?280*pulse:0)
      pose.scale.set(w*(1-.075*rebound),h*(1+.09*rebound),w)
      const roll=held?(motion.matches?0:grip.lean+.065*beat):
        (name==='kapal'?.18:name==='roket'?-.24:0)*pulse+.15*beat
      pose.rotation.set(name==='menara'?.11:.3,yaw(name)+spin+(held?.23*beat:swap?-1.3*(1-d):action?.5*pulse:0),roll)
      pose.updateMatrix()
      group.setMatrixAt(index,pose.matrix)
      group.instanceMatrix.needsUpdate=true
      if(faces)friends.pose(name,pose,mood,t,beat,w<46)
      if(group.reflection){
        pose.position.y=-(pose.position.y-2*float-.87*pose.scale.y)
        pose.updateMatrix()
        group.reflection.setMatrixAt(index,pose.matrix)
        group.reflection.instanceMatrix.needsUpdate=true
      }
    }
    friends.finish()
    // Refresh depth on settled poses. Reuse it during drags and brief hops.
    if(shadowDirty||(!more&&!turning&&!spin&&!grip)){
      renderer.shadowMap.needsUpdate=true
      shadowDirty=false
    }
    try{renderer.render(scene,camera)}catch{fail();return}
    if(!turning&&spin){
      spin=motion.matches||Math.abs(spin)<.01?0:spin*.74
      more=true
    }
    if(more)request()
  }
  function request(){if(!frame&&live)frame=requestAnimationFrame(draw)}
  function resize(){
    const root=rect()
    width=root.width;height=root.height
    if(!width||!height)return
    const ratio=Math.min(devicePixelRatio||1,modest?1.3:2,Math.sqrt(840000/(width*height)))
    renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false)
    camera.right=width;camera.top=height;camera.updateProjectionMatrix()
    const span=Math.max(width,height),cx=width/2,cy=height/2
    ground.scale.set(width,height,1)
    ground.position.set(cx,cy,-span*.097)
    sun.target.position.set(cx,cy,0)
    sun.position.set(cx-span*.7,cy+span,span*2.9)
    Object.assign(sun.shadow.camera,{left:-span*.6,right:span*.6,top:span*.6,bottom:-span*.6,near:1,far:span*5})
    sun.shadow.camera.updateProjectionMatrix()
    shadowDirty=true
    for(let i=0;i<mist.count;i++){
      const t=((i*37)%71)/71
      pose.position.set(((i*79)%107)/107*width,((i*19)%47)/47*height,-320-690*t)
      pose.rotation.set(0,0,0)
      const radius=span*(.003+.004*t)
      pose.scale.set(radius*(sea?3:1),radius*(sea?.54:1),radius)
      pose.updateMatrix()
      mist.setMatrixAt(i,pose.matrix)
    }
    mist.instanceMatrix.needsUpdate=true
    for(const p of pieces){
      p.from=p.to=position(p.item,root)
      p.current={...p.to}
    }
    request()
  }
  function show(items,tapped){
    const old=pieces,root=rect(),since=performance.now()
    const start=old.find(p=>p.item.id===tapped)
    for(const group of batches.values()){
      group.count=0
      if(group.reflection)group.reflection.count=0
    }
    pieces=[]
    for(const item of items){
      const name=item.model
      if(name==='kosong'||name==='tanya'||name==='minus')continue
      const group=batch(name),index=group.count++
      if(group.reflection)group.reflection.count++
      const to=position(item,root)
      const prev=old.find(p=>item.actor?p.item.actor:p.item.id===item.id)
      const delivered=start&&(game==='pasar'&&tapped.startsWith('pick')&&item.id.startsWith('order')&&start.name===name||
        game==='pola'&&item.hole&&name===start.name&&tapped.startsWith('pilih')&&prev?.name!==name)
      const from=delivered?start.current:prev?.current||to
      const travel=Math.hypot(to.x-from.x,to.y-from.y)>to.w*.3
      const swap=prev&&prev.name!==name
      const action=tapped===item.id||prev?.item.state!==item.state||item.mood!=='idle'
      const enter=!prev
      pieces.push({item,name,group,index,to,from,current:{...from},action,swap,travel,enter,since,
        fly:item.fly,duration:item.fly?1050:item.mood==='win'?820:travel?465:action||swap?470:enter||to.h!==from.h?310:1})
    }
    request()
  }
  function visible(){if(!document.hidden)resize()}
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  document.addEventListener('visibilitychange',visible)
  canvas.addEventListener('webglcontextlost',fail)
  return {
    show,
    refresh:request,
    carry(item,point){
      if(item){
        grip={id:item.id,name:item.model,...point,since:grip?.since??performance.now()}
      }else if(grip){
        const held=pieces.find(p=>p.item.id===grip.id||p.item.actor&&p.name===grip.name)
        if(held){
          held.from={...held.current}
          held.travel=true
          held.enter=held.swap=false
          held.since=performance.now()
          held.duration=400
        }
        grip=null
      }
      request()
    },
    pause(){
      grip=null
      cancelAnimationFrame(frame)
      frame=spin=0
      turning=false
      pieces=[]
      shadowDirty=true
    },
    rotate(delta){
      if(motion.matches)return
      turning=delta!==null
      if(turning)spin=delta
      request()
    },
    destroy(){
      live=false
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',visible)
      canvas.removeEventListener('webglcontextlost',fail)
      for(const group of batches.values()){
        group.geometry.dispose()
        group.reflection?.dispose()
        group.dispose()
      }
      for(const item of [ground,mist]){
        item.geometry.dispose()
        item.material.dispose()
      }
      mist.dispose()
      friends.dispose()
      sun.shadow.dispose()
      textures.dispose()
      material.dispose();aged.dispose();mirror?.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
