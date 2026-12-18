function gymTrial(i){
  return i<4&&!s.cleared.includes(i+1)?trainers[i+1].name:null
}
function challenge(i){
  if(i<4&&!hasPass(i+1))return passInfo(i+1)
  if(i===4&&badges()===4&&!hasPass(5))return passInfo(5)
  const gym=gyms[i]
  if(s.won.includes(i))return box(gym.name,face(gym.face)+'<p>대결 완료 · '+gym.badge+(i===4?' 타이틀':' 배지')+'</p><p>'+(i===4?'도감을 완성하고 주민들의 의뢰에도 도전해 봐!':gym.quote+' 이제 다음 모험으로 떠나 봐!')+'</p>'+(i<4?passLesson(i):'')+primary('quest','모험 일지'))
  if(gymTrial(i))return box('관장 도전 조건',face(gym.face)+'<p>'+areas[i+1]+'에서 '+gymTrial(i)+'에게 먼저 이겨 봐!</p>'+primary('stamps','트레이너 수첩'))
  if(i===4&&badges()<4)return box('별빛 리그',face(gym.face)+'<p>나는 챔피언 노바야. 네 체육관의 배지를 모두 모으면 나와 대결할 수 있어!</p>'+primary('record','배지 확인'))
  box((i===4?'챔피언 ':'관장 ')+gym.name,face(gym.face)+'<p>'+gym.quote+'</p><div class="stats">'+'퀴즈 3문제 중 2개 이상 정답 필요<br>'+gym.type+' · Lv.'+gym.lv+'<div class="lineage">'+gym.team.map(id=>art(id,gym.lv)).join('')+'</div></div><p>'+medal(i)+' '+(gym.badge+(i===4?' 타이틀':' 배지'))+'</p>'+btn('close','나중에')+' '+primary('gym:'+i,'대결 시작'))
}
function startFight(kind,n){
  if(battle||s.lead===null)return
  if(kind==='gym'&&(s.won.includes(n)||gymTrial(n)||!hasPass(n+1)||n===4&&badges()<4))return challenge(n)
  const z=s.pass?Math.min(s.pass,4):s.zone,gym=kind==='gym'?gyms[n]:null,wild=kind==='wild'
  const trainer=kind==='coach'?z:kind==='cave'?5:null
  if(trainer!==null&&s.cleared.includes(trainer))return notice('대결 완료','이미 이긴 상대야. 다른 곳에서 새 도전자를 만나 봐!')
  goBack();stop();persist()
  const roster=gym?gym.team:wild?[n]:trainers[trainer].team
  const rare=wild&&n>=14
  const l=rare?2*z+3:wild?Math.max(1,2*z-1):gym?gym.lv:trainers[trainer].lv
  const label=gym?(n===4?'챔피언 ':'관장 ')+gym.name:rare?'★ 희귀 수호자':wild?'야생 도형몬':trainers[trainer].name
  battle={kind,n,roster,l,rare,perfect:0,index:0,energy:0,round:0,live:false,busy:false,used:new Set(),cooldown:0,label,wild,gym,trainer}
  $('world').hidden=true;$('game').hidden=false;$('toast').hidden=true
  window.scrollTo(0,0)
  syncTrack();enemy();if(rare)rareEntrance(battle)
}
function enemy(){
  const b=battle
  b.id=b.roster[b.index];b.max=(b.rare?106:b.wild?52:b.gym?84:66)+(b.wild&&!b.rare?9:11)*b.l+(b.gym?8+16*b.index:0)
  b.hp=b.max;b.turn=0;clearStatus(b)
  b.exposed=false
  b.plan=shuffled(['strike','ward','ail','jab'])
  b.plan.splice(1+Math.floor(Math.random()*2),0,'heavy')
  b.plan.push('heavy')
  if(b.rare||b.gym)b.plan.push('ail','strike','heavy')
  fx('cry',b.id,b.live?0:.12)
  b.foe=titleAt(b.id,b.wild?1:b.l)
  if(b.live)return moves()
  b.deck=quizDeck({...shapes[b.id],name:b.foe})
  nextQuestion()
}
function studyOpponent(){
  const b=battle,m=shapes[b.id],c=$('subject')
  const views=[...$('angles').children]
  $('who').textContent='상대 · '+b.foe
  const update=(view,drag)=>{
    sprite(c,b.id,stage(b.wild?1:b.l),false,view===1)
    views.forEach((el,i)=>el.setAttribute('aria-pressed',i===view&&!drag?'true':'false'))
    c.setAttribute('aria-label',b.foe+(view===1?' 뒷모습':' 앞모습'))
  }
  const select=model($('solid'),m,update,b.q.focus,stage(b.wild?1:b.l))
  views.forEach((el,i)=>el.onclick=()=>select(i))
  select(0)
}
function drawBattle(){
  const b=battle,id=s.lead
  $('arena').hidden=!b.live
  $('study').hidden=b.live
  $('tech').hidden=!b.live
  $('audio').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>'
  $('encounter').innerHTML=b.label+(b.roster.length>1?' · '+(b.index+1)+'/'+b.roster.length:'')
  if(!b.live)$('badge').innerHTML='배틀 준비　'+(b.round+1)+'/3　◆ '+b.energy
  $('switch').hidden=$('heal').hidden=!b.live
  $('heal').textContent='가방'
  $('mine').classList.toggle('shield',!!b.shield)
  $('heal').disabled=b.busy
  if(!b.live)return
  for(const player of [true,false]){
    const el=$(player?'mine':'theirs'),l=player?level(id):b.l
    const hp=player?own(id).hp:b.hp,max=player?maxHP(id):b.max
    el.firstChild.innerHTML=(player?face(6):'')+'<span>'+(player?nick(id):b.foe)+' <small>Lv.'+l+'</small>'+statusTag(player?own(id):b)+'</span>'+bar(hp,max)+'<small>'+shapes[player?id:b.id].solid+'　HP '+hp+'/'+max+'</small>'
    sprite(el.lastChild,player?id:b.id,stage(!player&&b.wild?1:l),false,player)
    el.setAttribute('aria-label',(player?'내 도형몬 ':'상대 도형몬 ')+(player?nick(id):b.foe))
  }
}
function nextQuestion(){
  const b=battle
  b.busy=false
  $('result').hidden=true
  $('catchNow').hidden=true
  $('hint').innerHTML='<i>'+icon('bulb')+'</i>힌트'
  b.q=b.deck.shift()
  studyOpponent()
  drawBattle()
  const q=b.q
  $('question').innerHTML=q.text+ '<small style="display:block;font-size:14px;margin-top:6px;color:#177356">정답마다 기력 +1　·　'+(q.visual?'그림을 골라 봐!':'몸통을 돌려 봐!')+'</small>'
  $('choices').replaceChildren()
  q.options.forEach((option,i)=>{
    const btn=document.createElement('button')
    btn.className='choice'+(option.length>5?' long':'')
    if(q.visual){
      btn.className='choice diagram'
      btn.append(String(i+1),quizDrawing(option,q.visual))
    }else if(option.endsWith('개'))btn.innerHTML='<small>'+option+'</small>'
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
  if(right){b.energy++;b.perfect++;s.correct++}
  fx(right?'correct':'miss')
  b.round++
  if(b.gym&&b.round===3&&b.perfect<2){
    return report('정답 '+b.perfect+'/3 · 다시 도전!',b.q.why,'시험 마치기',()=>finish('quit'))
  }
  report((right?'정답! 기력 +1':'정답은 '+(b.q.visual?(b.q.options.indexOf(b.q.correct)+1)+'번 · ':'')+b.q.correct)+'　◆ '+b.energy+'/4',b.q.why,b.round===3?'기력 '+b.energy+'로 배틀 시작':'다음 문제',()=>{
    if(b.round===3){b.live=true;fx('start');syncTrack();moves()}else nextQuestion()
  })
}
function report(title,desc,label,fn){
  const b=battle
  b.busy=true
  $('result').hidden=false
  $('result').innerHTML='<strong>'+title+'</strong>'+(b.live?'<p>'+desc+'</p>':more('해설','<p>'+desc+'</p>'))+'<div class="buttons">'+primary('next',label+' ▶')+'</div>'
  acts.next=()=>{if(battle===b&&b.busy&&!b.capturing){b.busy=false;fn()}}
  $('result').querySelector('[data-act="next"]').focus({preventScroll:true})
}
const strikes=['모서리 돌진','꼭짓점 찌르기','구르기','나선 회전']
const elements=['#26c379','#fc643d','#209de3','#ad68db']
// Peer duels use equal stats. Scale only adventure combat beyond a one-level gap.
function levelForce(gap){
  const d=Math.min(7,Math.max(0,Math.abs(gap)-1))
  return gap<0?1/(1+.13*d*d):1+.12*d
}
function damage(i){
  const b=battle,id=s.lead,L=level(id)
  const base=11+2*L
  const mul=advantage(id,b.id,level(id)-b.l)
  const move=lesson(id,inUse(b,id))
  const first=Math.round(base*move.factor*(move.finish&&b.hp<=b.max/2?1.7:1))+(move.extra||0)
  const hit=i===0?first:i===1?base+2:i===3?id===7||id===15?base*3:Math.round(base*1.7+4)+(id===4?12:id===9?7:id===10?15:0):0
  const d=intent()
  const multiplier=(b.power?2:1)*(b.exposed?1.5:1)
  // The first technique pierces a ward. Other moves pay the defensive penalty.
  const shield=d.ward&&i!==0?.35:1
  const total=Math.round(hit*levelForce(L-b.l)*(i===3&&(id===7||id===15)?1:mul)*multiplier*shield*(own(id).status==='burn'?.7:1)*(id>=14?1.15:1))
  if(i===1&&b.wild&&!own(b.id))return Math.min(b.hp-1,total)
  return total
}
function intent(){
  const b=battle
  const stance=b.plan[b.turn%b.plan.length]
  const heavy=stance==='heavy',ward=stance==='ward',neutral=stance==='jab'||ward
  const base=(b.rare?12:b.wild?8:b.gym?11:9)+Math.ceil(1.42*b.l)
  const status=stance==='ail'?ailments[b.id]:null
  const strength=(heavy?(b.status==='shock'?1:2.1):ward?.7:status?.8:1)*(b.status==='burn'?.7:1)*((b.gym||b.rare)&&b.hp<=b.max*.35?1.18:1)
  const gap=b.l-level(s.lead)
  const type=heavy&&[7,15].includes(b.id)||neutral&&gap>=3?1:advantage(b.id,s.lead,gap)
  const hit=Math.round(base*strength*levelForce(gap)*type)
  const name=status?conditions[status][0]+' 공격':heavy?skills[b.id]:ward?'방벽 · 첫 기술로 관통':neutral?'몸통박치기':strikes[typeOf(b.id)]
  const chip=gap>=4&&!heavy?Math.ceil(hit*.35):0
  return {heavy,ward,neutral,hit,name,status,chip}
}
function canCatch(){
  return battle.wild&&!own(battle.id)&&battle.hp>0&&battle.hp<=battle.max/(battle.rare?4:2)
}
function moves(){
  const b=battle,id=s.lead,d=intent(),mul=advantage(id,b.id,level(id)-b.l)
  b.busy=false
  $('result').hidden=true
  drawBattle()
  $('badge').innerHTML='기력 <span class="gems">'+('◆'.repeat(b.energy))+'<i>'+('◇'.repeat(4-b.energy))+'</i></span>'
  $('hint').textContent='상성표'
  const state=mul>1?'유리':mul<1?'불리':'보통'
  $('encounter').innerHTML='<span class="typeRead '+(mul<1?'weak':'')+'">'+state+' ×'+mul+'</span> '+(b.rare?'★ 수호자':b.label)+(b.roster.length>1?' '+(b.index+1)+'/'+b.roster.length:'')
  const warning=d.status?'결계로 방어 · ':d.heavy?'강공! ':b.exposed?'빈틈 ×1.5 · ':'상대 예고　'
  $('question').innerHTML='<span class="warn '+(d.heavy?'danger':'')+'">'+warning+d.name+'　−'+d.hit+' HP</span>'
  const k=inUse(b,id),tech=lesson(id,k)
  const opts=[
    [tech.name,(b.cooldown&&equipped(id)!==-1?'대기 '+b.cooldown+'턴':k<0?'기본':k<5?'전용':'의뢰')+' · '+damage(0)+' 피해',tech.desc+(k>=0?' · '+conditions[ailments[id]][0]:'')],
    [strikes[typeOf(id)],types[typeOf(id)]+' ×'+mul+' · 기력 +'+(own(id).status==='shock'?0:1),damage(1)+' 피해'+(b.wild&&!own(b.id)?(b.rare?' · 25% 포획':' · 포획용'):'')],
    ['결계 펼치기','방어 · 기력 +2',b.guarded?'한 턴 대기':d.heavy?'막고 다음 공격 ×1.5':d.chip?'레벨 차 · '+d.chip+' 피해':'피해 차단'],
    [skills[id],b.energy<4?'필살기 · 기력 '+(4-b.energy)+' 필요':'필살기 · '+damage(3)+' 피해',bonuses[id]]
  ]
  $('choices').innerHTML=opts.map(([name,detail,power],i)=>'<button class="choice move" '+((i===3&&b.energy<4)||(i===2&&b.guarded)?'disabled':'')+'><small>'+detail+'</small><b>'+name+'</b><span>'+power+'</span></button>').join('')
  Array.from($('choices').children).forEach((el,i)=>el.onclick=()=>answer(i))
  $('catchNow').hidden=!canCatch()
  if(b.energy===4)$('choices').lastChild.classList.add('charged')
  if(b.power)$('badge').prepend('공격 ×2　')
  battleScene()
}
// Each species has a distinct 9-pixel sprite for its signature move.
function signature(id,x,y,dx,dy,contact,ultimate){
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
    ['...ggg...','.ggggggg.','gwwgggggg','gwgggggwg','ggggggggg','.gggwggg.','..ggggg..','...ggg...','....g....'],
    ['gg.....gg','gwg...gwg','ggg...ggg','.ggg.ggg.','..ggggg..','...ggg...','....g....','...gwg...','..ggggg..'],
    ['.....ggg.','....gwg..','...gwg...','..gwgggg.','.ggggwg..','....gg...','...gg....','..gg.....','.g.......'],
    ['..g...g..','.gg...gg.','gwg...gwg','gwgg.ggwg','ggggggggg','.ggggggg.','...ggg...','...ggg...','..ggggg..'],
    ['....g....','..ggwgg..','.gggwggg.','ggggwgggg','gwwwwwwwg','.gggwggg.','..ggwgg..','...ggg...','....g....']
  ]
  const img=PX.sheet(9,9)
  PX.pen(img).stamp(0,0,masks[speciesBase(id)],{w:'#fffbc7',g:['#7adf37','#68e6ff','#ff86b2','#b088ff','#ff6317','#ffbc21','#6de3ff','#ffdb51','#30caff','#ff537e','#79e26c','#ffd733','#ff7b43','#98f8ff','#32ffbd','#b08aff','#ff80df'][id]})
  const canvas=PX.sheet(Math.ceil(innerWidth/2),Math.ceil(innerHeight/2))
  canvas.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:29'
  document.body.append(canvas)
  const g=canvas.getContext('2d')
  g.imageSmoothingEnabled=false
  const start=performance.now(),owner=battle
  const tint=['#85ed36','#51fff3','#ff7eaa','#b689ff','#ff6b29','#ffcb40','#85efff','#df78ff','#22c9ff','#ff5285','#67f489','#ffff5d','#ff753c','#8bdfff','#33ffc9','#beaaff','#ff91ef'][id]
  const radius=Math.min(110,innerWidth*.18,innerHeight*.17)
  const falling=[2,6,7,9,11,13].includes(id)
  const direction=-Math.sign(dx)
  const tau=Math.PI*2
  function stroke(color,width){
    g.strokeStyle=color
    g.lineWidth=width
    g.stroke()
  }
  function particle(px,py,size,angle){
    g.save()
    g.translate(px,py)
    g.rotate(angle)
    g.drawImage(img,-size/2,-size/2,size,size)
    g.restore()
  }
  function paint(now){
    const elapsed=Math.max(0,now-start)
    const phase=reduce?.645:Math.min(1,elapsed/contact)
    const burst=reduce?0:Math.max(0,(elapsed-contact)/290)
    if(burst>=1||battle!==owner)return canvas.remove()
    const fly=Math.max(0,(phase-.26)/.74)
    const travel=fly*fly*(3-2*fly)
    const cx=x+dx*(1-travel),cy=y+dy*(1-travel)-32*Math.sin(travel*Math.PI)
    const strength=Math.min(1,phase*5)*(1-burst)
    const radiusNow=radius*strength
    g.setTransform(.5,0,0,.5,0,0)
    g.clearRect(0,0,canvas.width*2,canvas.height*2)
    g.fillStyle='rgba(16,12,54,'+(strength*(ultimate?.36:.14))+')'
    g.fillRect(0,0,innerWidth,innerHeight)
    const glow=g.createRadialGradient(cx,cy,0,cx,cy,radius*1.5)
    glow.addColorStop(0,'#ffffea')
    glow.addColorStop(.45,tint+'b0')
    glow.addColorStop(1,tint+'00')
    g.globalAlpha=strength
    g.fillStyle=glow
    g.fillRect(cx-radius*2,cy-radius*2,radius*4,radius*4)
    g.lineCap='round'
    if(!burst){
      // A spinning column, a breaking wave, or a stream of elemental sparks.
      for(let j=0;j<6;j++){
        const a=j*tau/6+phase*9
        g.beginPath()
        if(id===0||id===1){
          const width=radiusNow*(.38+j*.13)
          g.ellipse(cx,cy+radiusNow*(.69-j*.28),width,width*.29,-.16*direction,a,a+4.5)
        }else if(id===8){
          const wave=radiusNow*(1-j*.09)
          g.moveTo(cx-direction*wave*1.8,cy+wave*.7)
          g.bezierCurveTo(cx,cy+wave,cx-wave*direction,cy-wave*1.6,cx+direction*wave*.8,cy-wave*.65)
          g.quadraticCurveTo(cx+wave*direction*.1,cy-wave*.57,cx+wave*direction*.55,cy+wave*.1)
        }else{
          g.moveTo(cx,cy)
          g.quadraticCurveTo(cx+dx*.19,cy+Math.cos(a)*radiusNow,cx+dx*.43*travel,cy+dy*.43*travel+Math.sin(a)*radiusNow*.65)
        }
        stroke(tint,8)
        stroke('#ffffd4',2)
      }
      for(let j=0;j<(ultimate?28:16);j++){
        const angle=phase*10+j*2.4
        const v=(j*.618+phase*1.7)%1
        const distance=radiusNow*(.55+.6*v)
        let X=cx+Math.cos(angle)*distance,Y=cy+Math.sin(angle)*distance*.7
        if(id===0||id===1)Y=cy+(v-.5)*radiusNow*1.8+Math.sin(angle)*distance*.25
        if(id===8)Y=cy-radiusNow*(1.2*v-.4)
        if(falling&&travel>.26){
          X=x+Math.cos(j*4)*radiusNow
          Y=y-v*radiusNow*2.2
        }
        particle(X,Y,radius*(.12+.18*v),angle)
      }
    }else{
      const spread=radius*Math.sqrt(burst)*(ultimate?1.65:1.22)
      g.beginPath()
      g.arc(x,y,spread,0,tau)
      stroke(tint,14*(1-burst))
      stroke('white',4*(1-burst))
      for(let j=0;j<24;j++){
        const a=j*tau/24
        const length=spread*(j%2?1.13:.7)
        const u=Math.cos(a)*length,v=Math.sin(a)*length
        g.beginPath()
        g.moveTo(x+u*.38,y+v*.38)
        g.lineTo(x+u,y+v)
        stroke(j%2?tint:'#fff9a5',5*(1-burst))
        particle(x+u,y+v,radius*.29,a+burst*4)
      }
    }
    if(reduce)setTimeout(()=>canvas.remove(),contact)
    else requestAnimationFrame(paint)
  }
  requestAnimationFrame(paint)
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
function impact(player,heavy,hit,contact,ultimate=false,ally=s.lead,rank){
  const el=$(player?'theirs':'mine').querySelector('canvas')
  const src=$(player?'mine':'theirs').querySelector('canvas')
  const a=src.getBoundingClientRect(),r=el.getBoundingClientRect()
  const x=r.left+r.width*.5,y=r.top+r.height*.5
  const color=elements[typeOf(player?ally:battle.id)]
  attackMotion(src,el,a,r,heavy,hit,contact)
  if(heavy&&hit)solidShot(player?ally:battle.id,a,x,y,contact,rank??stage(player?level(ally):battle.wild?1:battle.l))
  if(heavy&&hit)signature(player?ally:battle.id,x,y,a.left+a.width/2-x,a.top+a.height/2-y,contact,ultimate)
  if(reduce)return
  const mark=document.createElement('b')
  mark.className='hitNum'
  mark.textContent=hit?'−'+hit:'방어!'
  mark.style.cssText='left:'+x+'px;top:'+y+'px;color:'+(heavy?'#ffdc48':'white')
  document.body.append(mark)
  mark.animate([{opacity:0},{opacity:1,offset:.12},{marginTop:'-50px',opacity:0}],{duration:440,delay:contact,fill:'backwards'}).onfinish=()=>mark.remove()
  if(heavy&&hit)return
  for(let j=0;j<3;j++){
    const token=document.createElement('i')
    token.className='bolt'
    token.style.cssText='background:'+color+';left:'+x+'px;top:'+y+'px'
    document.body.append(token)
    const dx=a.left+a.width/2-x,dy=a.top+a.height/2-y
    token.animate([{translate:dx+'px '+dy+'px'},{translate:dx/2+'px '+(dy/2+(j%5-2)*30)+'px',rotate:'90deg'},{translate:'0px 0px',scale:1.6,opacity:0}],{duration:contact,delay:j*14}).onfinish=()=>token.remove()
  }
}
async function playTurn(i,itemIndex){
  const b=battle,id=s.lead
  if(!b||b.busy||!b.live||popup.open||i===3&&b.energy<4||i===2&&b.guarded||i===4&&(!supplies[itemIndex]||!usable(supplies[itemIndex],id)))return
  const d=intent(),ult=i===3,guard=i===2,heal=i===4
  const k=inUse(b,id),useSkill=i===0&&k!==-1,move=lesson(id,k)
  b.used.add(id)
  const missed=i===5
  const hit=damage(i),title=missed?'포획 실패':heal?supplies[itemIndex].name:$('choices').children[i].querySelector('b').textContent
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  b.busy=true;b.guarded=guard
  $('catchNow').hidden=true
  for(const el of document.querySelectorAll('#game button'))el.disabled=true
  if(heal)give(supplies[itemIndex],id)
  if(hit)b.power=false
  b.exposed=guard&&d.heavy
  b.energy=ult?([1,11,12,13].includes(id)?1:id===9||id===16?2:0):Math.min(4,b.energy+(guard?2:heal||missed?0:useSkill?move.charge||1:1))
  if(own(id).status==='shock'&&i<2)b.energy=Math.max(0,b.energy-1)
  b.cooldown=useSkill?2:Math.max(0,b.cooldown-1)
  if(useSkill){
    if(move.boost)b.power=true
    const recovery=move.drain?Math.floor(Math.min(b.hp,hit)/2):move.heal||0
    own(id).hp=Math.min(maxHP(id),own(id).hp+recovery)
  }
  const block=guard||useSkill&&move.guard===1||ult&&[0,1,6,8,12,16].includes(id)
  if(ult){
    if(id===14)clearStatus(own(id))
    const gain=id===14?30:id===2?22:id===5||id===15?Math.floor(Math.min(b.hp,hit)/2):id===8?10:id===13?18:0
    own(id).hp=Math.min(maxHP(id),own(id).hp+gain)
    if(id===3||id===11)b.power=true
  }
  b.shield=block
  b.hp=Math.max(0,b.hp-hit)
  $('question').textContent=title+'!　'+(ult?bonuses[id]:guard?'기력 +2':heal?'사용 완료':useSkill?move.desc:i===1&&advantage(id,b.id,level(id)-b.l)>1?'효과가 굉장해!':'기력 +1')
  if(missed)$('question').textContent='포획 실패! 상대가 반격한다!'
  const contact=ult&&!reduce?770:useSkill||ult||i===1?480:180
  if(hit)impact(true,ult||useSkill||i===1,hit,contact,ult)
  if(!heal&&!missed)fx(ult||useSkill?'special':guard?'guard':i===1?'strike':'basic',ult||useSkill?id:typeOf(id))
  if(hit)await wait(contact)
  drawBattle()
  await wait(hit?Math.max(310,730-contact):730)
  if(b.hp){
    const loss=block?d.chip:Math.round(d.hit*(1-(useSkill?move.guard||0:0)))
    own(id).hp=Math.max(0,own(id).hp-loss)
    $('question').textContent=b.foe+'의 '+d.name+'!　'+(b.exposed?'완벽 방어! 다음 공격 ×1.5':block&&loss?'결계 관통 −'+loss:block?'막아 냈어!':'HP −'+loss)
    const counter=d.heavy&&!reduce?680:d.neutral?180:420
    fx(block?'block':d.heavy?'special':d.neutral?'basic':'strike',d.heavy?b.id:typeOf(b.id),block?counter/1000:0)
    impact(false,!d.neutral,loss,counter,d.heavy)
    await wait(counter)
    drawBattle()
    await wait(Math.max(310,710-counter))
  }
  const mine=own(id),notes=[]
  const myTick=wearOff(mine,maxHP(id)),theirTick=wearOff(b,b.max)
  if(myTick)notes.push(nick(id)+' 중독 −'+myTick)
  if(theirTick)notes.push(b.foe+' 중독 −'+theirTick)
  if(useSkill&&hit&&afflict(b,b.id,ailments[id]))notes.push(b.foe+' '+conditions[ailments[id]][0])
  if(b.hp&&d.status&&!block&&!heal&&afflict(mine,id,d.status))notes.push(nick(id)+' '+conditions[d.status][0])
  if(notes.length){drawBattle();$('question').textContent=notes.join(' · ');await wait(720)}
  b.shield=false;b.turn++
  for(const el of document.querySelectorAll('#game button'))el.disabled=false
  drawBattle()
  if(!b.hp){
    if(b.index+1<b.roster.length)return report(b.foe+' 격파!', '다음 상대는 '+titleAt(b.roster[b.index+1],b.l)+'!','다음 상대',()=>{b.index++;enemy()})
    return report('대결 승리!',b.rare?'수호자는 HP 25% 이하에서 포획할 수 있어.':b.wild&&!own(b.id)?'다음에는 체력이 1 이상, 절반 이하일 때 포획해 봐!':'상대 도형몬 '+b.foe+' 격파!','승리 보상',()=>finish('won'))
  }
  if(!own(id).hp){
    fx('faint')
    const next=partyOrder().find(k=>own(k).hp>0)
    if(next===undefined)return report('모두 지쳤어!','마을에서 쉬었다가 다시 도전해 보자.','회복소로',()=>finish('lost'))
    return report(nick(id)+'의 체력이 다했어!',nick(next)+' 출전 준비!','계속',()=>{s.lead=next;fx('cry',next);moves()})
  }
  moves()
}
// A miss spends a turn. The opponent uses the move already shown to the player.
acts.catch=()=>{
  const b=battle
  if(!b?.live||b.busy||popup.open||!canCatch())return
  const rows=supplies.map((item,i)=>item.bonus==null?'':supplyRow(item,i,'throwOrb',s.items[item.key]>0,'사용')).join('')
  box('포획구 선택',rows+'<p>'+(s.items.orb+s.items.nova===0?'포획구가 없어. 햇살 상점에서 사자.':'한 번 도전할 때 하나를 써. 실패하면 반격을 받아.')+'</p>'+btn('close','배틀로'))
}
acts.throwOrb=i=>{
  const b=battle,item=supplies[i]
  if(!b?.live||b.busy||!canCatch()||item?.bonus==null||!s.items[item.key])return
  s.items[item.key]--;goBack()
  const goal=b.rare?3:2
  b.busy=true
  b.capturing=true
  const result=$('result')
  result.hidden=false
  result.innerHTML='<strong id="catchScore">초록 칸에서 '+goal+'번 멈춰!</strong>'+
    '<div class="captureTrack"><div id="targetBand"></div><div id="needle"></div></div>'+
    '<div class="buttons"><button class="btn primary">멈추기</button></div>'
  const button=result.querySelector('button')
  const band=$('targetBand'),needle=$('needle'),score=$('catchScore')
  const width=(b.rare?.105:.19)+.21*(.5-b.hp/b.max)+item.bonus+(b.status?.045:0)
  const speed=(reduce?1800:1230)-b.l*23-(b.rare?130:0)
  let attempts=0,hits=0,position=0,target,start,locked=false
  function tick(now){
    if(locked||battle!==b)return
    const progress=Math.max(0,now-start)/speed
    position=1-Math.abs(1-progress%2)
    needle.style.left=position*100+'%'
    requestAnimationFrame(tick)
  }
  function reset(){
    target=.26+Math.random()*.48
    band.style.left=(target-width/2)*100+'%'
    band.style.width=width*100+'%'
    start=performance.now()
    position=0
    locked=false
    button.disabled=false
    button.focus({preventScroll:true})
    requestAnimationFrame(tick)
  }
  button.onclick=()=>{
    if(locked||battle!==b)return
    locked=true
    button.disabled=true
    const success=Math.abs(position-target)<=width/2
    attempts++
    if(success)hits++
    fx(success?'correct':'miss')
    score.textContent=(success?'명중! ':'빗나갔어! ')+hits+'/'+goal+' · 기회 '+(goal+1-attempts)+'번'
    setTimeout(()=>{
      if(battle!==b)return
      if(hits===goal)return catchSuccess(b)
      if(attempts-hits<2)return reset()
      b.busy=false
      b.capturing=false
      result.hidden=true
      playTurn(5)
    },420)
  }
  reset()
}
async function catchSuccess(b){
  fx('catch')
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
  b.capturing=false
  finish('caught')
}
function finish(outcome){
  const b=battle
  if(!b)return
  const trace=trackResult(b,outcome)
  battle=null;syncTrack()
  $('game').hidden=true;$('world').hidden=false
  if(outcome==='lost'){
    returnAfterLoss();restoreAll();hud();persist()
    return notice('다음에 다시 도전하자!','별빛 마을에서 모두 회복했어. 배지와 친구들은 그대로야.'+trace)
  }
  if(outcome==='quit'){
    if(!own(s.lead).hp){
      s.lead=partyOrder().find(j=>own(j).hp>0)??s.lead
      if(!own(s.lead).hp){returnAfterLoss();recover();return}
    }
    persist();build();if(trace)toast(trace);return
  }
  const caught=outcome==='caught',isNew=b.gym&&!s.won.includes(b.n)
  const xp=b.gym?70:b.kind==='cave'?48:b.wild?24:36,coins=b.gym?60:b.wild?15:25
  s.wins++;s.coins+=coins
  if(isNew)s.won.push(b.n)
  if(b.trainer!==null&&!s.cleared.includes(b.trainer))s.cleared.push(b.trainer)
  const growth=[],students=[],evolving=[]
  for(let id of b.used){
    const before=level(id),msg=grow(id,xp)
    if(stage(before)!==stage(level(id)))evolving.push({id,before})
    if(msg)growth.push(growthCard(id,before,msg))
    if(msg.includes('새 기술'))students.push(id)
  }
  if(caught)recruit(b.id,b.rare?Math.min(4,b.l):Math.min(b.l,level(s.lead),2))
  persist();build()
  const champ=isNew&&b.n===4
  fx(champ?'champion':isNew?'badge':caught?'caught':'win')
  if(growth.length&&!evolving.length)fx('level',0,champ?1.27:isNew?.96:.57)
  const title=champ?'별빛 리그 챔피언!':isNew?b.gym.badge+' 배지 획득!':caught?'포획 성공!':'대결 승리!'
  const picture=isNew?'<div class="awardBadge">'+medal(b.n)+'</div>':growth.length&&!caught?'':art(caught?b.id:s.lead,level(caught?b.id:s.lead),'award')
  const rewards=()=>box(title,(trace?'<p class="guideText">'+trace+'</p>':'')+picture+(caught?'<h2>'+names[b.id]+' · '+shapes[b.id].solid+'</h2><div class="stats">'+shapes[b.id].facts+'</div>':'')+
    (isNew&&!champ?passLesson(b.n):'')+
    (champ?'<p>네 지역의 배지를 모으고 노바를 이겼어!<br>이제 모든 도형몬의 최종 진화에 도전해 봐.</p>':'')+
    (b.trainer===null?'':'<p>'+trainers[b.trainer].name+' · 대결 완료</p>')+
    '<p>행동한 친구마다 경험치 +'+xp+'　'+coin+' +'+coins+'</p>'+growth.join('')+
    (growth.length?'':'<p class="note">'+nick(s.lead)+' · '+xpLabel(s.lead)+'</p>')+
    students.map(id=>btn('book:'+id,nick(id)+' 기술')).join(' ')+' '+
    (isNew?btn('record','배지 보기'):btn('team','내 친구들'))+' '+primary('close','탐험 계속'))
  evolutionScene(evolving,rewards)
}
function evolutionScene(queue,rewards){
  if(!queue.length)return rewards()
  const {id,before}=queue.shift()
  const result=nick(id)
  box('✦ 진화의 순간 ✦','<div class="evolveStage"><div>'+art(id,before)+art(id,level(id))+'</div></div>'+
    '<p>'+titleAt(id,before)+'　→　<strong>'+result+'</strong>　Lv.'+level(id)+'</p>'+
    primary('continueEvolution',queue.length?'다음 진화':'보상 확인'))
  fx('evolve',0,.32)
  const next=()=>{
    popup.oncancel=null
    delete acts.continueEvolution
    evolutionScene(queue,rewards)
  }
  acts.continueEvolution=next
  $('close').onclick=next
  popup.oncancel=e=>{e.preventDefault();next()}
}
$('tech').onclick=()=>skillBook(s.lead)
$('switch').onclick=team
$('heal').onclick=()=>bag()
const captureButton=document.createElement('button')
captureButton.id='catchNow';captureButton.hidden=true;captureButton.textContent='포획'
captureButton.onclick=()=>acts.catch()
$('switch').before(captureButton)
$('hint').onclick=()=>{
  if(battle.live)return box('도형 상성표',
    '<div class="stats">'+types.map((t,i)=>t+' ▶ '+types[(i+1)%4]).join('<br>')+'</div><p>같은 레벨 · 유리 ×2　불리 ×0.25</p>'+
    more('레벨과 상성','<p>불리한 쪽이 한 레벨 높을 때마다 피해 배율이 0.06씩 오르고 상대 배율은 0.1씩 내려가. 최대 4레벨까지 적용돼. 상성 무시 필살기도 레벨 차이는 적용돼. 두 레벨 이상 낮으면 주는 피해가 줄고 받는 피해가 늘어. 세 레벨 이상 높은 상대의 몸통박치기와 방벽은 상성을 무시해.</p>')+
    more('상태이상','<p>'+Object.values(conditions).map(([name,desc])=>name+' · '+desc).join('<br>')+'</p><p>첫 칸 전용 기술은 3턴 동안 상태이상을 걸어. 중복되지 않고 대결이 끝나도 남아. 약이나 회복소에서 치료해.</p>')+
    more('공격과 방어','<p>기력 4로 필살기를 써. 결계는 공격을 막고 기력 2를 채워. 두 턴 연속으로 쓸 수 없어.</p><p>상대 방벽은 첫 칸으로 뚫어. 강공을 결계로 막으면 다음 공격이 1.5배야. 상태 공격은 약으로도 막을 수 있어.</p>')+
    more('포획','<p>두 번째 기술은 새 야생 친구의 HP를 최소 1 남겨. 상태이상에 걸린 상대는 잡기 쉬워. 실패하면 반격을 받아.</p>')+primary('close','계속하기'))
  box('도형 힌트','<canvas id="model" tabindex="0" width="680" height="460" aria-label="드래그 또는 방향키로 회전"></canvas><p class="note">모형을 돌려 봐. 초록색 면이 밑면이야.</p><p>'+battle.q.hint+'</p>'+primary('close','대결로 돌아가기'))
  model($('model'),shapes[battle.id],null,null,stage(battle.wild?1:battle.l))
}
$('leave').onclick=()=>{
  if(!battle||battle.capturing||$('rareEntrance'))return
  box('대결을 그만둘까?','<p>체력과 사용한 도구는 돌아오지 않아.</p>'+btn('quit','돌아가기')+' '+primary('close','계속 대결'))
}
acts.quit=()=>{goBack();finish('quit')}
$('audio').onclick=()=>{toggleEffects();$('audio').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>'}
// Project the same base and apex used in the geometry quiz.
function solidShot(id,a,x,y,contact,rank){
  const [width,height]=bodySize(id,rank)
  const radius=Math.min(46,94/(height/width+.65))
  const half=height/width*radius*.5
  const m=shapes[id],N=m.n||48,c=PX.sheet(144,144),g=c.getContext('2d')
  const color=['#42dc65','#29dbce','#ff699b','#9961fc','#ff5628','#ffaa19','#61dfff','#c433ee','#199ef9','#f94681','#58c349','#ffb738','#ff7730','#51dcff','#33ffa9','#a07bff','#e781ff'][id]
  const size=Math.min(182,innerWidth*.32,innerHeight*.3),start=performance.now()
  c.style.cssText='position:fixed;z-index:30;pointer-events:none;width:'+size+'px;height:'+size+'px;image-rendering:pixelated'
  c.className='solidShot'
  document.body.append(c)
  function frame(now){
    const t=Math.max(0,now-start),phase=Math.min(1,t/contact)
    const fly=Math.max(0,(phase-.26)/.74)
    const u=reduce?.53:fly*fly*(3-2*fly)
    const fade=Math.max(0,t-contact)/160
    if(fade>=1)return c.remove()
    const ox=a.left+a.width/2,oy=a.top+a.height/2
    c.style.left=ox+(x-ox)*u-size/2+'px'
    c.style.top=oy+(y-oy)*u-size/2-32*Math.sin(u*Math.PI)+'px'
    c.style.opacity=1-fade
    g.clearRect(0,0,144,144)
    g.save();g.translate(72,72)
    const scale=reduce?1:Math.min(1,phase*4)*(.72+.18*Math.sin(u*3.14)+fade*.55)
    g.scale(scale,scale)
    if(!reduce)g.rotate(Math.sin(phase*7)*.22)
    const angle=i=>(id===10?[-1.25,1.25,Math.PI-1.25,Math.PI+1.25][i]:i*2*Math.PI/N)+u*1.86-.53
    const base=Array.from({length:N},(_,i)=>[radius*Math.sin(angle(i)),half+radius*.37*Math.cos(angle(i))])
    const cap=base.map(([X,Y])=>m.point?[0,-half]:[X,Y-half*2])
    function face(points,fill,edge){
      g.beginPath()
      for(const p of points)g.lineTo(...p)
      g.closePath()
      if(fill){g.fillStyle=fill;g.fill()}
      if(edge){g.strokeStyle=color;g.lineWidth=4;g.stroke();g.strokeStyle=edge;g.lineWidth=2;g.stroke()}
    }
    g.shadowColor=color;g.shadowBlur=8
    face(base,color+'aa','#fffacd')
    g.shadowBlur=0
    for(let i=0;i<N;i++){
      const j=(i+1)%N
      if(base[j][0]<base[i][0])continue
      face([base[i],base[j],cap[j],cap[i]],base[i][0]<0?color+'bb':color+'ed',m.n?'white':null)
      if(!m.n && (base[i][0]<-radius+.4||base[j][0]>radius-.4))face([base[i],cap[i]],null,'white')
    }
    if(!m.point)face(cap,color+'dc','white')
    if(m.n)for(let [X,Y] of [...base,...cap]){g.fillStyle='#fffca1';g.fillRect(X-2,Y-2,5,5)}
    g.restore()
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
// Traces belong to outdoor areas. Connecting paths never consume a sighting.
function huntOpen(z){
  return z>=1&&z<=3&&s.won.includes(z-1)&&s.seals?.includes(z)&&!own(z+13)
}
function readyRare(){
  const z=s.zone
  return !s.pass&&!s.trail&&!s.room&&huntOpen(z)&&s.tracks[z-1]>=2?z+13:null
}
function trackResult(b,outcome){
  const z=s.zone
  if(!b.wild||s.pass||s.room||s.trail||!huntOpen(z))return ''
  if(b.rare){
    s.tracks[z-1]=outcome==='caught'?0:1
    return outcome==='caught'?'★ 수호자와 친구가 됐어!':'흔적 1/2 유지 · 한 번 더 만점 승리에 도전해 봐!'
  }
  if(!['won','caught'].includes(outcome))return ''
  if(b.perfect!==3)return '★ 흔적을 얻으려면 세 문제를 모두 맞히고 이겨 봐.'
  s.tracks[z-1]=Math.min(2,s.tracks[z-1]+1)
  return readyRare()?'★ 흔적 2/2 · 다음 풀숲 대결에 수호자가 나타나!':'★ '+names[z+13]+'의 흔적 1/2 발견!'
}
acts.rareLog=()=>{
  const rows=places.map((place,i)=>{
    const id=i+14
    const task=own(id)?'함께하는 중':!s.won.includes(i)?gyms[i].badge+' 배지 얻기':!s.seals?.includes(i+1)?'보석 문 퍼즐 돌파':s.tracks[i]>=2?'풀숲에서 조우 가능!':'흔적 '+s.tracks[i]+'/2'
    return '<div class="row guardianRow">'+art(id)+'<span>★ '+names[id]+'<small>'+place+' · '+skills[id]+'</small></span><em>'+task+'</em></div>'
  }).join('')
  box('희귀 도형몬 추적',rows+
    more('흔적 모으기','<p>지역 배지와 탐험 보석을 얻고 해당 지역 풀숲에서 퀴즈 만점으로 두 번 이겨 봐. 포획도 승리로 인정돼. 연결 도로는 제외야.</p>')+
    more('수호자 포획','<p>흔적 두 개를 모으면 다음 야생 대결에 나타나. HP를 25% 이하로 낮추고 4번 중 3번을 맞혀 봐. 놓쳐도 흔적 하나는 남아.</p><p>최대 HP +16 · 공격력 +15% · 고유 면역</p>')+primary('close','확인'))
}
function rareEntrance(b){
  fx('champion')
  const scene=document.createElement('button')
  scene.id='rareEntrance'
  scene.innerHTML='<span>✦　희귀 도형몬 출현　✦</span><div>'+art(b.id)+'</div><strong>'+names[b.id]+'</strong><small>'+shapes[b.id].solid+' · '+conditions[ailments[b.id]][0]+' 면역</small><em>눌러서 대결 시작</em>'
  $('game').append(scene);paint(scene)
  $('game').querySelector('#quiz').inert=true
  b.busy=true
  scene.onclick=()=>{
    scene.remove()
    $('quiz').inert=false
    b.busy=false
    fx('cry',b.id)
    $('choices').firstChild.focus({preventScroll:true})
  }
  scene.focus({preventScroll:true})
}
function afflict(target,id,status){
  if(!target.hp||target.status||id>=14&&ailments[id]===status)return false
  target.status=status;target.turns=3
  return true
}

