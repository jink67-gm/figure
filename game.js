const $=id=>document.getElementById(id)
const paths={
  leaf:'<path fill="#6dd837" d="M10 14Q1 15 1 6Q9 4 11 12Q12 2 22 2Q22 13 10 14Z"/><path d="M11 12V18"/>',
  pin:'<path fill="#ffdc47" d="M11 20 4 11A8 8 0 1 1 18 11Z"/><circle cx="11" cy="8" r="2.6" fill="#293144"/>',
  book:'<path fill="#f05951" d="M3 5Q3 2 6 2H18V16H5L3 18Z"/><path d="M7 3V15" stroke="#a33642"/><path fill="#fff3cf" d="M18 16H5Q1 18 5 20H19V18H18Z"/><path fill="#ffe34d" stroke="none" d="M12.5 5 14 8 16 9 14 10 12.5 13 11 10 9 9 11 8Z"/>',
  gem:'<path fill="#6fffe6" d="M11 1 20 6V16L11 21 2 16V6Z"/><path fill="#39afe6" d="M2 6 11 11 20 6V16L11 21 2 16Z"/><path fill="#fff077" d="M11 7 13 11 17 12 13 14 11 18 9 14 5 12 9 11Z" stroke-width="1.4"/>',
  heart:'<path fill="#ff5157" d="M2 5H4V3H9V5H13V3H18V5H20V12H18V14H16V16H14V18H12V20H10V18H8V16H6V14H4V12H2Z"/><path stroke="#fff2cf" d="M5 9V7H8"/>',
  bulb:'<path fill="#ffdb35" d="M8 16V14C8 12 5 12 5 8A6 6 0 1 1 17 8C17 12 14 12 14 14V16Z"/><path d="M9 19H13M2 5 1 4M20 5 21 4M1 11H2M20 11H21"/><path stroke="white" d="M8 8 10 5"/>',
  spark:'<path fill="#ffdf2b" stroke="#fffdeb" d="M11 0 14 8 21 11 14 14 11 22 8 14 1 11 8 8Z"/>',
  sound:'<path fill="#424558" d="M2 8H6L11 3V19L6 14H2Z"/><path d="M15 7Q19 11 15 15M18 4Q25 11 18 18"/>',
  mute:'<path fill="#424558" d="M2 8H6L11 3V19L6 14H2Z"/><path d="M15 8 21 14M15 14 21 8"/>'
}
function icon(type){return '<svg aria-hidden="true" viewBox="0 0 22 22" stroke="#242638" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">'+paths[type]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
function read(key,fallback){try{return JSON.parse(localStorage.getItem('figure1.'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('figure1.'+key,JSON.stringify(value));return true}catch{return false}}
const caught=new Set(read('dex',[]).filter(id=>shapes[id]))
let sound=read('sound',true),ctx,active,quiz,turn,hp,busy,misses,stored=true
const popup=$('popup'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function play(...tones){
  if(!sound||!window.AudioContext)return
  try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended')ctx.resume()
    tones.forEach((f,i)=>{
      const t=ctx.currentTime+i*.1,o=ctx.createOscillator(),g=ctx.createGain()
      o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t)
      g.gain.exponentialRampToValueAtTime(.001,t+.26)
      o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.27)
    })
  }catch{}
}
function speaker(){
  $('audio').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>'
  $('audio').setAttribute('aria-pressed',sound)
  $('audio').title='효과음 '+(sound?'끄기':'켜기')
}
$('audio').onclick=()=>{sound=!sound;save('sound',sound);speaker();play(550,825)}
speaker()
function animate(el,frames,duration=400){
  if(!reduce)el.animate(frames,{duration,easing:'ease-in-out'})
}
function enter(id){
  if(popup.open)popup.close()
  active=shapes[id];quiz=questions(active,caught.has(id));turn=0;hp=3
  save('last',id)
  $('game').style.setProperty('--land','url("'+terrain[active.area]+'")')
  $('place').textContent=places[active.area]
  $('name').innerHTML='<span>Lv. '+(id+1)+'</span>'+active.name
  sprite($('monster'),id)
  animate($('actor'),[{transform:'translateY(-18px)',opacity:0},{transform:'translateY(6px)',opacity:1},{transform:'translateY(0)'}])
  showQuestion()
}
function hearts(){
  $('lives').innerHTML=Array.from({length:3},(_,i)=>'<i style="'+(i>=hp?'filter:grayscale(1);opacity:.38':'')+'">'+icon('heart')+'</i>').join('')
  $('lives').setAttribute('aria-label','남은 하트 '+hp+'개')
}
function showQuestion(){
  busy=false;misses=new Set()
  $('result').hidden=true
  $('round').textContent=(turn+1)+'/3';hearts()
  const q=quiz[turn]
  $('question').innerHTML=q.text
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
}
function answer(i){
  if(busy||misses.has(i)||popup.open)return
  const q=quiz[turn],right=q.options[i]===q.correct
  busy=true
  if(right){
    play(523,659,784)
    animate($('pet'),[{transform:'translateY(0)'},{transform:'translateY(-12%)'},{transform:'translateY(0)'}])
  }else{
    play(290,195);hp--;hearts();misses.add(i)
    $('choices').children[i].disabled=true
    $('choices').children[i].classList.add('missed')
    animate($('pet'),[0,-10,10,-6,6,0].map(x=>({transform:'translateX('+x+'px)'})))
  }
  const box=$('result')
  box.hidden=false
  const label=right?(turn===2?'포획하기':'다음 문제'):(hp?'다시 풀기':'다시 도전')
  box.innerHTML='<strong class="'+(right?'':'error')+'">'+(right?'정답이야!':hp?'아쉬워! 한 번 더 생각해 봐.':'하트를 다 썼어. 다시 도전해 봐!')+'</strong><p>'+q.why+'</p><button class="btn primary" id="next">'+label+' ▶</button>'
  $('next').focus({preventScroll:true})
  $('next').onclick=()=>{
    if(!hp)return enter(active.id)
    if(!right){box.hidden=true;busy=false;return}
    if(turn===2)return capture()
    turn++;showQuestion()
  }
}
async function capture(){
  const m=active,first=!caught.has(m.id)
  caught.add(m.id);stored=save('dex',[...caught]);updateCount()
  if(!reduce){
    $('game').inert=true
    $('result').innerHTML='<strong>'+m.name+' 포획 중…</strong>'
    play(330,523,880)
    const burst=document.createElement('div')
    burst.className='burst'
    burst.innerHTML='<i>'+icon('gem')+'</i>'+('<i>'+icon('spark')+'</i>').repeat(10)
    $('actor').append(burst)
    const shrink=$('pet').animate([{scale:1},{scale:1.08,filter:'brightness(2)'},{scale:0,filter:'brightness(4)'}],{duration:430,fill:'forwards'})
    animate(burst.firstChild,[{transform:'translateY(140%) rotate(-70deg) scale(.3)'},{transform:'translateY(-15%) rotate(12deg) scale(1.1)'},{transform:'rotate(0)'}],520)
    Array.from(burst.children).slice(1).forEach((s,i)=>{
      s.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1,offset:.6},{opacity:0,transform:'rotate('+i*36+'deg) translateY(-410%) scale(.4)'}],{duration:1000})
    })
    await new Promise(resolve=>setTimeout(resolve,940))
    shrink.cancel();burst.remove();$('game').inert=false
  }
  play(392,523,659,784,1047)
  const all=caught.size===10
  const next=shapes.find(s=>s.id>m.id&&!caught.has(s.id))||shapes.find(s=>!caught.has(s.id))
  modal(all?'도감 완성!':first?'포획 성공!':'복습 성공!',
    '<canvas id="prize"></canvas><h2>'+m.name+' · <em>'+m.solid+'</em></h2><div class="stats">'+m.facts+'</div><p>'+
    (all?'축하해! 도형몬 10마리를 모두 모았어.':first?'도감에 새 친구가 등록됐어!　'+caught.size+' / 10':'다시 만나서 반가워!')+'</p>'+
    (stored?'':'<p>이 브라우저에서는 기록을 저장할 수 없어.</p>')+
    '<button class="btn primary" id="continue">'+(all?'도감 보기':next.area===m.area?'다음 도형몬':places[next.area]+'으로')+' ▶</button>')
  sprite($('prize'),m.id)
  $('continue').onclick=()=>all?dex():enter(next.id)
  // Closing the reward leaves a fresh encounter ready.
  popup.onclose=()=>{popup.onclose=null;if(active===m&&busy)enter(next?.id??0)}
}
function updateCount(){$('count').textContent=caught.size+'/10'}
function modal(title,html){
  popup.innerHTML='<button id="close" aria-label="닫기">×</button><h2 id="title">'+title+'</h2>'+html
  $('close').onclick=()=>popup.close()
  if(!popup.open)popup.showModal()
  popup.scrollTop=0
}
popup.onclick=e=>{if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()}}
function map(){
  play(495)
  modal('탐험 지역 선택',places.map((p,i)=>{
    const list=shapes.filter(m=>m.area===i)
    return '<button class="area" data-area="'+i+'" style="background-image:url('+terrain[i]+')"><span><small>'+kinds[i]+'</small>'+p+'</span><span>'+list.filter(m=>caught.has(m.id)).length+' / '+list.length+'</span></button>'
  }).join('')+'<p class="note">지역을 누르면 새로운 만남이 시작돼.</p>')
  popup.querySelectorAll('.area').forEach((el,i)=>el.onclick=()=>{
    const list=shapes.filter(m=>m.area===i)
    enter((list.find(m=>!caught.has(m.id))||list[0]).id)
  })
}
function tiles(list){
  return '<div class="grid">'+list.map(m=>'<button class="tile '+(caught.has(m.id)?'':'locked')+'" data-id="'+m.id+'"><small>No. '+String(m.id+1).padStart(2,'0')+'</small><canvas></canvas>'+(caught.has(m.id)?m.name+' · '+m.solid:'??? · 만나기')+'</button>').join('')+'</div>'
}
function dex(){
  play(659,784)
  modal('도형몬 도감　'+caught.size+'/10','<p class="note">친구를 눌러 관찰하거나 다시 도전해 봐.</p>'+kinds.map((k,i)=>'<em>'+k+'</em>'+tiles(shapes.filter(m=>m.area===i))).join(''))
  popup.querySelectorAll('.tile').forEach(btn=>{
    const id=Number(btn.dataset.id)
    sprite(btn.querySelector('canvas'),id)
    btn.onclick=()=>caught.has(id)?inspect(shapes[id],true):enter(id)
  })
}
function inspect(m,owned=false){
  play(740)
  modal(owned?m.name+' · '+m.solid:'도형 힌트',
    '<canvas id="model" tabindex="0" width="680" height="460" aria-label="입체도형 모형, 방향키로 회전"></canvas><p class="note">위아래, 좌우로 돌려 봐.<br>밑면이 보이면 초록색으로 표시돼.</p>'+
    (owned?'<div class="stats">밑면의 모양 · '+m.base+'<br>'+m.facts+'</div><button class="btn" id="back">도감</button> <button class="btn primary" id="review">다시 도전</button>':
      '<p>'+quiz[turn].hint+'</p><button class="btn primary" id="back">문제로 돌아가기</button>'))
  model($('model'),m)
  $('back').onclick=owned?dex:()=>popup.close()
  if(owned)$('review').onclick=()=>enter(m.id)
}
function help(){modal('도형몬 탐험 방법',
  '<p>야생 도형몬의 몸통을 관찰해 봐.<br>눈과 잎사귀, 팔다리는 빼고 생각해!</p><p><em>세 문제</em>를 맞히고 포획하기를 누르면<br>도감에 새 친구가 등록돼.</p><p>틀리면 하트가 하나 줄어들어.<br>모두 써도 같은 친구에게 다시 도전할 수 있어.</p><p>어려울 땐 <em>힌트</em>나 도형몬을 눌러 봐.<br>지역 이름을 누르면 단원을 바꿀 수 있어.</p><p class="note">숫자 키 1~4로도 정답을 고를 수 있어.<br>도감은 이 기기의 현재 브라우저에 저장돼.</p><button class="btn primary" id="ok">알겠어!</button>')}
