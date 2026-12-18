const $=id=>document.getElementById(id)
const paths={
  leaf:'<path fill="#6dd837" d="M10 14Q1 15 1 6Q9 4 11 12Q12 2 22 2Q22 13 10 14Z"/><path d="M11 12V18"/>',
  pin:'<path fill="#ffdc47" d="M11 20 4 11A8 8 0 1 1 18 11Z"/><circle cx="11" cy="8" r="2.6" fill="#293144"/>',
  book:'<path fill="#f05951" d="M3 5Q3 2 6 2H18V16H5L3 18Z"/><path d="M7 3V15" stroke="#a33642"/><path fill="#fff3cf" d="M18 16H5Q1 18 5 20H19V18H18Z"/><path fill="#ffe34d" stroke="none" d="M12.5 5 14 8 16 9 14 10 12.5 13 11 10 9 9 11 8Z"/>',
  gem:'<path fill="#6fffe6" d="M11 1 20 6V16L11 21 2 16V6Z"/><path fill="#39afe6" d="M2 6 11 11 20 6V16L11 21 2 16Z"/><path fill="#fff077" d="M11 7 13 11 17 12 13 14 11 18 9 14 5 12 9 11Z" stroke-width="1.4"/>',
  heart:'<path fill="#ff5157" d="M2 5H4V3H9V5H13V3H18V5H20V12H18V14H16V16H14V18H12V20H10V18H8V16H6V14H4V12H2Z"/><path stroke="#fff2cf" d="M5 9V7H8"/>',
  bulb:'<path fill="#ffdb35" d="M8 16V14C8 12 5 12 5 8A6 6 0 1 1 17 8C17 12 14 12 14 14V16Z"/><path d="M9 19H13M2 5 1 4M20 5 21 4M1 11H2M20 11H21"/><path stroke="white" d="M8 8 10 5"/>',
  spark:'<path fill="#ffdf2b" stroke="#fffdeb" d="M11 0 14 8 21 11 14 14 11 22 8 14 1 11 8 8Z"/>',
  sound:'<path fill="#424558" d="M2 8H6L11 3V19L6 14H2Z"/><path d="M15 7Q19 11 15 15M18 4Q25 11 18 18"/>',
  mute:'<path fill="#424558" d="M2 8H6L11 3V19L6 14H2Z"/><path d="M15 8 21 14M15 14 21 8"/>'
}
function icon(type){return '<svg aria-hidden="true" viewBox="0 0 22 22" stroke="#242638" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">'+paths[type]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
function read(key,fallback){try{return JSON.parse(localStorage.getItem('figure1.'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('figure1.'+key,JSON.stringify(value));return true}catch{return false}}
const popup=$('popup'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function modal(title,html){
  stop()
  popup.innerHTML='<button id="close" aria-label="닫기">×</button><h2 id="title">'+title+'</h2>'+html
  $('close').onclick=()=>popup.close()
  if(!popup.open)popup.showModal()
  popup.scrollTop=0
}
popup.onclick=e=>{if(popup.querySelector(".evolveStage"))return;if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()}}
$('logo').src=titleLogo()
const areas=['별빛 마을', ...places,'수정 봉우리']
const evolved=[
 ['네모싹','네모가든'],['세모윙','세모스톰'],['꽃봉오리','꽃의여왕'],['보라뿔','보라드래곤'],
 ['불꽃뿔','태양뿔'],['여우달','여우해'],['눈보라','설산왕'],['별무리','은하왕'],['버블핀','파도킹'],['딸기봉','딸기퀸'],
 ['강턱이','늪지제왕'],['구름목','하늘기린'],['집게성','산호장군'],['눈통이','빙하황제'],
 ['비취날개','녹빛여왕'],['반달령','만월구미'],['은하문어','성운군주']
]
const skills=['잎새 돌풍','회오리 날개','꽃비','보랏빛 파동','화염 폭풍','햇살 소나기','얼음 결정','별빛 샤워','해일','딸기 소나기','늪지 덮치기','번개 줄기','산호 가위','빙하 잠수','생명의 정원','월식 참격','성운 결계']
const bonuses=['한 턴 방어막','회피 후 기력 +1','HP 22 회복','다음 공격 2배','추가 피해 12','피해 절반 흡수','한 턴 얼리기','상성 무시 강타','HP 10 회복과 방어','추가 피해 7과 기력 +2','추가 피해 15','다음 공격 2배 · 기력 +1','방어 · 기력 +1','HP 18 회복 · 기력 +1','HP 30 회복 · 해제','상성 무시 · 흡수','방어 · 기력 +2']
const types=['각기둥','각뿔','원기둥','원뿔']
const typeOf=id=>shapes[id].n?Number(shapes[id].point):2+Number(shapes[id].point)
function advantage(a,b,gap=0){
  const direction=(typeOf(b)-typeOf(a)+4)%4
  if(direction===1)return +(2-.10*Math.min(4,Math.max(0,-gap))).toFixed(2)
  if(direction===3)return +(.25+.06*Math.min(4,Math.max(0,gap))).toFixed(2)
  return 1
}
const matchup=id=>types[typeOf(id)]+' · '+types[(typeOf(id)+1)%4]+'에 강함'

const gyms=[
 {name:'초록',face:3,color:'#78df73',badge:'새잎',symbol:'♣',type:'각기둥',team:[1,3],lv:3,quote:'밑면의 변을 세어 봐. 옆면의 수와 어떤 관계가 있을까?'},
 {name:'단아',face:17,color:'#ff7950',badge:'불꽃',symbol:'♦',type:'각뿔',team:[4,6],lv:5,quote:'꼭대기에서 만나는 모서리를 잘 살펴봐!'},
 {name:'해솔',face:19,color:'#48caff',badge:'물결',symbol:'≈',type:'원기둥과 원뿔',team:[8,9],lv:7,quote:'높이와 모선이 어떻게 다른지 알고 있니?'},
 {name:'루나',face:21,color:'#be8df9',badge:'초승달',symbol:'☾',type:'종합 응용',team:[2,7,8],lv:9,quote:'그동안 배운 도형의 규칙을 모두 써야 할 거야.'},
 {name:'노바',face:20,color:'#ffcf45',badge:'챔피언',symbol:'★',type:'별빛 리그',team:[3,5,9],lv:11,quote:'네 친구들과 함께 어디까지 성장했는지 보여 줘!'}
]
const fresh=()=>{const data={rules:2,cleared:[],jobs:[0,0,0,0,0],collection:{},lead:null,zone:0,x:49,y:74,pixel:1,room:null,coins:30,won:[],loot:[],wins:0,quests:[],correct:0};stock(data);return data}
let s=read('rpg',null),battle=null
const ids=()=>Object.keys(s.collection).map(Number)
const milestones=[0,40,90,150,220,300,390,490,600,720,850,990]
const level=id=>milestones.filter(x=>own(id).xp>=x).length
const stage=l=>l>=10?2:l>=5?1:0
function xpLabel(id){
  const l=level(id)
  return l===12?'최고 레벨':'경험치 '+(own(id).xp-milestones[l-1])+' / '+(milestones[l]-milestones[l-1])
}
const titleAt=(id,l)=>evolved[id][stage(l)-1]||names[id]
const nick=id=>titleAt(id,level(id))
const maxHP=id=>48+level(id)*6+stage(level(id))*8+(id>=14?16:0)
const own=id=>s.collection[id]
const badges=()=>s.won.filter(i=>i<4).length
function recruit(id,l=1){
  if(own(id))return
  s.order=[...partyOrder(),id]
  s.collection[id]={xp:milestones[l-1],hp:1,tech:0}
  own(id).hp=maxHP(id)
  if(s.lead===null)s.lead=id
}
if(!s){
  s=fresh()
  for(const id of read('dex',[]))if(Number.isInteger(id)&&shapes[id])recruit(id)
}
// Preserve old forms, level progress and previously won badges when converting saves.
if(s.rules!==2){
  s.cleared=[];s.jobs=[0,0,0,0,0]
  for(const id of ids()){
    const mon=own(id),l=Math.min(12,1+Math.floor(mon.xp/35))
    const next=l>=6?Math.max(l,10):l>=3?l+2:l
    mon.xp=milestones[next-1]+(next===12?0:Math.floor(mon.xp%35/35*(milestones[next]-milestones[next-1])))
    mon.tech=next>=10?4:next>=8?3:next>=5?2:0
    if(mon.hp)mon.hp=Math.min(maxHP(id),mon.hp+6*(next-l))
  }
  s.rules=2;save('rpg',s)
}
function animate(el,frames,duration=400){if(!reduce&&el)el.animate(frames,{duration,easing:'ease-in-out'})}
let toastTimer
function toast(msg){
  $('toast').textContent=msg;$('toast').hidden=false
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600)
}
function persist(){
  s.savedAt=Date.now()
  const ok=save('rpg',s)
  if(!ok)toast('이 브라우저에는 기록을 저장할 수 없어.')
  return ok
}
const art=(id,l=1,css='')=>'<canvas aria-label="'+titleAt(id,l)+'" class="sprite '+css+'" data-art="'+id+'" data-stage="'+stage(l)+'"></canvas>'
function paint(root){root.querySelectorAll('canvas[data-art]').forEach(el=>sprite(el,+el.dataset.art,+el.dataset.stage))}
const face=id=>'<img alt="" class="portrait" src="'+portrait(id)+'">'
const coin='<i class="coin"></i>'
const medal=i=>'<b class="medal" style="--metal:'+gyms[i].color+'">'+gyms[i].symbol+'</b>'
const btn=(key,label,cls='btn')=>'<button class="'+cls+'" data-act="'+key+'">'+label+'</button>'
const primary=(key,label)=>btn(key,label,'btn primary')
let helpNumber=0
function more(label,html){
  const id='help'+(++helpNumber)
  return '<div class="fold"><button type="button" class="more" aria-controls="'+id+'" aria-expanded="false">'+label+' <span>자세히</span></button><div class="moreBody" id="'+id+'" hidden>'+html+'</div></div>'
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button.more')
  if(!button)return
  const body=$(button.getAttribute('aria-controls'))
  body.hidden=!body.hidden
  button.setAttribute('aria-expanded',String(!body.hidden))
  button.querySelector('span').textContent=body.hidden?'자세히':'접기'
  if(!body.hidden){
    const host=button.closest('dialog,#result')
    if(host&&body.getBoundingClientRect().bottom>host.getBoundingClientRect().bottom)
      host.scrollTop+=button.getBoundingClientRect().top-host.getBoundingClientRect().top-14
  }
})
const goBack=()=>popup.close()
function box(name,html){modal(name,html);paint(popup);popup.focus({preventScroll:true})}
const bar=(val,max)=>'<span class="meter"><span style="width:'+Math.max(0,val/max*100)+'%;background:'+(val/max>.45?'#41ce82':val/max>.2?'#ffb331':'#ff5f54')+'"></span></span>'
function hud(){
  guideTip()
  $('world').classList.toggle('first',s.lead===null)
  $('starter').hidden=s.lead!==null
  $('place').innerHTML='<i>'+icon('pin')+'</i>'+(map?.label||areas[s.zone])
  if(s.lead===null){
    $('picks').innerHTML=[0,4,8].map(id=>btn('pick:'+id,art(id)+'<span>'+names[id]+'<small>'+shapes[id].solid+'</small></span>','pick')).join('')
    paint($('picks'));return
  }
  $('goal').hidden=!map.trail
  if(map.trail)return trailHud()
}
function member(id){
  return art(id,level(id))+'<span>'+nick(id)+' '+statusTag(own(id))+' <small>Lv.'+level(id)+' · HP '+own(id).hp+'/'+maxHP(id)+'</small>'+bar(own(id).hp,maxHP(id))+'</span>'
}
function partyOrder(){
  // Older saves showed the walking partner first. Append later catches in capture order.
  const order=s.order??[s.lead]
  return [...new Set([...order,...ids()])].filter(id=>own(id))
}
function dexIds(){
  return [...new Set([...(s.registered??[]),...ids()])]
}
function manageTeam(focusId){
  if(battle)return
  const order=partyOrder()
  const scroll=popup.scrollTop
  const rows=order.map((id,index)=>{
    const name=nick(id)
    const arrow=(action,label,symbol,disabled)=>'<button class="sortKey" aria-label="'+name+' '+label+'" data-act="'+action+':'+id+'" '+(disabled?'disabled':'')+'>'+symbol+'</button>'
    return '<div class="sortRow" id="friend'+id+'">'+art(id,level(id))+
      '<span>'+name+'<small>Lv.'+level(id)+(s.lead===id?' · 선두':'')+'</small></span>'+
      arrow('moveUp','위로','▲',index===0)+arrow('moveDown','아래로','▼',index===order.length-1)+
      (order.length>1?btn('askRelease:'+id,'작별','releaseKey'):'')+'</div>'
  })
  box('목록 편집','<p class="note">▲ ▼ 로 순서를 바꾸면 바로 저장돼.</p>'+rows.join('')+primary('team','완료'))
  if(Number.isInteger(focusId)){
    popup.scrollTop=scroll
    $('friend'+focusId).scrollIntoView({block:'nearest'})
  }
}
function moveFriend(id,delta){
  if(battle)return
  const order=partyOrder()
  const from=order.indexOf(id),to=from+delta
  if(from<0||to<0||to>=order.length)return
  order.splice(from,1)
  order.splice(to,0,id)
  const old=s.order
  s.order=order
  if(!persist()){
    s.order=old
    return notice('저장 실패','브라우저의 저장 공간을 확인해 줘.','team')
  }
  manageTeam(id)
}
function releaseFriend(id,confirm=false){
  if(battle||!own(id))return
  const remaining=partyOrder().filter(other=>other!==id)
  const next=id===s.lead?remaining.find(other=>own(other).hp>0):s.lead
  if(!remaining.length)return notice('지금은 작별할 수 없어','마지막 친구는 함께 모험해야 해.','team')
  if(next===undefined)return notice('회복이 필요해','다른 친구를 먼저 회복시켜 줘.','team')
  const name=nick(id)
  if(!confirm){
    const partner=id===s.lead?'<p>'+'다음 선두는 '+nick(next)+'!</p>':''
    return box('자연으로 보내 줄까?',art(id,level(id),'award')+'<p>'+name+' · Lv.'+level(id)+'<br>'+shapes[id].solid+'</p>'+
      '<p>도감에는 기록이 남아. 다시 잡으면 처음부터 키워야 해.</p>'+partner+
      primary('manageTeam','취소')+' '+btn('release:'+id,'자연으로 보내기','btn releaseKey'))
  }
  const previous=s
  const collection={...s.collection}
  delete collection[id]
  s={...s,registered:dexIds(),collection,order:remaining,lead:next}
  if(!persist()){
    s=previous
    return notice('저장 실패','저장 공간을 확인하고 다시 시도해 줘.','team')
  }
  hud()
  box('자연으로 돌아갔어','<p>'+name+'에게 작별 인사를 했어.</p>'+primary('team','내 도형몬'))
}
function team(){
  const rows=partyOrder().map(id=>{
    const active=id===s.lead
    const info=member(id)
    if(battle){
      const label=active?'출전 중':!own(id).hp?'기절':'교체 ×'+advantage(id,battle.id,level(id)-battle.l)
      return btn('swap:'+id,info+'<em>'+label+'</em>','row'+(active?' selected':''))
    }
    const action=active?'<em>선두</em>':own(id).hp?btn('swap:'+id,'선두로') :btn('bag','회복')
    return '<div class="row friend'+(active?' selected':'')+'">'+btn('inspect:'+id,info,'profile')+action+'</div>'
  })
  box(battle?'교체할 친구 선택':'내 도형몬 · '+ids().length,(battle?'':btn('dex','도감 '+dexIds().length+'/'+shapes.length)+' '+btn('manageTeam','목록 편집'))+rows.join(''))
}
function dex(){
  box('도형몬 도감　'+dexIds().length+'/'+shapes.length,btn('rareLog','★ 희귀 추적')+kinds.map((k,i)=>'<em>'+k+'</em><div class="grid">'+shapes.filter(m=>m.area===i).map(({id})=>btn(id>=14&&!own(id)?'rareLog':(own(id)?'inspect:':'roadInfo:')+(own(id)?id:i+1),'<small>'+(id>=14?'★ ':'')+'No. '+(id+1)+'</small>'+art(id,own(id)?level(id):1)+(own(id)?nick(id)+' · '+shapes[id].solid:dexIds().includes(id)?names[id]+' · 등록됨':places[i]+(id>=14?' · 희귀 추적':' · 서식지')),'tile'+(dexIds().includes(id)?'':' locked'))).join('')+'</div>').join(''))
}
const fieldNotes=[
  '새싹 거북의 등딱지는 사각기둥이야. 새싹 아래의 사각형을 찾아봐.',
  '바람을 타는 날치야. 등지느러미 아래에 삼각형 밑면이 보여.',
  '꽃나비가 날개를 펴면 가운데 오각기둥 몸통이 드러나.',
  '사슴벌레의 큰턱 사이로 육각형 밑면이 보여. 다리도 여섯 개야.',
  '불도마뱀의 등은 삼각뿔이야. 불꽃 바로 아래에서 옆면이 만나.',
  '여우의 귀와 꼬리를 빼고 보면 사각뿔 몸통이 보여.',
  '눈올빼미가 날개를 펼치면 오각뿔 몸통이 보여. 옆면은 몇 개일까?',
  '별박쥐의 날개 사이에는 육각뿔이 있어. 별 아래 꼭짓점을 찾아봐.',
  '문어의 다리 위에 원기둥 몸통이 있어. 둥근 밑면 두 개를 찾아봐.',
  '딸기 토끼의 긴 귀 사이에서 원뿔이 시작돼. 발 위의 둥근 밑면을 찾아봐.',
  '물 위에 낮게 뜨는 악어야. 등은 납작하고 긴 사각기둥이야.',
  '기린의 기다란 목은 사각기둥이야. 납작악과 꼭짓점 수를 비교해 봐.',
  '집게 사이의 넓고 낮은 등딱지는 사각뿔이야. 옆면은 모두 삼각형이지.',
  '뒤뚱뒤뚱 걷는 펭귄이야. 키가 자라도 원기둥의 두 밑면은 서로 평행해.',
  '★ 비취나비 · 오각기둥 수호자. 중독에 걸리지 않아.',
  '★ 월광여우 · 사각뿔 수호자. 화상에 걸리지 않아.',
  '★ 성운문어 · 원기둥 수호자. 감전에 걸리지 않아.'
]
function inspect(id){
  const m=shapes[id],l=level(id),st=stage(l)
  box(nick(id)+' · Lv.'+l,'<div class="lineage">'+[1,5,10].map((v,i)=>'<div class="'+(i>st?'locked':'')+'">'+art(id,v)+'<small>'+(i>st?'Lv.'+v+' 진화':titleAt(id,v))+'</small></div>').join('')+'</div>'+
    '<p>HP '+own(id).hp+'/'+maxHP(id)+'　'+xpLabel(id)+'</p><div class="stats">'+m.solid+' · '+types[(typeOf(id)+1)%4]+'에 강함'+'</div>'+
    primary('book:'+id,'기술 보기 · 장착')+
    more('도형 관찰','<p>'+fieldNotes[id]+'</p><canvas id="model" tabindex="0" width="680" height="460" aria-label="드래그 또는 방향키로 회전"></canvas><p>밑면은 '+m.base+' · '+m.facts+'</p>')+
    more('전투 정보','<p>첫 기술 · '+lesson(id,equipped(id)).name+'<br>필살기 · '+skills[id]+' ('+bonuses[id]+')<br>약점 · '+types[(typeOf(id)+3)%4]+'</p>')+
    btn('team','목록')+' '+(s.lead!==id&&own(id).hp?primary('swap:'+id,'선두로 선택'):btn('bag','가방')))
  model($('model'),m,null,null,st)
}
function grow(id,n){
  let l=level(id),m=maxHP(id),old=nick(id)
  own(id).xp=Math.min(milestones.at(-1),own(id).xp+n)
  const next=level(id)
  if(next===l)return ''
  own(id).hp=Math.min(maxHP(id),own(id).hp+maxHP(id)-m+15)
  const k=learnAt.findLastIndex(v=>v<=next)
  let result=stage(l)!==stage(next)?old+' → '+nick(id)+' 진화! Lv.'+next:nick(id)+' 레벨 업! Lv.'+next
  if(learnAt[k]>l){
    if(!own(id).custom)own(id).tech=k
    result+='<br>새 기술 · '+lessons[id][k]+' '+(own(id).custom?'습득':'장착')
  }
  return result
}
const conditions={
  poison:['중독','행동 뒤 최대 HP의 8% 감소 · HP 1은 남아'],
  burn:['화상','공격 피해 30% 감소'],
  shock:['감전','공격으로 얻는 기력 1 감소 · 적은 강공 약화']
}
const ailments=['poison','shock','poison','poison','burn','burn','shock','shock','shock','poison','poison','shock','burn','shock','poison','burn','shock']
function statusTag(mon){
  return mon.status?'<b class="ail">'+conditions[mon.status][0]+' '+mon.turns+'</b>':''
}
function wearOff(mon,max){
  if(!mon.status)return 0
  const tick=mon.status==='poison'?Math.max(0,Math.min(mon.hp-1,Math.ceil(max*.08))):0
  mon.hp-=tick
  if(--mon.turns<=0||!mon.hp)clearStatus(mon)
  return tick
}
function clearStatus(mon){delete mon.status;delete mon.turns}
function restoreAll(){
  for(const id of ids()){own(id).hp=maxHP(id);clearStatus(own(id))}
}
function recover(){
  restoreAll();persist();hud();fx('heal')
  box('회복 완료',face(9)+'<p>모두 건강해졌어! 체력과 상태이상을 전부 회복했어.</p>'+primary('close','모험 계속하기'))
}
const supplies=[
  {key:'juice',name:'열매 주스',hp:40,cost:15},
  {key:'tonic',name:'튼튼 물약',hp:85,cost:32},
  {key:'elixir',name:'별빛 영약',hp:999,cure:'all',cost:70},
  {key:'antidote',name:'해독제',cure:'poison',cost:8},
  {key:'salve',name:'화상 연고',cure:'burn',cost:8},
  {key:'ground',name:'절연 허브',cure:'shock',cost:8},
  {key:'remedy',name:'만능 치료약',cure:'all',cost:18},
  {key:'orb',name:'포획구',bonus:0,cost:10},
  {key:'nova',name:'별빛 포획구',bonus:.09,cost:36}
]
function stock(data){
  if(data.candy!=null){data.coins+=55*data.candy;delete data.candy}
  data.items??={juice:data.juice??3,tonic:1,elixir:0,antidote:1,salve:1,ground:1,remedy:1,orb:6,nova:1}
  delete data.juice
  data.tracks??=[0,0,0]
}
stock(s)
function supplyText(item){
  if(item.bonus!=null)return item.bonus?'포획 판정 구간 확대':'야생 도형몬 포획'
  if(item.hp===999)return 'HP와 상태이상 모두 회복'
  if(item.hp)return 'HP '+item.hp+' 회복'
  return (item.cure==='all'?'모든 상태이상':conditions[item.cure][0])+' 치료'
}
function usable(item,id){
  const mon=own(id)
  return mon&&s.items[item.key]>0&&((item.hp&&mon.hp<maxHP(id))||
    (mon.status&&(item.cure==='all'||mon.status===item.cure)))
}
function supplyRow(item,i,action,enabled,label){
  const kind=item.bonus!=null?'gem':item.hp?'heart':'leaf'
  const html='<i class="supply'+i+'">'+icon(kind)+'</i><span>'+item.name+' × '+s.items[item.key]+'<small>'+supplyText(item)+'</small></span><em>'+label+'</em>'
  return enabled?btn(action+':'+i,html,'row item'):'<div class="row item future">'+html+'</div>'
}
function bag(shop=false){
  const fight=!!battle
  const rows=supplies.map((item,i)=>{
    const count=s.items[item.key],tool=item.bonus!=null
    if(fight&&(tool||!count))return ''
    const ok=shop?s.coins>=item.cost:!tool&&(fight?usable(item,s.lead):count>0)
    return supplyRow(item,i,shop?'buy':'chooseItem',ok,shop?item.cost+' 코인':tool?'포획용':!count?'없음':ok?'사용':'불필요')
  }).join('')
  box(shop?'햇살 상점':'가방',(fight?'<p>'+nick(s.lead)+'　HP '+own(s.lead).hp+'/'+maxHP(s.lead)+' '+statusTag(own(s.lead))+'</p><p class="note">약을 쓰면 한 턴이 지나고 상대가 공격해.</p>':
    '<div class="balance">'+coin+' '+s.coins+' 코인</div>')+(rows||'<p>약이 없어. 햇살 상점에서 사자!</p>')+
    (shop?btn('bag','가방 보기'):fight?btn('close','배틀로'):more('도구 사용법','<p>배틀에서 포획을 누르면 포획구를 고를 수 있어. 기절한 친구에게도 약을 쓸 수 있어.</p>')))
}
function chooseItem(i){
  const item=supplies[i]
  if(battle){
    if(battle.busy||!battle.live||!usable(item,s.lead))return
    goBack();return playTurn(4,i)
  }
  const rows=partyOrder().map(id=>usable(item,id)?btn('use:'+(i*100+id),member(id)+'<em>주기</em>','row'):
    '<div class="row future">'+member(id)+'<em>불필요</em></div>').join('')
  box(item.name,rows+btn('bag','가방으로'))
}
function buy(i){
  const item=supplies[i]
  if(battle||s.coins<item.cost)return
  const y=popup.scrollTop
  s.coins-=item.cost;s.items[item.key]++;persist();hud();fx('buy');bag(true);popup.scrollTop=y
}
function give(item,id){
  if(!usable(item,id))return false
  const mon=own(id)
  s.items[item.key]--
  mon.hp=Math.min(maxHP(id),mon.hp+(item.hp||0))
  if(item.cure==='all'||mon.status===item.cure)clearStatus(mon)
  fx('heal')
  return true
}
function use(value){
  const item=supplies[Math.floor(value/100)],id=value%100
  if(battle||!give(item,id))return
  persist();hud();bag()
}
function notice(title,msg,back='close'){box(title,'<p>'+msg+'</p>'+primary(back,'확인'))}
function record(){
  box(s.won.includes(4)?'별빛 리그 챔피언':'나의 배지　'+badges()+'/4',gyms.map((g,i)=>
    btn('roadInfo:'+(i+1),'<div class="'+(s.won.includes(i)?'':'dim')+'">'+medal(i)+'</div><span>'+g.badge+(i<4?' 배지':'')+'<small>'+g.name+' · '+(i===4?'마을 천문대':areas[i+1]+' · '+fieldMoves[i+1])+'</small></span><em>'+(s.won.includes(i)?'획득':'위치')+'</em>','row')).join('')+
    '<p>대결 '+s.wins+'승　정답 '+s.correct+'개　도감 '+dexIds().length+'/'+shapes.length+'</p>'+btn('quest','모험 일지'))
}
function quest(){
  let list=[[dexIds().length>=3,'도형몬 3종 모으기'],[s.wins>=5,'대결에서 5번 이기기'],[ids().some(id=>stage(level(id))>0),'첫 진화 달성하기'],[s.loot.length>=4,'보물상자 4개 열기'],[dexIds().length===shapes.length,'도감 완성하기']]
  box('모험 일지','<p>'+warpMission()+'</p>'+btn('rareLog','★ 희귀 도형몬 추적')+more('일지 보는 법','<p>파란 물음표는 의뢰, 빨간 느낌표는 대결이야. 이름을 눌러 위치를 확인해 봐.</p><p>솔 박사 임무 보상 · 별빛 포획구 1개와 30코인</p>')+villageLog()+'<p>솔 박사의 임무</p>'+list.map(([ok,name],i)=>btn(ok&&!s.quests.includes(i)?'claim:'+i:'atlas','<span>'+name+'</span><em>'+(s.quests.includes(i)?'완료':ok?'보상 받기':'지도')+'</em>','row')).join('')+primary('atlas','탐험 지도'))
}
function settings(){
  const records=s.lead===null?btn('titleScreen','시작 화면'):''
  box('게임 설정',records+'<p style="color:#187658">♪ '+tunes[currentTheme()].title+'</p>'+btn('music','배경 음악 '+(music?'켜짐':'꺼짐'))+' '+btn('sound','효과음 '+(sound?'켜짐':'꺼짐'))+
    '<p><label for="musicVolume">음악 크기 </label><input type="range" id="musicVolume" min="0" max="100" step="5" style="accent-color:#199573;vertical-align:middle;width:38%" value="'+musicLevel+'"> <output id="musicValue">'+musicLevel+'%</output></p>'+
    '<p><label for="soundVolume">효과음 크기 </label><input type="range" id="soundVolume" min="0" max="100" step="5" style="accent-color:#199573;vertical-align:middle;width:38%" value="'+soundLevel+'"> <output id="soundValue">'+soundLevel+'%</output></p>'+
    more('이동과 저장','<p>방향키로 걷고 문이나 사람 앞에서 스페이스바를 눌러 봐. 풀숲에서는 야생 도형몬을 만날 수 있어.</p><p>이 브라우저에 자동 저장돼. 배틀 중 새로고침하면 대결 직전으로 돌아가.</p>')+
    more('배틀과 포획','<p>퀴즈 정답마다 기력 +1. 기력 4로 필살기를 써 봐. 강공은 결계로 막아.</p><p>두 번째 기술은 새 야생 친구의 HP를 1 이상 남겨. HP가 절반 이하면 포획구로 세 번 중 두 번을 맞혀 봐. 희귀 도형몬은 모험 일지에서 확인해.</p>')+
    more('성장과 기술','<p>레벨 3·5·8·10에 기술을 배우고 5와 10에 진화해. 기술 수첩에서 기술을 바꿀 수 있어. 이긴 트레이너와는 다시 싸울 수 없어.</p>')+
    btn('credits','제작 정보')+' '+(s.lead!==null?btn('tutorial','메뉴 안내 다시 보기')+' '+btn('reset','새 게임'):'')+' '+primary('close','계속하기'))
  $('soundVolume').oninput=e=>setSoundLevel(e.target)
  $('soundVolume').onchange=()=>fx('select')
  $('musicVolume').oninput=e=>setMusicLevel(e.target)
}
