// Two linked chambers per destination. S is entry, E the beacon, * a pressure pad.
const routesByZone=[null,
  ['새잎 미로','덩굴 베기','가시덩굴로 걸어가서 선두 도형몬의 특징에 맞는 칼날을 골라 봐.','#9cf455',
`......E......
.#####.#####.
...#...#...#.
##.#.###.#.#.
...#...V.#.#.
.#######.###.
.....#...#...
####.#V###.##
...#...#.....
.#.###.#####.
.#..V..#.#...
.#####.###.#.
.....#S#...#.`,
`.......E.......
.#####V#####.#.
.#...#...#...#.
.#.#.###.#.###.
...#...#...#...
######.#####.##
...#...V.....#.
.#.#.#########.
.#...#...V...#.
.###V#.#####.#.
.....#.#...#...
####V#.#.#.####
...#...#.#.....
.#.###.#.#####.
.#.....S.#.....`],
  ['메아리 광산','바위 밀기','줄무늬 바위를 뒤에서 밀어 모든 금색 발판을 켜자. 벽에 끼었다면 한 수 되돌릴 수 있어.','#ffba45',
`####..E..####
#.....#.....#
#.###.#.###.#
#...#...#...#
###...*...###
#...#...#...#
#.#.....#.#.#
#...B.....#.#
###.....###.#
#...#...#...#
#.....S.....#`,
`......#E#......
.####.....####.
.#....###....#.
...#*.....*#...
.#...##.##...#.
.###.......###.
...#..B.B..#...
.#...#...#...#.
.###.#...#.###.
...#...#...#...
.#...#...#...#.
.###...S...###.`],
  ['달그림자 유적','복합 퍼즐','얼음 끝에서 멈춘 뒤 덩굴을 베고 바위로 발판을 켜자. 모든 발판을 켜야 보석을 얻을 수 있어.','#ff94de',
`#####.E.#####
#.....#.....#
#.#.*...###.#
#.#...B...#.#
#...#...#...#
###.###V#####
#...#.......#
#######~#####
#..~~~~~#####
#.~######...#
#.~####.....#
#.~~~~S######
#############`,
`.......E.......
.###.#####.###.
.#...#...#...#.
...#..V#...#...
#####.#########
#..~#~~~~~....#
#..######~#####
#..######~....#
#########V#####
#...*.....*...#
#.#...#.#...#.#
#...B.....B...#
###...#.#...###
#...#..S..#...#`],
  ['서릿빛 얼음굴','얼음 활주','파란 얼음에 올라서면 벽이나 마른 땅까지 미끄러져. 멈출 자리를 먼저 찾고 위쪽 보석에 닿아 봐.','#6ceaff',
`#~~~~E#~~~~
~~~~~#~~~~2
#~~~#~~~#~~
~~#~~~~~~~~
~~~~#~~~~#~
#~1~##~~~~~
#~~##~~##~~
~#~~~~~##~~
~#~~~~#~~~~
~#~~#S#~~~~`,
`~##~#~~E#~~##~~
~#~~~~~~~~~~~~~
#~~~~~#~~~~#~~~
~~~~~~~#~~#~~~~
~~~~~##~~##~~~~
~~~#~~~~~~#~~~~
#~~~~~~~~~~~#~~
~~~~##~~~~~3~~~
~~#~~#~~~~~~~~~
~~~~~~1~~#~#~~~
~#~#~~#~~#~2~~#
~~~~~~#~~~#~#~#
~~~#~~~~#~#~~~~
~~~##~~~~~~~~~~
#~#~#~~S~~~~~~~`]
]
function openTrail(z,floor=0){
  if(!hasPass(z))return passInfo(z)
  s.pass=null
  goBack()
  s.zone=z;s.room=null
  s.trail={floor,runes:0,cut:[],rocks:[],slide:null,undo:[]}
  const rows=routesByZone[z][4+floor].split('\n')
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(ch==='S'){s.x=x+16;s.y=y+16}
    if(ch==='B')s.trail.rocks.push([x+16,y+16])
  }))
  changeMap();dir=1;fx('door');trailMenu()
}
function trailList(){
  return '<h3>비밀 탐험로</h3>'+[1,2,4,3].map(z=>{
    const [name,skill]=routesByZone[z]
    return '<div class="row mapNote"><span>'+(s.seals?.includes(z)?'★ ':'')+name+'<small>'+areas[z]+' 보석 문 · '+skill+'</small></span></div>'
  }).join('')
}
function iceGoal(){
  const n=s.trail.runes||0
  return n===s.trail.floor+2?'보석으로!':(n+1)+'번을 지나자'
}
function trailMenu(){
  const [,skill,hint]=routesByZone[s.zone]
  box(map.label,'<canvas id="trailPlan" style="width:min(100%,32vh);image-rendering:pixelated"></canvas><p><em>'+skill+'</em> · '+(s.zone===4?'숫자를 순서대로 통과! '+iceGoal():'위쪽 보석까지 가자!')+'</p>'+more('공략 힌트','<p>'+hint+'</p><p>화면 방향 버튼이나 방향키로 이동해. 출발 칸에서 밖으로 나갈 수 있어.</p>')+
    primary('close','탐험 계속')+' '+(s.trail.undo.length?btn('undoPush','밀기 취소')+' ':'')+btn('retryTrail','이 구간 처음부터')+(map.at(s.x,s.y).ch==='S'?' '+btn('leaveTrail','입구로 나가기'):''))
  const c=$('trailPlan')
  c.width=(map.W-30)*16;c.height=(map.H-30)*16
  const p=PX.pen(c)
  p.ctx.translate(-240,-240);p.ctx.drawImage(map.canvas,0,0)
  drawTrail(p,0,0)
  p.dot(s.x*16+8,s.y*16+8,9,9,'#152539')
  p.dot(s.x*16+8,s.y*16+8,7,7,'white')
  p.dot(s.x*16+8,s.y*16+8,5,5,'#ff3c2f')
}
function leaveTrail(){
  const v=outdoors.spots.find(v=>v.key==='trail'&&v.z===s.zone)
  goBack();s.trail=null;s.x=v.x+1;s.y=v.y;changeMap()
}
function trailHud(){
  const [,skill]=routesByZone[s.zone]
  const total=map.pads.length,on=map.pads.filter(p=>rockAt(...p)>=0).length
  $('goal').textContent='◆ '+skill+(s.zone===4?' '+iceGoal():'')+(total?' '+on+'/'+total:'')+' · 도움말 ↻'
}
function makeTrail(z){
  const [name,,,tint]=routesByZone[z],rows=routesByZone[z][4+s.trail.floor].split('\n')
  const W=rows[0].length+32,H=rows.length+32,canvas=PX.sheet(W*16,H*16),all=[],pads=[],marks=[]
  const p=PX.pen(canvas),{r,line,box,dot}=p,rng=PX.rand(z*38+17)
  const at=(x,y)=>all[y*W+x]
  const [shadow,wall,face,floor,edge]=[null,
    ['#143e44','#326344','#619a43','#b6dd68','#92c957'],
    ['#2a203f','#553856','#936061','#df9b60','#c78257'],
    ['#201d4b','#433575','#8060ab','#ae98d6','#9178c1'],
    ['#172b5a','#22558b','#438dc4','#a6e8ff','#71c7e6']][z]
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const ch=rows[y-16]?.[x-16]||'#',X=x*16,Y=y*16
    all.push({x,y,z,ch,walk:ch!=='#',tile:'path'})
    if(ch==='#'){
      r(X,Y,16,16,shadow)
      if(z===1){
        dot(X+8,Y+8,8,7,wall)
        for(let k=0;k<6;k++)dot(X+3+rng(10),Y+3+rng(9),3,2,k%2?face:'#417d41')
        if(!rng(4))PX.flower(p,X+6,Y+7,'#ff98a2')
      }else{
        box(X,Y,16,15,wall,shadow);r(X+2,Y+1,12,4,face);r(X+3,Y+1,6,1,edge)
        r(X+1,Y+5,2,6,face);r(X+4,Y+12,9,2,shadow)
        if(!rng(6))for(let i=0;i<3;i++){
          const a=X+i*4+3,b=Y+2+rng(6)
          line(a,b,a,Y+11,tint,2);r(a,b,1,4,'white')
        }
      }
      continue
    }
    if('~123'.includes(ch)){
      r(X,Y,16,16,'#5bb9ef');r(X+1,Y+1,15,15,'#86e0ff')
      line(X+1,Y+11,X+11,Y+1,'#c9ffff',2);line(X+7,Y+13,X+13,Y+7,'#b7f8ff')
      r(X+1,Y+1,14,1,'#edffff')
    }else{
      r(X,Y,16,16,edge);r(X,Y,15,15,floor)
      for(let k=0;k<3;k++)r(X+1+rng(12),Y+1+rng(12),2,1,edge)
    }
    if(ch==='*')pads.push([x,y])
    if('V*ES123'.includes(ch))marks.push([x,y,ch])
  }
  // Outer forest and cavern silhouettes keep the playable boundary distinct.
  const trees=[0,1,2].map(i=>PX.tree(1,i))
  for(let y=0;y<H*16;y+=29)for(let x=(y%2)*16;x<W*16;x+=32){
    if(x+36>240&&x<(W-15)*16&&y+42>240&&y<(H-15)*16)continue
    if(z===1){p.ctx.drawImage(trees[rng(3)],x,y);continue}
    r(x,y,36,42,shadow)
    dot(x+17,y+19,16,12,wall);dot(x+17,y+16,14,8,face)
    dot(x+17,y+18,14,7,wall)
    if(!rng(5))for(let i=0;i<3;i++){
      const a=x+7+9*i,b=y+3+rng(10),h=24-(b-y)
      for(let j=0;j<h;j++){
        const d=Math.min(4,Math.floor(j/2))
        r(a-d,b+j,d*2+1,1,edge);r(a-d,b+j,d,1,tint)
        if(j>2&&j<h-5)r(a-d+1,b+j,1,1,'white')
      }
    }
  }
  return {canvas,W,H,at,all,pads,marks,spots:[],foam:[],smoke:[],grass:[],trail:true,label:name+' '+(s.trail.floor+1)+'/2'}
}

