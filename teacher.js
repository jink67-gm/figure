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
// Persist only a non-exportable, browser-specific key. The PIN stays in memory.
async function deviceKey(create){
  const raw=crypto.getRandomValues(new Uint8Array(32))
  const fresh=create&&await crypto.subtle.importKey('raw',raw,'PBKDF2',false,['deriveBits'])
  raw.fill(0)
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('figure-studio-v1',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('keys')
    req.onerror=()=>reject(Error('storage'))
    req.onsuccess=()=>{
      const store=req.result
      const tx=store.transaction('keys',create?'readwrite':'readonly')
      const keys=tx.objectStore('keys'),get=keys.get('device')
      tx.onabort=()=>{store.close();reject(Error('storage'))}
      get.onsuccess=()=>{if(create&&!get.result)keys.add(fresh,'device')}
      tx.oncomplete=()=>{store.close();resolve(get.result||fresh)}
    }
  })
}
async function proofFor(pin,create=false){
  if(!/^(?:[0-9]{4}|[0-9]{6})$/.test(pin))throw Error('pin')
  const key=await deviceKey(create)
  if(!key)throw Error('device')
  const salt=new TextEncoder().encode('figure:teacher:v1:'+pin)
  const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},key,256)
  return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
const pinInput=id=>'<input type="password" id="'+id+'" inputmode="numeric" minlength="4" maxlength="6" pattern="[0-9]{4}([0-9]{2})?" autocomplete="off" placeholder="숫자 4자리 또는 6자리" title="숫자 4자리 또는 6자리를 입력하세요" required>'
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
  popup.insertAdjacentHTML('beforeend',more('처음 등록 · PIN 변경','<p>교사용 브라우저에서만 설정하세요. Firebase 익명 로그인을 켜고 새 규칙을 게시하세요.</p><button class="btn" id="copyRules">규칙 복사</button> <a target="_blank" rel="noopener" href="https://github.com/jink67-gm/figure/blob/main/FIREBASE.md">설정 안내</a>'+
    '<form id="enroll" class="duelForm"><label for="newPin">새 PIN</label>'+pinInput('newPin')+'<label for="repeatPin">한 번 더 입력</label>'+pinInput('repeatPin')+'<button class="btn">등록값 만들기</button></form><div id="enrollResult" hidden><button class="btn primary" id="copyProof">등록값 복사</button><p>Firebase 데이터의 setup/teacherProof에 붙여넣으세요. setup/apiKey에는 웹 API 키를 넣으세요. 등록값은 공유하지 마세요.</p></div>'))
  $('enroll').onsubmit=async e=>{
    e.preventDefault()
    const pin=$('newPin').value
    if(pin!==$('repeatPin').value)return error('두 PIN이 달라요.')
    $('newPin').value=$('repeatPin').value=''
    try{
      const value=await proofFor(pin,true)
      error('')
      $('enrollResult').hidden=false
      $('copyProof').textContent='등록값 복사'
      $('copyProof').onclick=async e=>{
        try{
          await navigator.clipboard.writeText(value)
          e.target.textContent='복사 완료'
          e.target.onclick=null
        }catch{error('브라우저의 클립보드 권한을 확인하세요.')}
      }
      $('copyProof').scrollIntoView({block:'nearest'})
    }catch{error('이 브라우저에 등록할 수 없어요. 일반 창에서 저장 권한을 확인하세요.')}
  }
  $('copyRules').onclick=async e=>{
    try{
      const r=await fetch('./database.rules.json',{cache:'no-store'})
      const rules=await r.json()
      if(!rules.rules?.staff)throw Error()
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
      const pin=$('staffPin').value
      $('staffPin').value=''
      const proof=await proofFor(pin)
      const c=await connect(true)
      db=c.db;ref=c.ref
      await c.login.authStateReady()
      const user=c.login.currentUser||(await c.auth.signInAnonymously(c.login)).user
      const path=ref('staff/'+user.uid)
      await db.onDisconnect(path).remove()
      await db.set(path,{proof,at:db.serverTimestamp()})
      session=c
      const rooms=(await db.get(ref('rooms'))).val()||{}
      const active=Object.keys(rooms).find(k=>rooms[k].until>now())
      if(active)return open(active)
      screen('선생님 중계실','<p>교실은 2시간 동안 열려요.</p><button class="btn primary" id="createStudio">방 만들기</button> '+back)
      home()
      $('backHome').onclick=async()=>{await logout();location.replace(location.pathname)}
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
      if(session)await logout()
      error(e.message==='device'?'이 브라우저에서 먼저 PIN을 등록하세요.':e.message==='setup'?'Firebase의 setup/apiKey와 새 규칙을 확인하세요.':'PIN과 등록값, 익명 로그인 설정을 확인하세요.')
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
