// All coordinates are feet positions on 1536 × 1024 maps.
const zones=[
 [[50,502,1480,554],[310,361,401,524],[1113,368,1190,522],[607,438,887,609],[675,552,808,965],[718,107,820,248],[607,210,913,267],[576,269,655,442],[869,265,945,445],[608,233,700,298],[840,228,919,295],[516,546,679,650],[553,629,686,780],[341,876,713,930],[329,851,400,905],[805,550,962,639],[805,605,860,899],[743,888,1166,934],[1077,851,1175,909]],
 [[72,430,1466,653],[170,349,1371,721],[282,315,565,351],[960,315,1250,369],[696,297,829,408],[254,665,1267,820],[432,790,1128,862],[692,843,821,969]],
 [[150,396,1369,741],[265,726,1230,890],[170,278,298,405],[281,360,438,426],[1045,320,1195,410],[475,330,710,412],[708,831,809,977]],
 [[100,465,1400,566],[221,530,1300,815],[374,798,1126,852],[562,275,626,490],[680,823,800,976]],
 [[156,455,1340,715],[340,399,1140,460],[710,306,832,444],[308,686,1217,872],[663,846,823,971]]
]
const wildGroups=[[],[0,1,2,3],[4,5,6,7],[8,9],[3,6,7,9]]
const positions=[[],[[370,493],[582,713],[945,495],[1180,706]],[[339,512],[513,765],[897,574],[1178,732]],[[408,670],[1000,607]],[[416,534],[553,783],[925,565],[1113,776]]]
const doors=[[1151,390],[768,323],[1120,360],[596,300],[768,370]]
const chestPlaces=[[898,910],[260,690],[807,810],[1169,767],[310,689]]
const rivals=[[0,0],[1222,443],[726,443],[796,537],[1204,538]]
let spots=[],path=[],dest=null,walkable,nearest=null,zoomX=1,zoomY=1,ox=0,oy=0,petX,petY,dir=0
const keys=new Set()
const dist=(x,y)=>Math.hypot(x-s.x,y-s.y)
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
function allowed(x,y){
  return zones[s.zone].some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d)
}
function stop(){
  path=[];dest=null;keys.clear();$('target').hidden=true
}
function route(x,y,goal=null){
  if(s.lead===null||battle||popup.open)return
  stop()
  const start=Math.round(s.y/16)*96+Math.round(s.x/16)
  const came=new Int16Array(6144).fill(-1),queue=[start]
  came[start]=start
  let best=start,d=Infinity
  for(let k=0;k<queue.length;k++){
    const n=queue[k],dx=n%96*16-x,dy=Math.floor(n/96)*16-y
    const score=dx*dx+dy*dy
    if(score<d){best=n;d=score;if(d<=64)break}
    for(let a of [1,-1,96,-96,95,-95,97,-97]){
      const j=n+a
      if(!walkable[j]||came[j]!==-1)continue
      if(Math.abs(a)===95||Math.abs(a)===97){
        const row=a>0?96:-96
        if(!walkable[n+row]||!walkable[j-row])continue
      }
      came[j]=n;queue.push(j)
    }
  }
  if(goal&&d>120**2)return toast('조금 더 가까이 가 봐.')
  for(let n=best;n!==start;n=came[n])path.unshift([n%96*16,Math.floor(n/96)*16])
  dest=goal
  if(!path.length&&goal){stop();interact(goal);return}
  if(path.length){
    $('target').hidden=false;locate($('target'),...path.at(-1))
  }
}
function locate(el,x,y){el.style.left=x+'px';el.style.top=y+'px'}
function person(n){return '<span class="human" style="background-image:url('+media['char'+n]+')"></span>'}
function follower(){
  $('buddy').innerHTML=s.lead===null?'':art(s.lead,level(s.lead));paint($('buddy'))
}
function build(){
  stop()
  const z=s.zone
  $('land').style.backgroundImage='url("'+maps[z]+'")'
  $('hero').innerHTML=person(6)+'<b class="pointer"></b>'
  petX=s.x+94;petY=s.y+6;follower()
  walkable=Uint8Array.from({length:6144},(_,i)=>Number(allowed(i%96*16,Math.floor(i/96)*16)))
  spots=[]
  function add(key,label,x,y,html='',cls='',value=0){spots.push({key,label,x,y,html,cls,value})}
  if(!z){
    add('gate','탐험길',768,166,'','gate')
    add('recover','회복소',357,390)
    add('gym','별빛 리그',1152,390,'','',4)
    add('shop','상점',359,883)
    add('home','우리 집',1120,884)
    add('quest','솔 박사',632,540,person(9),'npc')
    add('coach','연습 대결',1031,542,person(15),'npc')
  }else{
    add('gym',gyms[z-1].name+' 체육관',...doors[z],'','gym',z-1)
    add('homeward','마을로',754,946,'','gate')
    wildGroups[z].forEach((id,i)=>add('wild',names[id],...positions[z][i],art(id),'wild',id))
    add('coach','도전자',...rivals[z],person([0,1,16,10,12][z]),'npc')
    if(z===2)add('cave','수정 동굴',223,308,'','gate')
  }
  if(!s.loot.includes(z))add('chest','보물상자',...chestPlaces[z],'<span class="treasure" style="background-image:url('+media.chest+')"></span>','chest')
  $('things').innerHTML=spots.map((v,i)=>'<button aria-label="'+v.label+'" class="spot '+v.cls+'" data-spot="'+i+'" style="left:'+v.x+'px;top:'+v.y+'px">'+v.html+
    (v.cls==='npc'?'<b>!</b>':v.html?'':'<span>'+v.label+'</span>')+'</button>').join('')
  paint($('things'))
  hud();render(0,false)
}
function travel(z){
  goBack();fx('open')
  s.zone=z;s.x=z?752:810;s.y=z?802:551
  dir=0;persist();build()
  animate($('land'),[{opacity:.2},{opacity:1}])
  toast(areas[z]+(z?' · 도형몬이나 체육관을 눌러 봐!':''))
}
function interact(v){
  if(!v||battle||s.lead===null)return
  fx('select')
  if(v.key==='gate')return atlas()
  if(v.key==='homeward')return travel(0)
  if(v.key==='home')return box('우리 집',face(6)+'<p>오늘도 함께 모험한 친구들과 푹 쉬자!</p>'+btn('record','배지 보기')+' '+primary('recover','쉬어 가기'))
  if(v.key==='chest'){
    if(s.loot.includes(s.zone))return
    s.loot.push(s.zone);s.coins+=30;s.candy++;s.juice++
    persist();build();fx('confirmation')
    return box('보물상자를 열었어!','<div class="treasure found" style="background-image:url('+media.chest+')"></div><p>별사탕과 열매 주스 1개씩, 30코인을 얻었어.</p>'+primary('bag','가방 확인'))
  }
  if(v.key==='wild')return startFight('wild',v.value)
  if(v.key==='gym')return challenge(v.value)
  if(v.key==='coach'||v.key==='cave'){
    const cave=v.key==='cave'
    return box(cave?'수정 동굴의 수호자':'친선 대결',face(cave?12:[15,1,16,10,12][s.zone])+'<p>'+(cave?'동굴 속 진화한 도형몬 두 마리와 대결해 볼래?':'같이 훈련하자! 대결에서 이기면 경험치와 코인을 줄게.')+'</p>'+btn('close','나중에')+' '+primary(cave?'cave':'coach','대결 시작'))
  }
  acts[v.key]?.()
}
function directory(){
  if(s.lead===null)return
  box(areas[s.zone],'<p class="note">원하는 곳을 누르면 걸어서 찾아가.</p>'+spots.map((v,i)=>btn('seek:'+i,(v.key==='wild'?art(v.value):'')+'<span>'+v.label+'</span>›','row')).join('')+primary('atlas','다른 지역으로'))
}
function render(t,moving){
  const w=innerWidth,h=innerHeight
  zoomX=Math.max(.64,w/1536,h/1180)
  zoomY=Math.max(.60,h/1024,Math.min(zoomX*.84,h/830))
  ox=clamp(w/2-s.x*zoomX,w-1536*zoomX,0)
  oy=clamp(h*.52-s.y*zoomY,h-1024*zoomY,0)
  const first=s.lead===null
  if(first&&w<760)ox=clamp(w/2-752*zoomX,w-1536*zoomX,0)
  $('land').style.transform='translate('+Math.round(ox)+'px,'+Math.round(oy)+'px) scale('+zoomX+','+zoomY+')'
  locate($('hero'),s.x,s.y)
  $('hero').firstChild.style.backgroundPosition=(-dir*100)+'% '+(moving?-Math.floor(t/145)%4*100:0)+'%'
  const d=dist(petX,petY)
  if(d>94){petX=s.x+(petX-s.x)*94/d;petY=s.y+(petY-s.y)*94/d}
  locate($('buddy'),petX,petY)
  nearest=first?null:spots.filter(v=>dist(v.x,v.y)<94).sort((a,b)=>dist(a.x,a.y)-dist(b.x,b.y))[0]
  $('talk').hidden=!nearest
  if(nearest)$('talk').textContent=nearest.label+' ▶'
}
let tick=0,wasMoving=false
function frame(now){
  requestAnimationFrame(frame)
  const seconds=Math.min(.06,(now-tick)/1000);tick=now
  if(battle||popup.open||s.lead===null)return
  const dx=Number(keys.has('right'))-Number(keys.has('left')),dy=Number(keys.has('down'))-Number(keys.has('up'))
  const speed=seconds*375
  const moving=!!(dx||dy||path.length)
  if(dx||dy){
    const f=speed/Math.hypot(dx,dy)
    if(allowed(s.x+f*dx,s.y))s.x+=f*dx
    if(allowed(s.x,s.y+f*dy))s.y+=f*dy
    dir=dx?dx>0?3:2:dy>0?0:1
  }else if(path.length){
    let d=speed
    while(path.length&&d>0){
      const [x,y]=path[0],r=dist(x,y)
      dir=Math.abs(x-s.x)>Math.abs(y-s.y)?x>s.x?3:2:y>s.y?0:1
      if(r<=d){s.x=x;s.y=y;path.shift();d-=r}
      else{s.x+=(x-s.x)*d/r;s.y+=(y-s.y)*d/r;d=0}
    }
    if(!path.length){
      $('target').hidden=true
      const v=dest;dest=null;persist();render(now,false)
      if(v)interact(v)
      wasMoving=false;return
    }
  }
  if(moving||wasMoving){render(now,moving);if(!moving)persist()}
  wasMoving=moving
}
$('world').onclick=e=>{
  if(s.lead===null||e.target.closest('#dock,.hud,#goal,#starter'))return
  const item=e.target.closest('.spot')
  if(item){
    const v=spots[+item.dataset.spot]
    route(v.x,v.y,v)
  }else route((e.clientX-ox)/zoomX,(e.clientY-oy)/zoomY)
}
const directions={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'}
document.addEventListener('keydown',e=>{
  if(popup.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(battle){
    if(!e.repeat&&/^[1-4]$/.test(e.key))answer(+e.key-1)
    return
  }
  if(s.lead===null)return
  if(directions[e.code]){
    e.preventDefault();path=[];dest=null;$('target').hidden=true;keys.add(directions[e.code])
  }else if(e.code==='Space'||e.code==='KeyE'){
    e.preventDefault()
    if(!e.repeat&&nearest){stop();interact(nearest)}
  }
})
document.addEventListener('keyup',e=>keys.delete(directions[e.code]))
window.addEventListener('blur',()=>keys.clear())
window.addEventListener('resize',()=>render(0,false))
$('talk').onclick=()=>{stop();interact(nearest)}
$('place').onclick=directory
$('goal').onclick=quest
$('atlas').onclick=atlas
$('badges').onclick=record
$('dex').onclick=dex
$('party').onclick=team
$('bag').onclick=()=>bag()
$('settings').onclick=settings
const acts={
  close:goBack,team,inspect,record,quest,atlas,bag:()=>bag(),recover,shop:()=>bag(true),buy,use,
  pick(id){
    box(names[id]+'과 함께할까?',art(id,1,'award')+'<p>'+shapes[id].solid+' · 특기 '+skills[id]+'<br><em>'+bonuses[shapes[id].area]+'</em><br>다른 친구들도 탐험하면서 만날 수 있어.</p>'+btn('close','다시 고르기')+' '+primary('choose:'+id,'모험 시작'))
  },
  choose(id){
    if(s.lead!==null)return
    recruit(id);persist();goBack();build();fx('power-up')
    toast('위쪽 탐험길 또는 지도 버튼을 눌러 봐!')
  },
  seek(i){const v=spots[i];goBack();route(v.x,v.y,v)},
  claim(i){if(s.quests.includes(i))return;s.quests.push(i);s.coins+=30;s.candy++;persist();hud();fx('confirmation');quest()},
  swap(id){
    if(!own(id)?.hp||s.lead===id)return
    s.lead=id;goBack();fx('select')
    if(battle){battle.used.add(id);drawBattle()}
    else{persist();hud();follower()}
  },
  travel,coach:()=>startFight('coach'),cave:()=>startFight('cave'),gym:i=>startFight('gym',i),
  music(){music=!music;save('music',music);syncTrack();settings()},
  sound(){sound=!sound;save('sound',sound);settings()},
  credits(){notice('제작 정보','캐릭터 · 보물상자 · 음악 · 일부 전투 배경<br>Pixel-boy / Sparklin Labs (CC0)<br><br>인터페이스 효과음 · Kenney (CC0)<br>글꼴 · 배달의민족 주아체 (OFL)<br>도형몬 · 직접 그린 픽셀 캐릭터<br>지역 지도와 야외 전투 배경 · AI 생성')},
  reset(){box('새 모험을 시작할까?','<p>현재 기기의 도감, 배지, 성장 기록이 모두 사라져. 되돌릴 수 없어.</p>'+btn('erase','기록 지우기')+' '+primary('close','취소'))},
  erase(){s=fresh();save('dex',[]);persist();goBack();build()}
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button||button.disabled)return
  if(!button.closest('.spot')&&!button.closest('#choices'))fx()
  if(!button.dataset.act)return
  const [action,value]=button.dataset.act.split(':')
  acts[action]?.(Number(value))
})
build()
requestAnimationFrame(frame)
