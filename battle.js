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
  battle={kind,n,roster,l,index:0,energy:0,round:0,live:false,busy:false,used:new Set([s.lead]),label,wild,gym}
  $('world').hidden=true;$('game').hidden=false;$('toast').hidden=true
  window.scrollTo(0,0)
  syncTrack();enemy()
}
function enemy(){
  const b=battle
  b.id=b.roster[b.index];b.max=(b.wild?38:48)+6*b.l+(b.gym?5*b.index:0)
  b.hp=b.max;b.turn=0
  fx('cry',b.id,b.live?0:.12)
  b.foe=titleAt(b.id,b.wild?1:b.l)
  if(b.live)return moves()
  const bank=questions({...shapes[b.id],name:b.foe})
  b.deck=[bank[0],...shuffled(bank.slice(1)).slice(0,2)]
  nextQuestion()
}
function drawBattle(){
  const b=battle,id=s.lead
  $('audio').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>'
  $('encounter').innerHTML=b.label+(b.roster.length>1?' · '+(b.index+1)+'/'+b.roster.length:'')
  if(!b.live)$('badge').innerHTML='배틀 준비　'+(b.round+1)+'/3　◆ '+b.energy
  $('switch').hidden=$('heal').hidden=!b.live
  $('heal').textContent='♥ 주스 '+s.juice
  $('mine').classList.toggle('shield',!!b.shield)
  $('heal').disabled=b.busy||!s.juice||own(id).hp===maxHP(id)
  for(const player of [true,false]){
    const el=$(player?'mine':'theirs'),l=player?level(id):b.l
    const hp=player?own(id).hp:b.hp,max=player?maxHP(id):b.max
    el.firstChild.innerHTML='<span>'+(player?nick(id):b.foe)+' <small>'+types[typeOf(player?id:b.id)]+' Lv.'+l+'</small></span>'+bar(hp,max)+'<small>HP '+hp+' / '+max+'</small>'
    sprite(el.lastChild,player?id:b.id,stage(!player&&b.wild?1:l))
  }
}
function nextQuestion(){
  const b=battle
  b.busy=false
  $('result').hidden=true
  $('catchNow').hidden=true
  $('hint').innerHTML='<i>'+icon('bulb')+'</i>힌트'
  b.q=b.deck.shift()
  drawBattle()
  const q=b.q
  $('question').innerHTML=q.text+ '<small style="display:block;font-size:14px;margin-top:6px;color:#177356">정답마다 기력 +1　·　세 문제 뒤 기술 배틀!</small>'
  $('choices').replaceChildren()
  q.options.forEach((option,i)=>{
    const btn=document.createElement('button')
    btn.className='choice'+(option.length>5?' long':'')
    const polygon={삼각형:'20,3 38,35 2,35',사각형:'4,4 36,4 36,36 4,36',오각형:'20,2 38,15 31,36 9,36 2,15',육각형:'20,2 36,11 36,29 20,38 4,29 4,11'}[option]
    if(polygon)btn.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="'+polygon+'" fill="var(--pic)" stroke="var(--edge)" stroke-width="3" stroke-linejoin="round"/></svg>'
    if(option.endsWith('개'))btn.innerHTML='<small>'+option+'</small>'
    else btn.append(option)
    btn.onclick=()=>answer(i)
    $('choices').append(btn)
  })
  battleScene()
}
function answer(i){
  const b=battle
  if(!b||b.busy||popup.open)return
  if(b.live)return playTurn(i)
  const right=b.q.options[i]===b.q.correct
  if(right){b.energy++;s.correct++}
  fx(right?'correct':'miss')
  b.round++
  report((right?'정답! 기력 +1':'정답은 '+b.q.correct)+'　◆ '+b.energy+'/4',b.q.why,b.round===3?'기력 '+b.energy+'로 배틀 시작':'다음 문제',()=>{
    if(b.round===3){b.live=true;fx('start');syncTrack();moves()}else nextQuestion()
  })
}
function report(title,desc,label,fn,catchable=false){
  const b=battle
  b.busy=true
  $('result').hidden=false
  $('result').innerHTML='<strong>'+title+'</strong><p>'+desc+'</p><div class="buttons">'+(catchable?primary('catch','포획하기'):'')+btn('next',label+' ▶',catchable?'btn':'btn primary')+'</div>'
  acts.next=()=>{if(battle===b&&b.busy&&!b.capturing){b.busy=false;fn()}}
  $('result').querySelector('button').focus({preventScroll:true})
}
const strikes=['모서리 돌진','꼭짓점 찌르기','구르기','나선 회전']
const elements=['#26c379','#fc643d','#209de3','#ad68db']
function damage(i){
  const b=battle,id=s.lead,L=level(id)
  const base=12+2*L
  const mul=advantage(id,b.id)
  const hit=i===0?base:i===1?Math.round((base+2)*mul):i===3?id===7?base*3:Math.round((base*1.7+4)*mul)+(id===4?12:id===9?7:0):0
  return hit*(b.power?2:1)
}
function intent(){
  const b=battle
  const heavy=b.turn%3===2
  const neutral=b.turn%3===1
  const raw=(b.wild?4:6)+b.l
  const hit=Math.round(raw*(heavy?2:1)*(neutral?1:advantage(b.id,s.lead)))
  return {heavy,hit,name:heavy?skills[b.id]:neutral?'몸통박치기':strikes[typeOf(b.id)]}
}
function canCatch(){
  return battle.wild&&!own(battle.id)&&battle.hp<=battle.max/2
}
function moves(){
  const b=battle,id=s.lead,d=intent(),mul=advantage(id,b.id)
  b.busy=false
  $('result').hidden=true
  drawBattle()
  $('badge').innerHTML='기력 <span class="gems">'+('◆'.repeat(b.energy))+'<i>'+('◇'.repeat(4-b.energy))+'</i></span>'
  $('hint').textContent='상성표'
  $('question').innerHTML='<span class="warn '+(d.heavy?'danger':'')+'">'+(d.heavy?'!! ':'')+'상대 예고　'+d.name+'　−'+d.hit+' HP</span>'
  const opts=[
    ['몸통박치기','기본 · 기력 +1',damage(0)+' 피해'],
    [strikes[typeOf(id)],types[typeOf(id)]+' ×'+mul+' · 기력 +1',damage(1)+' 피해'],
    ['결계 펼치기','방어 · 기력 +2',b.guarded?'한 턴 대기':'피해 차단'],
    [skills[id],b.energy<4?'기력 '+(4-b.energy)+' 더 필요':damage(3)+' 피해',bonuses[id]]
  ]
  $('choices').innerHTML=opts.map(([name,detail,power],i)=>'<button class="choice move" '+((i===3&&b.energy<4)||(i===2&&b.guarded)?'disabled':'')+'><small>'+detail+'</small><b>'+name+'</b><span>'+power+'</span></button>').join('')
  Array.from($('choices').children).forEach((el,i)=>el.onclick=()=>answer(i))
  $('catchNow').hidden=!canCatch()
  if(b.energy===4)$('choices').lastChild.classList.add('charged')
  if(b.power)$('badge').prepend('공격 ×2　')
  battleScene()
}
// Each species has a distinct 9-pixel sprite for its signature move.
function signature(id,x,y,dx,dy){
  const masks=[
    ['.......gg','....gggwg','..ggggwgg','.ggggwggg','.gggwggg.','.ggwggg..','.gwgg....','.w.......','w........'],
    ['gg.......','gwwgg....','.ggwwgg..','ggggwwggg','.ggggwwwg','...gggwg.','..gggwg..','....gg...','.........'],
    ['...ggg...','...gwg...','.ggggggg.','gggwwwggg','gwgwwwgwg','gggwwwggg','.ggggggg.','...gwg...','...ggg...'],
    ['....g....','..ggggg..','.gg...gg.','gg..w..gg','g..www..g','gg..w..gg','.gg...gg.','..ggggg..','....g....'],
    ['.....g...','....gg...','...gggg..','.g.ggggg.','.gggggwg.','ggggwwggg','gggwwwggg','.ggwwwgg.','..ggggg..'],
    ['....g....','.g.....g.','...ggg..g','..gwwgg..','g.gwggg.g','..ggggg..','...ggg...','.g.....g.','....g....'],
    ['..g.g.g..','...ggg...','g...w...g','.g..w..g.','ggwwwwwgg','.g..w..g.','g...w...g','...ggg...','..g.g.g..'],
    ['....g....','...ggg...','...gwg...','ggggwgggg','.ggwwwgg.','..ggwgg..','..ggggg..','.ggg.ggg.','.g.....g.'],
    ['...ggg...','.ggggggg.','.gwwgggg.','ggwgggggg','ggggggggg','gggggggwg','.gggggwg.','.ggggggg.','...ggg...'],
    ['...ggg...','.ggggggg.','gwwgggggg','gwgggggwg','ggggggggg','.gggwggg.','..ggggg..','...ggg...','....g....']
  ]
  const img=PX.sheet(9,9)
  PX.pen(img).stamp(0,0,masks[id],{w:'#fffbc7',g:['#7adf37','#68e6ff','#ff86b2','#b088ff','#ff6317','#ffbc21','#6de3ff','#ffdb51','#30caff','#ff537e'][id]})
  for(let j=0;j<10;j++){
    const token=img.cloneNode()
    token.getContext('2d').drawImage(img,0,0)
    token.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;width:clamp(23px,4vw,54px);image-rendering:pixelated;z-index:88;pointer-events:none;filter:drop-shadow(2px 2px #302444)'
    document.body.append(token)
    const a=j*Math.PI/5,r=Math.min(105,innerWidth*.17),u=r*Math.cos(a),v=r*Math.sin(a)
    const fall=[2,6,7,9].includes(id)
    token.animate([
      {translate:(fall?u:dx)+'px '+(fall?-240:dy)+'px',scale:.45},
      {translate:(fall?u:dx/2+u)+'px '+(fall?-110:dy/2+v)+'px',rotate:(id%2?120:30)+'deg'},
      {translate:'0px 0px',scale:1.2,offset:.72},
      {translate:u+'px '+v+'px',scale:.5,opacity:0}
    ],{duration:510,delay:j*17}).onfinish=()=>token.remove()
  }
}
// Move the two sprites along the line between their feet. Keep the status
// panels and ground fixed, and preserve the player's horizontal reflection.
function attackMotion(src,target,a,r,heavy,hit,contact){
  const dx=r.left+r.width/2-a.left-a.width/2,dy=r.top+r.height/2-a.top-a.height/2
  const distance=Math.max(1,Math.hypot(dx,dy))
  const reach=reduce?Math.min(12,a.width*.075):Math.min(distance*.35,a.width*(heavy?.76:.6))
  const ux=dx/distance,uy=dy/distance
  const hop=reduce?0:Math.min(a.height*.09,26)
  function pose(el,offset,along,up=0,light=1){
    const x=Math.round(ux*along),y=Math.round(uy*along-up)
    const flip=el.parentElement.id==='mine'?-1:1
    return {offset,transform:'translate('+x+'px,'+y+'px) scaleX('+flip+')',filter:'brightness('+light+')',easing:'ease-in-out'}
  }
  const duration=contact+(reduce?160:290),at=contact/duration
  src.animate([
    pose(src,0,0),
    pose(src,at*.42,-reach*.17,-hop*.16),
    pose(src,at,reach,hop),
    pose(src,at+(1-at)*.74,reach*.09,hop*.23),
    pose(src,1,0)
  ],{duration})
  const push=reduce?4:Math.min(r.width*.12,hit?(heavy?36:26):8)
  target.animate([
    pose(target,0,0),
    pose(target,.24,push,0,reduce?1.12:hit?1.9:1.3),
    pose(target,.65,-push*.15),
    pose(target,1,0)
  ],{duration:reduce?155:295,delay:contact})
}
function impact(player,heavy,hit,contact){
  const el=$(player?'theirs':'mine').querySelector('canvas')
  const src=$(player?'mine':'theirs').querySelector('canvas')
  const a=src.getBoundingClientRect(),r=el.getBoundingClientRect()
  const x=r.left+r.width*.5,y=r.top+r.height*.5
  const color=elements[typeOf(player?s.lead:battle.id)]
  attackMotion(src,el,a,r,heavy,hit,contact)
  if(reduce)return
  const mark=document.createElement('b')
  mark.className='hitNum'
  mark.textContent=hit?'−'+hit:'방어!'
  mark.style.cssText='left:'+x+'px;top:'+y+'px;color:'+(heavy?'#ffdc48':'white')
  document.body.append(mark)
  mark.animate([{opacity:0},{opacity:1,offset:.12},{marginTop:'-50px',opacity:0}],{duration:440,delay:contact,fill:'backwards'}).onfinish=()=>mark.remove()
  if(heavy&&hit)return signature(player?s.lead:battle.id,x,y,a.left+a.width/2-x,a.top+a.height/2-y)
  for(let j=0;j<3;j++){
    const token=document.createElement('i')
    token.className='bolt'
    token.style.cssText='background:'+color+';left:'+x+'px;top:'+y+'px'
    document.body.append(token)
    const dx=a.left+a.width/2-x,dy=a.top+a.height/2-y
    token.animate([{translate:dx+'px '+dy+'px'},{translate:dx/2+'px '+(dy/2+(j%5-2)*30)+'px',rotate:'90deg'},{translate:'0px 0px',scale:1.6,opacity:0}],{duration:contact,delay:j*14}).onfinish=()=>token.remove()
  }
}
async function playTurn(i){
  const b=battle,id=s.lead
  if(!b||b.busy||!b.live||popup.open||i===3&&b.energy<4||i===2&&b.guarded||i===4&&(!s.juice||own(id).hp===maxHP(id)))return
  const d=intent(),ult=i===3,guard=i===2,heal=i===4
  const hit=damage(i),title=heal?'열매 주스':$('choices').children[i].querySelector('b').textContent
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  b.busy=true;b.guarded=guard
  $('catchNow').hidden=true
  for(const el of document.querySelectorAll('#game button'))el.disabled=true
  if(heal)juice()
  if(hit)b.power=false
  b.energy=ult?(id===1?1:id===9?2:0):Math.min(4,b.energy+(guard?2:heal?0:1))
  const block=guard||ult&&[0,1,6,8].includes(id)
  if(ult){
    const gain=id===2?22:id===5?Math.floor(Math.min(b.hp,hit)/2):id===8?10:0
    own(id).hp=Math.min(maxHP(id),own(id).hp+gain)
    if(id===3)b.power=true
  }
  b.shield=block
  b.hp=Math.max(0,b.hp-hit)
  $('question').textContent=title+'!　'+(ult?bonuses[id]:guard?'기력 +2':heal?'체력 회복':i===1&&advantage(id,b.id)>1?'효과가 굉장해!':'기력 +1')
  const contact=ult?360:180
  if(hit)impact(true,ult,hit,contact)
  if(!heal)fx(ult?'special':guard?'guard':i===1?'strike':'basic',ult?id:typeOf(id))
  if(hit)await wait(contact)
  drawBattle()
  await wait(730-(hit?contact:0))
  if(b.hp){
    const loss=block?0:d.hit
    own(id).hp=Math.max(0,own(id).hp-loss)
    $('question').textContent=b.foe+'의 '+d.name+'!　'+(block?'막아 냈어!':'HP −'+loss)
    const counter=d.heavy?360:180
    fx(block?'block':d.heavy?'special':b.turn%3===1?'basic':'strike',d.heavy?b.id:typeOf(b.id),block?counter/1000:0)
    impact(false,d.heavy,loss,counter)
    await wait(counter)
    drawBattle()
    await wait(710-counter)
  }
  b.shield=false;b.turn++
  for(const el of document.querySelectorAll('#game button'))el.disabled=false
  drawBattle()
  if(!b.hp){
    if(b.index+1<b.roster.length)return report(b.foe+' 격파!', '다음 상대는 '+titleAt(b.roster[b.index+1],b.l)+'!','다음 상대',()=>{b.index++;enemy()})
    return report('대결 승리!',canCatch()?'지금 포획하면 친구가 될 수 있어!':'상대 도형몬 '+b.foe+' 격파!','승리 보상',()=>finish('won'),canCatch())
  }
  if(!own(id).hp){
    fx('faint')
    const next=ids().find(k=>own(k).hp>0)
    if(next===undefined)return report('모두 지쳤어!','마을에서 쉬었다가 다시 도전해 보자.','회복소로',()=>finish('lost'))
    return report(nick(id)+'의 체력이 다했어!',nick(next)+' 출전 준비!','계속',()=>{s.lead=next;b.used.add(next);fx('cry',next);moves()})
  }
  moves()
}
acts.catch=async()=>{
  const b=battle
  if(!b||!b.live||b.capturing||!b.wild||b.hp>b.max/2||own(b.id))return
  b.capturing=true;b.busy=true;$('switch').disabled=$('heal').disabled=$('hint').disabled=true;fx('catch')
  $('result').hidden=false
  $('result').innerHTML='<strong>'+b.foe+' 포획 중…</strong>'
  if(reduce&&sound&&soundLevel)await new Promise(done=>setTimeout(done,780))
  if(!reduce){
    const el=$('theirs')
    const token=document.createElement('i');token.className='token';token.innerHTML=icon('gem');el.append(token)
    animate(token,[{transform:'translate(-130%,130%) scale(.1)'},{transform:'rotate(360deg) scale(1.2)'},{transform:'rotate(360deg)'}],720)
    const shrink=el.querySelector('canvas').animate([{scale:1},{scale:1.15,filter:'brightness(3)'},{scale:0}],{duration:500,fill:'forwards'})
    await new Promise(done=>setTimeout(done,780))
    token.remove();shrink.cancel()
  }
  $('switch').disabled=$('heal').disabled=$('hint').disabled=false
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
  persist();build()
  const champ=isNew&&b.n===4
  fx(champ?'champion':isNew?'badge':caught?'caught':'win')
  if(growth.length)fx(growth.some(row=>row.includes('진화'))?'evolve':'level',0,champ?1.27:isNew?.96:.57)
  const title=champ?'별빛 리그 챔피언!':isNew?b.gym.badge+' 배지 획득!':caught?'포획 성공!':'대결 승리!'
  const picture=isNew?'<div class="awardBadge">'+medal(b.n)+'</div>':art(caught?b.id:s.lead,level(caught?b.id:s.lead),'award')
  box(title,picture+(caught?'<h2>'+names[b.id]+' · '+shapes[b.id].solid+'</h2><div class="stats">'+shapes[b.id].facts+'</div>':'')+
    (champ?'<p>네 지역의 배지를 모으고 노바를 이겼어!<br>이제 모든 도형몬의 최종 진화에 도전해 봐.</p>':'')+
    '<p>출전한 친구마다 경험치 +'+xp+'　'+coin+' +'+coins+'</p>'+growth.join('')+
    (isNew?btn('record','배지 보기'):btn('team','내 친구들'))+' '+primary('close','탐험 계속'))
}
$('switch').onclick=team
$('heal').onclick=()=>playTurn(4)
const captureButton=document.createElement('button')
captureButton.id='catchNow';captureButton.hidden=true;captureButton.textContent='포획'
captureButton.onclick=()=>acts.catch()
$('switch').before(captureButton)
$('hint').onclick=()=>{
  if(battle.live)return box('도형 상성표','<p>도형 기술과 특수기에 적용되는 게임 규칙이야.</p><div class="stats">'+types.map((t,i)=>t+' ▶ '+types[(i+1)%4]).join('<br>')+'</div><p>화살표 방향은 1.5배, 반대는 0.7배야. 나머지는 1배야. 몸통박치기는 상성에 영향을 받지 않아.</p><p>기력 4개로 특수기를 쓸 수 있어. 결계는 한 턴 동안 공격을 막고 기력 2개를 채워. 두 턴 연속으로는 쓸 수 없어.</p><p>주스는 한 턴을 쓰고 교체는 자유로워. 팀은 기력을 공유해.</p>'+primary('close','계속하기'))
  box('도형 힌트','<canvas id="model" tabindex="0" width="680" height="460" aria-label="드래그 또는 방향키로 회전"></canvas><p class="note">모형을 돌려 봐. 초록색 면이 밑면이야.</p><p>'+battle.q.hint+'</p>'+primary('close','대결로 돌아가기'))
  model($('model'),shapes[battle.id])
}
$('leave').onclick=()=>{
  if(!battle||battle.capturing)return
  box('대결을 그만둘까?','<p>체력과 사용한 주스는 돌아오지 않아.</p>'+btn('quit','돌아가기')+' '+primary('close','계속 대결'))
}
acts.quit=()=>{goBack();finish('quit')}
$('audio').onclick=()=>{toggleEffects();$('audio').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>'}