function gem(p,x,y,color){
  for(let j=-7;j<=7;j++){
    const w=6-Math.floor(Math.abs(j)*.8)
    p.r(x-w,y+j,w*2+1,1,'#28213f')
    if(w>1){p.r(x-w+1,y+j,w*2-1,1,color);p.r(x-w+1,y+j,w-1,1,'#ffffff96')}
  }
  p.r(x-2,y-3,2,3,'white')
}
function trailGate(p,x,y,z,cycle){
  const {box,r}=p,c=routesByZone[z][3]
  box(x-12,y-24,25,24,'#2d234c')
  for(const a of [-13,8])for(let j=0;j<3;j++){
    box(x+a,y-7-j*7,6,7,'#675581');r(x+a+1,y-6-j*7,4,1,'#bdb7cc')
  }
  box(x-14,y-26,29,6,'#8174a3');r(x-12,y-25,25,1,'#fff4cc')
  for(let j=0;j<4;j++)r(x-6+j*4,y-3-(cycle+3*j)%14,1,2,c)
  gem(p,x,y-25,s.seals?.includes(z)?'#ffcc23':c)
}
function rockAt(x,y){return s.trail.rocks.findIndex(([a,b])=>x===a&&y===b)}
function vineAt(cell){return cell.ch==='V'&&!s.trail.cut.includes(cell.y*map.W+cell.x)}
function drawTrail(p,cycle,f){
  const {r,box,dot,line}=p
  for(const [a,b,ch] of map.marks){
    const x=a*16,y=b*16
    if('123'.includes(ch)){
      const n=s.trail.runes||0
      box(x+1,y+1,14,14,+ch<=n?'#237355':+ch===n+1?'#af5112':'#384279',+ch===n+1?'#fff697':'#ffffff')
      const bits=['','010110010010111','111001111100111','111001111001111'][+ch]
      for(let j=0;j<15;j++)if(bits[j]==='1')r(x+5+j%3*2,y+3+Math.floor(j/3)*2,2,2,'white')
    }
    if(ch==='*'){
      box(x,y,16,16,'#784935');box(x+1,y+1,14,14,'#ffc334','#fffac2')
      box(x+4,y+4,8,8,'#ffe870','#cb6a27')
    }
    if(ch==='S')for(let i=0;i<4;i++)r(x+4-i,y+6+i,2*i+7,1,'#fffbd3')
    if(ch==='E'){
      box(x,y+9,16,7,'#594077');r(x+2,y+10,12,2,'#ffe98d')
      gem(p,x+8,y-cycle%3,'#ff4eb3')
    }
    if(ch==='V'&&vineAt(map.at(a,b))){
      box(x,y+1,16,14,'#204838')
      for(let i=0;i<3;i++){
        line(x+1,y+i*5,x+13,y+11-i*5,'#a1ea39',2)
        dot(x+3+i*5,y+3+i*4,2,2,'#f75e67')
      }
    }
  }
  s.trail.rocks.forEach(([a,b],i)=>{
    const x=a*16+Math.round(step?.push===i?(step.tx-a)*16*f:0)
    const y=b*16+Math.round(step?.push===i?(step.ty-b)*16*f:0)
    const lit=map.at(a,b).ch==='*'
    box(x,y,16,16,lit?'#1eae84':'#766780')
    r(x+2,y+1,12,3,lit?'#9affbc':'#d7cad1')
    for(let j=0;j<3;j++)r(x+4,y+5+j*3,8,2,lit?'#fff388':'#ffb84c')
  })
}
function axe(cell){
  const m=shapes[s.lead],second=s.trail.cut.length%2
  const answer=second?(m.point?'1개':'2개'):m.base
  const choices=second?['0개','1개','2개']:shuffled([answer,...shuffled(['삼각형','사각형','오각형','육각형','원'].filter(v=>v!==answer)).slice(0,2)])
  map.vine={cell,correct:choices.indexOf(answer)}
  fieldPuzzle(nick(s.lead)+'의 덩굴 베기',m,m.solid+'의 밑면'+(second?'은 모두 몇 개일까?':'은 어떤 모양일까?'),choices,'chop','cutHint')
}
function chop(i){
  const {cell,correct}=map.vine
  if(i!==correct){$('cutHint').textContent='다시 살펴봐! '+shapes[s.lead].facts;return}
  s.trail.cut.push(cell.y*map.W+cell.x)
  goBack();fx('strike',typeOf(s.lead));toast(nick(s.lead)+'의 덩굴 베기!');persist();drawAgain=true
  const rect=view.getBoundingClientRect(),cx=(cell.x*16+8-camX)*rect.width/view.width,cy=(cell.y*16+8-camY)*rect.height/view.height
  const el=document.createElement('canvas')
  el.width=el.height=54;el.style.cssText='position:fixed;pointer-events:none;image-rendering:pixelated;z-index:8;width:108px;left:'+(cx-54)+'px;top:'+(cy-54)+'px'
  const p=PX.pen(el)
  p.line(8,45,44,8,'#35ce74',5);p.line(9,45,45,9,'white',2)
  for(let j=0;j<8;j++)p.dot(6+j*6,14+j*7%29,2,1,'#b8ff38')
  document.body.append(el);animate(el,[{scale:.4},{scale:1.3,opacity:0}],350);setTimeout(()=>el.remove(),350)
}
function undoPush(){
  const old=s.trail.undo.pop()
  if(!old)return
  s.x=old.x;s.y=old.y;s.trail.rocks=old.rocks;s.trail.slide=null;goBack();changeMap()
}
function trailMove(now){
  const t=s.trail,d=t.slide??Array.from(keys).pop()
  if(d==null)return
  dir=d;drawAgain=true
  const [dx,dy]=delta[d],x=s.x+dx,y=s.y+dy,cell=map.at(x,y)
  const halt=()=>{if(t.slide!=null){t.slide=null;persist()}}
  if(!cell?.walk)return halt()
  if(vineAt(cell))return t.slide!=null?halt():axe(cell)
  const push=rockAt(x,y),tx=x+dx,ty=y+dy
  if(push>=0){
    const target=map.at(tx,ty)
    if(!target.walk||!'.*BS'.includes(target.ch)||rockAt(tx,ty)>=0)return halt()
    keys.clear()
  }
  step={x,y,start:now,ms:push>=0?245:t.slide!=null?78:146,push,tx,ty}
}
function trailArrival(cell){
  const t=s.trail
  t.slide='~123'.includes(cell.ch)?dir:null
  if(s.zone===4&&+cell.ch===(t.runes||0)+1){
    t.runes=+cell.ch;fx('loot');trailHud();toast(iceGoal())
  }
  persist()
  if(cell.ch!=='E')return
  if(s.zone===4&&(t.runes||0)<t.floor+2)return toast(iceGoal())
  if(map.pads.some(p=>rockAt(...p)<0))return toast('모든 금색 발판에 바위를 올려 줘!')
  if(!t.floor)return openTrail(s.zone,1)
  s.seals??=[]
  const first=!s.seals.includes(s.zone)
  if(first){s.seals.push(s.zone);s.coins+=60;s.items.nova++;s.items.juice++}
  const name=routesByZone[s.zone][0]
  leaveTrail();fx('loot')
  box(name+' 돌파!','<p>★ 탐험 보석 '+s.seals.length+'/4</p><p>'+(first?'보석과 함께 60코인, 별빛 포획구와 열매 주스를 하나씩 받았어!':'이곳의 보석을 이미 얻었어.')+'</p>'+primary('close','돌아가기')+trailList())
}
