// A separate tab carries only species and evolution stage into the classroom.
;(()=>{
  const local=document.body.hasAttribute('data-classroom')
  if(!local&&location.protocol==='https:'&&location.search==='?teacher'){
    import('./teacher.js').then(m=>m.start()).catch(()=>box('중계실','새로고침 후 다시 접속해 주세요.'))
    return
  }
  const cloud=!local&&location.protocol==='https:'&&location.search==='?online'
  const roomKey=cloud?'sparkRoom':'room'
  const reset=()=>location.replace(location.pathname+(cloud?'?online':''))
  const levels=[1,5,10],name=p=>titleAt(p.id,levels[p.form])
  const card=p=>art(p.id,levels[p.form])+'<span>'+name(p)+' <small>'+shapes[p.id].solid+'</small></span>'
  const rules=()=>more('결투 규칙','둘 다 HP 120으로 시작해. 문제를 맞히면 기력 +1! 서로 기술을 고르면 동시에 공격해. 결계는 연속으로 쓸 수 없어. 30턴이 지나면 남은 HP로 승부를 가려. 모험 기록은 바뀌지 않아.')
  const note='<div id="duelNote" role="alert" class="duelNote"></div>'
  const warn=msg=>{if($('duelNote'))$('duelNote').textContent=msg}
  const field=(id,label,hint)=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" autocomplete="off" inputmode="'+(id==='roomCode'?'numeric':'url')+'" placeholder="'+hint+'" maxlength="'+(id==='roomCode'?(cloud?6:4):32)+'" required>'
  if(!local&&!cloud){
    acts.teacher=()=>window.open(location.pathname+'?teacher','_blank','noopener,noreferrer')
    acts.duel=()=>box('우리 반 결투','<p>함께 싸울 도형몬을 골라 줘.</p>'+partyOrder().map(id=>btn('duelist:'+id,card({id,form:stage(level(id))}),'row')).join('')+(location.protocol==='https:'?btn('teacher','선생님 중계실','btn duelWide'):'')+rules())
    acts.online=id=>window.open(location.pathname+'?online#duel='+id+','+stage(level(id)),'_blank','noopener,noreferrer')
    acts.duelist=id=>{
      const form=stage(level(id))
      box('교실 접속',btn('duel',card({id,form}),'row')+(location.protocol==='https:'?primary('online:'+id,'교실 참가'):'')+more('와이파이 결투','<form class="duelForm" id="connect">'+field('ip','선생님 PC 주소','192.168.0.23')+note+'<button class="btn primary">교실로 이동</button></form>'+
        more('선생님용 안내','같은 와이파이에서 Node.js가 설치된 PC로 start-classroom.cmd를 실행하세요. 화면에 표시된 주소를 알려 주세요. <a href="https://github.com/jink67-gm/figure/archive/refs/heads/main.zip">교실 서버 받기</a>')))
      $('ip').value=localStorage.getItem('duelIP')||''
      $('connect').onsubmit=e=>{
        e.preventDefault()
        const ip=$('ip').value.trim().replace(/^http:\/\//i,'').replace(/\/$/,'').replace(/:8765$/,'')
        if(!/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.0\.0\.1$)/.test(ip)||ip.split('.').length!==4||
          !ip.split('.').every(n=>/^(0|[1-9]\d{0,2})$/.test(n)&&Number(n)<256))return warn('선생님이 알려 준 와이파이 주소를 확인해 줘.')
        localStorage.setItem('duelIP',ip)
        window.open('http://'+ip+':8765/#duel='+id+','+form,'_blank','noopener,noreferrer')
      }
    }
    return
  }
  const imported=/^#duel=(\d{1,2}),([012])$/.exec(location.hash)
  if(imported&&+imported[1]<shapes.length){
    sessionStorage.setItem('visitor',JSON.stringify({id:+imported[1],form:+imported[2]}))
    history.replaceState(null,'',location.pathname+location.search)
  }
  const visitor=JSON.parse(sessionStorage.getItem('visitor')||'null')
  let player=visitor,session=JSON.parse(sessionStorage.getItem(roomKey)||'null')
  let clock,busy=false,done=false,previous='',lastRound=1
  const pause=ms=>new Promise(ok=>setTimeout(ok,ms))
  function panel(title,body){
    box(title,body)
    $('close').hidden=true
    if(cloud)popup.insertAdjacentHTML('beforeend',btn('returnSolo','모험 화면으로','btn duelWide'))
  }
  acts.returnSolo=async()=>{
    if(!done&&session){
      if(!confirm('결투방에서 나갈까?'))return
      done=true
      await import('./online.js').then(m=>m.leave(session)).catch(()=>{})
    }
    sessionStorage.removeItem(roomKey)
    location.replace(location.pathname)
  }
  popup.oncancel=e=>e.preventDefault()
  popup.onclick=null
  function choose(){
    const team=[0,4,8,9].map(id=>({id,form:0}))
    if(visitor)team.unshift(visitor)
    panel('우리 반 결투','<p>결투할 도형몬을 골라 줘.</p>'+team.map((p,i)=>btn('rent:'+i,card(p)+(p===visitor?'내 친구':'대여'),'row')).join('')+rules())
    acts.rent=i=>{player=team[i];lobby()}
  }
  function lobby(){
    panel('우리 반 결투',btn('rentList',card(player)+'변경','row')+
      (cloud?'':'<div class="duelForm">'+primary('hostRoom','방 만들기')+'</div>')+'<form id="joinRoom" class="duelForm">'+
      field('roomCode',cloud?'선생님이 알려 준 교실 번호':'친구 방 번호',cloud?'숫자 6자리':'숫자 4자리')+note+'<button class="btn">참가하기</button></form>'+rules())
    $('joinRoom').onsubmit=e=>{
      e.preventDefault()
      const code=$('roomCode').value
      if(!(cloud?/^[1-9]\d{5}$/:/^\d{4}$/).test(code))return warn('번호를 확인해 줘.')
      request('join',{...player,code})
    }
  }
  acts.rentList=()=>{if(!busy)choose()}
  acts.hostRoom=()=>request('create',player)
  function finish(label,desc){
    done=true
    clearTimeout(clock)
    sessionStorage.removeItem(roomKey)
    panel(label,'<p>'+desc+'</p>'+primary('againRoom','다시 결투하기'))
    acts.againRoom=()=>reset()
  }
  async function leave(){
    if(done||!confirm('결투방에서 나갈까?'))return
    done=true
    clearTimeout(clock)
    sessionStorage.removeItem(roomKey)
    if(cloud&&session)await import('./online.js').then(m=>m.leave(session)).catch(()=>{})
    else if(session)fetch('/duel',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({...session,action:'leave'})}).catch(()=>{})
    reset()
  }
  acts.cancelRoom=leave
  async function request(action='sync',extra={}){
    if(done)return
    if(busy){
      if(action!=='sync')setTimeout(()=>request(action,extra),100)
      return
    }
    if(session&&['create','join'].includes(action))return
    busy=true
    clearTimeout(clock)
    try{
      let data
      if(cloud){
        data=await (await import('./online.js')).request(action,extra,session)
        if(data.session)session=data.session
        if(data.pending){$('question').textContent='선택 전송 완료…';return}
        if(!data.me&&!data.error&&!data.end){
          if(!$('studentTicket'))panel('교실 '+session.code,'<p>선생님께 참가 번호를 알려 줘.</p><strong id="studentTicket" class="duelCode">'+data.ticket+'</strong><p>경기 배정 대기 중…</p>'+note+btn('cancelRoom','방 나가기'))
          return
        }
      }else{
      const response=await fetch('/duel',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...session,...extra,action}),signal:AbortSignal.timeout(4500)})
      data=await response.json()
      }
      if(done)return
      if(data.error)return session?finish('결투 종료',data.error):warn(data.error)
      if(!cloud)session={code:data.code,token:data.token}
      sessionStorage.setItem(roomKey,JSON.stringify(session))
      const key=JSON.stringify(data)
      if(key!==previous){await renderDuel(data);previous=key}
    }catch(e){
      console.error(e)
      previous=''
      if(!session)warn(cloud?'온라인 교실에 연결할 수 없어. 선생님께 교실 설정을 확인해 달라고 해 줘.':'교실 연결을 확인해 줘.')
      else if(!battle)panel('다시 연결 중…',btn('cancelRoom','방 나가기'))
      else $('question').textContent='다시 연결 중…'
    }finally{
      busy=false
      if(session&&!done)clock=setTimeout(()=>request(),cloud?260:850)
    }
  }
  function buttons(options,d,quiz){
    $('choices').innerHTML=options.map(([text,off])=>'<button class="choice'+(quiz?'':' move')+'" '+(off?'disabled':'')+'>'+text+'</button>').join('')
    Array.from($('choices').children).forEach((el,move)=>el.onclick=()=>{
      for(const child of $('choices').children)child.disabled=true
      request(quiz?'answer':'play',{move,step:d.me.step,round:d.round,key:d.key})
    })
  }
  async function renderDuel(d){
    const {me:a,other:b,question:q,end}=d
    if(end&&end!=='score')return finish('결투 종료',end==='leave'?'친구가 방을 나갔어.':'접속이 끊겼거나 대기 시간이 끝났어.')
    if(!b){
      panel('친구 기다리는 중','<div class="duelForm">친구에게 방 번호를 알려 줘.<strong class="duelCode">'+d.code+'</strong>'+note+btn('cancelRoom','방 나가기')+'</div>')
      return
    }
    if(!battle){
      goBack()
      battle={busy:true,id:b.id,l:levels[b.form],foe:name(b),q:{},live:false}
      $('world').hidden=$('opening').hidden=true
      $('game').hidden=false
      for(const key of ['switch','heal','hint','tech','catchNow','result'])$(key).hidden=true
      $('leave').onclick=leave
      $('leave').textContent='나가기'
      $('audio').innerHTML=icon(sound?'sound':'mute')
      $('encounter').textContent='결투방 '+d.code
      syncTrack()
      studyOpponent()
    }
    const live=!q&&b.step===3
    $('arena').hidden=!live
    $('study').hidden=live
    battle.live=live
    if(!live)battleScene()
    $('choices').innerHTML=''
    if(a.step&&a.step!==battle.step){
      battle.step=a.step
      fx(d.correct?'correct':'miss')
      $('question').textContent=d.correct?'정답! 기력 +1':'정답은 '+d.solution
      await pause(900)
    }
    if(!live){
      $('badge').textContent='배틀 준비 '+Math.min(a.step+1,3)+'/3　◆ '+a.energy
      $('question').textContent=q?q.text:'친구가 문제를 풀고 있어…'
      if(q)buttons(q.opts.map(o=>[o]),d,true)
      return
    }
    syncTrack()
    for(const [i,p] of [a,b].entries()){
      const el=$(i?'theirs':'mine')
      el.firstChild.innerHTML=(i?'':face(6))+'<span>'+name(p)+' <small>◆ '+p.energy+'</small></span>'+bar(p.hp,120)+'<small>'+shapes[p.id].solid+'　HP '+p.hp+'/120</small>'
      sprite(el.lastChild,p.id,p.form,false,!i)
    }
    battleScene()
    $('badge').textContent=Math.min(30,d.round)+'턴　기력 '+('◆'.repeat(a.energy))+('◇'.repeat(4-a.energy))
    if(d.last&&lastRound!==d.round){
      lastRound=d.round
      for(const [i,{hit,move}] of d.last.entries()){
        const p=i?b:a
        const skill=['결계 깨기',strikes[typeOf(p.id)],'결계',skills[p.id]][move]
        $('question').textContent=name(p)+' · '+skill+(hit?' −'+hit:'')
        if(move!==2){
          fx(move===3?'special':'strike',move===3?p.id:typeOf(p.id))
          impact(!i,move===3,hit,move===3?420:220,move===3,a.id,p.form)
        }
        await pause(move===3?900:560)
      }
    }
    if(end)return finish(a.hp===b.hp?'무승부':a.hp>b.hp?'승리!':'아쉬운 패배',name(a)+' '+a.hp+' HP　·　'+name(b)+' '+b.hp+' HP')
    $('question').textContent=d.waiting?'선택 완료! 친구를 기다리는 중…':'어떤 기술을 쓸까?'
    if(d.waiting)return
    const option=(title,detail,desc,off)=>['<small>'+detail+'</small><b>'+title+'</b><span>'+desc+'</span>',off]
    buttons([
      option('결계 깨기','무속성','18 피해 · 방어 시 12'),
      option(strikes[typeOf(a.id)],'상성 ×'+advantage(a.id,b.id),d.powers[1]+' 피해 · 기력 +1'),
      option('결계','방어',a.guarded?'한 턴 대기':'공격 차단 · 기력 +2',a.guarded),
      option(skills[a.id],'필살기',a.energy<4?'기력 '+(4-a.energy)+' 필요':'38 피해',a.energy<4)
    ],d,false)
  }
  if(session)request()
  else if(visitor)lobby()
  else choose()
})()
