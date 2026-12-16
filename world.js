const outdoors=makeLand()
const keys=new Set(),castCache=new Map(),monCache=new Map()
const view=$('land'),brush=PX.pen(view)
let map,spots=[],path=[],dest,nearest,step,dir=0,lastPaint=0,encounterSteps=0,pet,camX=0,camY=0,drawAgain=true
const delta=[[0,1],[0,-1],[-1,0],[1,0]]
function stop(){
  path=[];dest=null;step=null;keys.clear();drawAgain=true
}
function follower(){drawAgain=true}
function playerFrame(id,d,foot,blink=false){
  const key=[id,d,foot,blink].join('-')
  if(!castCache.has(key))castCache.set(key,traveler(id,d,foot,blink))
  return castCache.get(key)
}
function mini(id,l=1,d=0,stride=0){
  const rank=stage(l),k=[id,rank,d,stride].join('/')
  if(monCache.has(k))return monCache.get(k)
  const c=PX.sheet(28,30),{ctx,r,box,dot,line}=PX.pen(c)
  const [hi,light,mid,dark,deep]=palettes[id],ink='#29233f',m=shapes[id]
  const side=d===2||d===3
  if(d===2){ctx.translate(28,0);ctx.scale(-1,1)}
  for(let sign of [-1,1]){
    const x=14+sign*(side?3:5)+stride*sign*2,y=24+(stride*sign<0?-2:0)
    box(x-3,y,6,5,deep);r(x-2,y+1,4,2,mid)
    const a=14+sign*10,b=19-stride*sign*2
    dot(a,b,3,3,ink);dot(a,b,2,2,light)
    if(rank)for(let j=0;j<rank;j++)line(a,b-2+j*3,a+sign*3,b-6+j*3,deep,2)
  }
  // Native pixel silhouettes with a bevel on each visible side.
  const top=m.point?6:10
  for(let y=top;y<=25;y++){
    const w=m.point?Math.min(10,1+Math.floor((y-top)*.59)):9
    const bevel=y===25?4:y===24?2:y===23?1:0
    const a=w-bevel
    r(14-a,y,a*2+1,1,ink)
    if(y===25||y===top)continue
    r(15-a,y,a*2-1,1,y>=23?dark:mid)
    const rim=Math.max(1,Math.floor(a*(side?.52:.33)))
    r(14+a-rim,y,rim,1,y>=23?deep:dark)
    r(15-a,y,1,1,light)
  }
  if(!m.point){
    const widths={0:[5,8,9,9,9,8,5],3:[1,4,7,9,6,3,1],4:[5,6,7,8,9,7,5],5:[1,4,7,9,8,7,6],6:[5,7,8,9,8,7,5]}[m.n]
    widths.forEach((w,i)=>{
      r(14-w,7+i,2*w+1,1,ink)
      if(i&&i<6)r(15-w,7+i,2*w-1,1,i<3?hi:light)
    })
  }
  if(d!==1){
    for(let x of side?[16,20]:[10,17]){
      r(x,16,2,5,ink);r(x,16,1,1,'white');r(x-1,21,3,1,'#f88778')
    }
    r(side?18:13,21,3,1,ink)
  }else{
    line(13,15,13,20,dark);r(11,17,5,1,light)
  }
  const bud=(x,y,color)=>{dot(x,y,3,3,ink);dot(x,y,2,2,color);r(x-1,y-1,2,1,hi)}
  const leaf=(x,y)=>{line(13,7,x,y,'#21403c',3);line(14,7,x+1,y+1,'#8feb42',2)}
  if(id===0||id===9){leaf(8,3+stride);leaf(18,2-stride)}
  if(id===1||id===3||id===5)for(let sign of [-1,1]){
    let x=14+sign*(id===5?5:8)
    for(let j=0;j<8;j++){r(x-Math.floor(j/2),3+j,1+2*Math.floor(j/2),1,ink);if(j>2)r(x-1,3+j,3,1,light)}
  }
  if(id===2){for(let [x,y] of [[10,6],[18,6],[14,3]])bud(x,y,'#ff9ab8');bud(14,7,'#ffda41')}
  if(id===4){line(13,6,15+stride,1,deep,2);bud(14,6,'#ffad19')}
  if(id===6||id===7){line(9,5,19,5,deep,2);line(14,1,14,9,deep,2);bud(14,5,id===6?'#fff':'#ffdc44')}
  if(id===8){bud(8,6,light);bud(18,3,light)}
  if(rank)for(let a=0;a<rank;a++)r(12+a*3,23,2,2,'#fff695')
  monCache.set(k,c)
  return c
}
function size(){
  const w=innerWidth,h=innerHeight
  const scale=map.room?Math.min(w/238,h/208):Math.max(1,Math.min(w/(s.lead===null?224:169),h/238,Math.max(w/430,h/300)))
  view.width=Math.round(w/scale);view.height=Math.round(h/scale)
  brush.ctx.imageSmoothingEnabled=false
  drawAgain=true
}
function build(){
  initPasses()
  stop()
  if(s.pixel!==1){s.pixel=1;s.room=null;[s.x,s.y]=hubs[s.zone];s.x++}
  const building=outdoors.spots.find(v=>v.kind==='door'&&v.z===s.zone&&v.key===s.room)
  map=s.pass?makePass(s.pass):s.trail?makeTrail(s.zone):building?roomMap(building):outdoors
  if(map===outdoors)syncSluice()
  if(!map.at(s.x,s.y)?.walk){
    s.pass=null;s.trail=null;s.room=null;map=outdoors;[s.x,s.y]=hubs[s.zone];s.x++
  }
  spots=map.spots.filter(v=>{
    if(v.key==='sluice')return !s.sluiceOpen
    if(v.key==='lakePrize')return s.sluiceOpen&&!s.lakePrize
    return v.kind!=='chest'||!s.loot.includes(v.z)
  })
  hud()
  const side=[delta[3],delta[2],delta[0],delta[1]].find(([x,y])=>map.at(s.x+x,s.y+y)?.walk)||[0,1]
  pet=map.trail?{x:s.x,y:s.y+1,dir:1}:{x:s.x+side[0],y:s.y+side[1]}
  size();updateTalk();render(performance.now());syncTrack()
}
function available(v){
  return v.z===s.zone
}
const distance=(x,y,v)=>Math.abs(v.x-x)+Math.abs(v.y-y)
function updateTalk(){
  nearest=s.lead===null?null:spots.filter(v=>available(v)&&distance(s.x,s.y,v)<=1).sort((a,b)=>distance(s.x,s.y,a)-distance(s.x,s.y,b))[0]
  $('talk').hidden=!nearest
  if(nearest)$('talk').textContent=spotName(nearest)+' ▶'
}
// Shortest walkable path, avoiding buildings, river banks, fences and characters.
function plan(x,y,goal=null){
  const {W,all}=map,start=s.y*W+s.x,seen=new Int32Array(all.length).fill(-1),queue=[start]
  let best=start,cost=Infinity
  seen[start]=start
  for(let i=0;i<queue.length;i++){
    const n=queue[i],cell=all[n],c=(cell.x-x)**2+(cell.y-y)**2
    if(c<cost){best=n;cost=c}
    if(!c||goal&&!map.at(x,y)?.walk&&c===1)break
    for(let k of [n+1,n-1,n+W,n-W]){
      if(seen[k]!==-1||all[k]?.z!==s.zone||!all[k]?.walk||Math.abs(all[k].x-cell.x)>1)continue
      seen[k]=n;queue.push(k)
    }
  }
  const list=[]
  for(let i=best;i!==start;i=seen[i])list.unshift(all[i])
  return {list,cost}
}
function route(x,y,v=null){
  if(battle||popup.open||s.lead===null)return
  if(map===outdoors&&map.at(x,y)&&map.at(x,y).z!==s.zone){
    const gate=spots.find(v=>v.kind==='road'&&v.z===s.zone&&v.n===map.at(x,y).z)
    if(gate)route(gate.x,gate.y)
    return
  }
  stop()
  const {list,cost}=plan(x,y,v)
  if(v&&cost>1)return toast('길이 막혀 있어.')
  path=list;dest=v
  if(!path.length){dest=null;if(v)interact(v);else if(nearest&&x===s.x&&y===s.y)interact(nearest)}
}
function changeMap(){
  dir=0;encounterSteps=0;build();persist()
  animate(view,[{opacity:0},{opacity:1}],240)
}
function returnAfterLoss(){
  s.returning=false;s.pass=null;s.trail=null;s.zone=0;s.room=null
  goBack();fx('open')
  s.x=hubs[0][0]+1;s.y=hubs[0][1]
  changeMap()
}
function enterRoom(v,fromPass=false){
  if(v.key==='star'&&!fromPass)return beginPass(5)
  s.room=v.key;s.zone=v.z;s.x=9;s.y=11
  fx('door');changeMap();dir=1
}
function exitRoom(){
  const v=map.room
  s.room=null
  if(v.key==='star')return beginPass(5,true)
  s.x=v.x;s.y=v.y+1
  fx('door');changeMap()
}
function interact(v){
  if(!v||battle||s.lead===null)return
  stop();if(v.kind==='npc')fx('select')
  if(map.pass&&v.key!=='wild')return passAction(v)
  if(v.kind==='door')return enterRoom(v)
  if(v.key==='trail')return openTrail(v.z)
  if(v.key==='sluice')return sluiceIntro()
  if(v.key==='lakePrize')return collectLakePrize()
  if(v.key==='exit')return exitRoom()
  if(v.key==='road')return roadBetween(v.n)
  if(v.key==='leader')return challenge(v.n)
  if(v.key==='store')return bag(true)
  if(v.key==='guide'){
    const target=spots.find(o=>o.z===v.z&&(v.z===3?o.key==='resident':o.key==='road'&&o.n===[1,0,0,0,1][v.z]))
    return box(v.label,'<p>'+['북쪽 꽃길을 따라 새싹 초원으로!','남쪽 숲길을 따라 별빛 마을로!','왼쪽 길을 따라 다리를 건너면 별빛 마을이야.','남쪽 나무 부두 끝에 낚시꾼 나루가 있어. 마을은 북쪽 길에서 오른쪽 다리를 건너면 돼.','남쪽 계단을 내려가면 새싹 초원이야.'][v.z]+'</p>'+primary('seek:'+spots.indexOf(target),v.z===3?'부두로 걷기':target.label)+' '+btn('close','닫기'))
  }
  if(v.key==='chest'){
    if(s.loot.includes(v.z))return
    s.loot.push(v.z);s.coins+=30;s.candy++;s.juice++
    persist();build();fx('loot')
    box('보물상자를 열었어!','<canvas id="prizeBox" width="21" height="16"></canvas><p>별사탕과 열매 주스 1개씩, 30코인을 얻었어.</p>'+primary('bag','가방 확인'))
    return PX.treasure(PX.pen($('prizeBox')),10,14)
  }
  if(v.key==='wild')return encounter(v.n)
  if(v.key==='resident')return resident(v.z)
  if(v.key==='coach'||v.key==='boss')return challengeTrainer(v)
  acts[v.key]?.()
}
function spotName(v){
  if(v.key==='resident'&&v.z===3&&s.jobs[0]===1)return '편지 전하기 · 나루'
  return (done(v)?'✓ ':'')+(v.key==='leader'&&done(v)?gyms[v.n].name+' · 대화':v.label)
}
function directory(){
  if(map.trail)return trailMenu()
  if(map.pass)return box(map.label,'<p>길을 따라 걸어갈 방향을 골라 봐.<br>'+fieldMoves[s.pass-1]+' · '+progressOf(s.pass)+'/2</p>'+primary('followRoad:0','북쪽 · '+passGoal(s.pass)+' 방면')+' '+btn('followRoad:1','남쪽 · '+areas[s.zone]+' 방면'))
  if(s.lead===null)return
  box(map.label||areas[s.zone],'<p class="note">목적지를 고르면 그곳까지 걸어가.</p>'+spots.map((v,i)=>v.z!==s.zone?'':btn('seek:'+i,(v.key==='wild'?art(v.n):'')+'<span>'+spotName(v)+'</span>›','row')).join('')+primary('atlas','탐험 지도'))
}
function atlas(){
  box('탐험 지도','<p class="note">현재 위치 · '+(map.label||areas[s.zone])+'<br>각 지역 입구에서 연결 도로를 따라 걸어가자.</p>'+areas.map((p,i)=>'<div class="row zone mapNote"><canvas width="94" height="59"></canvas><span>'+p+'<small>'+(i?passDirections[i]+' · '+passNames[i]+'<br>'+passHint(i):'회복소 · 상점 · 별빛 리그')+'</small></span></div>').join('')+
    '<div class="row mapNote"><span>별빛 리그<small>'+passDirections[5]+' · '+passNames[5]+'<br>'+passHint(5)+'</small></span></div>'+trailList())
  popup.querySelectorAll('canvas').forEach((c,i)=>{
    let [x,y]=hubs[i];const {ctx}=PX.pen(c)
    ctx.drawImage(outdoors.canvas,x*16-85,y*16-106,188,118,0,0,94,59)
  })
}
function encounter(id){
  encounterSteps=0
  fx('rustle')
  startFight('wild',id)
  animate($('game'),[{opacity:.3},{opacity:1}],260)
}
function faceDir(x,y){return x<s.x?2:x>s.x?3:y<s.y?1:0}
function move(now){
  if(map.trail)return trailMove(now)
  let next
  if(keys.size){
    const d=Array.from(keys).pop(),[x,y]=delta[d]
    dir=d;drawAgain=true
    next=map.at(s.x+x,s.y+y)
    if(map===outdoors&&next?.walk&&next.z!==s.zone){
      stop();return roadBetween(next.z)
    }
    if(!next?.walk){
      const barrier=spots.find(v=>v.kind==='lock'&&v.x===s.x+x&&v.y===s.y+y)
      if(barrier)return interact(barrier)
      const entrance=spots.find(v=>v.kind==='door'&&d===1&&v.x===s.x&&v.y===s.y-1)
      if(entrance)enterRoom(entrance)
      return
    }
  }else if(path.length)next=path.shift()
  else return
  dir=faceDir(next.x,next.y)
  step={x:next.x,y:next.y,start:now,ms:keys.size?152:120}
}
function arrive(){
  const prior={x:s.x,y:s.y,dir:faceDir(step.x,step.y)}
  if(step.push>=0){
    const t=s.trail
    t.undo.push({x:s.x,y:s.y,rocks:t.rocks.slice()})
    if(t.undo.length>64)t.undo.shift()
    t.rocks[step.push]=[step.tx,step.ty]
    fx(map.at(step.tx,step.ty).ch==='*'?'loot':'door');trailHud()
  }
  s.x=step.x;s.y=step.y;pet=prior;step=null;drawAgain=true
  const cell=map.at(s.x,s.y)
  stepSound(cell.tile,(s.x+s.y)%2)
  if(map.trail)return trailArrival(cell)
  if(map===outdoors&&cell.z!==s.zone){s.x=prior.x;s.y=prior.y;return roadBetween(cell.z)}
  updateTalk();persist()
  if(map.pass&&nearest&&distance(s.x,s.y,nearest)===0&&['finish','exit'].includes(nearest.kind))return interact(nearest)
  if(map.room&&s.y===13&&s.x===9)return exitRoom()
  if(dest&&!path.length){
    const v=dest;dest=null
    dir=faceDir(v.x,v.y);return interact(v)
  }
  if(nearest?.kind==='wild'&&distance(s.x,s.y,nearest)===0&&!dest)return encounter(nearest.n)
  if(cell.tile==='tall'&&!dest&&(s.zone||map.pass)){
    encounterSteps++
    if(encounterSteps>=3&&(Math.random()<.26||encounterSteps>=7)){
      const pack=wildGroups[map.pass?Math.min(4,map.pass):s.zone],unknown=pack.filter(i=>!own(i))
      return encounter(shuffled(unknown.length?unknown:pack)[0])
    }
  }
}
function render(now){
  const {ctx,r,dot,box}=brush,w=view.width,h=view.height
  const time=reduce?0:now,cycle=Math.floor(time/180)
  const f=step?Math.min(1,(now-step.start)/step.ms):0
  const ax=Math.round(16*(s.x+(step?f*(step.x-s.x):0)))+8,ay=Math.round(16*(s.y+(step?f*(step.y-s.y):0)))+14
  const first=s.lead===null
  camX=Math.round(map.room?152-w/2:ax-w/2-(first?16:0))
  camY=Math.round(map.room?120-h/2:ay-h*(first?.54:.55))
  r(0,0,w,h,'#202336')
  ctx.save();ctx.translate(-camX,-camY)
  if(!map.room){
    const mw=map.canvas.width,mh=map.canvas.height
    if(camX<0||camY<0||camX+w>mw||camY+h>mh){
      const ox=camX<0?0:mw-64,oy=camY<0?0:mh-64
      for(let i=Math.floor(camX/64)*64;i<camX+w;i+=64)for(let j=Math.floor(camY/64)*64;j<camY+h;j+=64){
        if(i>=0&&j>=0&&i+64<mw&&j+64<mh)continue
        ctx.drawImage(map.canvas,i<0||i+64>=mw?ox:i,j<0||j+64>=mh?oy:j,64,64,i,j,64,64)
      }
    }
  }
  ctx.drawImage(map.canvas,0,0)
  if(map.trail)drawTrail(brush,cycle,f)
  const visible=(x,y)=>x>camX-42&&x<camX+w+42&&y>camY-42&&y<camY+h+42
  for(let [x,y,delay] of map.foam)if(visible(x,y)){
    let n=(cycle+delay)%12
    if(n<8){r(x-n%4,y,3+n%4,1,'#c0fafa');r(x+4,y+1,2,1,'#77e5f7')}
    if(n===1)r(x+1,y-2,1,5,'#f5ffff')
  }
  for(let [x,y] of map.smoke)if(visible(x,y))for(let i=0;i<3;i++){
    const t=(time/135+i*10)%30
    ctx.globalAlpha=.75-t/40
    dot(x+Math.floor(t/6)+Math.round(Math.sin(t/3)),y-Math.floor(t),1+Math.floor(t/8),2+Math.floor(t/12),'#fffbdf')
  }
  ctx.globalAlpha=1
  if(map===outdoors&&(visible(128,1376)||visible(200,1376)))drawSluice(brush,cycle)
  if(map===outdoors){
    for(const [a,b,c] of [[44,66,'#ffd22e'],[55,77,'#fd8dbe'],[46,42,'#85e6ff'],[49,49,'#ff9f56'],[19,79,'#ff88b2'],[86,82,'#fcde43']]){
      const t=time/1200+a,x=16*a+Math.round(19*Math.cos(t)),y=16*b+Math.round(8*Math.sin(t*2))
      if(!visible(x,y))continue
      const open=(cycle+a)%2
      for(const k of [-1,1]){
        dot(x+k*(open?2:1),y-2,open?2:1,2,'#603857')
        dot(x+k*(open?2:1),y-2,open,1,c)
        r(x+k,y,1,1,'#fffbd0')
      }
      r(x,y-2,1,4,'#463051')
    }
  }
  if(!first&&path.length){
    const last=path[path.length-1],x=last.x*16+8,y=last.y*16+8
    for(let j of [-1,1])for(let k of [-1,1]){
      r(x+j*6,y+k*6,2,2,'#fffadd');r(x+j*5,y+k*6,1,1,'#fffadd');r(x+j*6,y+k*5,1,1,'#fffadd')
    }
  }
  const people=[]
  function draw(x,y,img,sz=0,alert=false){
    dot(x,y-1,sz?7:9,3,'#203d4460')
    if(sz)ctx.drawImage(img,x-14,y-sz-28)
    else ctx.drawImage(img,x-13,y-30)
    if(alert){
      let j=y-46+cycle%2
      box(x-5,j,11,13,'#ffffec');r(x-2,j+12,4,2,'#252437');r(x-1,j+12,2,1,'white')
      if(alert==='quest')brush.stamp(x-3,j+2,['.xxxxx.','xx...xx','....xx.','...xx..','..xx...','.......','..xx...','..xx...'],{x:'#2165a4'})
      else {r(x-1,j+2,3,5,'#e44934');r(x,j+7,1,1,'#e44934');r(x-1,j+9,3,2,'#e44934')}
    }
  }
  for(const v of spots){
    let x=v.x*16+8,y=v.y*16+14
    if(!visible(x,y))continue
    if(map.pass)drawPassSpot(v,x,y,cycle)
    if(v.kind==='gate')trailGate(brush,x,y,v.z,cycle)
    if(v.kind==='chest')PX.treasure(brush,x,y)
    if(v.kind==='lakePrize')PX.treasure(brush,x,y)
    if(v.kind==='npc')people.push([x,y,playerFrame(v.person||v.n,0,0,(cycle+v.x)%26===24),0,first&&v.key==='quest'||!first&&!done(v)&&distance(s.x,s.y,v)>1&&(v.key==='resident'?'quest':v.key==='coach'||v.key==='leader'||v.key==='boss')])
    if(v.kind==='wild')people.push([x,y,mini(v.n),3+Math.abs(2-((cycle+v.x)%4))])
    if(v.kind==='exit'){
      r(x-1,y-7,3,5,'#fff7ac');for(let j=0;j<4;j++)r(x-3+j,y-3+j,7-j*2,1,'#fff7ac')
    }
  }
  if(!first){
    let x=Math.round(16*(pet.x+(s.x-pet.x)*f))+8,y=Math.round(16*(pet.y+(s.y-pet.y)*f))+14
    const dx=x-ax,dy=y-ay
    x+=Math.round(dx*.45);y+=Math.round(dy*(dy<0?.82:.56))
    const facing=step?pet.x<s.x?3:pet.x>s.x?2:pet.y<s.y?0:1:pet.dir??0
    const stride=step&&f>.08&&f<.9?((s.x+s.y)%2?1:-1):0
    people.push([x,y,mini(s.lead,level(s.lead),facing,stride),1+(stride?2:0)])
  }
  const walk=step&&f>.12&&f<.85?(s.x+s.y)%2?1:3:0
  people.push([ax,ay,playerFrame(6,dir,walk,cycle%21===19)])
  for(const [x,y,img,sz,alert] of people.sort((a,b)=>a[1]-b[1])){
    draw(x,y,img,sz,alert)
    const cell=map.at(Math.floor(x/16),Math.floor(y/16))
    if(map.pass===4&&cell?.tile==='water'){
      dot(x,y-3,11,4,'#42a7de');r(x-9,y-5,18,2,'#e0ffff')
      r(x-12,y-3,4,1,'white');r(x+9,y-4,4,1,'white')
    }
    if(cell?.tile==='tall'){
      const c=PX.leaves[cell.z]
      for(let a=-7;a<=7;a+=3){
        const height=3+((a+cycle)%3)
        r(x+a,y-height,2,height,c[2]);r(x+a,y-height,1,2,c[4])
      }
    }
  }
  if(!map.room&&!reduce){
    for(let i=0;i<18;i++){
      let x=Math.floor((time/97+i*127)%(w+48))-20,y=Math.floor((time/136+i*77+Math.sin(time/730+i)*7)%(h+32))-13
      if(i%3===0){r(camX+x,camY+y,2,2,'#fff99dc2');r(camX+x-1,camY+y+1,1,1,'#fff9dc')}
      else if((cycle+i)%4<2){r(camX+x,camY+y,2,1,'#fffde5ac')}
    }
  }
  ctx.restore()
}
function frame(now){
  requestAnimationFrame(frame)
  if(battle||popup.open)return
  if(s.lead!==null){
    if(step&&now-step.start>=step.ms)arrive()
    if(!step&&!battle&&!popup.open)move(now)
  }
  if(step||drawAgain||now-lastPaint>120){render(now);lastPaint=now;drawAgain=false}
}
view.onclick=e=>{
  if(s.lead===null||popup.open||battle)return
  const X=e.clientX*view.width/innerWidth+camX,Y=e.clientY*view.height/innerHeight+camY
  const x=Math.floor(X/16),y=Math.floor(Y/16)
  if(map.trail){
    const dx=X-s.x*16-8,dy=Y-s.y*16-8
    if(!step&&s.trail.slide==null)map.tap=Math.abs(dx)>Math.abs(dy)?dx>0?3:2:dy>0?0:1
    return
  }
  const hit=spots.filter(v=>{
    if(!available(v)||v.kind==='road')return false
    const dx=Math.abs(v.x*16+8-X),dy=v.y*16+14-Y
    return dx<=(v.kind==='door'?41:13)&&dy>=-2&&dy<=(v.kind==='door'?66:['npc','gate','finish','lock'].includes(v.kind)?38:21)
  }).sort((a,b)=>b.y-a.y)[0]
  if(hit)route(hit.x,hit.y,hit)
  else if(map.at(x,y)&&x>=0&&x<map.W)route(x,y)
}
const directions={ArrowUp:1,ArrowDown:0,ArrowLeft:2,ArrowRight:3,KeyW:1,KeyS:0,KeyA:2,KeyD:3}
document.addEventListener('keydown',e=>{
  if(popup.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(battle){
    if(!e.repeat&&/^[1-4]$/.test(e.key))answer(+e.key-1)
    return
  }
  if(s.lead===null){
    if(!e.repeat&&/^[1-3]$/.test(e.key))acts.pick([0,4,8][+e.key-1])
    return
  }
  if(e.code in directions){
    e.preventDefault();path=[];dest=null;keys.add(directions[e.code])
  }else if(['Space','KeyE','KeyZ'].includes(e.code)){
    e.preventDefault()
    if(!e.repeat&&nearest)interact(nearest)
  }else if(e.code==='KeyM')atlas()
})
document.addEventListener('keyup',e=>keys.delete(directions[e.code]))
window.addEventListener('blur',stop)
window.addEventListener('resize',()=>{size();if(battle)battleScene();else if(popup.open)render(performance.now())})
$('talk').onclick=()=>interact(nearest)
$('place').onclick=directory
$('goal').onclick=()=>map.pass?nextPassStop():map.trail?trailMenu():quest()
$('atlas').onclick=atlas
$('badges').onclick=record
$('dex').onclick=dex
$('party').onclick=team
$('bag').onclick=()=>bag()
$('settings').onclick=settings
const acts={
  waterGate:sluiceIntro,gatePlay:startSluice,gateTurn:turnSluice,gateUse:trySluice,
  followRoad:i=>walkPass(i===1),roadInfo:passInfo,solvePass,
  retryTrail:()=>openTrail(s.zone,s.trail.floor),
  leaveTrail(){if(map.trail&&map.at(s.x,s.y).ch==='S')leaveTrail()},chop,undoPush,
  stamps:trainerLog,track:findTrainer,accept:acceptJob,complete:completeJob,visit:findResident,safe:()=>openSafe(),keyhole,fish:fishing,pull,book:skillBook,equip,
  close:goBack,team,inspect,record,quest,atlas,bag:()=>bag(),recover,shop:()=>bag(true),buy,use,
  pick(id){
    box(names[id]+'과 함께할까?',art(id,1,'award')+'<p>'+shapes[id].solid+' · 특기 '+skills[id]+'<br><em>'+bonuses[id]+'<br>'+matchup(id)+'</em><br>전용 기술 · '+lessons[id][0]+'<br>레벨 5와 10에 진화해.</p>'+btn('close','다시 고르기')+' '+primary('choose:'+id,'모험 시작'))
  },
  choose(id){
    if(s.lead!==null)return
    recruit(id);persist();goBack();build();fx('cry',id)
    toast('북쪽 길을 따라 새싹 초원으로 가 보자!')
  },
  seek(i){const v=spots[i];goBack();route(v.x,v.y,v)},
  claim(i){if(s.quests.includes(i))return;s.quests.push(i);s.coins+=30;s.candy++;persist();hud();fx('loot');quest()},
  swap(id){
    if(!own(id)?.hp||s.lead===id)return
    s.lead=id;goBack();fx('swap');fx('cry',id,.16)
    if(battle)moves()
    else{persist();hud();follower()}
  },
  coach:()=>startFight('coach'),cave:()=>startFight('cave'),gym:i=>startFight('gym',i),
  music(){music=!music;save('music',music);syncTrack();settings()},
  sound(){toggleEffects();settings()},
  credits(){notice('제작 정보','도형몬 · 별빛 리그의 모험<br>지도와 캐릭터는 픽셀로 직접 그렸어.<br>음악과 효과음은 게임 안에서 연주해.<br><br>글꼴 · 갈무리11 Bold (이민서, OFL 1.1)')},
  reset(){box('새 모험을 시작할까?','<p>현재 기기의 도감, 배지, 성장 기록이 모두 사라져. 되돌릴 수 없어.</p>'+btn('erase','기록 지우기')+' '+primary('close','취소'))},
  erase(){s=fresh();save('dex',[]);persist();goBack();build()}
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button||button.disabled)return
  if(!button.closest('#choices'))fx()
  if(!button.dataset.act)return
  const [action,value]=button.dataset.act.split(':')
  acts[action]?.(Number(value))
})
build()
requestAnimationFrame(frame)
