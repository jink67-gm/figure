// Half-width, height and projected depth in sprite pixels for each growth stage.
const forms=[
 [[33,47,10],[38,42,11],[48,34,13]],
 [[36,40,17],[43,36,17],[51,30,16]],
 [[36,40,17],[29,53,12],[26,64,11]],
 [[36,40,17],[37,52,12],[44,61,13]],
 [[41,61,14],[48,68,13],[53,92,14]],
 [[41,61,14],[42,74,12],[47,85,13]],
 [[41,61,14],[41,76,12],[48,88,13]],
 [[41,61,14],[33,78,10],[39,102,12]],
 [[33,43,13],[32,59,12],[38,85,12]],
 [[38,63,13],[45,72,12],[55,89,12]],
 [[43,23,10],[48,27,10],[53,32,10]],
 [[23,60,10],[25,76,10],[27,91,10]],
 [[45,42,11],[51,51,12],[56,61,13]],
 [[31,52,11],[29,72,11],[30,94,11]]
]
const speciesBase=id=>[2,5,8][id-14]??id
function bodySize(id,rank=0){return forms[speciesBase(id)][rank]}
const places=['새싹 초원','노을 산길','달빛 호수']
const kinds=['1학기 · 각기둥','1학기 · 각뿔','2학기 · 원기둥과 원뿔']
const names=['네모링','세모핀','꽃송이','보라콩','불씨뿔','여우별','눈송뿔','별밤이','버블통','딸기콘','납작악','쑥기린','집게돌','통펭이','비취나비','월광여우','성운문어']
const numbers=['','','','삼','사','오','육']
const shapes=names.map((name,id)=>{
  const n=[4,3,5,6,3,4,5,6,0,0,4,4,4,0,5,4,0][id], point=[4,5,6,7,9,12,15].includes(id)
  const area=n?(point?1:0):2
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
    const surface=q(solid+'의 옆면은 어떤 면일까?',shuffled(['평평한 면','굽은 면','삼각형인 면','옆면이 없다']),'굽은 면','손으로 옆면을 따라 쓸어 본다고 생각해 봐.','옆면은 원의 둘레를 따라 부드럽게 굽어 있어.')
    const high=q(solid+'의 높이는 어디를 잰 길이일까?',shuffled(['밑면의 지름','밑면의 둘레',point?'꼭짓점에서 밑면까지 수직 거리':'두 밑면 사이의 수직 거리',point?'모선의 길이':'밑면의 반지름']),point?'꼭짓점에서 밑면까지 수직 거리':'두 밑면 사이의 수직 거리','높이는 밑면과 직각을 이루도록 재야 해.',point?'꼭짓점에서 밑면에 수직으로 내린 선분의 길이가 높이야.':'평행한 두 밑면 사이의 수직 거리가 높이야.')
    const special=point?q('원뿔의 꼭짓점과 밑면의 원 위의 한 점을 이은 선분은?',shuffled(['지름','반지름','모선','높이']),'모선','옆면 위에 있는 곧은 선분이야.','모선은 꼭짓점과 밑면의 원 위의 한 점을 잇는 선분이야.'):
      q('원기둥의 옆면을 높이를 따라 잘라 펼치면?',shuffled(['원','삼각형','직사각형','오각형']),'직사각형','종이로 만든 둥근 통을 위에서 아래로 곧게 잘라 펼쳐 봐.','직사각형의 두 변은 각각 밑면의 둘레와 원기둥의 높이만큼 길어.')
    const spin=q('어떤 평면도형을 한 변을 축으로 한 바퀴 돌리면 '+solid+'이 될까?',shuffled(['직사각형','직각삼각형','원','정오각형']),point?'직각삼각형':'직사각형',point?'직각을 낀 변 중 하나가 회전축이야.':'두 밑면의 크기가 서로 같아야 해.',point?'직각삼각형에서 직각을 낀 한 변을 축으로 돌리면 원뿔이 돼.':'직사각형의 한 변을 축으로 돌리면 원기둥이 돼.')
    {
      const radius=2+Math.floor(Math.random()*8)
      const width=q(solid+'의 밑면 반지름이 '+radius+' cm라면 지름은?',shuffled([radius,2*radius,2*radius+1,3*radius].map(x=>x+' cm')),2*radius+' cm','원의 중심을 지나는 지름을 생각해 봐.','지름은 반지름의 2배이므로 '+radius+' × 2 = '+2*radius+' (cm)야.')
      const vertex=num(solid+'의 꼭짓점은 모두 몇 개일까?',point?1:0,'끝이 뾰족한 곳을 찾아봐.',point?'원뿔의 꼭짓점은 1개야.':'원기둥에는 꼭짓점이 없어.',point?[0,2,3]:[1,2,3])
      return {identify,circles,surface,high,special,spin,width,vertex}
    }
  }
  const side=num(solid+'의 옆면은 모두 몇 개일까?',n,'밑면의 변 하나마다 옆면 하나가 연결돼 있어.','밑면인 '+base+'의 변이 '+n+'개라서 옆면도 '+n+'개야.')
  const sideShape=q(solid+'의 옆면은 어떤 모양일까?',shuffled(['삼각형','직사각형','오각형','원']),point?'삼각형':'직사각형','파란색 옆면 하나의 변과 각을 살펴봐.',point?'밑면의 한 변과 각뿔의 꼭짓점이 만나 삼각형이 돼.':'이 각기둥의 옆면은 네 각이 모두 직각인 직사각형이야.')
  const f=num(solid+'의 면은 모두 몇 개일까?',faces,'밑면과 옆면을 빠짐없이 더해 봐.','밑면 '+(point?1:2)+'개와 옆면 '+n+'개를 더하면 '+faces+'개야.',[n,n+(point?2:1),n+3])
  const e=num(solid+'의 모서리는 모두 몇 개일까?',edges,'밑면의 모서리와 나머지 모서리를 나누어 세어 봐.',
    '밑면의 모서리 '+(edges-n)+'개에 '+(point?'꼭짓점으로 모이는 ':'두 밑면을 잇는 ')+n+'개를 더하면 '+edges+'개야.',[edges-2,edges+2,point?3*n:2*n])
  const v=num(solid+'의 꼭짓점은 모두 몇 개일까?',vertices,point?'밑면의 꼭짓점에 맨 위의 꼭짓점도 더해 봐.':'두 밑면에 있는 꼭짓점을 모두 세어 봐.',
    point?'밑면에 '+n+'개, 맨 위에 1개가 있어서 모두 '+vertices+'개야.':'각 밑면에 꼭짓점이 '+n+'개씩 있으니 '+n+' × 2 = '+vertices+'개야.')
  {
    const group=point?'각뿔':'각기둥'
    const reverse=q('모서리가 '+edges+'개인 '+group+' 모형을 골라 봐.',shuffled(numbers.slice(3).map(k=>k+group)),solid,
      '밑면의 변 수에 '+(point?'2를':'3을')+' 곱하면 모서리 수가 돼.',
      '밑면의 변은 '+edges+' ÷ '+(point?2:3)+' = '+n+'(개)이므로 '+solid+'이야.')
    return {identify,side,sideShape,f,e,v,reverse}
  }
}

