const places=['새싹 초원','노을 산길','달빛 호수']
const kinds=['1학기 · 각기둥','1학기 · 각뿔','2학기 · 원기둥과 원뿔']
const names=['네모링','세모핀','꽃송이','보라콩','불씨뿔','여우별','눈송뿔','별밤이','버블통','딸기콘']
const numbers=['','','','삼','사','오','육']
const shapes=names.map((name,id)=>{
  const n=[4,3,5,6,3,4,5,6,0,0][id], point=id>=4&&id!==8
  const area=id<4?0:id<8?1:2
  const solid=(n?numbers[n]+'각':'원')+(point?'뿔':'기둥')
  const base=n?numbers[n]+'각형':'원'
  const faces=n?n+(point?1:2):null,edges=n?n*(point?2:3):null,vertices=point?n+1:n*2
  const facts=n?'면 '+faces+'개　모서리 '+edges+'개　꼭짓점 '+vertices+'개':
    point?'밑면 1개　꼭짓점 1개　굽은 옆면':'밑면 2개　꼭짓점 0개　굽은 옆면'
  return {name,id,n,area,point,base,solid,faces,edges,vertices,facts}
})
function shuffled(arr){
  const copy=arr.slice()
  for(let i=copy.length-1;i>0;i--){
    let j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
function questions(m){
  const {name,id,n,base,solid,faces,edges,vertices,point}=m
  const q=(text,options,correct,hint,why)=>({text,options,correct,hint,why})
  const num=(text,count,hint,why,others=[count+1,count-1,count+2])=>
    q(text,shuffled([count,...others].map(v=>v+'개')),count+'개',hint,why)
  const body='<em>'+name+'</em>'
  const identify=q(body+'의 몸통은 어떤 입체도형일까?',
    shuffled(n?[solid,numbers[n]+(point?'각기둥':'각뿔'),numbers[n===6?5:n+1]+(point?'각뿔':'각기둥'),point?'원뿔':'원기둥']:['각기둥','각뿔','원기둥','원뿔']),solid,
    '밑면의 모양과 개수를 보고, 옆면이 어떻게 생겼는지도 살펴봐.',
    '밑면이 '+base+(point?'이고 옆면이 한 꼭짓점에 모이면 ':' 두 개가 서로 평행하고 합동이면 ')+solid+'이야.')
  if(!n){
    const circles=num(solid+'의 밑면은 모두 몇 개일까?',point?1:2,'모형에서 초록색으로 표시한 원을 찾아봐.',
      point?'원뿔의 밑면은 아래쪽의 원 하나야.':'원기둥의 밑면은 서로 평행하고 합동인 두 원이야.',point?[0,2,3]:[0,1,3])
    const surface=q(solid+'의 옆면은 어떤 면일까?',['평평한 면','굽은 면','삼각형인 면','옆면이 없다'],'굽은 면','손으로 옆면을 따라 쓸어 본다고 생각해 봐.','옆면은 원의 둘레를 따라 부드럽게 굽어 있어.')
    const high=q(solid+'의 높이는 어디를 잰 길이일까?',shuffled(['밑면의 지름','밑면의 둘레',point?'꼭짓점에서 밑면까지 수직 거리':'두 밑면 사이의 수직 거리',point?'모선의 길이':'밑면의 반지름']),point?'꼭짓점에서 밑면까지 수직 거리':'두 밑면 사이의 수직 거리','높이는 밑면과 직각을 이루도록 재야 해.',point?'꼭짓점에서 밑면에 수직으로 내린 선분의 길이가 높이야.':'평행한 두 밑면 사이의 수직 거리가 높이야.')
    const special=point?q('원뿔의 꼭짓점과 밑면의 원 위의 한 점을 이은 선분은?',shuffled(['지름','반지름','모선','높이']),'모선','옆면 위에 있는 곧은 선분이야.','모선은 꼭짓점과 밑면의 원 위의 한 점을 잇는 선분이야.'):
      q('원기둥의 옆면을 높이를 따라 잘라 펼치면?',shuffled(['원','삼각형','직사각형','오각형']),'직사각형','종이로 만든 둥근 통을 위에서 아래로 곧게 잘라 펼쳐 봐.','직사각형의 두 변은 각각 밑면의 둘레와 원기둥의 높이만큼 길어.')
    const spin=q('어떤 평면도형을 한 변을 축으로 한 바퀴 돌리면 '+solid+'이 될까?',shuffled(['직사각형','직각삼각형','원','정오각형']),point?'직각삼각형':'직사각형',point?'직각을 낀 변 중 하나가 회전축이야.':'두 밑면의 크기가 서로 같아야 해.',point?'직각삼각형에서 직각을 낀 한 변을 축으로 돌리면 원뿔이 돼.':'직사각형의 한 변을 축으로 돌리면 원기둥이 돼.')
    {
      const radius=2+Math.floor(Math.random()*8)
      const width=q(solid+'의 밑면 반지름이 '+radius+' cm라면 지름은?',shuffled([radius,2*radius,2*radius+1,3*radius].map(x=>x+' cm')),2*radius+' cm','원의 중심을 지나는 지름을 생각해 봐.','지름은 반지름의 2배이므로 '+radius+' × 2 = '+2*radius+' (cm)야.')
      const vertex=num(solid+'의 꼭짓점은 모두 몇 개일까?',point?1:0,'끝이 뾰족한 곳을 찾아봐.',point?'원뿔의 꼭짓점은 1개야.':'원기둥에는 꼭짓점이 없어.',point?[0,2,3]:[1,2,3])
      return [identify,circles,surface,high,special,spin,width,vertex]
    }
  }
  const baseQ=q(body+'의 밑면은 어떤 모양일까?',['삼각형','사각형','오각형','육각형'],base,
    '초록색 밑면을 한 바퀴 따라가며 변을 세어 봐.','밑면의 변이 '+n+'개니까 '+base+'이야. '+name+'의 몸통은 '+solid+'이지!')
  const side=num(solid+'의 옆면은 모두 몇 개일까?',n,'밑면의 변 하나마다 옆면 하나가 연결돼 있어.','밑면인 '+base+'의 변이 '+n+'개라서 옆면도 '+n+'개야.')
  const sideShape=q(solid+'의 옆면은 어떤 모양일까?',shuffled(['삼각형','직사각형','오각형','원']),point?'삼각형':'직사각형','파란색 옆면 하나의 변과 각을 살펴봐.',point?'밑면의 한 변과 각뿔의 꼭짓점이 만나 삼각형이 돼.':'이 각기둥의 옆면은 네 각이 모두 직각인 직사각형이야.')
  const f=num(solid+'의 면은 모두 몇 개일까?',faces,'밑면과 옆면을 빠짐없이 더해 봐.','밑면 '+(point?1:2)+'개와 옆면 '+n+'개를 더하면 '+faces+'개야.',[n,n+(point?2:1),n+3])
  const e=num(solid+'의 모서리는 모두 몇 개일까?',edges,'밑면의 모서리와 나머지 모서리를 나누어 세어 봐.',
    '밑면의 모서리 '+(edges-n)+'개에 '+(point?'꼭짓점으로 모이는 ':'두 밑면을 잇는 ')+n+'개를 더하면 '+edges+'개야.',[edges-2,edges+2,point?3*n:2*n])
  const v=num(solid+'의 꼭짓점은 모두 몇 개일까?',vertices,point?'밑면의 꼭짓점에 맨 위의 꼭짓점도 더해 봐.':'두 밑면에 있는 꼭짓점을 모두 세어 봐.',
    point?'밑면에 '+n+'개, 맨 위에 1개가 있어서 모두 '+vertices+'개야.':'각 밑면에 꼭짓점이 '+n+'개씩 있으니 '+n+' × 2 = '+vertices+'개야.')
  {
    const group=point?'각뿔':'각기둥'
    const reverse=q('모서리가 '+edges+'개인 '+group+'은 무엇일까?',shuffled(numbers.slice(3).map(k=>k+group)),solid,
      '밑면의 변 수에 '+(point?'2를':'3을')+' 곱하면 모서리 수가 돼.',
      '밑면의 변은 '+edges+' ÷ '+(point?2:3)+' = '+n+'(개)이므로 '+solid+'이야.')
    const nets=num(solid+'의 전개도에서 밑면과 옆면을 합치면 모두 몇 개일까?',faces,
      '전개도에서도 면의 수는 그대로야.','옆면 '+n+'개와 밑면 '+(point?1:2)+'개를 더하면 '+faces+'개야.')
    return [baseQ,identify,side,sideShape,f,e,v,reverse,nets]
  }
}

// Orthographic projection. Dashed lines show the edges behind the solid.
function model(el,m,onRotate){
  let angle=.38,tilt=.42,start
  const ctx=el.getContext('2d')
  const N=m.n||96, r=76, h= m.point?124:105
  let flat=false
  function draw(){
    const co=Math.cos(tilt),si=Math.sin(tilt)
    const a=i=>angle+(i-.5)*Math.PI*2/N
    const project=(i,y)=>[170+r*Math.sin(a(i)),115-y*co+r*Math.cos(a(i))*si]
    const bottom=Array.from({length:N},(_,i)=>project(i,-h/2))
    const top=bottom.map((_,i)=>m.point?[170,115-h/2*co]:project(i,h/2))
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,340,230)
    const path=(pts,fill,stroke,dashed=false)=>{
      ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x,y))
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
      if(stroke){ctx.setLineDash(dashed?[4,5]:[]);ctx.strokeStyle=stroke;ctx.lineWidth=dashed?1.5:2.3;ctx.stroke()}
    }
    if(flat){
      const ring=Array.from({length:N},(_,i)=>[170+94*Math.sin(i*Math.PI*2/N),115-94*Math.cos(i*Math.PI*2/N)])
      path(ring,'#79dfad','#164b63')
      if(m.n)for(const [x,y] of ring){ctx.fillStyle='#164b63';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill()}
      return
    }
    const front=bottom.map((_,i)=>Math.cos(a(i)+Math.PI/N)*co+(m.point?r*Math.cos(Math.PI/N)*si/h:0)>0)
    const edge='#164b63'
    for(let i=0;i<N;i++){
      let j=(i+1)%N
      if(front[i]){
        const value=Math.round(64+15*Math.cos(a(i)-.55))
        const fill='hsl(201 88% '+value+'%)'
        path([bottom[i],bottom[j],top[j],top[i]],fill)
        if(!m.n)path([bottom[i],top[i]],null,fill)
      }
    }
    const green='#6dde9d'
    if(!m.point&&si>0)path(top,green)
    if(si<0)path(bottom,green)
    for(let i=0;i<N;i++){
      const j=(i+1)%N,prev=front[(i+N-1)%N]
      if(m.n||front[i]!==prev)path([bottom[i],top[i]],null,edge,!front[i]&&!prev)
      if(m.n||si<0||front[i])path([bottom[i],bottom[j]],null,edge,si>0&&!front[i])
      if(!m.point&&(m.n||si>0||front[i]))path([top[i],top[j]],null,edge,si<0&&!front[i])
    }
    if(!m.n){
      for(let i=0;i<N;i+=4){
        if(si>0&&!front[i])path([bottom[i],bottom[(i+2)%N]],null,edge,true)
        if(si<0&& !m.point&&!front[i])path([top[i],top[(i+2)%N]],null,edge,true)
      }
    }
  }
  if(m.point)tilt=-.48
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY]}
  el.onlostpointercapture=()=>start=null
  const rotate=(x,y)=>{flat=false;angle+=x*.016;tilt=Math.min(1.53,Math.max(-1.53,tilt+y*.015));draw();onRotate?.(Math.cos(angle-.38)<0?1:0,true)}
  el.onpointermove=e=>{if(start){rotate(e.clientX-start[0],e.clientY-start[1]);start=[e.clientX,e.clientY]}}
  el.onkeydown=e=>{const d={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key];if(d){e.preventDefault();rotate(...d)}}
  draw()
  return view=>{
    angle=.38+(view===1?Math.PI:0);tilt=m.point?-.48:.42
    flat=view===2;draw();onRotate?.(view,false)
  }
}
