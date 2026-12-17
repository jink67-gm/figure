// The deck changes collision and appearance together, including on a restored save.
function syncSluice(){
  for(let x=9;x<=12;x++)outdoors.at(x,86).walk=!!s.sluiceOpen
}
function drawSluice(p,cycle){
  const y=86*16
  p.box(122,y-2,22,20,'#be8549')
  p.box(123,y-3,20,18,'#ffe19b','#805035')
  if(s.sluiceOpen){
    for(let x=9;x<=12;x++)PX.bridge(p,x*16,y,0)
    if(s.lakePrize)PX.flower(p,133,y+10,'#ff86cc')
    return
  }
  p.box(189,y-12,22,28,'#4e526e')
  for(let i=0;i<4;i++)p.box(191+i*5,y-7,4,22,'#81b4ca')
  p.box(187,y-15,26,8,'#efa44c')
  gem(p,200,y-13-cycle%2,'#52eeed')
}
function collectLakePrize(){
  if(!s.sluiceOpen||s.lakePrize)return
  s.lakePrize=true
  s.coins+=50
  s.items.nova++
  persist()
  build()
  fx('loot')
  box('달빛 보물상자','<p>별빛 포획구 1개와 50코인을 얻었어!</p>'+primary('close','모험 계속'))
}

let sluiceGame
function sluiceIntro(){
  if(s.sluiceOpen)return
  const helpers=ids().filter(id=>typeOf(id)===0)
  const prism=helpers.includes(s.lead)?s.lead:helpers[0]
  const need=[]
  if(!s.sluiceRolled&&!own(8)&&!own(13))need.push('원기둥')
  if(prism===undefined)need.push('오각기둥')
  const loan=need.length?'내가 '+need.join('과 ')+' 모형을 빌려줄게.':'네 도형몬이 도와줄 수 있어!'
  box('달빛 호수 · 도형 수문',face(25)+'<p>나루　“물길이 막혀서 보물섬으로 가는 다리가 잠겼어. '+loan+'”</p>'+
    (s.sluiceRolled?'<p>스위치가 켜졌어. 각기둥으로 수문을 고정하자.</p>':'<p>원기둥으로 스위치를 누르고 각기둥으로 수문을 고정하자.</p>')+
    primary('gatePlay:'+(prism??2),need.length?'모형 빌려서 시작':'수문 열기')+' '+btn('close','나중에'))
}
function startSluice(prism){
  if(s.sluiceOpen)return
  const second=!!s.sluiceRolled
  const id=second?prism:own(13)&&(!own(8)||s.lead===13)?13:8
  const helper=own(id)?nick(id):'나루의 연습 모형'
  const controls=second?
    btn('gateTurn:-1','↶ 15°')+' '+btn('gateTurn:1','↷ 15°')+' '+primary('gateUse','끼우기'):
    btn('gateTurn:1','눕히기')+' '+btn('gateTurn:2','방향 바꾸기')+' '+primary('gateUse','굴리기')
  box(second?'수문 고정 · 2/2':'스위치 누르기 · 1/2',
    '<div class="gateHelper">'+art(id,own(id)?level(id):1)+'<span>'+helper+' · '+shapes[id].solid+'</span></div>'+
    '<canvas id="gateView" width="300" height="144" aria-label="도형 수문 장치"></canvas>'+
    '<p id="gateHint" aria-live="polite"></p><div class="gateKeys">'+controls+'</div>')
  const canvas=$('gateView')
  sluiceGame={canvas,prism,second,id,angle:second?2:0,busy:false}
  drawDevice(sluiceGame,0)
  $('gateHint').textContent=second?'각기둥을 돌려 오른쪽 홈과 밑면을 맞춰 줘.':'원기둥을 눕혀 오른쪽 빨간 스위치까지 굴려 줘.'
}
function turnSluice(value){
  const game=sluiceGame
  if(game.busy)return
  if(game.second){
    game.angle=(game.angle+value+24)%24
    $('gateHint').textContent='홈과 밑면의 꼭짓점이 같은 방향을 향하는지 봐.'
  }else{
    if(value===1)game.angle=game.angle?0:1
    else if(game.angle)game.angle=3-game.angle
    const labels=['세운 상태야. 먼저 옆으로 눕혀 봐.','두 밑면이 왼쪽과 오른쪽을 향해 있어.','한쪽 밑면이 우리를 향해 있어.']
    $('gateHint').textContent=labels[game.angle]
    popup.querySelector('[data-act="gateTurn:1"]').textContent=game.angle?'세우기':'눕히기'
  }
  drawDevice(game,0)
}
function trySluice(){
  const game=sluiceGame
  if(game.busy||s.sluiceOpen)return
  const {second,angle,id}=game
  // Regular polygon orientations repeat once per side.
  if(second&&(angle*(id===10?2:shapes[id].n))%24!==0){
    $('gateHint').textContent='모서리가 걸렸어. 꼭짓점을 홈의 모퉁이와 맞춰 봐.'
    return
  }
  if(!second&&angle!==2){
    $('gateHint').textContent=angle?'이 방향이면 앞뒤로 굴러가. 방향을 바꿔 봐.':'평평한 밑면이 바닥에 닿아 있어. 굽은 옆면이 닿게 눕혀 봐.'
    return
  }
  game.busy=true
  const start=performance.now()
  function advance(now){
    if(!popup.open||game.canvas!==$('gateView'))return
    const t=reduce?1:Math.min(1,(now-start)/850)
    drawDevice(game,t)
    if(t<1)return requestAnimationFrame(advance)
    fx('loot')
    if(!second){
      s.sluiceRolled=true
      persist()
      startSluice(game.prism)
      return
    }
    s.sluiceOpen=true
    persist()
    build()
    box('수문이 열렸어!',face(25)+'<p>“원기둥은 굽은 옆면으로 굴러가고, 각기둥은 밑면이 홈에 꼭 맞아서 문을 고정해 줬어!”</p><p>부두 왼쪽 다리를 건너 보물상자를 열어 봐.</p>'+primary('close','부두로'))
  }
  requestAnimationFrame(advance)
}
function drawDevice(game,t){
  const {canvas,angle,second,id}=game
  const p=PX.pen(canvas),{ctx,r,box,dot,line}=p
  const ink='#192942'
  r(0,0,300,144,ink)
  r(3,3,294,138,'#285777')
  for(let y=6;y<130;y+=15)for(let x=5;x<290;x+=19)r(x+(y%4)*3,y,9,1,'#386885')
  for(let i=0;i<4;i++){
    const x=i%2?288:10,y=i<2?10:134
    dot(x,y,4,4,ink);dot(x,y,3,3,'#a0bac4');r(x-1,y-2,2,1,'white')
  }
  for(let x=115;x<175;x+=19){
    line(x,64,x+7,71,'#ffdf69',3);line(x,78,x+7,71,'#ffdf69',3)
  }
  const x=Math.round(62+172*t)
  if(!second){
    box(16,105,268,18,'#987152')
    r(18,106,264,4,'#ffca72')
    for(let i=20;i<280;i+=14)r(i,110,2,11,'#644346')
    box(205,t>.94?103:95,58,t>.94?6:14,t>.94?'#6de77d':'#ff585a')
    const aqua='#62e3ee',dark='#167cab'
    if(angle===0){
      dot(x,92,29,13,ink);dot(x,92,27,11,dark)
      r(x-29,38,59,55,ink);r(x-27,38,55,56,dark)
      r(x-22,39,38,56,aqua);r(x-16,43,6,51,'#c2fffb')
      dot(x,38,29,13,ink);dot(x,38,27,11,'#b6fffa')
    }else if(angle===1){
      dot(x-28,76,12,28,ink);dot(x-28,76,10,26,aqua)
      box(x-28,48,59,57,aqua);r(x-28,50,58,53,aqua)
      r(x-28,85,58,17,dark);r(x-28,58,58,5,'#caffff')
      dot(x+28,76,12,28,ink);dot(x+28,76,10,26,dark)
    }else{
      for(let i=0;i<=12;i++){
        dot(x+i-6,68+i,29,29,ink);dot(x+i-6,68+i,27,27,i===12?aqua:dark)
      }
      const rotation=172*t/29
      line(x+5,79,x+5+Math.round(21*Math.sin(rotation)),79-Math.round(21*Math.cos(rotation)),ink,3)
      dot(x+6,80,5,5,ink);dot(x+6,80,3,3,'#fff7a6')
    }
    return
  }
  const n=shapes[id].n
  function polygon(cx,cy,rotation,radius,fill,edge){
    ctx.beginPath()
    for(let i=0;i<n;i++){
      const rad=rotation*Math.PI/12+(id===10?[-1.25,1.25,Math.PI-1.25,Math.PI+1.25][i]:i*2*Math.PI/n)
      ctx.lineTo(cx+radius*Math.sin(rad),cy-radius*Math.cos(rad))
    }
    ctx.closePath();ctx.fillStyle=fill;ctx.fill()
    ctx.lineWidth=2;ctx.strokeStyle=edge;ctx.stroke()
  }
  box(181,18,106,108,'#587994')
  polygon(234,72,0,43,ink,'#ffdd62')
  const [,light,mid,dark]=palettes[id]
  for(let i=Math.round(15*(1-t));i>0;i--)polygon(x-i,72-i,angle,38,dark,dark)
  polygon(x,72,angle,38,mid,ink)
  polygon(x,72,angle,33,light,'#fffcdc')
  gem(p,x,72,mid)
}
