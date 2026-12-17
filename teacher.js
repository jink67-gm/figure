import {connect,ticket,now} from './online.js'
import {pair,judge,due} from './referee.mjs'
let db,ref,code,room,selected=[],watching,unsub,previous='',working=false
const levelOf=p=>[1,5,10][p.form]
const title=p=>titleAt(p.id,levelOf(p))
const error=msg=>{if($('studioNote'))$('studioNote').textContent=msg}
const note='<p id="studioNote" role="alert"></p>'
function screen(label,html){
  box(label,html+note)
  $('close').hidden=true
  popup.oncancel=e=>e.preventDefault()
  popup.onclick=null
}
const back='<button class="btn" id="backHome">모험으로</button>'
function home(){$('backHome').onclick=()=>location.replace(location.pathname)}
export function start(){
  screen('선생님 중계실','<form class="duelForm" id="staffLogin"><label>교사 이메일<input id="staffEmail" autocomplete="username" type="email" required></label><label>비밀번호<input id="staffPw" type="password" autocomplete="current-password" required></label><button class="btn primary">교사 로그인</button></form>'+back)
  popup.insertAdjacentHTML('beforeend',more('첫 수업 설정','<p>Firebase에서 익명·이메일 로그인을 켜고 교사 계정을 만드세요. 교실 규칙을 게시하고 데이터에 setup/teacherUid와 setup/apiKey를 추가하세요.</p><button class="btn" id="copyRules">규칙 복사</button> <a target="_blank" rel="noopener" href="https://github.com/jink67-gm/figure/blob/main/FIREBASE.md">설정 안내</a>'))
  $('copyRules').onclick=async e=>{
    try{
      const r=await fetch('./database.rules.json',{cache:'no-store'})
      const rules=await r.json()
      if(!rules.rules?.rooms)throw Error()
      await navigator.clipboard.writeText(JSON.stringify(rules,null,2))
      e.target.textContent='복사 완료'
    }catch{error('설정 안내에서 규칙 파일을 열어 주세요.')}
  }
  home()
  $('staffLogin').onsubmit=async e=>{
    e.preventDefault()
    const button=e.target.querySelector('button')
    button.disabled=true
    error('교실 확인 중…')
    try{
      const c=await connect(true)
      db=c.db;ref=c.ref
      await c.auth.signInWithEmailAndPassword(c.login,$('staffEmail').value.trim(),$('staffPw').value)
      $('staffPw').value=''
      const rooms=(await db.get(ref('rooms'))).val()||{}
      const active=Object.keys(rooms).find(k=>rooms[k].until>now())
      if(active)return open(active)
      screen('선생님 중계실','<p>교실은 2시간 동안 열려요.</p><button class="btn primary" id="createStudio">방 만들기</button> '+back)
      home()
      $('createStudio').onclick=async e=>{
        e.target.disabled=true
        const number=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
        try{
          const result=await db.runTransaction(ref('rooms'),all=>{
            if(Object.values(all||{}).some(r=>r.until>now()))return
            return {[number]:{until:now()+7200000}}
          },{applyLocally:false})
          if(!result.committed)return location.reload()
          open(number)
        }catch{error('방을 열 수 없습니다. 규칙과 접속을 확인하세요.');e.target.disabled=false}
      }
    }catch(e){
      button.disabled=false
      error(e.message==='setup'?'Firebase의 setup/apiKey와 교실 규칙을 확인하세요.':'교사 계정과 등록된 UID, 인터넷 연결을 확인하세요.')
    }
  }
}
function open(number){
  code=number
  popup.classList.add('studio')
  screen('교실 '+code,'<div id="scoreboard"></div>')
  unsub=db.onValue(ref('rooms/'+code),s=>{
    room=s.val()
    if(!room)return closed()
    draw()
    referee()
  },()=>error('중계 연결이 끊겼습니다. 다시 로그인하세요.'))
  db.onValue(ref('.info/connected'),s=>error(s.val()?'':'인터넷 연결 대기 중…'))
  setInterval(referee,1500)
}
function closed(){
  unsub?.()
  room=null
  screen('교실 종료',back)
  home()
}
async function referee(){
  if(!room||working)return
  if(room.until<=now())return closed()
  if(!Object.values(room.matches||{}).some(r=>due(r,now())))return
  working=true
  try{
    await db.runTransaction(ref('rooms/'+code),data=>{
      if(!data)return
      let changed=false
      for(const [id,r] of Object.entries(data.matches||{})){
        if(!judge(r,now()))continue
        changed=true
        if(r.end)for(const p of r.players)if(data.seats?.[p.uid]===id)delete data.seats[p.uid]
      }
      if(changed)return data
    },{applyLocally:false})
  }catch{error('판정 재시도 중…')}
  finally{working=false}
}
const status=r=>r.end?(r.end!=='score'?'경기 중단':r.players[0].hp===r.players[1].hp?'무승부':ticket(r.players[r.players[0].hp>r.players[1].hp?0:1].uid)+' 승리'):r.state==='quiz'?'몸통 퀴즈':r.round+'턴'
function draw(){
  const board=$('scoreboard')
  if(!board||!room)return
  const entries=Object.entries(room.requests||{})
  selected=selected.filter(uid=>room.requests?.[uid]!=null)
  const match=room.matches?.[watching]
  let html
  if(match){
    const cards=match.players.map((p,i)=>{
      const move=match.last?.[i],skill=move&&['결계 깨기',strikes[typeOf(p.id)],'결계',skills[p.id]][move.move]
      const text=match.state==='quiz'?'문제 '+p.step+' / 3':move?skill+' · '+move.hit+' 피해':'기술 선택 중'
      return '<div class="castCard"><b>'+ticket(p.uid)+' · '+title(p)+'</b>'+art(p.id,levelOf(p))+bar(p.hp,120)+'<div>HP '+p.hp+' / 120　◆ '+p.energy+'</div><strong>'+text+'</strong></div>'
    })
    html='<h2>'+status(match)+'</h2><div class="castArena">'+cards.join('<span>VS</span>')+'</div><button id="allGames" class="btn">전체 경기</button> <button id="fullCast" class="btn">전체 화면</button>'
  }else{
    html='<p>학생 두 명을 선택하세요 · 대기 '+entries.length+'명</p><div class="seatGrid">'+entries.map(([u,v],i)=>'<button class="btn '+(selected.includes(u)?'primary':'')+'" data-seat="'+i+'">'+ticket(u)+' · '+titleAt(v%17,[1,5,10][Math.floor(v/17)])+'</button>').join('')+'</div><button class="btn primary" id="kickOff" '+(selected.length!==2?'disabled':'')+'>선택한 두 명 경기 시작</button><hr>'+
      Object.entries(room.matches||{}).reverse().map(([id,r])=>'<button class="btn duelWide" data-watch="'+id+'">'+r.players.map(p=>ticket(p.uid)).join(' vs ')+'　'+status(r)+' · 중계</button>').join('')+
      '<p class="small">판정을 위해 이 탭을 열어 두세요.</p><button id="endStudio" class="btn">교실 닫기</button>'
  }
  if(previous===html)return
  previous=html
  board.innerHTML=html
  paint(board)
  if(match){
    $('allGames').onclick=()=>{watching=null;draw()}
    $('fullCast').onclick=()=>document.fullscreenElement?document.exitFullscreen():popup.parentElement.requestFullscreen?.()
    return
  }
  board.querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{
    const uid=entries[+b.dataset.seat][0]
    if(selected.includes(uid))selected=selected.filter(v=>v!==uid)
    else selected=[...selected.slice(-1),uid]
    draw()
  })
  board.querySelectorAll('[data-watch]').forEach(b=>b.onclick=()=>{watching=b.dataset.watch;draw()})
  $('kickOff').onclick=async e=>{
    const team=[...selected],id=crypto.randomUUID().replaceAll('-','')
    e.target.disabled=true
    try{
      const res=await db.runTransaction(ref('rooms/'+code),data=>{
        if(!data||data.until<=now()||team.length!==2||team.some(u=>data.requests?.[u]==null||data.seats?.[u]))return
        data.matches??={}
        data.seats??={}
        data.matches[id]=pair(code,team.map(u=>[u,data.requests[u]]),now(),data.until)
        for(const u of team){delete data.requests[u];data.seats[u]=id}
        return data
      },{applyLocally:false})
      if(res.committed){watching=id;selected=[];draw()}
      else error('참가 명단을 다시 확인하세요.')
    }catch{error('시작 실패 · 교실 연결을 확인하세요.')}
    finally{e.target.disabled=false}
  }
  $('endStudio').onclick=async()=>{
    if(confirm('모든 경기를 종료하고 교실 기록을 지울까요?'))await db.remove(ref('rooms/'+code))
  }
}
