// Ketukan pada kayu, resonansi logam, tetesan dan desis. Buat hanya saat dipakai.
const seconds={knock:.23,bell:.93,double:.69,water:.64,engine:.48,wind:.78}
export function effect(context,name){
  const duration=seconds[name]
  if(!duration)return
  const rate=context.sampleRate,buffer=context.createBuffer(1,Math.ceil(rate*duration),rate)
  const pcm=buffer.getChannelData(0),tone=(t,f)=>Math.sin(t*2*Math.PI*f)
  let low=0
  for(let i=0;i<pcm.length;i++){
    const t=i/rate,n=Math.random()*2-1
    low=.88*low+.12*n
    let v
    if(name==='knock'||name==='double'){
      const a=name==='double'&&t>=.26?t-.26:t
      v=(.65*tone(a,235)+.36*tone(a,498)+low)*Math.exp(-31*a)
    }else if(name==='bell'){
      v=(.55*tone(t,696)+.27*tone(t,1437)+.1*tone(t,2167))*Math.exp(-6*t)
    }else if(name==='water'){
      const a=t%.16
      v=(.34*tone(a,450+180*Math.floor(t/.16)+2400*a)+3*low*a)*Math.sin(a*Math.PI/.16)
    }else{
      const engine=name==='engine'
      v=Math.sin(Math.PI*t/duration)*(engine?.26*tone(t,68+55*t)+.12*tone(t,154+80*t)+low:1.3*low)
    }
    pcm[i]=.45*v*Math.min(1,t*450,(duration-t)*35)
  }
  return buffer
}
