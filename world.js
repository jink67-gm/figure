const outdoors=makeLand()
const keys=new Set(),castCache=new Map()
const view=$('land'),brush=PX.pen(view)
let map,spots=[],nearest,step,dir=0,lastPaint=0,camX=0,camY=0,drawAgain=true
const delta=[[0,1],[0,-1],[-1,0],[1,0]]
let repeatAfter=0
function stop(){
  repeatAfter=0
  step=null;keys.clear();drawAgain=true
}
function playerFrame(id,d,foot,blink=false){
  const key=[id,d,foot,blink].join('-')
  if(!castCache.has(key))castCache.set(key,traveler(id,d,foot,blink))
  return castCache.get(key)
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
function changeMap(){
  dir=0;build();persist()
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
  if(map.pass)return passAction(v)
  if(v.kind==='door')return enterRoom(v)
  if(v.key==='trail')return openTrail(v.z)
  if(v.key==='sluice')return sluiceIntro()
  if(v.key==='lakePrize')return collectLakePrize()
  if(v.key==='exit')return exitRoom()
  if(v.key==='road')return roadBetween(v.n)
  if(v.key==='leader')return challenge(v.n)
  if(v.key==='store')return bag(true)
  if(v.key==='guide'){
    return box(v.label,'<p>'+['북쪽 꽃길을 따라 새싹 초원으로!','남쪽 숲길을 따라 별빛 마을로!','왼쪽 길을 따라 다리를 건너면 별빛 마을이야.','남쪽 나무 부두 끝에 낚시꾼 나루가 있어. 마을은 북쪽 길에서 오른쪽 다리를 건너면 돼.','남쪽 계단을 내려가면 새싹 초원이야.'][v.z]+'</p>'+primary('close','확인'))
  }
  if(v.key==='chest'){
    if(s.loot.includes(v.z))return
    s.loot.push(v.z);s.coins+=30;s.items.nova++;s.items.juice++
    persist();build();fx('loot')
    box('보물상자를 열었어!','<canvas id="prizeBox" width="21" height="16"></canvas><p>별빛 포획구와 열매 주스 1개씩, 30코인을 얻었어.</p>'+primary('bag','가방 확인'))
    return PX.treasure(PX.pen($('prizeBox')),10,14)
  }
  if(v.key==='resident')return resident(v.z)
  if(v.key==='coach'||v.key==='boss')return challengeTrainer(v)
  acts[v.key]?.()
}
function spotName(v){
  if(v.key==='resident'&&v.z===3&&s.jobs[0]===1)return '편지 전하기 · 나루'
  return (done(v)?'✓ ':'')+(v.key==='leader'&&done(v)?gyms[v.n].name+' · 대화':v.label)
}
function atlas(){
  if(map.trail)return trailMenu()
  const here=map.label||areas[s.zone]
  const z=s.pass||s.zone
  const tips=['↑ 새싹 초원　← 달빛 호수　→ 노을 산길','↑ 수정 봉우리　↓ 별빛 마을','← 별빛 마을','→ 별빛 마을　↓ 나루의 부두','↓ 새싹 초원']
  const hint=map.pass?'↑ '+passGoal(z)+'　↓ '+areas[s.zone]:map.room?'↓ 출구':tips[z]
  box(here,(s.warp?primary('regionMap','✦ 별문 이동'):'')+'<canvas id="areaPlan" aria-label="현재 위치와 주변 지도"></canvas>'+
    '<div class="legend"><span>● 내 위치</span><span>◆ 주요 장소</span></div>'+
    '<p>'+hint+'</p>'+(s.warp?'':btn('regionMap','전체 지도')))
  const c=$('areaPlan')
  const [cx,cy]=hubs[s.zone]
  const origin=(center,position)=>Math.max(0,Math.min(position-3,Math.max(center-14,position-26)))
  let bounds=[origin(cx,s.x),origin(cy,s.y),30,30]
  if(map.pass)bounds=[5,9,54,72]
  if(map.room)bounds=[0,0,map.W,map.H]
  const [left,top,width,height]=bounds
  c.width=width*8
  c.height=height*8
  const p=PX.pen(c)
  p.ctx.drawImage(map.canvas,left*16,top*16,width*16,height*16,0,0,c.width,c.height)
  for(const v of spots){
    if(!available(v)||!['gate','door','finish','lock','sluice','exit','npc'].includes(v.kind))continue
    const x=(v.x-left)*8+4,y=(v.y-top)*8+4
    for(let i=-5;i<=5;i++)p.r(x-5+Math.abs(i),y+i,11-2*Math.abs(i),1,'#392342')
    for(let i=-3;i<=3;i++)p.r(x-3+Math.abs(i),y+i,7-2*Math.abs(i),1,'#ffdc45')
  }
  const x=(s.x-left)*8+4,y=(s.y-top)*8+4
  p.dot(x,y,7,7,'#33253c')
  p.dot(x,y,6,6,'white')
  p.dot(x,y,4,4,'#ff4336')
}
function warpMission(){
  if(s.warp)return '✦ 별문 이동 · 개통한 목적지를 눌러 봐!'
  if(badges()<2)return '별문 이동 · 배지 2개부터 도전'
  return '별문 이동 · '+['별빛 마을 가온의 편지 받기','달빛 호수 나루에게 편지 전하기','달빛 호수 나루의 별문 시험'][s.jobs[0]]
}
function warpTo(i){
  if(i===5&&s.warp&&!battle&&!s.trail&&s.lead!==null&&hasPass(5)&&badges()===4){
    s.pass=null;s.returning=false;goBack()
    return enterRoom(outdoors.spots.find(v=>v.key==='star'),true)
  }
  if(!s.warp||battle||s.trail||s.lead===null||!Number.isInteger(i)||!hubs[i]||!hasPass(i))return
  const [x,y]=hubs[i]
  if(!outdoors.at(x+1,y)?.walk||outdoors.at(x+1,y).z!==i)return
  goBack();s.zone=i;s.x=x+1;s.y=y;s.pass=null;s.returning=false;s.room=null
  changeMap();fx('open');toast('✦ '+areas[i]+' 도착!')
}
function regionMap(){
  const nodes=areas.map((name,i)=>{
    const here=i===s.zone&&!map.pass&&!s.room
    const ready=s.warp&&hasPass(i)&&!here&&!s.trail
    const label=name+'<small>'+(here?'현재 위치':ready?'✦ 이동':hasPass(i)?'방문 완료':knowsMove(i)?'도전 가능':'잠김')+'</small>'
    return ready?btn('warpTo:'+i,label,'region primary'):'<div class="region '+(here?'here':'')+'">'+label+'</div>'
  })
  const n=map.pass||[1,2,3,4,5].find(i=>!hasPass(i))
  const clue=n?'<p>'+passDirections[n]+' → '+passGoal(n)+'<br>'+passHint(n)+'</p>':''
  const league=s.warp&&hasPass(5)&&badges()===4&&s.room!=='star'?primary('warpTo:5','✦ 별빛 리그'):''
  box('전체 지도','<div class="regions">'+nodes.join('')+'</div>'+league+'<p>'+warpMission()+'</p>'+clue+btn('atlas','내 위치')+' '+btn('secretMap','비밀 탐험로'))
}
function showLocation(v){
  const dx=v.x-s.x,dy=v.y-s.y
  const direction=[dy?(dy<0?'북쪽 ':'남쪽 ')+Math.abs(dy)+'칸':'',dx?(dx<0?'서쪽 ':'동쪽 ')+Math.abs(dx)+'칸':''].filter(Boolean)
  box(v.label,'<p>'+areas[s.zone]+' · '+(direction.join(' · ')||'바로 여기')+'</p>'+btn('atlas','내 위치'))
}
const guideSteps=[
  ['team','내 도형몬','선두로 정한 친구가 배틀에 먼저 나가. 얼굴을 누르면 성장 기록을 볼 수 있어.'],
  ['skills','기술 수첩','친구를 고르고 배운 기술을 눌러 봐. 배틀에서 쓸 첫 기술을 바꿀 수 있어.'],
  ['bag','가방','약으로 체력과 상태이상을 회복해. 포획구는 야생 대결에서 써.'],
  ['atlas','탐험 지도','현재 위치와 주변을 살펴봐. 길을 따라 직접 걸어서 다음 마을로 가자!']
]
function guideTip(){
  const tip=$('guideTip')
  tip.hidden=!s.guide||s.lead===null
  $('settings').classList.toggle('guideGlow',!tip.hidden)
  if(!tip.hidden)tip.innerHTML='오른쪽 위 메뉴를 눌러 봐! ↗ '+btn('skipGuide','건너뛰기','skipGuide')
}
function startGuide(){
  goBack()
  s.guide=[]
  persist()
  guideTip()
  $('settings').focus({preventScroll:true})
}
function endGuide(){
  delete s.guide
  persist()
  guideTip()
  goBack()
  toast('방향키나 화면의 화살표로 걸어 봐!')
}
function skillsMenu(){
  box('기술 수첩',(s.warp&&!s.trail?primary('regionMap','✦ 별문 이동'):'')+'<p class="note">기술을 확인할 도형몬을 골라 봐.</p>'+partyOrder().map(id=>
    btn('book:'+id,art(id,level(id))+'<span>'+nick(id)+'<small>'+lesson(id,equipped(id)).name+'</small></span><em>보기 ›</em>','row')).join(''))
}
function fieldMenu(){
  if(s.lead===null)return settings()
  const pics=[art(s.lead,level(s.lead)),icon('book'),'<i class="bagPic"></i>',icon('pin')]
  const guide=s.guide
  const next=guide&&guideSteps.find(([key])=>!guide.includes(key))
  const prompt=next?'<p class="guideText">'+guide.length+'/4　「'+next[1]+'」을 열어 봐!</p>':''
  const cards=guideSteps.map(([key,label],i)=>{
    const done=guide?.includes(key)
    return btn('panel:'+i,pics[i]+'<span>'+(done?'✓ ':'')+label+'</span>','btn menuCard'+(key===next?.[0]?' primary':done?' visited':''))
  }).join('')
  box('모험 메뉴',prompt+'<div class="fieldMenu">'+cards+'</div>'+
    (guide?btn('skipGuide','안내 건너뛰기','skipGuide'):'')+
    '<div class="fieldMenu extras">'+btn('quest','모험 일지')+btn('record','배지 '+badges()+'/4')+
    btn('saveList','게임 저장')+btn('loadList','불러오기')+
    btn('settings','설정 · 도움말')+btn('titleScreen','시작 화면')+'</div>'+btn('duel','우리 반 결투','btn primary duelWide'))
}
function openPanel(i){
  const [key,,help]=guideSteps[i]
  acts[key]()
  let message=''
  if(s.guide){
    if(!s.guide.includes(key))s.guide.push(key)
    const count=s.guide.length
    const done=count===guideSteps.length
    if(done){delete s.guide;guideTip();fx('loot')}
    persist()
    message='<p class="guideText">'+count+'/4　'+help+'</p>'
    if(done)message+=primary('close','안내 완료 · 모험하기')
  }
  $('title').insertAdjacentHTML('afterend','<div class="panelNav">'+btn('fieldMenu','‹ 메뉴','menuBack')+message+'</div>')
  $('close').onclick=()=>s.guide?fieldMenu():goBack()
  popup.scrollTop=0
}
const grassEncounterRate=.18
function checkGrassEncounter(cell){
  if(cell.tile!=='tall')return false
  const region=map.pass?Math.min(4,map.pass):s.zone
  const pack=wildGroups[region]
  if(!pack.length)return false
  if(s.quietSteps>0){
    s.quietSteps--
    return false
  }
  if(Math.random()>=grassEncounterRate)return false
  const unseen=pack.filter(id=>!own(id))
  encounter(readyRare()??shuffled(unseen.length?unseen:pack)[0])
  return true
}
function encounter(id){
  s.quietSteps=3
  fx('rustle')
  startFight('wild',id)
  animate($('game'),[{opacity:.3},{opacity:1}],260)
  animate($('subject'),[
    {translate:'0 35%',scale:.55,opacity:0},
    {translate:'0 -12%',scale:1.05,opacity:1,offset:.65},
    {translate:'0 0',scale:1}
  ],440)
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
  }else return
  dir=faceDir(next.x,next.y)
  step={x:next.x,y:next.y,start:now,ms:152}
}
function arrive(){
  const prior={x:s.x,y:s.y}
  if(step.push>=0){
    const t=s.trail
    t.undo.push({x:s.x,y:s.y,rocks:t.rocks.slice()})
    if(t.undo.length>64)t.undo.shift()
    t.rocks[step.push]=[step.tx,step.ty]
    fx(map.at(step.tx,step.ty).ch==='*'?'loot':'door');trailHud()
  }
  s.x=step.x;s.y=step.y;step=null;drawAgain=true
  const cell=map.at(s.x,s.y)
  stepSound(cell.tile,(s.x+s.y)%2)
  if(map.trail)return trailArrival(cell)
  if(map===outdoors&&cell.z!==s.zone){s.x=prior.x;s.y=prior.y;return roadBetween(cell.z)}
  if(checkGrassEncounter(cell))return
  updateTalk();persist()
  if(map.pass&&nearest&&distance(s.x,s.y,nearest)===0&&['finish','exit'].includes(nearest.kind))return interact(nearest)
  if(map.room&&s.y===13&&s.x===9)return exitRoom()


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

  const people=[]
  function draw(x,y,img,sz=0,alert=false){
    dot(x,y-1,sz?7:9,3,'#203d4460')
    if(sz)ctx.drawImage(img,x-img.width/2,y-sz-img.height+3)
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
    if(v.kind==='npc')people.push([x,y,playerFrame(v.person||v.n,first&&v.key==='quest'?3:0,0,(cycle+v.x)%26===24),0,first&&v.key==='quest'||!first&&!done(v)&&distance(s.x,s.y,v)>1&&(v.key==='resident'?'quest':v.key==='coach'||v.key==='leader'||v.key==='boss')])
    if(v.kind==='exit'){
      r(x-1,y-7,3,5,'#fff7ac');for(let j=0;j<4;j++)r(x-3+j,y-3+j,7-j*2,1,'#fff7ac')
    }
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
  if(battle||popup.open||!$('opening').hidden)return
  if(s.lead!==null){
    if(step&&now-step.start>=step.ms)arrive()
    if(!step&&!battle&&!popup.open&&(now>=repeatAfter||s.trail?.slide!=null))move(now)
  }
  if(step||drawAgain||now-lastPaint>120){render(now);lastPaint=now;drawAgain=false}
}
// Movement lasts only while a direction is held. A short press starts one tile.
for(const button of document.querySelectorAll('#pad button')){
  const direction=Number(button.dataset.dir)
  button.onpointerdown=e=>{
    if(battle||popup.open||s.lead===null||!$('opening').hidden)return
    button.setPointerCapture(e.pointerId)
    keys.add(direction)
    const now=performance.now()
    repeatAfter=now+290
    if(!step)move(now)
  }
  button.onlostpointercapture=button.onpointercancel=button.onpointerup=()=>keys.delete(direction)
  button.onclick=e=>{
    if(e.detail===0&&!step&&!battle&&!popup.open){
      keys.add(direction)
      move(performance.now())
      keys.delete(direction)
    }
  }
}
view.onclick=e=>{
  if(s.lead===null||popup.open||battle||step||!nearest)return
  const x=e.clientX*view.width/innerWidth+camX
  const y=e.clientY*view.height/innerHeight+camY
  const v=spots.find(o=>available(o)&&distance(s.x,s.y,o)<=1&&
    Math.abs(o.x*16+8-x)<14&&o.y*16+16-y>=0&&o.y*16+16-y<36)
  if(v)interact(v)
}
const directions={ArrowUp:1,ArrowDown:0,ArrowLeft:2,ArrowRight:3,KeyW:1,KeyS:0,KeyA:2,KeyD:3}
document.addEventListener('keydown',e=>{
  if(popup.open||!$('opening').hidden||e.altKey||e.ctrlKey||e.metaKey)return
  if(battle){
    if(!e.repeat&&/^[1-4]$/.test(e.key))answer(+e.key-1)
    return
  }
  if(s.lead===null){
    if($('storyBox'))return
    if(!e.repeat&&/^[1-3]$/.test(e.key))acts.pick([0,4,8][+e.key-1])
    return
  }
  if(e.code in directions){
    e.preventDefault()
    repeatAfter=0
    keys.add(directions[e.code])
    if(!step&&!e.repeat)move(performance.now())
  }else if(['Space','KeyE','KeyZ'].includes(e.code)){
    e.preventDefault()
    if(!e.repeat&&nearest)interact(nearest)
  }else if(e.code==='KeyM')openPanel(3)
  else if(e.code==='Escape')fieldMenu()
})
document.addEventListener('keyup',e=>keys.delete(directions[e.code]))
window.addEventListener('blur',stop)
window.addEventListener('resize',()=>{size();if(battle)battleScene();else if(popup.open)render(performance.now())})
$('talk').onclick=()=>interact(nearest)
$('goal').onclick=trailMenu
$('settings').onclick=fieldMenu
const acts={
  ...openingActions,fieldMenu,panel:openPanel,skills:skillsMenu,tutorial:startGuide,skipGuide:endGuide,
  manageTeam,moveUp:id=>moveFriend(id,-1),moveDown:id=>moveFriend(id,1),
  askRelease:id=>releaseFriend(id),release:id=>releaseFriend(id,true),
  warpTo,warpTrial,warpAnswer,waterGate:sluiceIntro,gatePlay:startSluice,gateTurn:turnSluice,gateUse:trySluice,
  settings,chooseItem,dex,regionMap,secretMap:()=>box('보석 수첩',trailList()),roadInfo:passInfo,solvePass,
  retryTrail:()=>openTrail(s.zone,s.trail.floor),
  leaveTrail(){if(map.trail&&map.at(s.x,s.y).ch==='S')leaveTrail()},chop,undoPush,
  stamps:trainerLog,track:findTrainer,accept:acceptJob,complete:completeJob,visit:findResident,safe:()=>openSafe(),keyhole,fish:fishing,pull,book:skillBook,equip,
  close:goBack,team,inspect,record,quest,atlas,bag:()=>bag(),recover,shop:()=>bag(true),buy,use,
  pick(id){
    box('첫 친구로 '+names[id]+' 어때?',art(id,1,'award')+'<p>'+shapes[id].solid+' · 특기 '+skills[id]+'</p>'+more('특기와 성장','<p>'+bonuses[id]+'<br>'+matchup(id)+'<br>전용 기술 · '+lessons[id][0]+'<br>레벨 5와 10에 진화해.</p>')+btn('close','다시 고르기')+' '+primary('choose:'+id,'모험 시작'))
  },
  choose(id){
    if(s.lead!==null)return
    previousAdventure=null
    recruit(id);goBack();build();fx('cry',id)
    startGuide()
  },
  claim(i){if(s.quests.includes(i))return;s.quests.push(i);s.coins+=30;s.items.nova++;persist();hud();fx('loot');quest()},
  swap(id){
    if(!own(id)?.hp||s.lead===id)return
    s.lead=id;goBack();fx('swap');fx('cry',id,.16)
    if(battle)moves()
    else{persist();hud()}
  },
  coach:()=>startFight('coach'),cave:()=>startFight('cave'),gym:i=>startFight('gym',i),
  music(){music=!music;save('music',music);syncTrack();settings()},
  sound(){toggleEffects();settings()},
  credits(){notice('제작 정보','도형몬 · 별빛 리그의 모험<br>지도와 캐릭터는 픽셀로 직접 그렸어.<br>음악과 효과음은 게임 안에서 연주해.<br><br>글꼴 · 갈무리11 Bold (이민서, OFL 1.1)')},
  reset:askNewAdventure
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
titleScreen()
requestAnimationFrame(frame)
