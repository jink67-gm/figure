// Each cell stores both the surface and its collision rule.
const hubs=[[48,74],[48,44],[82,74],[14,74],[48,14]]
const wildGroups=[[],[0,1,2,3],[4,5,6,7],[8,9],[3,6,7,9]]
const locations=[
 [[-8,5],[-6,-7],[8,4],[6,-6]],
 [[-6,6],[7,4],[-8,-3],[5,-6]],
 [[-8,4],[6,6],[-7,-6],[8,-5]],
 [[-6,6],[6,-7]],
 [[-6,5],[7,4],[-6,-4],[6,-6]]
]
function makeLand(){
  const W=98,H=108,all=[],spots=[],rng=PX.rand(236),at=(x,y)=>all[y*W+x]
  const decor=[],foam=[],smoke=[],grass=[],lantern=[]
  function zone(x,y){return y<29?4:y<59?1:x<31?3:x>65?2:0}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)all.push({x,y,z:zone(x,y),tile:'wood'})
  function fill(x,y,w,h,t){
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)at(i,j).tile=t
  }
  function obj(key,label,x,y,n=0,kind='npc',zoneId=zone(x,y)){
    const o={key,label,x,y,n,kind,z:zoneId}
    spots.push(o)
    if(['npc','chest','sign'].includes(kind))at(x,y).blocked=true
    return o
  }
  for(let i=0;i<5;i++){
    const [cx,cy]=hubs[i]
    const rect=(x,y,w,h,k)=>fill(cx+x,cy+y,w,h,k)
    const point=(x,y)=>at(cx+x,cy+y)
    const add=(k,l,x,y,n,t)=>obj(k,l,cx+x,cy+y,n,t,i)
    rect(-12,-8,25,18,'lawn')
    rect(-9,-10,19,22,'lawn')
    if(!i){
      rect(10,-10,4,21,'water');rect(9,4,3,9,'water');rect(11,-12,2,5,'water')
      rect(-13,6,5,4,'water')
    }else if(i===3){
      rect(-11,-3,24,5,'water');rect(-10,-5,7,10,'water');rect(5,-6,7,10,'water')
      rect(-2,-10,3,21,'path')
    }else if(i===1){
      rect(8,-9,4,7,'water');rect(9,-5,5,6,'water')
      rect(-11,7,4,3,'water')
    }else{
      for(let u=-9;u<=9;u+=2)for(const j of [-8,8])rect(u,j,1,1,'rock')
    }
    rect(-1,-12,3,24,'path')
    rect(-11,-1,23,3,'path')
    if(i===3)rect(-1,-3,3,5,'bridgeV')
    if(i===0)rect(10,-1,4,3,'bridge')
    function building(x,y,type,name,n=0){
      rect(x-2,y-3,5,4,'solid')
      rect(x-1,y+1,3,1,'path')
      if(y<0)rect(x,y+1,1,-y,'path')
      else rect(x-3,0,1,y+2,'path')
      add(type,name,x,y,n,'door')
      decor.push({x:cx+x,y:cy+y,type,z:i})
      if(!['star','gym'].includes(type))smoke.push([16*(cx+x)-12,16*(cy+y)-61])
    }
    if(!i){
      building(-5,-2,'clinic','도형몬 회복소')
      building(5,-2,'star','별빛 리그 천문대',4)
      building(-6,7,'shop','햇살 상점')
      building(5,7,'home','우리 집')
      for(const u of [-8,-2,2,8]){
        rect(u,-3,1,2,'flowers')
        rect(u,-5,1,1,'bush')
      }
      for(const u of [-8,2]){
        rect(u,-7,7,1,'fence');rect(u,-8,7,1,'flowers')
        rect(u,3,7,1,'flowers');rect(u,2,7,1,'fence')
      }
      rect(-4,2,2,1,'lawn');rect(-3,1,1,9,'path');rect(-2,2,1,1,'flowers')
      rect(2,1,1,9,'path')
      rect(-6,8,4,1,'path');rect(2,8,4,1,'path')
      rect(-11,-5,2,3,'wood');rect(-11,3,2,2,'wood')
      rect(-11,5,2,1,'flowers')
      rect(-9,-3,1,2,'bush')
      rect(8,6,1,2,'bush')
      add('quest','솔 박사',-1,0,9)
      add('coach',trainers[0].name,-10,1,27)
      add('guide','초원 표지판',2,-6,0,'sign')
      add('chest','마을 보물상자',7,9,0,'chest')
    }else{
      building(i===1||i===4?0:i===3?-1:1,-5,'gym',gyms[i-1].name+' 체육관',i-1)
      if(i===1){rect(-5,-11,3,11,'path');rect(-4,-11,5,3,'path')}
      if(i===2){
        rect(-10,-7,4,3,'rock');rect(-10,-5,4,1,'rock')
        add('cave','수정 동굴',-8,-5,0,'door')
        decor.push({x:cx-8,y:cy-5,type:'cave',z:i})
      }
      for(let j=0;j<4;j++){
        const x=j%2?4:-9,y=j<2?-7:3
        for(let a=0;a<6;a++)for(let b=0;b<5;b++){
          const q=point(x+a,y+b)
          if(q.tile==='lawn'&&(!(!a&&!b)))q.tile='tall'
        }
      }
      const coach=i===3?[-3,5]:[3,1]
      add('coach',trainers[i].name,...coach,27+i)
      add('chest','보물상자',i===3?7:6,9,0,'chest')
      wildGroups[i].forEach((id,j)=>{
        const [x,y]=locations[i][j]
        rect(x,y,1,1,'tall')
        add('wild',names[id],x,y,id,'wild')
      })
      for(const u of [-8,4]){
        rect(u,8,4,1,'flowers')
        if(i!==3)rect(u,2,4,1,'fence')
      }
      if(i===2)add('guide','별빛 마을 ←',-6,-1,3,'sign')
      else add('guide',i===3?'달빛 부두 ↓':i===4?'새싹 초원 ↓':'별빛 마을 ↓',2,7,2,'sign')
    }
  }
  // Connect the four roads to the village. Northern trail goes around the first gym.
  fill(47,52,3,13,'path');fill(47,24,3,11,'path')
  fill(25,73,12,3,'path');fill(62,73,11,3,'path')
  for(let [x,y] of [[48,59],[48,29],[31,74],[66,74]]){
    for(let k of [-1,1]){
      const hor=y===74
      fill(hor?x-2:x+k*2,hor?y+2*k:y-2,hor?5:1,hor?1:5,'flowers')
    }
  }
  // Avoid routes that end nowhere.
  for(const [i,[x,y]] of hubs.entries()){
    if(i!==1&&i!==4)fill(x-1,y+11,3,2,'wood')
    if(i>1)fill(x-1,y-12,3,3,'wood')
    if(i!==0&&i!==3)fill(x+10,y-1,2,3,'lawn')
    if(i!==0&&i!==2)fill(x-11,y-1,2,3,i===3?'water':'lawn')
  }
  // Road markers are real destinations for touch navigation.
  for(const [a,b,x,y,dx,dy] of [[0,1,48,59,0,-1],[1,4,48,29,0,-1],[0,2,66,74,1,0],[0,3,31,74,-1,0]]){
    obj('road',areas[b]+' 가는 길',x-dx*3,y-dy*3,b,'road',a)
    obj('road',areas[a]+' 가는 길',x+dx*3,y+dy*3,a,'road',b)
  }
  // Sculpt individual routes. The clinic and the league sit on the banks of the town stream.
  fill(47,23,3,12,'path')
  fill(39,68,1,3,'flowers');fill(57,68,1,3,'flowers')
  fill(39,67,1,1,'wood');fill(56,67,2,1,'wood')
  fill(40,66,5,1,'wood');fill(52,66,5,1,'wood')
  fill(38,77,2,2,'bush');fill(57,74,1,1,'path')
  // The meadow forks around a grove and a garden in front of the first gym.
  fill(40,43,6,3,'lawn');fill(52,43,7,3,'lawn')
  fill(52,44,6,1,'path');fill(40,44,7,1,'path')
  fill(44,42,1,6,'path')
  for(const [x,y] of [[39,42],[41,42],[53,46],[55,46],[52,42],[38,50],[41,51],[57,47],[44,51],[52,51],[58,52],[53,37],[39,38]]){
    fill(x,y,1,1,'wood')
  }
  fill(46,41,1,2,'flowers');fill(50,41,1,2,'flowers')
  fill(47,47,1,4,'lawn');fill(49,47,1,4,'lawn')
  fill(46,48,2,1,'flowers');fill(49,49,2,1,'flowers')
  // On the mountain a stone stair cuts through the terraced cliffs.
  fill(72,71,9,2,'cliff');fill(84,71,10,2,'cliff')
  fill(74,70,2,3,'path');fill(81,71,3,2,'stairs')
  fill(87,75,5,4,'rock');fill(87,75,4,3,'wood')
  fill(79,77,2,3,'tall');fill(77,80,4,3,'tall')
  fill(87,82,6,1,'cliff');fill(72,82,4,1,'cliff')
  fill(89,66,3,2,'wood');fill(90,69,3,2,'rock')
  fill(79,66,1,1,'rock');fill(82,65,1,1,'wood')
  // Cross island and footbridge on the lakeshore.
  fill(3,71,24,5,'water');fill(3,69,6,3,'water')
  fill(18,69,8,4,'water');fill(4,76,7,2,'water')
  fill(11,73,10,3,'path');fill(21,73,5,3,'bridge');fill(26,73,1,3,'path')
  fill(13,71,3,2,'bridgeV');fill(11,70,5,1,'path')
  fill(18,67,5,2,'tall');fill(5,78,6,4,'tall')
  fill(17,78,8,2,'flowers');fill(18,80,5,2,'tall')
  fill(21,76,4,2,'water');fill(6,74,3,1,'lilies')
  fill(18,76,3,1,'wood');fill(7,68,3,1,'wood')
  // The lakeside sign leads to a working pier.
  fill(7,84,14,8,'water')
  fill(13,82,3,2,'path');fill(13,84,3,4,'bridgeV')
  fill(16,83,6,1,'path')
  obj('sluice','도형 수문',12,86,0,'sluice')
  obj('lakePrize','달빛 보물상자',8,86,0,'lakePrize')
  // Two tiers of crystals and a split path on the summit.
  fill(38,13,21,3,'lawn')
  fill(39,14,18,1,'path');fill(46,12,5,6,'path')
  fill(47,14,3,2,'flowers')
  fill(44,9,2,5,'rock');fill(42,12,2,1,'rock');fill(39,10,1,4,'rock')
  fill(51,8,1,4,'rock');fill(52,11,2,1,'rock');fill(55,11,1,3,'rock')
  fill(39,16,5,1,'rock');fill(52,16,5,1,'rock')
  fill(39,17,3,5,'wood');fill(55,17,3,5,'wood')
  fill(47,20,3,2,'stairs')
  // The late rock pass may cross a spawn. Keep every encounter walkable.
  for(const v of spots)if(v.kind==='wild')at(v.x,v.y).tile='tall'
  for(const [i,[x,y]] of [[53,75],[45,46],[79,74],[14,87],[45,17]].entries()){
    obj('resident',neighbors[i].name,x,y,22+i)
  }
  for(const [z,x,y] of [[1,40,44],[2,89,74],[3,11,74],[4,40,14]]){
    obj('trail',routesByZone[z][0]+' 입구',x,y,z,'gate')
    at(x,y).blocked=true
  }
  for(const cell of all){
    cell.walk=!cell.blocked&&['bridge','bridgeV','tall','stairs','flowers','lawn','path'].includes(cell.tile)
    if(cell.tile==='tall')grass.push(cell)
  }
  const canvas=PX.sheet(W*16,H*16),p=PX.pen(canvas)
  const trees=Array.from({length:6},(_,i)=>[0,1,2].map(v=>PX.tree(i,v)))
  const flowers=['#fff6cd','#ffe343','#ff758a','#fff8df','#ff939c']
  for(const cell of all){
    const {x,y,z,tile:t}=cell,X=16*x,Y=16*y
    const side=(list)=>[at(x-1,y),at(x,y-1),at(x+1,y),at(x,y+1)].map(q=>!list.includes(q?.tile))
    PX.ground(p,X,Y,z,rng)
    if(t==='path')PX.pathTile(p,X,Y,z,rng,side(['path','bridge','bridgeV']))
    if(t==='water'||t==='lilies'){
      PX.water(p,X,Y,z,rng,side(['water','bridge','bridgeV','lilies']))
      if(t==='lilies'||!rng(15)){p.dot(X+7,Y+10,5,3,'#257673');p.dot(X+7,Y+9,5,2,'#77d461');PX.flower(p,X+8,Y+9,'#ffb6d3')}
      if(!rng(3))foam.push([X+5+rng(6),Y+7+rng(5),rng(14)])
    }
    if(t==='wood')p.r(X,Y,16,16,PX.leaves[z][1])
    if(t==='flowers'||t==='lawn'&&rng(8)===0)for(let j=0;j<(t==='flowers'?4:2);j++)PX.flower(p,X+4+(j%2)*7,Y+6+7*Math.floor(j/2)+rng(3),flowers[rng(5)])
    if(t==='tall')PX.tall(p,X,Y,z)
    if(t==='bridge')PX.bridge(p,X,Y,y===73?1:y===75?2:0)
    if(t==='bridgeV'){
      p.ctx.save();p.ctx.translate(X+16,Y);p.ctx.rotate(Math.PI/2)
      PX.bridge(p,0,0,0)
      p.ctx.restore()
      if(x!==14)p.box(X+(x===13?0:12),Y,4,16,'#ffd06f','#774041')
    }
    if(t==='stairs'){
      for(let i=0;i<16;i+=4){p.r(X,Y+i,16,4,'#8e6670');p.r(X,Y+i,16,3,'#d4a481');p.r(X,Y+i,16,1,'#ffe5a8')}
    }
    if(t==='cliff'){
      p.r(X,Y,16,16,'#9c5341')
      for(let u=0;u<4;u++)p.r(X+4*u,Y,3,11+rng(5),'#c77142')
      p.box(X,Y,16,6,'#eb9250','#8f4c41');p.r(X+1,Y+1,14,2,'#ffd473')
    }
  }
  for(const {x,y,z,tile} of all){
    const X=16*x,Y=16*y
    if(tile==='bush')PX.bush(p,X+8,Y+13,z)
    if(tile==='rock')PX.rock(p,X+8,Y+13,z)
    if(tile==='fence')PX.fence(p,X,Y+11)
    if(tile==='wood'){
      if(at(x,y-1)?.walk&&at(x,y+1)?.tile==='wood'){
        PX.bush(p,X+8,Y+13,z);continue
      }
      const next=at(x+1,y),prev=at(x-1,y)
      if(x%2&&prev?.tile==='wood'&&next?.tile==='wood')continue
      const c=(!z&&rng(25)===0)?5:z
      const variant=c<2&&rng(8)===0?2:rng(2)
      p.ctx.drawImage(trees[c][variant],X-9+(rng(3)-1),Y-23)
    }
  }
  for(const o of decor){
    const X=16*o.x+8,Y=16*o.y+14
    if(o.type==='cave'){
      p.dot(X,Y-7,21,21,'#744247');p.dot(X,Y-6,16,17,'#412937');p.dot(X,Y-4,12,16,'#1d192e')
      p.r(X-14,Y,29,11,PX.land[2][4])
    }else PX.house(p,X,Y,o.type,o.z)
  }
  for(let v of spots.filter(q=>q.kind==='sign'))PX.sign(p,16*v.x+8,16*v.y+13,v.n)
  return {canvas,W,H,all,spots,at,smoke,foam,grass}
}

