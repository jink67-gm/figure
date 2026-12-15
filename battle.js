function challenge(i){
  const gym=gyms[i]
  if(i===4&&badges()<4)return box('별빛 리그',face(gym.face)+'<p>나는 챔피언 노바야. 네 체육관의 배지를 모두 모으면 나와 대결할 수 있어!</p>'+primary('record','배지 확인'))
  box((i===4?'챔피언 ':'관장 ')+gym.name,face(gym.face)+'<p>'+gym.quote+'</p><div class="stats">'+gym.type+' · Lv.'+gym.lv+'<div class="lineage">'+gym.team.map(id=>art(id,gym.lv)).join('')+'</div></div><p>'+medal(i)+' '+(s.won.includes(i)?'다시 도전하기':gym.badge+(i===4?' 타이틀':' 배지'))+'</p>'+btn('close','나중에')+' '+primary('gym:'+i,'대결 시작'))
}
function startFight(kind,n){
  if(battle||s.lead===null)return
  if(kind==='gym'&&n===4&&badges()<4)return challenge(4)
  goBack();stop();persist()
  const z=s.zone, gym=kind==='gym'?gyms[n]:null
  const wild=kind==='wild'
  const roster=gym?gym.team:wild?[n]:kind==='cave'?[5,7]:[shuffled(wildGroups[z].length?wildGroups[z]:[0,1,2])[0]]
  const l=gym?gym.lv:kind==='cave'?5:Math.max(1,2*z-1)
  const label=gym?(n===4?'챔피언 ':'관장 ')+gym.name:wild?'야생 도형몬':kind==='cave'?'동굴의 수호자':'친선 대결'
  battle={kind,n,roster,l,index:0,combo:0,busy:false,used:new Set([s.lead]),label,wild,gym}
  $('world').hidden=true;$('game').hidden=false;$('toast').hidden=true
  const bg=kind==='cave'?media.field10:(z===4||n===4&&gym)?media.field7:terrain[Math.max(0,z-1)]
  $('game').style.setProperty('--land','url("'+bg+'")')
  window.scrollTo(0,0)
  syncTrack();fx('open');enemy()
}
function enemy(){
  const b=battle
  b.id=b.roster[b.index];b.max=(b.wild?38:48)+6*b.l+(b.gym?5*b.index:0)
  b.hp=b.max;b.turn=0;b.deck=[];b.missed=[]
  b.foe=titleAt(b.id,b.wild?1:b.l)
  nextQuestion()
}
function drawBattle(){
  const b=battle,id=s.lead
  $('audio').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>'
  $('encounter').innerHTML=b.label+(b.roster.length>1?' · '+(b.index+1)+'/'+b.roster.length:'')
  $('badge').innerHTML='<i>'+icon('gem')+'</i>'+(b.combo>=2?skills[id]+' 준비':b.combo?'연속 정답 × 1':'도형 대결')
  $('heal').textContent='♥ 주스 '+s.juice
  $('mine').classList.toggle('shield',!!b.shield)
  $('heal').disabled=!s.juice||own(id).hp===maxHP(id)
  for(const player of [true,false]){
    const el=$(player?'mine':'theirs'),l=player?level(id):b.l
    const hp=player?own(id).hp:b.hp,max=player?maxHP(id):b.max
    el.firstChild.innerHTML='<span>'+(player?nick(id):b.foe)+' <small>Lv.'+l+'</small></span>'+bar(hp,max)+'<small>HP '+hp+' / '+max+'</small>'
    sprite(el.lastChild,player?id:b.id,stage(!player&&b.wild?1:l))
  }
}
function nextQuestion(retry=false){
  const b=battle
  b.busy=false
  $('result').hidden=true
  if(!retry){
    b.missed=[]
    if(!b.deck.length){
      const m={...shapes[b.id],name:b.foe},qs=questions(m)
      if(!b.turn&&b.wild&&!own(b.id))b.deck=[qs[0],...shuffled(qs.slice(1))]
      else b.deck=shuffled(qs)
    }
    b.q=b.deck.shift()
    b.turn++
  }
  drawBattle()
  const q=b.q
  $('question').innerHTML=q.text
  $('choices').replaceChildren()
  q.options.forEach((option,i)=>{
    const btn=document.createElement('button')
    btn.className='choice'+(option.length>5?' long':'')
    const polygon={삼각형:'20,3 38,35 2,35',사각형:'4,4 36,4 36,36 4,36',오각형:'20,2 38,15 31,36 9,36 2,15',육각형:'20,2 36,11 36,29 20,38 4,29 4,11'}[option]
    if(polygon)btn.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="'+polygon+'" fill="var(--pic)" stroke="var(--edge)" stroke-width="3" stroke-linejoin="round"/></svg>'
    if(option.endsWith('개'))btn.innerHTML='<small>'+option+'</small>'
    else btn.append(option)
    if(b.missed.includes(i)){btn.disabled=true;btn.classList.add('missed')}
    btn.onclick=()=>answer(i)
    $('choices').append(btn)
  })
}
function answer(i){
  const b=battle
  if(!b||b.busy||popup.open||b.missed.includes(i))return
  b.busy=true
  const right=b.q.options[i]===b.q.correct,id=s.lead
  const special=b.combo>=2
  let line='',actions=''
  if(right){
    const type=shapes[id].area
    const damage=Math.min(b.hp,(16+2*level(id)+stage(level(id))*2)*(special?2:1)+(special&&type===1?15:0))
    b.hp-=damage;b.combo=special?0:b.combo+1;s.correct++
    line=(special?skills[id]+'!':'정답!')+' 상대 HP −'+damage
    if(special){
      if(type===0){b.shield=true;line+=' · 방어막'}
      if(type===2){
        const delta=Math.min(20,maxHP(id)-own(id).hp)
        own(id).hp+=delta
        if(delta)line+=' · 회복 +'+delta
      }
      if(!reduce)for(let n=0;n<7;n++){
        const el=document.createElement('i')
        el.className='strike';el.innerHTML=icon(type===2?'heart':type===0?'gem':'spark')
        $('arena').append(el)
        el.animate([{left:'24%',top:'62%',scale:.25,opacity:1},{left:'48%',top:(12+n*9)+'%',scale:1.1},{left:'76%',top:'65%',scale:.6,opacity:0}],{duration:520,delay:n*35,easing:'ease-out'}).onfinish=()=>el.remove()
      }
    }
    fx(special?'power-up':'confirmation')
    animate($('mine').lastChild,[{translate:'0'},{translate:'32% -12%'},{translate:'0'}])
    animate($('theirs').lastChild,[{filter:'brightness(1)'},{filter:'brightness(3)'},{filter:'brightness(1)'}])
  }else{
    b.combo=0;b.missed.push(i)
    line='오답!';fx('error')
  }
  if(b.hp&&(!right||(!b.wild&&b.turn%2===0&&!special))){
    const hit=Math.min(own(id).hp,(right?5:12)+b.l)
    if(b.shield){line+='　방어 성공!';b.shield=false}
    else{own(id).hp-=hit;line+='　내 HP −'+hit}
    animate($('mine'),[0,-12,12,-5,0].map(x=>({translate:x+'px'})))
  }
  drawBattle()
  let proceed=()=>nextQuestion(!right)
  let label=right?'다음 문제':'다시 풀기'
  if(!own(id).hp){
    const next=ids().find(j=>own(j).hp>0)
    if(next===undefined){label='회복소로';proceed=()=>finish('lost')}
    else{label=nick(next)+' 출전';proceed=()=>{s.lead=next;b.used.add(next);nextQuestion(!right)}}
  }else if(b.hp===0){
    if(b.index+1<b.roster.length){
      label='다음 상대';proceed=()=>{b.index++;fx('select');enemy()}
    }else{label='승리 보상';proceed=()=>finish('won')}
  }
  if(b.wild&&right&&!own(b.id)&&b.hp<=b.max/2){
    actions=primary('catch','포획하기')
  }
  const boxEl=$('result')
  boxEl.hidden=false
  boxEl.innerHTML='<strong class="'+(right?'':'error')+'">'+line+'</strong><p>'+b.q.why+'</p><div class="buttons">'+actions+btn('next',label+' ▶',actions?'btn':'btn primary')+'</div>'
  acts.next=()=>{if(battle===b&&b.busy&&!b.capturing)proceed()}
  boxEl.querySelector('button').focus({preventScroll:true})
}
acts.catch=async()=>{
  const b=battle
  if(!b||b.capturing||!b.wild||b.hp>b.max/2||own(b.id))return
  b.capturing=true;fx('power-up')
  $('result').innerHTML='<strong>'+b.foe+' 포획 중…</strong>'
  if(!reduce){
    const el=$('theirs')
    const token=document.createElement('i');token.className='token';token.innerHTML=icon('gem');el.append(token)
    animate(token,[{transform:'translate(-130%,130%) scale(.1)'},{transform:'rotate(360deg) scale(1.2)'},{transform:'rotate(360deg)'}],720)
    const shrink=el.querySelector('canvas').animate([{scale:1},{scale:1.15,filter:'brightness(3)'},{scale:0}],{duration:500,fill:'forwards'})
    await new Promise(done=>setTimeout(done,780))
    token.remove();shrink.cancel()
  }
  finish('caught')
}
function finish(outcome){
  const b=battle
  if(!b)return
  battle=null;syncTrack()
  $('game').hidden=true;$('world').hidden=false
  if(outcome==='lost'){
    travel(0);ids().forEach(i=>own(i).hp=maxHP(i));hud();persist()
    return notice('다음에 다시 도전하자!','별빛 마을에서 모두 회복했어. 배지와 친구들은 그대로야.')
  }
  if(outcome==='quit'){
    if(!own(s.lead).hp){
      s.lead=ids().find(j=>own(j).hp>0)??s.lead
      if(!own(s.lead).hp){travel(0);recover();return}
    }
    persist();build();return
  }
  const caught=outcome==='caught',isNew=b.gym&&!s.won.includes(b.n)
  const xp=b.gym?72:b.kind==='cave'?55:b.wild?28:35,coins=b.gym?60:b.wild?15:25
  s.wins++;s.coins+=coins
  if(isNew)s.won.push(b.n)
  const growth=[]
  for(let id of b.used){
    const msg=grow(id,xp)
    if(msg)growth.push('<div class="growth">'+art(id,level(id))+'<em>'+msg+'</em></div>')
  }
  if(caught)recruit(b.id,Math.min(b.l,level(s.lead),2))
  persist();build();fx(isNew||growth.length?'power-up':'confirmation')
  const champ=isNew&&b.n===4
  const title=champ?'별빛 리그 챔피언!':isNew?b.gym.badge+' 배지 획득!':caught?'포획 성공!':'대결 승리!'
  const picture=isNew?'<div class="awardBadge">'+medal(b.n)+'</div>':art(caught?b.id:s.lead,level(caught?b.id:s.lead),'award')
  box(title,picture+(caught?'<h2>'+names[b.id]+' · '+shapes[b.id].solid+'</h2><div class="stats">'+shapes[b.id].facts+'</div>':'')+
    (champ?'<p>네 지역의 배지를 모으고 노바를 이겼어!<br>이제 모든 도형몬의 최종 진화에 도전해 봐.</p>':'')+
    '<p>출전한 친구마다 경험치 +'+xp+'　'+coin+' +'+coins+'</p>'+growth.join('')+
    (isNew?btn('record','배지 보기'):btn('team','내 친구들'))+' '+primary('close','탐험 계속'))
}
$('switch').onclick=team
$('heal').onclick=()=>{if(juice())drawBattle()}
$('hint').onclick=()=>{
  box('도형 힌트','<canvas id="model" tabindex="0" width="680" height="460" aria-label="드래그 또는 방향키로 회전"></canvas><p class="note">모형을 돌려 봐. 초록색 면이 밑면이야.</p><p>'+battle.q.hint+'</p>'+primary('close','대결로 돌아가기'))
  model($('model'),shapes[battle.id])
}
$('leave').onclick=()=>{
  if(!battle||battle.capturing)return
  box('대결을 그만둘까?','<p>체력과 사용한 주스는 돌아오지 않아.</p>'+btn('quit','돌아가기')+' '+primary('close','계속 대결'))
}
acts.quit=()=>{goBack();finish('quit')}
$('audio').onclick=()=>{sound=!sound;save('sound',sound);$('audio').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>'}
