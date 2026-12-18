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
// PIN is shared across schools. Authorization for each room is bound to its creator.
async function proofFor(pin){
  if(!/^[0-9]{4}$/.test(pin))throw Error('pin')
  const bytes=new TextEncoder()
  const key=await crypto.subtle.importKey('raw',bytes.encode(pin),'PBKDF2',false,['deriveBits'])
  const hash=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes.encode('figure:community:v2')},key,256)
  return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
}
const pinInput=id=>'<input type="password" id="'+id+'" inputmode="numeric" minlength="4" maxlength="4" pattern="[0-9]{4}" autocomplete="off" placeholder="숫자 4자리" required>'
let session
async function logout(){
  if(session){
    const c=session
    session=null
    await db.remove(ref('staff/'+c.login.currentUser.uid)).catch(()=>{})
    await c.auth.signOut(c.login).catch(()=>{})
  }
}
export function start(){
  screen('선생님 중계실','<form class="duelForm" id="staffLogin"><label for="staffPin">교사 PIN</label>'+pinInput('staffPin')+'<button class="btn primary">중계실 입장</button></form>'+back)
  popup.insertAdjacentHTML('beforeend',more('중계실 사용법','<p>교사용 공용 PIN으로 입장한 뒤 학생들에게는 6자리 교실 번호만 알려 주세요. 이 탭에서 만든 교실만 관리할 수 있습니다.</p>'))
  home()
  $('staffLogin').onsubmit=async e=>{
    e.preventDefault()
    const button=e.target.querySelector('button')
    button.disabled=true
    error('교실 확인 중…')
    try{
      const pin=$('staffPin').value
      $('staffPin').value=''
      const proof=await proofFor(pin)
      const c=await connect(true)
      db=c.db;ref=c.ref
      await c.login.authStateReady()
      const user=c.login.currentUser||(await c.auth.signInAnonymously(c.login)).user
      const path=ref('staff/'+user.uid)
      const saved=sessionStorage.getItem('studioNumber')
      const number=/^[1-9][0-9]{5}$/.test(saved)?saved:String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
      await db.remove(path)
      await db.onDisconnect(path).remove()
      await db.set(path,{proof,code:number,at:db.serverTimestamp()})
      session=c
      let active
      try{active=(await db.get(ref('rooms/'+number))).val()}
      catch{
        sessionStorage.removeItem('studioNumber')
        throw Error('conflict')
      }
      if(active&&active.owner===user.uid&&active.until>now())return open(number)
      screen('선생님 중계실','<p>교실은 2시간 동안 열려요.</p><button class="btn primary" id="createStudio">방 만들기</button> '+back)
      home()
      $('backHome').onclick=async()=>{await logout();location.replace(location.pathname)}
      $('createStudio').onclick=async e=>{
        e.target.disabled=true
        try{
          const result=await db.runTransaction(ref('rooms/'+number),old=>{
            if(old&&old.until>now())return
            return {owner:user.uid,until:now()+7200000}
          },{applyLocally:false})
          if(!result.committed)return location.reload()
          open(number)
        }catch{error('방을 열 수 없습니다. 새로고침 후 다시 시도하세요.');e.target.disabled=false}
      }
    }catch(e){
      button.disabled=false
      if(session)await logout()
      error(e.message==='conflict'?'교실 번호를 다시 배정합니다. PIN을 다시 입력하세요.':e.message==='setup'?'교실 설정을 확인해 주세요.':'교사 PIN 또는 인터넷 연결을 확인하세요.')
    }
  }
}
function open(number){
  sessionStorage.setItem('studioNumber',number)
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
  sessionStorage.removeItem("studioNumber")
  room=null
  logout()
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
