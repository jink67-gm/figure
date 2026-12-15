// Each pass runs from the lower camp to a northern gate. Two narrow crossings
// separate the three stretches, so neither tap navigation nor diagonals can skip a lock.
const passNames=['','민들레 오솔길','가시나무 숲','붉은 협곡','물안개 해협','은하수 고개']
const fieldMoves=['징검돌 맞추기','나무 베기','바위 깨기','수영','별빛 다리']
const passHome=[0,0,0,0,1,0]
const passGoal=n=>n===5?'별빛 리그':areas[n]
const hasPass=n=>!n||s.opened.includes(n)
const knowsMove=n=>n===1||(n===5?badges()===4:s.won.includes(n-2))
const progressOf=n=>s.crossings[n]||0
function initPasses(){
  if(!s.opened){
    // Preserve earned destinations on saves from before the passes.
    s.opened=[1,2,3,4,5].filter(n=>s.won.includes(n-1)||s.zone===n||n===5&&s.room==='star'&&badges()===4||s.loot.includes(n)||s.jobs[n]===2||s.seals?.includes(n)||n<=4&&s.cleared.includes(n))
    if(s.opened.includes(4)&&!s.opened.includes(1))s.opened.push(1)
  }
  s.crossings??={}
  s.caches??=[]
}
function passHint(n){
  if(hasPass(n))return '개통 완료'
  if(n===5&&badges()<4)return '배지 '+badges()+'/4 · 별빛 다리'
  if(!knowsMove(n))return gyms[n-2].name+' 관장에게 '+fieldMoves[n-1]+' 배우기'
  return passNames[n]+' · '+progressOf(n)+'/2'
}
const passDirections=['별빛 마을','별빛 마을 북쪽','별빛 마을 동쪽','별빛 마을 서쪽','새싹 초원 북쪽','별빛 마을 천문대']
function passInfo(n){
  const info=n?passDirections[n]+' → '+passNames[n]+' → '+passGoal(n):'새싹 초원 남쪽, 노을 산길 서쪽, 달빛 호수 동쪽에서 별빛 마을로 돌아갈 수 있어.'
  box(passGoal(n),'<p>'+info+'</p>'+(n?'<p>'+passHint(n)+'</p>':'')+primary('close','확인'))
}
function roadBetween(z){
  const gate=spots.find(v=>v.kind==='road'&&v.z===s.zone&&v.n===z)
  if(gate)beginPass(Math.max(z,s.zone),z<s.zone)
}
function beginPass(n,back=false){
  if(!back&&!knowsMove(n)&&!hasPass(n))return passInfo(n)
  if(back&&!hasPass(n))return
  goBack()
  s.pass=n;s.returning=back;s.zone=passHome[n];s.room=null;s.trail=null
  if(hasPass(n))s.crossings[n]=2
  const points=passPoints(n)
  const [x,y]=back?points.at(-1):points[0]
  s.x=x;s.y=y+(back?2:0);changeMap();dir=back?0:1
  toast(passNames[n]+(back?' · 남쪽으로 돌아가자!':' · 북쪽으로 가자!'))
}
function endPass(back){
  const n=s.pass,home=passHome[n]
  s.pass=null;s.returning=false
  if(n===5){
    const door=outdoors.spots.find(v=>v.key==='star')
    if(!back)return enterRoom(door,true)
    s.x=door.x;s.y=door.y+1
  }else{
    s.zone=back?home:n
    const gate=outdoors.spots.find(v=>v.kind==='road'&&v.z===s.zone&&v.n===(back?n:home))
    const [cx,cy]=hubs[s.zone]
    s.x=gate.x+2*Math.sign(cx-gate.x);s.y=gate.y+2*Math.sign(cy-gate.y)
  }
  changeMap();fx('open');toast(areas[s.zone]+' 도착!')
}
function walkPass(back){
  goBack()
  const v=spots.find(v=>back?v.key==='backPass':v.key==='cross'||v.key==='summit')
  if(v)route(v.x,v.y,v)
}
function passPoints(n){
  const [a,b,c,d,e,f,g]=[null,[28,16,36,47,22,14,31],[34,48,21,12,40,50,24],[19,42,14,33,49,25,44],[38,19,44,26,14,36,19],[30,12,47,18,42,13,32]][n]
  return [[a,76],[a,70],[b,70],[b,60],[c,60],[c,49],[d,49],[d,39],[e,39],[e,28],[f,28],[f,18],[g,18],[g,12]]
}
function makePass(n){
  const W=64,H=88,z=s.zone,theme=[0,1,1,2,3,4][n],all=[],spots=[],foam=[],rng=PX.rand(999+n)
  const points=passPoints(n),at=(x,y)=>x>=0&&x<W&&y>=0&&y<H?all[y*W+x]:null
  const wet=n===4,stone=n===3||n===5
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    all.push({x,y,z,tile:stone?'rock':wet||n===1&&y>34&&y<57?'water':'wood',walk:false})
  }
  function paint(x,y,tile){Object.assign(at(x,y),{tile,walk:true})}
  const road=[]
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[c,d]=points[j],len=Math.abs(c-a)+Math.abs(d-b)
    for(let k=0;k<len;k++){
      const x=a+Math.sign(c-a)*k,y=b+Math.sign(d-b)*k
      road.push([x,y])
      const narrow=Math.abs(y-55)<3||Math.abs(y-34)<3
      const radius=narrow?0:2
      for(let i=-radius;i<=radius;i++)for(let l=-radius;l<=radius;l++){
        if(y+l===55||y+l===34)continue
        paint(x+i,y+l,wet&&y+l<55&&y+l>34?'water':'lawn')
      }
    }
  }
  for(const [x,y] of road)paint(x,y,wet&&y<55&&y>34?'water':'path')
  const add=(key,label,x,y,kind,i=0)=>spots.push({key,label,x,y,kind,z,n:i})
  // Side clearings hold optional encounters and a cache.
  for(const j of [2,6,10]){
    if(wet&&j===6)continue
    const [a,b]=points[j],dx=a>31?1:-1
    for(let k=2;k<=7;k++)for(let h=-2;h<=2;h++)paint(a+k*dx,b+h,k<=3?'lawn':'tall')
    if(j===2&&!s.caches.includes(n)){
      add('cache','길가의 보물',a+6*dx,b,'cache');at(a+6*dx,b).walk=false
    }
    if(j===10)add('wild',names[wildGroups[Math.min(n,4)][0]],a+6*dx,b,'wild',wildGroups[Math.min(n,4)][0])
  }
  const locks=[[points[4][0],55],[points[8][0],34]]
  locks.forEach(([x,y],i)=>{
    const locked=i>=progressOf(n)
    if(n===1||n===5){
      for(let h=0;h<4;h++)for(let u=0;u<W;u++){
        const bridge=u===x&&!locked
        Object.assign(at(u,y-h),{walk:bridge,tile:bridge?'bridgeV':n===1?'water':'sky'})
      }
    }else Object.assign(at(x,y),{walk:!locked,tile:wet?'water':'path'})
    if(locked)add('cross',fieldMoves[n-1]+' '+(i+1)+'/2',x,y,'lock',i)
    else if(!wet)at(x,y).tile=n===1||n===5?'bridgeV':'path'
  })
  paint(points[0][0],77,'path')
  const [X,Y]=points.at(-1)
  paint(X,Y,'path');add('summit',passGoal(n)+' 도착',X,Y,'finish')
  add('backPass',areas[z]+' 돌아가기',points[0][0],77,'exit')
  const canvas=PX.sheet(W*16,H*16),p=PX.pen(canvas)
  const trees=[0,1,2].map(i=>PX.tree(theme,i))
  for(const {x,y,tile:t,walk} of all){
    const X=x*16,Y=y*16
    const sides=k=>[at(x-1,y),at(x,y-1),at(x+1,y),at(x,y+1)].map(q=>q?.tile!==k)
    if(t==='sky'){
      p.r(X,Y,16,16,['#32285b','#282952','#29234d','#3c3069'][y%4])
      if(!rng(3)){const a=X+2+rng(12),b=Y+2+rng(12);p.r(a,b-2,1,5,'#fffad8');p.r(a-2,b,5,1,'#e5a9ff')}
      continue
    }
    if(t==='water'){
      PX.water(p,X,Y,theme,rng,sides(t))
      if(!rng(8))foam.push([X+4,Y+9,rng(14)])
      if(!walk&&wet&&y>34&&y<55){p.r(X,Y,16,16,'#14267188');if(!rng(5))PX.rock(p,X+8,Y+14,4)}
      continue
    }
    PX.ground(p,X,Y,theme,rng)
    if(t==='path')PX.pathTile(p,X,Y,theme,rng,sides(t))
    if(t==='tall')PX.tall(p,X,Y,theme)
    if(t==='wood')p.r(X,Y,16,16,PX.leaves[theme][1])
    if(t==='lawn'&&!rng(4))PX.flower(p,X+7,Y+9,['#fff092','#ff8e96','#fff'][rng(3)])
    if(t==='bridgeV'){
      if(n===1){
        PX.water(p,X,Y,theme,rng,[false,false,false,false])
        p.dot(X+8,Y+9,8,6,'#494669');p.dot(X+8,Y+7,7,5,'#ffe197');p.dot(X+7,Y+6,5,3,'#fff7cc')
      }else{
        p.box(X,Y,16,16,'#9456e7','#ffc863');p.r(X+2,Y+1,12,2,'#fff4c9')
        gem(p,X+8,Y+8,'#fff39a')
      }
    }
    if(t==='rock')p.r(X,Y,16,16,n===5?'#4b447e':'#8b4e47')
  }
  for(const {x,y,tile:t} of all){
    const X=x*16,Y=y*16
    if(t==='wood'){
      if(at(x,y-1)?.walk)PX.bush(p,X+8,Y+14,theme)
      else if(x%2===0||at(x-1,y)?.walk||at(x+1,y)?.walk)p.ctx.drawImage(trees[rng(3)],X-10,Y-23)
    }
    if(t==='rock'){
      if([at(x-1,y),at(x+1,y),at(x,y-1),at(x,y+1)].some(v=>v?.walk)||!rng(6)){
        PX.rock(p,X+8,Y+14,theme)
      }else{
        const shade=n===5?'#383765':'#743e42'
        p.dot(X+7,Y+7,9,7,shade);p.dot(X+8,Y+5,8,6,n===5?'#524987':'#a45747')
        p.r(X+3,Y+1,7,2,n===5?'#7562a1':'#cc805f')
        if(!rng(18))gem(p,X+7,Y+5,n===5?'#92eaff':'#ffad53')
      }
    }
  }
  for(let j=1;j<points.length-1;j++){
    const [x,y]=points[j],[u,v]=points[j+1]
    if(wet&&y<55&&y>34)continue
    const [a,b]=s.returning?points[j-1]:[u,v]
    PX.sign(p,(x+1)*16+8,(y+1)*16+13,b>y?2:b<y?0:a>x?1:3)
  }
  return {W,H,at,all,spots,canvas,tree:trees[0],foam,smoke:[],grass:[],pass:n,label:passNames[n]}
}