// Orthographic projection. Dashed lines show the edges behind the solid.
function model(el,m,onRotate,focus,rank=0){
  let angle=.38,tilt=.42,start
  const ctx=el.getContext('2d')
  const N=m.n||96
  const [width,height]=bodySize(m.id,rank)
  const ratio=height/width
  const r=Math.min(102/Math.hypot(1,ratio/2),98),h=r*ratio
  const wide=m.id===10
  let flat=false
  function draw(){
    const co=Math.cos(tilt),si=Math.sin(tilt)
    const a=i=>angle+(wide?[-1.25,1.25,Math.PI-1.25,Math.PI+1.25][i]:(i-.5)*Math.PI*2/N)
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
      const ring=wide?[[70,147],[270,147],[270,83],[70,83]]:Array.from({length:N},(_,i)=>[170+94*Math.sin(i*Math.PI*2/N),115-94*Math.cos(i*Math.PI*2/N)])
      path(ring,'#79dfad','#164b63')
      if(m.n)for(const [x,y] of ring){ctx.fillStyle='#164b63';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill()}
      return
    }
    const front=bottom.map((_,i)=>Math.cos(angle+i*2*Math.PI/N)*co+(m.point?r*Math.cos(Math.PI/N)*si/h:0)>0)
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
    if(focus){
      const center=[170,115+h/2*co],right=[170+r,center[1]]
      const lines={
        edge:[bottom[0],top[0]],height:[center,[170,115-h/2*co]],
        radius:[center,right],diameter:[[170-r,center[1]],right],slant:[top[0],right]
      }
      const line=lines[focus]
      if(line)path(line,null,'#be2340')
      const dots=line||bottom.concat(m.point?[top[0]]:top)
      for(const [x,y] of dots){
        ctx.beginPath();ctx.arc(x,y,4,0,2*Math.PI)
        ctx.setLineDash([]);ctx.fillStyle='#ffdf63';ctx.fill()
        ctx.lineWidth=1.6;ctx.strokeStyle='#a32930';ctx.stroke()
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
// Every encounter draws one task per skill. Prefer a different task on the next visit.
function quizDeck(m){
  const bank=questions(m)
  const {n,solid,point,edges,vertices,id}=m
  s.quizHistory??={}
  const history=s.quizHistory[id]??=[[],[],[]]
  function pick(pool,slot,skip=[]){
    const order=history[slot]
    const candidates=shuffled(pool.map((_,i)=>i)).filter(i=>!skip.includes(pool[i]))
    const index=candidates.sort((a,b)=>order.indexOf(a)-order.indexOf(b))[0]
    history[slot]=order.filter(i=>i!==index).concat(index)
    return pool[index]
  }
  function picture(text,options,correct,hint,why,visual){
    return {text,options:shuffled(options),correct,hint,why,visual}
  }
  function measure(text,value,unit,hint,why){
    const options=[value,value+1,value+2,value-1].map(number=>number+unit)
    return {text,options:shuffled(options),correct:value+unit,hint,why}
  }
  const group=n?(point?'각뿔':'각기둥'):''
  const nets=n?numbers.slice(3).map(k=>k+group):['원기둥','원뿔','삼각기둥','사각뿔']
  const pieces=n?(point?n+'개의 삼각형':n+'개의 직사각형'):(point?'부채꼴 한 장':'직사각형 한 장')
  const net=picture('어느 전개도를 접으면 몸통과 같은 입체도형이 될까?',nets,solid,
    '초록색은 밑면, 파란색은 옆면이야. 밑면의 모양과 옆면 수를 확인해 봐.',
    solid+'의 옆면을 펼치면 '+pieces+' 모양이 돼.','net')
  const topView=picture('밑면이 바닥에 놓인 몸통을 위에서 본 바깥 윤곽은?',
    n?['삼각형','사각형','오각형','육각형']:['원','삼각형','직사각형','육각형'],m.base,
    '바로 위에서 수직으로 내려다보고 바깥쪽 선만 따라가 봐.',
    '이 모형을 위에서 보면 가장 바깥쪽 선은 밑면과 같은 '+m.base+' 모양이야.','flat')
  let observe,visual,apply
  if(n){
    const sticks=measure('모서리마다 빨대 1개로 뼈대를 만들면 몇 개가 필요할까?',edges,'개',
      bank.e.hint,bank.e.why)
    const joints=measure('모형 2개의 꼭짓점마다 구슬을 하나씩 꽂으려면 모두 몇 개가 필요할까?',vertices*2,'개',
      '한 모형의 꼭짓점 수를 먼저 구해 봐.',vertices+' × 2 = '+vertices*2+'(개)가 필요해.')
    const change=n-1
    const compare=measure('밑면이 같은 '+(point?'각기둥으로':'각뿔로')+' 바꾸면 꼭짓점은 몇 개 '+(point?'늘어날까?':'줄어들까?'),change,'개',
      '윗부분의 꼭짓점만 비교해 봐.','각기둥 위쪽의 꼭짓점 '+n+'개와 각뿔 꼭짓점 1개의 차이는 '+change+'개야.')
    const other=numbers[n]+(point?'각기둥':'각뿔')
    const match=picture('밑면 모양은 같고 밑면 개수는 다른 도형은?',
      [other,solid,point?'원기둥':'원뿔',numbers[n===6?3:n+1]+(point?'각기둥':'각뿔')],other,
      '밑면이 한 개인지 두 개인지 비교해 봐.',other+'의 밑면도 '+m.base+' 모양이야. 각기둥에는 밑면이 2개, 각뿔에는 1개 있어.','solid')
    sticks.focus=bank.e.focus='edge'
    joints.focus=bank.v.focus='corners'
    bank.reverse.visual='solid'
    observe=[bank.identify,bank.side,bank.f,bank.e,bank.v]
    visual=[net,match,topView,{...bank.sideShape,visual:'flat'}]
    apply=[sticks,joints,compare,bank.reverse]
    if(n===4&&!point){
      apply.push(picture('납작악과 쑥기린의 사각기둥 모형에서 꼭짓점 수의 차이는?',
        ['0개','2개','4개','8개'],'0개','사각기둥의 높이를 바꾸면 꼭짓점이 늘어날까?',
        '길이와 높이가 달라도 두 사각기둥의 꼭짓점은 각각 8개야.'))
    }
  }else{
    const radius=2+Math.floor(Math.random()*8)
    const half=measure('밑면의 지름이 '+2*radius+' cm야. 중심에서 원 위까지의 거리는?',radius,' cm',
      '지름은 중심을 지나고 반지름의 두 배야.',2*radius+' ÷ 2 = '+radius+' (cm)가 반지름이야.')
    const roll=picture('빨간 축을 중심으로 한 바퀴 돌려 몸통을 만들 수 있는 그림은?',
      ['직각삼각형','직사각형','사다리꼴','반원'],point?'직각삼각형':'직사각형',bank.spin.hint,bank.spin.why,'axis')
    const cut=picture('회전축을 따라 모형을 세로로 반으로 자르면 자른 면은?',
      ['삼각형','직사각형','원','오각형'],point?'삼각형':'직사각형',
      '세로로 자를 때 밑면은 지름을 따라 잘려.',
      point?'밑면의 지름과 양쪽 모선이 삼각형을 만들어.':'두 밑면의 지름과 양쪽 높이가 직사각형을 만들어.','flat')
    const stamp=measure(solid+' 3개에 있는 모든 밑면을 한 번씩 찍으면 원은 모두 몇 개일까?',point?3:6,'개',
      '한 모형에 밑면이 몇 개 있는지 살펴봐.',(point?'1':'2')+' × 3 = '+(point?3:6)+'(개)야.')
    half.focus='diameter'
    bank.width.focus='radius'
    bank.high.focus='height'
    if(point)bank.special.focus='slant'
    else bank.special.visual='flat'
    observe=[bank.identify,bank.circles,bank.surface,bank.special,bank.vertex]
    visual=[net,roll,cut,topView]
    const height=radius+3
    const stack=measure(point?
      '높이가 '+height+' cm인 원뿔 두 개의 밑면을 맞붙였어. 두 꼭짓점 사이의 거리는?':
      '높이가 '+height+' cm인 원기둥 3개를 똑바로 쌓으면 전체 높이는?',
      height*(point?2:3),' cm','밑면과 수직인 높이를 더해 봐.',
      height+' × '+(point?2:3)+' = '+height*(point?2:3)+' (cm)야.')
    stack.focus='height'
    apply=[half,stamp,bank.width,bank.high,stack]
  }
  const twin=shuffled(shapes.filter(other=>other.id!==id&&other.solid===solid))[0]
  if(twin){
    const others=shuffled(shapes.filter(other=>other.solid!==solid)).slice(0,3)
    visual.push(picture('몸통이 상대와 같은 종류의 입체도형인 친구는?',
      [twin,...others].map(other=>other.name),twin.name,
      '뿔이나 날개를 빼고 밑면의 모양과 개수, 옆면을 비교해 봐.',
      twin.name+'의 몸통도 '+solid+' 모양이야. 길이나 높이가 달라도 같은 종류가 될 수 있어.','species'))
  }
  const first=pick(observe,0)
  const second=pick(visual,1)
  const skip=[]
  if(n&&first===bank.e)skip.push(apply[0],bank.reverse)
  if(n&&first===bank.v)skip.push(apply[1])
  if(!n&&first===bank.circles)skip.push(apply[1])
  return [first,second,pick(apply,2,skip)]
}

function quizDrawing(option,visual){
  const c=PX.sheet(240,170),g=c.getContext('2d')
  c.className='answerArt'
  c.setAttribute('aria-label',option+(visual==='net'?' 전개도':''))
  if(visual==='species'){
    sprite(c,names.indexOf(option))
    c.style.imageRendering='pixelated'
    return c
  }
  const m=shapes.find(shape=>shape.solid===option)
  if(visual==='solid'){
    c.width=680;c.height=460
    model(c,m)
    c.onkeydown=c.onpointerdown=c.onpointermove=c.onlostpointercapture=null
    return c
  }
  const green='#78dfaa',blue='#81cef3',ink='#164560'
  g.translate(120,85)
  g.lineWidth=3.5
  g.strokeStyle=ink
  g.lineJoin='round'
  function fill(color){
    g.closePath()
    g.fillStyle=color
    g.fill()
    g.stroke()
  }
  function polygon(points,color=blue){
    g.beginPath()
    for(const [x,y] of points)g.lineTo(x,y)
    fill(color)
  }
  const tau=Math.PI*2
  function circle(x,y,r){
    g.beginPath()
    g.arc(x,y,r,0,tau)
    fill(green)
  }
  function ring(n,r,rotation=0,x=0,y=0){
    return Array.from({length:n},(_,i)=>{
      const angle=rotation+tau*i/n
      return [x+r*Math.sin(angle),y-r*Math.cos(angle)]
    })
  }
  if(visual==='axis'){
    if(option==='반원'){
      g.beginPath()
      g.arc(-42,0,65,-Math.PI/2,Math.PI/2)
      fill(blue)
    }else{
      const points=[[-42,-65],[-42,65],[53,65]]
      if(option!=='직각삼각형')points.push([option==='사다리꼴'?7:53,-65])
      polygon(points)
    }
    g.strokeStyle='#bf2739'
    g.lineWidth=6
    g.beginPath();g.moveTo(-42,-80);g.lineTo(-42,80);g.stroke()
  }else if(visual==='flat'){
    if(option==='원')circle(0,0,60)
    else if(option==='직사각형')polygon([[-75,-45],[75,-45],[75,45],[-75,45]],green)
    else polygon(ring(numbers.indexOf(option[0]),66),green)
  }else if(!m.n){
    if(m.point){
      g.beginPath()
      g.moveTo(0,55)
      g.arc(0,55,60,Math.PI,tau)
      fill(blue)
      circle(0,-35,30)
    }else{
      const half=22*Math.PI
      polygon([[-half,-31],[half,-31],[half,31],[-half,31]])
      circle(0,-53,22);circle(0,53,22)
    }
  }else if(m.point){
    const points=ring(m.n,32)
    for(let i=0;i<m.n;i++){
      const angle=tau*(i+.5)/m.n
      polygon([points[i],points[(i+1)%m.n],[78*Math.sin(angle),-78*Math.cos(angle)]])
    }
    polygon(points,green)
  }else{
    const angle=Math.PI/m.n
    const radius=28
    const side=2*radius*Math.sin(angle)
    const left=-side*m.n/2
    for(let i=0;i<m.n;i++){
      const x=left+i*side
      polygon([[x,-23],[x+side,-23],[x+side,23],[x,23]])
    }
    const center=23+radius*Math.cos(angle)
    polygon(ring(m.n,radius,Math.PI-angle,left+side/2,-center),green)
    polygon(ring(m.n,radius,-angle,-left-side/2,center),green)
  }
  return c
}

function fieldPuzzle(title,m,text,choices,action,reply,focus){
  const visual=shapes.some(shape=>shape.solid===choices[0])?'solid':
    choices[0].endsWith('형')||choices[0]==='원'?'flat':null
  const order=shuffled(choices.map((_,i)=>i))
  const canvas=m?'<canvas id="model" width="680" height="460" tabindex="0" aria-label="드래그하거나 방향키로 돌려 봐"></canvas>':''
  box(title,canvas+'<p>'+text+'</p><div class="fieldAnswers">'+
    order.map(i=>btn(action+':'+i,choices[i])).join('')+'</div><p id="'+reply+'"></p>')
  if(m)model($('model'),m,null,focus)
  if(visual)popup.querySelectorAll('.fieldAnswers button').forEach((button,i)=>{
    const drawing=quizDrawing(choices[order[i]],visual)
    drawing.setAttribute('aria-hidden','true')
    button.prepend(drawing)
  })
}

