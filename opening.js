// Manual snapshots have their own keys so walking only changes the automatic save.
const saveSlots=[1,2,3]
let previousAdventure=null

function describeRecord(record){
  const id=record.lead
  const level=milestones.filter(x=>record.collection[id].xp>=x).length
  let place=areas[record.zone]
  if(record.pass)place=passNames[record.pass]
  if(record.trail)place=routesByZone[record.zone][0]
  if(record.room)place=outdoors.spots.find(v=>v.key===record.room&&v.z===record.zone)?.label||place
  const count=record.won.filter(i=>i<4).length
  return place+' · '+titleAt(id,level)+' Lv.'+level+' · 배지 '+count+'/4'
}
function recordDate(record){
  if(!record.savedAt)return '이전 모험'
  return new Date(record.savedAt).toLocaleString('ko-KR',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
}
function showRecords(writing){
  const rows=saveSlots.map(i=>{
    const data=read('slot'+i,null)
    const label=data?describeRecord(data)+'<small>'+recordDate(data)+'</small>':'빈 칸'
    const body='<b>'+i+'</b><span>'+label+'</span>'
    if(!writing&&!data)return '<div class="row future">'+body+'</div>'
    return btn((writing?'writeSlot:':'askLoad:')+i,body+'<em>'+(writing?'저장':'열기')+'</em>','row')
  })
  box(writing?'게임 저장':'저장한 모험 불러오기',
    '<p class="note">이 기기의 현재 브라우저에 저장돼.</p>'+rows.join('')+btn('close','닫기'))
}
function writeSlot(i,confirmed=false){
  if(battle||s.lead===null||!saveSlots.includes(i))return
  const old=read('slot'+i,null)
  if(old&&!confirmed)return box(i+'번 기록을 덮어쓸까?',
    '<p>'+describeRecord(old)+'</p><p>'+recordDate(old)+'</p>'+btn('close','취소')+' '+primary('overwrite:'+i,'덮어쓰기'))
  const data={...s,savedAt:Date.now()}
  if(!save('slot'+i,data))return box('저장 실패','<p>브라우저의 저장 공간과 사이트 데이터 설정을 확인해 줘.</p>'+btn('close','닫기'))
  goBack()
  toast(i+'번에 저장했어! · '+recordDate(data))
  fx('loot')
}
function loadSlot(i){
  const data=read('slot'+i,null)
  if(!data||battle)return
  if(!save('rpg',data))return box('불러오기 실패','<p>자동 저장 공간을 확인해 줘.</p>'+btn('close','닫기'))
  $('storyBox')?.remove()
  previousAdventure=null
  s=data
  stock(s)
  goBack()
  build()
  enterWorld()
  toast(i+'번 기록을 불러왔어.')
}
function enterWorld(){
  $('opening').hidden=true
  $('world').inert=false
  size()
  render(performance.now())
  syncTrack()
}
function titleScreen(){
  $('storyBox')?.remove()
  goBack()
  stop()
  if(previousAdventure&&s.lead===null){
    s=previousAdventure
    build()
  }
  previousAdventure=null
  $('toast').hidden=true
  $('world').inert=true
  $('opening').hidden=false
  $('titleMark').src=$('logo').src
  $('companions').innerHTML=[4,0,8].map(id=>art(id)).join('')
  paint($('companions'))
  const hasGame=s.lead!==null
  const resume=hasGame?'<div class="resumeInfo">'+describeRecord(s)+'</div>'+primary('resume','▶ 이어하기'):''
  const start=hasGame?btn('reset','새 모험'):primary('reset','▶ 모험 시작')
  $('openingMenu').innerHTML=resume+'<div>'+start+' '+btn('loadList','불러오기')+'</div>'
  $('openingMenu').querySelector('button').focus({preventScroll:true})
  paintSky()
}
function askNewAdventure(){
  if(s.lead===null)return tellStory(0)
  box('새 모험을 시작할까?','<p>새 친구를 고르면 자동 저장 기록이 바뀌어. 수동 저장한 모험은 언제든 불러올 수 있어.</p>'+
    btn('saveList','현재 모험 저장')+' '+primary('story:0','새 모험 시작'))
}
const prologue=[
  '어서 와! 나는 솔 박사야. 너도 별빛 리그에 도전하러 왔구나! 네 명의 관장을 이기고 배지를 모으면 출전할 수 있단다.',
  '저기 북쪽 길이 보이니? 풀숲에서 도형몬을 만나면 몸통을 잘 살펴봐. 자, 누가 너와 첫 배틀에 나갈까?'
]
function tellStory(page){
  goBack()
  if(page===0){
    if(s.lead!==null)previousAdventure=s
    s=fresh()
    dir=2
    build()
    enterWorld()
    $('starter').hidden=true
    $('world').insertAdjacentHTML('beforeend','<section id="storyBox" class="panel prologue"></section>')
  }
  const final=page===prologue.length-1
  const scene=$('storyBox')
  scene.innerHTML=face(9)+'<div><strong>솔 박사</strong><p aria-live="polite">'+prologue[page]+'</p></div><footer>'+
    (final?'':btn('pickStarter','건너뛰기'))+primary(final?'pickStarter':'story:'+(page+1),final?'친구 고르기':'다음 ▶')+'</footer>'
  scene.querySelector('.primary').focus({preventScroll:true})
  animate(scene.querySelector('p'),[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],250)
}
const openingActions={
  resume:enterWorld,titleScreen,story:tellStory,
  pickStarter(){
    $('storyBox')?.remove()
    dir=0
    $('starter').hidden=false
    $('picks').querySelector('button').focus({preventScroll:true})
  },
  saveList:()=>showRecords(true),loadList:()=>showRecords(false),
  writeSlot:i=>writeSlot(i),overwrite:i=>writeSlot(i,true),
  askLoad(i){
    const data=read('slot'+i,null)
    if(!data)return
    box(i+'번 모험을 불러올까?','<p>'+describeRecord(data)+'</p><p>자동 저장 기록이 이 모험으로 바뀌어.</p>'+btn('close','취소')+' '+primary('loadSlot:'+i,'불러오기'))
  },
  loadSlot
}

function paintSky(){
  const canvas=$('panorama')
  const h=300,w=Math.max(120,Math.round(innerWidth/innerHeight*h))
  canvas.width=w
  canvas.height=h
  const p=PX.pen(canvas),{r,dot,line,ctx}=p,rand=PX.rand(831)
  const sky=['#171947','#26255f','#34358b','#4945a1','#6253b1','#8766c2','#ba7dbd','#f496a4','#ffbd8a','#ffe594']
  sky.forEach((color,i)=>r(0,i*17,w,17,color))
  for(let i=0;i<w/2;i++){
    const x=rand(w),y=rand(119)
    r(x,y,1,1,'#fffce8')
    if(!rand(9)){r(x-2,y,5,1,'#ffedaf');r(x,y-2,1,5,'#ffffcf')}
  }
  const moon=Math.round(w*.86)
  dot(moon,w<230?86:41,16,16,'#fff5b1')
  dot(moon-6,w<230?80:35,15,15,w<230?'#6253b1':'#34358b')
  for(let i=0;i<w/38;i++){
    const x=rand(w),y=93+rand(43)
    for(let j=0;j<4;j++)dot(x+j*7,y-rand(5),10,4+rand(6),'#ffc3b7')
    r(x-12,y+2,43,3,'#ae74ab')
  }
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<w;x++){
      const top=Math.round(144+layer*12+Math.sin(x/26+layer*4)*13+Math.sin(x/9)*4+rand(2))
      r(x,top,1,190-top,['#8562a9','#4d4b96','#293d70'][layer])
    }
  }
  r(0,181,w,119,'#4073b4')
  for(let i=0;i<w;i++)r(rand(w),182+rand(34),rand(12)+1,1,rand(3)?'#6ba7da':'#ffcab0')
  const grove=[0,1,2].map(i=>PX.tree(1,i))
  for(let x=0;x<w+20;x+=12){
    const y=206-Math.floor(32*Math.pow(2*x/w-1,4))
    if(Math.abs(x-w/2)>Math.min(114,w*.37))ctx.drawImage(grove[rand(3)],x-18,y-40)
    dot(x,y+6,16,10,'#16374b')
    dot(x,y+2,12,7,'#47b580')
  }
  r(0,210,w,90,'#23755e')
  for(let y=204;y<300;y+=6)for(let x=0;x<w;x+=6){
    const X=x+rand(5)
    line(X,y,X+1,y-2,rand(2)?'#389569':'#175960')
    if(!rand(10))PX.flower(p,X,y,['#ffcf56','#ff8397','#d2faff'][rand(3)])
  }

}
window.addEventListener('resize',()=>{if(!$('opening').hidden)paintSky()})