function passHud(){
  if(s.returning){$('goal').textContent='◆ '+areas[s.zone]+' · 남쪽 길 안내 ›';return}
  const i=progressOf(s.pass)
  $('goal').textContent='◆ '+(i<2?fieldMoves[s.pass-1]+' '+i+'/2':passGoal(s.pass))+' · 길 안내 ›'
}
function nextPassStop(){
  walkPass(s.returning)
}
const riddles=[null,
  [['삼각기둥의 밑면과 같은 발판을 골라 줘.','삼각형','사각형','육각형'],['오각기둥의 옆면 수만큼 돌을 놓자.','5개','6개','7개']],
  [['사각기둥의 꼭짓점 수만큼 가지를 자르자.','8개','4개','12개'],['삼각뿔의 모서리 수만큼 덩굴을 자르자.','6개','4개','9개']],
  [['오각뿔의 면 수만큼 바위를 두드려!','6번','5번','10번'],['육각기둥의 모서리 수와 같은 금을 찾아 봐.','18개','12개','8개']],
  [['원기둥의 밑면과 같은 모양의 튜브를 골라 줘.','원','삼각형','직사각형'],['밑면이 하나이고 옆면이 굽은 부표를 잡아!','원뿔','원기둥','삼각뿔']],
  [['밑면이 육각형이고 옆면이 삼각형인 돌을 놓자.','육각뿔','육각기둥','삼각기둥'],['면이 7개이고 꼭짓점이 10개인 마지막 다리 조각은?','오각기둥','육각뿔','오각뿔']]
]
function crossPass(v){
  const n=s.pass
  if(!knowsMove(n))return passInfo(n)
  const [q,...answers]=riddles[n][v.n]
  map.test=v
  box(fieldMoves[n-1]+' · '+(v.n+1)+'/2',art(s.lead,level(s.lead),'award')+
    '<p>'+nick(s.lead)+'와 함께 길을 열자!<br>'+q+'</p>'+shuffled([0,1,2]).map(j=>btn('solvePass:'+j,answers[j])).join(' ')+'<p id="passReply"></p>')
}
function solvePass(j){
  const v=map.test,n=s.pass
  if(!v||v.n!==progressOf(n)||!knowsMove(n))return
  if(j){$('passReply').textContent='아직 길이 막혀 있어. 다시 생각해 봐!';return}
  const X=v.x*16+8-camX,Y=v.y*16+8-camY
  goBack();s.crossings[n]=v.n+1;changeMap()
  fx('special',s.lead)
  toast(nick(s.lead)+'의 '+fieldMoves[n-1]+'! '+(n===4&&!v.n?'밝은 물길을 따라 헤엄치자!':'길이 열렸어!'))
  if(!reduce&&(n===2||n===3)){
    const c=PX.sheet(40,44),p=PX.pen(c),scale=innerWidth/view.width
    if(n===2)p.ctx.drawImage(map.tree,2,0)
    else{PX.rock(p,14,42,2);PX.rock(p,26,42,2);PX.rock(p,20,34,2)}
    p.line(4,42,34,14,'#ffdf44',3);p.line(5,42,35,14,'white',2)
    c.style.cssText='position:fixed;pointer-events:none;image-rendering:pixelated;transform-origin:bottom center;width:'+40*scale+'px;left:'+(X-20)*scale+'px;top:'+(Y-37)*innerHeight/view.height+'px'
    document.body.append(c)
    c.animate([{transform:'rotate(0)'},{transform:n===2?'rotate(79deg)':'translateY(-25px) scale(.5)',opacity:0}],{duration:530}).onfinish=()=>c.remove()
  }
  if(!reduce)for(let i=0;i<14;i++){
    const el=document.createElement('i'),angle=i*2*Math.PI/14
    el.className='bolt'
    el.style.cssText='left:'+X*innerWidth/view.width+'px;top:'+Y*innerHeight/view.height+'px;background:'+['','#ffce54','#82e948','#f89a4d','#62edff','#ffe689'][n]
    document.body.append(el)
    el.animate([{transform:'scale(.4)'},{transform:'translate('+Math.cos(angle)*90+'px,'+Math.sin(angle)*80+'px) rotate(180deg)',opacity:0}],{duration:530}).onfinish=()=>el.remove()
  }
}
function passAction(v){
  if(v.key==='cross')return crossPass(v)
  if(v.key==='backPass')return endPass(true)
  if(v.key==='cache'){
    if(s.caches.includes(s.pass))return
    s.caches.push(s.pass);s.juice++;s.coins+=20;changeMap();fx('loot');toast('보물 발견! 열매 주스 1개와 20코인')
    return
  }
  if(v.key==='summit'){
    const n=s.pass
    if(progressOf(n)<2)return
    if(!hasPass(n))s.opened.push(n)
    endPass(false)
  }
}
function drawPassSpot(v,x,y,cycle){
  const {r,dot,box,ctx}=brush,n=s.pass
  if(v.kind==='cache')PX.treasure(brush,x,y)
  if(v.kind==='finish')trailGate(brush,x,y,n===5?4:n,cycle)
  if(v.kind!=='lock')return
  if(n===2)ctx.drawImage(map.tree,x-18,y-39)
  else if(n===3){PX.rock(brush,x-5,y,2);PX.rock(brush,x+6,y,2);PX.rock(brush,x,y-8,2)}
  else if(n===4){dot(x,y-6,9,5,'#283452');dot(x,y-7,8,4,'#ff5944');dot(x,y-7,4,2,'#6fe5ff');r(x-1,y-11,3,3,'white')}
  else gem(brush,x,y-7,n===5?'#ffa4ff':'#ffdf54')
  const a=y-(n===2?52:n===3?37:29)+cycle%3
  box(x-5,a,11,13,'#fffbd1');r(x-1,a+2,3,5,'#dd4429');r(x-1,a+8,3,2,'#dd4429')
}
function passLesson(i){
  return '<p>'+gyms[i].name+' 관장에게 <em>'+fieldMoves[i+1]+'</em> 기술을 배웠어!<br>어떤 친구와도 '+passNames[i+2]+'에서 쓸 수 있어.</p>'+btn('roadInfo:'+(i+2),passGoal(i+2)+' 가는 길')
}