function roomMap(building){
  const {n,key,label,z}=building,gym=key==='star'||key==='gym',cave=key==='cave'
  const W=19,H=15,canvas=PX.sheet(W*16,H*16),p=PX.pen(canvas),{r,box,dot}=p,all=[],spots=[]
  const at=(x,y)=>all[y*W+x],col=gym?gyms[n].color:key==='clinic'?'#fc7a79':'#46bc9c'
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let X=x*16,Y=y*16
    const wall=x===0||y<3||y===14||x===18
    all.push({x,y,walk:!wall,z,tile:wall?'solid':'floor'})
    r(X,Y,16,16,wall?'#453952':cave?'#705265':gym?'#a7a8be':'#d59161')
    if(!wall){
      r(X,Y,15,15,cave?'#806177':gym?(x+y)%2?'#f4e9d9':'#e1daca':'#efb87a')
      if(!gym&&!cave){r(X,Y+8,16,1,'#d39266');r(X+2,Y+1,9,1,'#ffd290')}
      if(x>=8&&x<=10&&y>=5){
        r(X,Y,16,16,col);if(x!==9)r(X+(x===8?1:13),Y,2,16,'#ffe6a2')
      }
    }else if(cave)PX.rock(p,X+8,Y+13,4)
    else if(y<3&&x>0&&x<18){
      r(X,Y,15,15,y===2?'#9f694b':'#ffe3ad');r(X,Y,15,2,'#b07c60')
      if(y===1&&x%4===1){box(X,Y-5,15,20,'#74cde7');r(X+7,Y-4,2,17,'#fffae1');r(X+1,Y+3,13,2,'#fffbea')}
    }
  }
  for(let x of [2,16])for(let y of [4,8,12]){
    if(cave)PX.rock(p,x*16+8,y*16+12,4)
    else{
      box(16*x+2,y*16,13,14,'#c0764b');PX.bush(p,16*x+8,16*y+4,0)
    }
    at(x,y).walk=false
  }
  if(cave){
    for(const [x,y] of [[3,3],[14,4],[6,8],[12,11],[4,12],[16,8]]){
      const a=x*16+7,b=y*16+12
      dot(a,b,9,3,'#473252')
      for(const i of [-1,1,0]){
        const X=a+i*6,h=i?8:16
        for(let j=0;j<h;j++){
          const w=Math.min(h-j,4)
          r(X-w,b-j,w*2,1,'#462458')
          if(j&&j<h-1){
            r(X-w+1,b-j,w-1,1,'#c5efff');r(X,b-j,w-1,1,'#55acd8')
            if(j>h-7)r(X-w+1,b-j,w-1,1,'#fff7fb')
          }
        }
      }
      at(x,y).walk=false
    }
  }else{
    box(133,9,38,29,'#3d4165');box(137,12,30,23,col)
    PX.emblem(p,152,23,gym?'star':key)
    for(let x of [4,12])for(let y of [4,10]){
      const X=x*16,Y=y*16
      r(X-1,Y+11,44,7,'#31234f3d')
      if(gym){
        const M=X+21
        box(X,Y-1,42,17,'#51466d');box(X,Y-4,42,7,'#fff3b2')
        r(X+2,Y+3,38,2,'#292746');r(X+3,Y-3,36,1,'#fffce6')
        for(let j of [3,35])r(X+j,Y+6,4,8,col)
        PX.emblem(p,M,Y+9,'star')
        // Faceted towers with a different silhouette in each league hall.
        const top=Y-25
        box(M-12,Y-8,25,6,'#ffcb61')
        if(n===0||n===2){
          box(M-10,top,21,18,col)
          r(M+4,top+1,6,16,'#28154350');r(M-7,top+3,2,10,'#ffffd4')
          if(n===2){dot(M,top,10,3,'#272349');dot(M,top,9,2,'#a5f4ff')}
          else r(M-9,top+1,19,2,'#ccff9d')
        }else if(n===1||n===3){
          for(let j=0;j<=19;j++){
            const w=Math.floor(j*.59)
            r(M-w,top-2+j,1+w*2,1,'#282446')
            if(w&&j!==19){
              r(M-w+1,top-2+j,2*w-1,1,col);r(M+1,top-2+j,w-1,1,'#28154355')
              r(M-w+1,top-2+j,1,1,'#fff6b3')
            }
          }
        }else{
          box(M-4,Y-16,9,9,'#ffbd46')
          box(M-11,top-1,23,7,col);box(M-8,top-2,17,13,col)
          r(M-6,top,2,7,'#fff6ba');r(M-5,top+9,11,2,'#bf7343')
        }
      }else if(key==='clinic'||(key==='home'&&y===4&&x===4)){
        box(X,Y-6,42,22,'#a96449')
        box(X,Y-8,42,19,'#fff7df');box(X+2,Y-6,10,15,'#a5e1ef','#6890aa')
        box(X+3,Y-6,8,12,'#fffcee','#c2e6eb')
        box(X+13,Y-8,28,20,key==='home'?'#48baa8':'#fa7f86','#943f57')
        r(X+15,Y-7,3,18,'#fff8de');r(X+19,Y+8,21,3,'#73314955')
        r(X+19,Y-6,21,2,'#fff5c577')
        if(key==='clinic'){r(X+25,Y,10,4,'#fff3ed');r(X+28,Y-3,4,10,'#fff3ed')}
      }else if(key==='shop'){
        box(X,Y-14,42,30,'#7d4532')
        for(const h of [-5,8]){
          r(X+1,Y+h,40,3,'#ffca74');r(X+2,Y+h+3,38,2,'#543341')
          for(let j=0;j<4;j++){
            const a=X+4+j*9,b=Y+h
            box(a+1,b-10,5,5,'#ffdb72')
            box(a,b-7,7,8,['#ef5068','#45bad5','#f89e34','#55ce81'][j])
            r(a+1,b-5,5,2,'#fff8cc');r(a+1,b-3,1,2,'#fff8cc')
          }
        }
      }else{
        box(x*16,y*16-8,42,24,'#834535')
        for(let a=0;a<6;a++)box(x*16+3+a*6,y*16-6,6,12,['#ce4956','#338183','#ffcc49'][a%3])
        r(x*16+2,y*16+8,38,2,'#ffc178')
      }
      for(let j=0;j<3;j++)at(x+j,y).walk=false
    }
  }
  const npc=gym?gyms[n].face:cave?32:key==='shop'?16:9
  const action=gym?'leader':cave?'boss':key==='shop'?'store':'recover'
  spots.push({key:action,label:gym?gyms[n].name+' 대결':cave?'동굴 수호자':key==='shop'?'상점 주인':'쉬어 가기',x:9,y:5,n,kind:'npc',person:npc,z})
  at(9,5).walk=false
  spots.push({key:'exit',label:'밖으로',x:9,y:13,n:0,kind:'exit',z})
  return {canvas,W,H,at,all,spots,room:building,foam:[],smoke:[],grass:[],label}
}