popup.addEventListener('click',e=>{
  if(e.target.id==='ok')popup.close()
  if(e.target.id==='reset'){
    modal('도감을 비울까?','<p>이 브라우저에 저장한 도형몬과 진행 기록이 모두 사라져. 이 작업은 되돌릴 수 없어.</p><button class="btn" id="erase">기록 지우기</button> <button class="btn primary" id="ok">취소</button>')
  }
  if(e.target.id==='erase'){
    caught.clear();save('dex',[]);updateCount();enter(0)
  }
})

$('help').onclick=()=>{
  help()
  if(caught.size)popup.insertAdjacentHTML('beforeend','<p class="note"><button id="reset">도감 초기화</button></p>')
}
$('location').onclick=map
$('dex').onclick=dex
$('pet').onclick=$('hint').onclick=()=>inspect(active)
document.addEventListener('keydown',e=>{
  if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[1-4]$/.test(e.key))answer(+e.key-1)
})
updateCount()
const last=shapes[read('last',0)]
enter(last&&!caught.has(last.id)?last.id:shapes.find(m=>!caught.has(m.id))?.id??0)
if(!reduce)setInterval(()=>{
  if(document.hidden||popup.open)return
  sprite($('monster'),active.id,true)
  setTimeout(()=>sprite($('monster'),active.id),125)
},4900)
