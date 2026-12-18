// The first move slot is flexible. Every species keeps its own signature
// move in slot four, regardless of which field skill is equipped.
const learnAt=[1,3,5,8,10]
const lessons=[
 ['새싹 튕기기','덩굴 묶기','숲의 숨결','뿌리 감옥','세계수 방벽'],
 ['지느러미 톡','바람 가르기','날개 춤','구름 도약','창공의 소용돌이'],
 ['꽃잎 날리기','향기 가루','새봄의 꿀','가시덤불','만개 축제'],
 ['꼬리 파동','보랏빛 안개','뿔 공명','달그림자','용의 메아리'],
 ['불씨 튀기기','불꽃 꼬리','용암 발자국','태양 점화','화산 분출'],
 ['별 꼬리','여우 구슬','초승달 춤','은빛 여우불','일식의 고리'],
 ['눈뭉치','서리바람','빙하 발판','함박눈','설산의 포효'],
 ['작은 혜성','은하 조각','궤도 변경','별무리 폭발','우주 대행진'],
 ['물방울 톡','비눗방울','파도 타기','소용돌이','심해의 물결'],
 ['딸기 팡','달콤한 향','크림 회전','시럽 함정','무지개 잔치'],
 ['꼬리 치기','수풀 잠복','강물 가르기','늪지 감옥','거대 턱'],
 ['잎사귀 뻗기','구름 충전','전기 뿔','천둥 걸음','하늘 울림'],
 ['집게 튕기기','돌껍질','산호 찌르기','쌍집게','바위 쪼개기'],
 ['눈길 질주','얼음 미끄럼','물속 숨기','빙판 회전','빙산 충돌'],
 ['비취 인분','숲의 맥박','덩굴 방패','정원의 숨결','고대의 숲'],
 ['별불','달 그림자','여우불 흡수','그믐 베기','만월의 춤'],
 ['성운 방울','파도 장막','은하 충전','혜성 파도','별의 바다']
]
const traits=[
 {desc:'피해 절반 방어',guard:.5},
 {desc:'기력 +2',charge:2},
 {desc:'HP 12 회복',heal:12},
 {desc:'다음 공격 2배',boost:true,mod:-.34},
 {desc:'추가 피해 9',extra:9},
 {desc:'피해 절반 흡수',drain:true},
 {desc:'이번 반격 차단',guard:1,mod:-.22},
 {desc:'상대 HP 절반 이하 ×1.7',finish:true},
 {desc:'방어 30% · 회복 6',guard:.3,heal:6},
 {desc:'기력 +2 · 회복 5',charge:2,heal:5}
]
const pathsOfStudy=[
 [0,1,2,3,6],[1,4,6,7,3],[2,0,5,4,9],[3,5,1,6,7],[4,7,0,3,4],
 [5,2,3,8,6],[6,0,8,1,4],[7,4,6,5,3],[8,1,0,4,5],[9,5,1,6,2],
 [4,0,5,3,7],[2,1,4,6,3],[0,8,4,5,7],[1,4,6,9,4],[2,9,6,5,8],[4,3,5,7,4],[8,6,9,4,3]
]
// Neutral skills are independent of the type multiplier.
function lesson(id,k){
  if(k===-1)return {name:'몸통박치기',desc:'기력 +1',factor:1}
  const gift=k>=5?neighbors[k-5]:null
  const trait=traits[gift?gift.trait:pathsOfStudy[id][k]]
  return {...trait,name:gift?gift.gift:lessons[id][k],factor:(gift?1.45:[1.05,1.23,1.48,1.72,2.05][k])+(trait.mod||0)}
}
function learned(id,k){
  return k===-1||k>=0&&k<5&&level(id)>=learnAt[k]||k>=5&&s.jobs[k-5]===2
}
const equipped=id=>own(id).tech??0
function inUse(b,id){return b.cooldown>0?-1:equipped(id)}
function skillBook(id){
  if(!own(id))return
  const active=equipped(id)
  const lines=[0,1,2,3,4,...neighbors.flatMap((_,j)=>s.jobs[j]===2?[5+j]:[]),-1].map(k=>{
    const t=lesson(id,k),known=learned(id,k)
    const origin=k<0?'기본':k<5?'Lv.'+learnAt[k]:neighbors[k-5].name
    const label='<span>'+t.name+' <small>'+origin+' · '+(known?'피해 '+Math.round((12+2*level(id))*t.factor+(t.extra||0))+' · ':'')+t.desc+'</small></span>'
    return known?btn('equip:'+((id+1)*100+k+1),label+'<em>'+(k===active?'장착 중':'장착')+'</em>','row'+(k===active?' selected':'')):'<div class="row future">'+label+'<em>미습득</em></div>'
  }).join('')
  box(nick(id)+'의 기술',art(id,level(id),'bookMon')+
    '<div class="stats">첫 기술 효과 · '+conditions[ailments[id]][0]+' 3턴<br>전용 필살기 · '+skills[id]+'<br>기력 4 · '+bonuses[id]+'</div>'+
    more('기술 사용법','<p>첫 칸에 쓸 기술을 골라 봐. 사용 후 두 턴 동안은 몸통박치기로 바뀌어.</p>')+
    lines+(battle?'':btn('inspect:'+id,'성장 기록')+' ')+primary('close',battle?'배틀로':'닫기'))
}
function equip(value){
  const id=Math.floor(value/100)-1,k=value%100-1
  if(!own(id)||!learned(id,k)||battle&&(battle.busy||s.lead!==id))return
  own(id).tech=k;own(id).custom=true
  goBack()
  if(battle)moves()
  else {persist();toast(lesson(id,k).name+' 장착!')}
  fx('select')
}
const trainers=[
 {name:'수련생 하나',team:[1],lv:1,intro:'먼저 기력을 채우고 공격해 볼까?',after:'마을 동쪽에서 가온이 편지를 맡길 친구를 찾고 있어.'},
 {name:'숲지기 로이',team:[2,0],lv:2,intro:'나뭇잎 사이에서 자란 친구들이야. 옆면을 자세히 봐!',after:'꽃송이는 초원 북서쪽 풀숲에서 만날 수 있어. 보미가 찾고 있대.'},
 {name:'등산가 태오',team:[5,4],lv:4,intro:'불꽃 꼬리를 조심해! 이번 산길은 내가 안내할게.',after:'북서쪽 바위 사이의 동굴에 수호자가 살고 있어.'},
 {name:'물지기 소라',team:[9,8],lv:6,intro:'뾰족한 딸기콘과 둥근 버블통! 두 친구의 차이를 알아?',after:'남쪽 부두에서 나루에게 말을 걸어 봐. 낚시를 알려 줄 거야.'},
 {name:'탐험가 준',team:[6,3],lv:8,intro:'눈보라가 지나면 보랏빛 파동이 몰아칠 거야!',after:'천문대에서 챔피언을 만나려면 배지가 네 개 필요해.'},
 {name:'동굴 수호자',team:[5,7],lv:5,intro:'동굴의 두 별을 지나갈 수 있겠니?',after:'봉우리의 별지기는 여행 중 만난 사람들의 이야기를 좋아해.'}
]
function growthCard(id,before,msg){
  const l=level(id),evolved=stage(before)!==stage(l)
  const gauge=l<12?bar(own(id).xp-milestones[l-1],milestones[l]-milestones[l-1]):''
  const k=learnAt.findIndex(v=>v>l)
  const info=k<0?'':('다음 기술　Lv.'+learnAt[k]+' · '+lessons[id][k])
  return '<div class="milestone">'+(evolved?'<div class="transform">'+art(id,before)+'<span>▶</span>'+art(id,l)+'</div>':art(id,l))+
    '<p>'+msg+'</p><small>'+xpLabel(id)+'</small>'+gauge+'<small>'+info+'</small></div>'
}
function trainerIndex(v){return v.key==='boss'?5:v.z}
function done(v){
  if(v.key==='resident'&&v.z===3&&(s.jobs[0]===1||warpReady()))return false
  if(v.key==='leader')return s.won.includes(v.n)
  if(v.key==='coach'||v.key==='boss')return s.cleared.includes(trainerIndex(v))
  return v.key==='resident'&&s.jobs[v.z]===2
}
function challengeTrainer(v){
  const i=trainerIndex(v),t=trainers[i],won=done(v)
  box(t.name,face(v.person??v.n)+(won?'<div class="stats">대결 완료</div><p>'+t.after+'</p>'+primary('close','고마워!'):
    '<p>'+t.intro+'</p><div class="lineage">'+t.team.map(id=>art(id,t.lv)).join('')+'</div><p>Lv.'+t.lv+' · 이기면 대결 완료!</p>'+btn('close','나중에')+' '+primary(i===5?'cave':'coach','대결 시작')))
}
const neighbors=[
 {name:'우편배달부 가온',job:'호수로 보내는 편지',goal:'달빛 호수 남쪽 부두에서 나루에게 편지를 전해 줘.',gift:'바람 우편',trait:1,thanks:'나루가 네 소식을 기다리고 있었어. 덕분에 편지가 잘 도착했어!'},
 {name:'정원사 보미',job:'다섯 잎의 비밀',goal:'초원 북서쪽에서 오각기둥 도형몬 꽃송이를 데려와 줘. 진화한 모습도 좋아!',gift:'꽃잎 치유',trait:2,thanks:'꽃송이의 밑면처럼 오각형 모양으로 꽃밭을 꾸며 볼게!'},
 {name:'광부 돌이',job:'수정 금고의 암호',goal:'금고에 새겨진 세 입체도형의 수수께끼를 풀어 줘.',gift:'수정 장벽',trait:6,thanks:'금고 안의 수정은 빛을 받아서 단단한 막을 만든대.'},
 {name:'낚시꾼 나루',job:'달빛 부두의 보물',goal:'물에 빠진 별 조각 하나만 건져 줘. 찌가 잠기면 낚싯줄을 당겨!',gift:'물결 흡수',trait:5,thanks:'별 조각 덕분에 밤에도 배들이 부두를 찾을 수 있어.'},
 {name:'별지기 미리',job:'여행자의 별자리',goal:'길 위의 트레이너와 동굴 수호자 중 3명을 이기고 이야기를 들려줘.',gift:'유성 가속',trait:3,thanks:'네 여행을 별자리에 새겨 뒀어. 하늘을 볼 때마다 기억날 거야.'}
]
function findResident(i){
  if(map!==outdoors||s.zone!==i)return passInfo(i)
  else goBack()
  const v=spots.find(v=>v.key==='resident'&&v.z===i)
  if(v)showLocation(v)
}
const warpReady=()=>!s.warp&&badges()>=2&&s.jobs[0]===2&&s.zone===3&&map===outdoors
function warpTrial(){
  if(!warpReady())return
  fieldPuzzle('나루의 별문 시험',shapes[2],'오각기둥의 두 밑면을 이어 주는 모서리는 몇 개일까?',['5개','10개','15개'],'warpAnswer','starHint')
}
function warpAnswer(i){
  if(!warpReady()||!$('starHint'))return
  if(i!==0){fx('miss');$('starHint').textContent='한 밑면의 꼭짓점에서 반대편까지 하나씩 이어 봐.';return}
  s.warp=true;persist();fx('level')
  box('✦ 별문 이동 습득','<p>탐험 지도에서 방문한 지역으로 바로 이동할 수 있어!</p>'+primary('regionMap','전체 지도'))
}
function resident(i){
  const n=neighbors[i],state=s.jobs[i],sender=face(22+i)
  const delivering=i===3&&s.jobs[0]===1
  const ready=i===1&&own(2)||i===4&&s.cleared.length>=3
  let buttons=primary('close','다음에')
  if(!state)buttons=primary('accept:'+i,'의뢰 받기')
  else if(state===1){
    if(i===0)buttons=primary('visit:3','나루 위치 확인')
    if(ready)buttons=primary('complete:'+i,i===1?'꽃송이 보여 주기':'여행 이야기 들려주기')
    if(i===2)buttons=primary('safe','금고 열기')
    if(i===3)buttons=primary('fish','낚시 시작')
  }else buttons=primary('book:'+s.lead,'기술 보기')
  if(i===3&&warpReady())buttons=primary('warpTrial','✦ 별문 시험')+' '+buttons
  if(i===3&&!s.sluiceOpen)buttons+=' '+btn('waterGate','도형 수문 돕기')
  const detail=state===2?n.thanks:n.goal
  box(n.name,sender+(delivering?'<p>가온이 보낸 편지구나! 기다리고 있었어.</p>'+primary('complete:0','편지 전하기')+'<hr>':'')+
    '<div class="stats">'+n.job+' · '+['새 의뢰','진행 중','완료'][state]+'</div><p>'+detail+'</p>'+
    '<p class="note">'+(state===2?'배운 기술':'보상 기술')+' · '+n.gift+' ('+traits[n.trait].desc+')</p>'+buttons)
}
function acceptJob(i){
  if(s.jobs[i]!==0)return
  s.jobs[i]=1;persist();fx('open');resident(i)
}
function completeJob(i){
  if(s.jobs[i]!==1||i===1&&!own(2)||i===4&&s.cleared.length<3)return
  s.jobs[i]=2;s.coins+=30;persist();hud();updateTalk();drawAgain=true;fx('level')
  const n=neighbors[i]
  box('의뢰 완료!',face(i===0?25:i+22)+'<p>'+n.thanks+'</p><div class="stats">모두 '+n.gift+' 습득!<br>'+traits[n.trait].desc+' · 30코인</div>'+(i===0&&warpReady()?primary('warpTrial','✦ 별문 시험')+' ':'')+primary('book:'+s.lead,'기술 장착하기')+' '+btn('close','계속 탐험'))
}
const safeTasks=[
 ['두 밑면을 합쳐 꼭짓점이 10개야. 나는 어느 각기둥일까?',[0,2,3],2,'밑면 하나에 꼭짓점이 5개야.'],
 ['한 꼭짓점에서 삼각형 옆면 4개가 만나. 나는 어느 각뿔일까?',[5,6,4],5,'각뿔의 옆면 수는 밑면의 변 수와 같아.'],
 ['옆면을 높이를 따라 잘라 펼치면 직사각형이 돼. 나는 어느 굽은 도형일까?',[9,8],8,'밑면이 원 두 개이고 서로 평행해.']
]
function openSafe(step=0,hint=false){
  if(s.jobs[2]!==1)return
  const [q,group,correct,why]=safeTasks[step]
  box('수정 금고　'+(step+1)+'/3','<p>'+q+'</p>'+group.map(id=>btn('keyhole:'+(step*10+id),art(id)+'<span>'+shapes[id].solid+'</span>','row')).join('')+(hint?'<p>'+why+'</p>':''))
}
function keyhole(k){
  const i=Math.floor(k/10)
  if(safeTasks[i][2]!==k%10){fx('miss');return openSafe(i,true)}
  fx('correct')
  if(i===2)completeJob(2)
  else openSafe(i+1)
}
function fishing(){
  if(s.jobs[3]!==1)return
  box('달빛 낚시','<div id="pond"><i></i></div><p id="bite">찌가 물속으로 내려가면 당겨 봐!</p>'+primary('pull','줄 당기기'))
  const pond=$('pond')
  setTimeout(()=>{
    if(!popup.open||pond!==$('pond'))return
    pond.classList.add('bite');$('bite').textContent='찌가 잠겼어! 지금이야!';fx('select')
  },1200+Math.random()*1700)
}
function pull(){
  if($('pond')?.classList.contains('bite'))completeJob(3)
  else box('조금 빨랐어!','<p>찌가 잠길 때까지 기다려 봐.</p>'+primary('fish','다시 던지기'))
}
function trainerLog(){
  box('트레이너 수첩　'+s.cleared.length+'/6','<p class="note">이긴 상대에게 다시 말을 걸면 탐험 단서를 얻을 수 있어.</p>'+trainers.map((t,i)=>
    btn('track:'+i,face(27+i)+'<span>'+t.name+'<small>'+(i===5?'노을 산길 · 수정 동굴':areas[i])+' · Lv.'+t.lv+'</small></span><em>'+(s.cleared.includes(i)?'✓ 승리':'위치 확인')+'</em>','row')).join('')+btn('quest','모험 일지'))
}
function findTrainer(i){
  const z=i===5?2:i
  if(map!==outdoors||s.zone!==z)return passInfo(z)
  else goBack()
  const v=spots.find(x=>x.z===z&&x.key===(i===5?'cave':'coach'))
  if(v)showLocation(v)
}
function villageLog(){
  return btn('stamps','트레이너 수첩　'+s.cleared.length+'/6 ▶')+'<p>주민 의뢰　'+s.jobs.filter(x=>x===2).length+'/5</p>'+neighbors.map((n,j)=>btn('visit:'+j,'<span>'+n.job+'<small>'+areas[j]+' · '+n.name+'</small></span><em>'+['위치 확인','진행 중','완료'][s.jobs[j]]+'</em>','row')).join('')
}
