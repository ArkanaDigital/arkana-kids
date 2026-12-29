// Small repeatable surfaces for the 3D boards. The same seed and tile edges
// are used on every machine. No canvas, decoded images or network requests.
const size=128, mask=size-1, tau=2*Math.PI
const mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>t*t*(3-2*t)
const unit=t=>Math.max(0,Math.min(1,t))
const byte=t=>Math.max(0,Math.min(255,Math.round(t)))

// Smooth periodic value noise with an independent number of cells per axis.
function lattice(random,n,m){
  const cells=Float32Array.from({length:n*m},random)
  return (u,v)=>{
    const x=(u-Math.floor(u))*n, y=(v-Math.floor(v))*m
    const a=Math.floor(x), b=Math.floor(y)
    const i=(a+1)%n, j=(b+1)%m, t=smooth(x-a)
    return mix(mix(cells[b*n+a],cells[b*n+i],t),
      mix(cells[j*n+a],cells[j*n+i],t),smooth(y-b))
  }
}

function surfaces(){
  let seed=0x3a71f948
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const warp=lattice(random,3,5), fibre=lattice(random,7,48)
  const stain=lattice(random,5,5), chips=lattice(random,22,23)
  const pores=lattice(random,46,49), damp=lattice(random,4,6)
  const height=new Float32Array(size*size), scuff=new Float32Array(height.length)
  const color=new Uint8Array(4*height.length)
  const aged=new Uint8Array(color.length), normals=new Uint8Array(color.length)
  // Short broken hairline scratches running roughly with the grain.
  for(let n=0;n<88;n++){
    const x=random()*size, y=random()*size, slope=random()-.5
    const length=3+Math.floor(random()*14)
    for(let j=0;j<length;j++){
      const i=((Math.round(y+j*slope)&mask)*size)+(Math.floor(x+j)&mask)
      scuff[i]=Math.sin(Math.PI*j/length)*(.55+.45*random())
    }
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x, u=x/size, v=y/size
    const cloud=stain(u,v), chip=chips(u,v), pore=pores(u,v)
    const bend=v+.054*(warp(u,v)-.5)+.016*Math.sin(tau*(u+v*2))
    const rings=.5+.5*Math.sin(tau*(bend*12+cloud*.55))
    const vein=rings**5, thread=fibre(u,bend)
    const spot=smooth(unit((chip*.45+pore*.55-.72)*5.4))
    const wear=scuff[i], dust=unit((cloud-.53)*2)
    // The clean coat leaves most of the original paint hue visible.
    const light=256-8*dust-11*vein-9*thread-14*spot-17*wear+3*(pore-.5)
    const k=i*4
    color[k]=byte(light)
    color[k+1]=byte(light-1-dust*3)
    color[k+2]=byte(light-3-dust*6)
    color[k+3]=255
    // Weathered timber and rock collect darker stains and patches of moss.
    const moisture=.60*damp(u,v)+.24*chip+.16*pore
    const moss=smooth(unit((moisture-.591)*5.8))
    const base=light-8-23*dust-14*spot-21*wear+9*(pore-.5)
    aged[k]=byte(base-moss*76)
    aged[k+1]=byte(base-4-dust*6-moss*14)
    aged[k+2]=byte(base-12-dust*15-moss*75)
    aged[k+3]=255
    height[i]=.27*thread-.31*vein-.43*wear-.27*spot+.32*cloud+.105*pore
  }
  // Central differences wrap over the tile boundary, including corners.
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=(y*size+x)*4
    const dx=height[y*size+((x-1)&mask)]-height[y*size+((x+1)&mask)]
    const dy=height[((y-1)&mask)*size+x]-height[((y+1)&mask)*size+x]
    const scale=127.5/Math.sqrt(1+dx*dx+dy*dy)
    normals[k]=byte(127.5+dx*scale)
    normals[k+1]=byte(127.5+dy*scale)
    normals[k+2]=byte(127.5+scale)
    normals[k+3]=255
  }
  return {color,aged,normals}
}

// Keep immutable CPU pixels between missions. GPU resources belong to each
// scene, so changing scenes cannot invalidate another renderer's textures.
let pixels
export function createTextureSet(THREE){
  pixels??=surfaces()
  function texture(name,data,isColor){
    const t=new THREE.DataTexture(data,size,size)
    t.name=name
    if(isColor)t.colorSpace=THREE.SRGBColorSpace
    t.wrapS=t.wrapT=THREE.RepeatWrapping
    t.magFilter=THREE.LinearFilter
    t.minFilter=THREE.LinearMipmapLinearFilter
    t.generateMipmaps=true
    t.needsUpdate=true
    return t
  }
  const map=texture('Kayu dicat',pixels.color,true)
  const agedMap=texture('Kayu dan batu berlumut',pixels.aged,true)
  const normalMap=texture('Serat dan goresan',pixels.normals,false)
  return {map,normalMap,agedMap,dispose(){
    map.dispose()
    agedMap.dispose()
    normalMap.dispose()
  }}
}

// Contrast, saturation, warm highlights and cool shadows. The shader runs
// in linear space after tone mapping, preserving alpha and the output transform.
const grades={
  laut:   [.064,1.08,.032,.047],
  angkasa:[.10,1.11,.022,.075],
  pasar:  [.055,1.09,.053,.019],
  kereta: [.078,1.06,.046,.026],
  ingatan:[.065,1.07,.029,.045],
  kastel: [.080,1.075,.049,.030],
  timbang:[.049,1.045,.028,.021],
  pola:   [.063,1.095,.033,.034],
  pulau:  [.059,1.065,.041,.035]
}
const marker='#include <colorspace_fragment>'
const operation=`
  {
    vec3 rgb = gl_FragColor.rgb;
    vec3 s = clamp(rgb, 0.0, 1.0);
    rgb += (smoothstep(vec3(0.0), vec3(1.0), s) - s) * toyGrade.x;
    float y = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
    rgb = mix(vec3(y), rgb, toyGrade.y);
    float sunlit = smoothstep(0.16, 0.89, y);
    vec3 tint = mix(vec3(-0.48, 0.22, 1.0) * toyGrade.w,
                    vec3(1.0, 0.48, -0.45) * toyGrade.z, sunlit);
    gl_FragColor.rgb = max(rgb * (1.0 + tint), vec3(0.0));
  }
  #include <colorspace_fragment>`

const settings=new WeakMap()
export function grade(material,game){
  const values=grades[game]??grades.pulau
  const previous=settings.get(material)
  if(previous){
    previous.value=values
    return material
  }
  const uniform={value:values}
  settings.set(material,uniform)
  const compile=material.onBeforeCompile
  const cacheKey=material.customProgramCacheKey()
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.uniforms.toyGrade=uniform
    shader.fragmentShader='uniform vec4 toyGrade;\n'+shader.fragmentShader.replace(marker,operation)
  }
  // All worlds share the same program. Only the four uniform values vary.
  material.customProgramCacheKey=()=>cacheKey+'|arkana-grade-1'
  material.needsUpdate=true
  return material
}
