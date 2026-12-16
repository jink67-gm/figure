// Low-resolution sprites. Draw at native pixel size and scale with nearest neighbours.
const palettes = [
  'fffbb1 ffe253 ffc22f f08a23 bf5629', 'c5fff8 68eddb 39ced1 258cbc 305398',
  'ffe3fb ff9dc0 ff72a0 d74684 962962', 'edeaff c0a8ff 9c85f8 7661d6 504099',
  'ffddb1 ff8955 f6603c d4343e 902948', 'fff5c2 ffc960 f89441 d05a34 94324a',
  'e2fcfd 88e5ff 55b9fa 437bd8 3e458f', 'feccf5 db80f2 af52d8 8032ac 522682',
  'daffff 7bedfc 37c6f1 2784d2 37499a','fff4e1 ffbcda f98cbc d459a0 944779'
].map(p=>p.split(' ').map(c=>'#'+c))
function sprite(canvas,id,stage=0,blink=false,back=false){
  const c=canvas.getContext('2d')
  canvas.width=canvas.height=120+stage*14
  c.translate((canvas.width-100)/2,canvas.height-106)
  const [shine,light,mid,dark,deep]=palettes[id], ink='#282039',w='#fffef3'
  function rect(color,x,y,a,b){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),a,b)}
  function line(color,x,y,X,Y,s=1){
    const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
    for(let i=0;i<=n;i++)rect(color,x+(X-x)*i/n-Math.floor(s/2),y+(Y-y)*i/n-Math.floor(s/2),s,s)
  }
  function poly(color,points,edge=ink,size=2){
    let pts=[]
    for(let i=0;i<points.length;i+=2)pts.push([points[i],points[i+1]])
    for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){
      let hits=[]
      pts.forEach(([x1,y1],j)=>{
        const [x2,y2]=pts[(j+1)%pts.length]
        if((y1>y)!=(y2>y))hits.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)))
      })
      hits.sort((a,b)=>a-b)
      for(let i=0;i<hits.length;i+=2)rect(color,hits[i],y,hits[i+1]-hits[i]+1,1)
    }
    if(edge)pts.forEach((a,j)=>line(edge,...a,...pts[(j+1)%pts.length],size))
  }
  function oval(color,x,y,a,b,edge=ink,s=2){
    for(let j=-b;j<=b;j++){
      let span=Math.round(a*Math.sqrt(1-(j/(b+.35))**2))
      rect(color,x-span,y+j,2*span+1,1)
    }
    if(edge)oval(edge===ink?color:edge,x,y,a-s,b-s,null)
  }
  function bead(x,y,a,b,color=mid){
    oval(ink,x,y,a,b,null);oval(dark,x,y-0,a-2,b-2,null);oval(color,x-1,y-2,a-3,b-4,null)
    rect(shine,x-3,y-4,3,2)
  }
  function star(x,y,r,color=light){
    poly(color,[x,y-r,x+2,y-2,x+r,y,x+2,y+2,x,y+r,x-2,y+2,x-r,y,x-2,y-2],ink,2)
    rect(w,x-1,y-2,2,3)
  }
  const pair=(fn)=>{fn();c.save();c.translate(100,0);c.scale(-1,1);fn();c.restore()}
  const shape=shapes[id],pyramid=shape.n&&shape.point,round=!shape.n
  // Project the same n-sided ring that the quiz and model use.
  function ring(n,cy,rx,ry){
    return Array.from({length:n},(_,i)=>{
      const a=2*Math.PI*(i-.5)/n+(back?Math.PI:0)+(pyramid?(n===3?-.83:n===4?.48:0):0)
      return [50+Math.round(rx*Math.sin(a)),cy+Math.round(ry*Math.cos(a))]
    })
  }
  // Leave room around the solid for species-specific silhouettes.
  if(back&&[1,4,5,8,9].includes(id)){c.translate(100,0);c.scale(-1,1)}
  const gold='#ffca48',mint='#7bdd66',cream='#fff4d6',rose='#ff7296'
  function gem(x,y,r,color){
    oval(ink,x,y,r+2,r+2,null)
    oval(color,x,y,r,r,null)
    rect(w,x-2,y-2,3,2)
  }
  function plume(x,y,X,Y,width,color){
    const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)
    const u=-dy*width/len,v=dx*width/len
    const a=x+dx*.55,b=y+dy*.55
    poly(color,[x,y,a+u,b+v,X,Y,a-u,b-v],ink,3)
    line(shine,x+dx*.25,y+dy*.25,x+dx*.8,y+dy*.8,2)
  }
  function paw(x,y,color,claws=false){
    oval(ink,x,y,11,8,null)
    oval(color,x,y-1,9,6,null)
    rect(shine,x-6,y-5,6,2)
    if(claws)for(const d of [-5,1,6])line(ink,x+d,y+2,x+d-1,y+6,2)
  }
  function blossom(x,y){
    for(let i=0;i<5;i++){
      const t=i*Math.PI*.4
      gem(Math.round(x+8*Math.sin(t)),Math.round(y-8*Math.cos(t)),5,rose)
    }
    gem(x,y,5,gold)
  }
  if(id===0){
    // Sprout tortoise. The quadrangular prism is its shell.
    poly('#54ba55',[72,61,91,62,102,51,99,73,80,81],ink,3)
    line('#b1ef6d',84,72,98,59,3)
    if(back){
      oval(ink,11,61,17,16,null)
      oval('#92dd5b',11,61,14,13,null)
      rect('#d6ff85',5,50,8,3)
      rect('#51ae52',9,62,4,4)
      rect('#51ae52',13,58,3,3)
    }
    pair(()=>{paw(23,83,'#51ae52');paw(36,92,'#92d955',true)})
    if(stage){
      pair(()=>plume(46,32,5-stage*6,3-stage*7,13,'#349c57'))
      if(stage===2)pair(()=>plume(44,29,16,-26,13,mint))
    }
  }else if(id===1){
    // Flying fish with a forked caudal fin.
    const reach=104+stage*6
    poly(dark,[62,51,81,45,reach,21,reach-4,51,91,58,reach,80,87,76,72,65],ink,3)
    line(light,82,52,reach-4,32,3)
    poly(mid,[30,26,33,6,25,-6,50,1,64,23],ink,3)
    line(shine,38,3,46,18,3)
    if(stage)for(let j=0;j<=stage;j++)plume(47+j*9,23,39+j*12,-12-j*7,7,light)
  }else if(id===2){
    pair(()=>{
      const x=-5-stage*6,y=12-stage*13
      poly('#a83a85',[34,59,17,51,x,66,x+1,80,6,91,17,87,30,69],ink,3)
      poly(rose,[16,55,x+4,69,x+7,78,8,85,21,68],null)
      gem(10,73,4,gold)
      poly('#80387b',[30,55,11,60,x,48,x-1,y+10,x+5,y,9,y+3,26,24,39,52],ink,3)
      poly(light,[27,51,12,54,x+4,39,x+3,y+10,x+9,y+6,11,y+11],null)
      poly(rose,[23,49,x+6,37,x+5,y+15,11,y+16],null)
      gem(x+11,y+17,5,cream)
      if(stage)star(7,38,7,gold)
      if(stage===2)plume(24,67,-8,105,7,light)
      line(ink,44,25,29,-4,4);gem(28,-4,4,gold)
      paw(37,87,light)
    })
  }else if(id===3){
    // Stag beetle. Three pairs of articulated legs.
    pair(()=>{
      for(let j=0;j<3;j++){
        const y=39+17*j,x=5+j*4
        poly(deep,[27,y,x,y-8,x-7,y+10,x-5,y+15,x+4,y+2,29,y+11],ink,3)
        line(mid,x,y-4,x+11,y,3)
      }
      const tip=-10-stage*11
      poly(deep,[43,29,19,17,13,3,20,tip,22,2,34,0,30,10,44,14],ink,3)
      line(light,19,4,23,14,3)
      if(stage)plume(24,14,5,tip+6,6,gold)
      if(stage===2){
        poly(dark,[28,64,4,42,-14,57,-9,34,-18,11,5,19,20,38],ink,3)
        line(mid,-10,21,9,37,3)
      }
    })
    poly(dark,[40,72,50,101,60,72],ink,3)
  }else if(id===4){
    const tip=101+stage*6
    poly(mid,[44,82,81,64,91,51,95,34,tip,39,101,68,87,81,61,89],ink,3)
    poly(gold,[76,80,96,63,100,47,99,65,90,76],null)
    poly('#ff5934',[94,53,81,41,84,22,91,29,tip-6,3,tip,26,tip+3,19,tip+4,39],ink,3)
    poly(gold,[94,48,88,35,94,37,tip-5,23,tip-2,39],null)
    for(let j=0;j<3+stage;j++)plume(44,36+j*10,24-j*5,13+j*10,8,dark)
    if(stage)pair(()=>plume(40,45,14-stage*9,8-stage*10,10,gold))
    pair(()=>paw(29,89,mid,true))
  }else if(id===5){
    function brushTail(x,y){
      poly(dark,[53,80,x-20,y+37,x-20,y+17,x,y,x-3,y+23,x+1,y+34,x-6,y+48,69,87],ink,3)
      poly(cream,[x-17,y+18,x-3,y+6,x-5,y+30,x-10,y+24,x-13,y+30],null)
    }
    if(stage)brushTail(20,32)
    if(stage===2)pair(()=>brushTail(99,1))
    brushTail(105+stage*5,26)
    pair(()=>{
      poly(mid,[47,44,19,39,8,-5,31,8,46,30],ink,3)
      poly(deep,[35,32,23,30,14,5],null)
      poly(rose,[32,29,24,27,18,14],null)
      paw(32,89,cream)
    })
  }else if(id===6){
    pair(()=>{
      plume(41,43,16,-3-stage*9,11,mid)
      for(let j=0;j<4;j++)plume(32,46+j*6,-6-stage*6+j*5,25+j*22-stage*10,10,j%2?shine:light)
      paw(34,88,gold,true)
    })
  }else if(id===7){
    pair(()=>{
      const x=-6-stage*6
      poly(deep,[32,57,19,28,x+2,8-stage*9,x,33,x+7,49,x,72,13,65,20,79,33,72],ink,3)
      poly(mid,[25,56,x+6,20-stage*8,x+10,46,x+5,64,12,60],null)
      line(ink,x+7,25-stage*8,14,63,3)
      gem(x+5,13-stage*8,4,gold)
      plume(41,41,31,3,9,dark)
      if(stage)star(7,77,5,gold)
    })
    poly(mid,[34,77,50,96,66,77],ink,3)
  }else if(id===8){
    pair(()=>{
      const x=3-stage*5
      poly(dark,[31,71,15,51,x+5,39,x-5,43,x-7,55,x+1,60,x+4,52,11,77,29,85],ink,3)
      gem(x+1,48,3,shine)
      for(let j=0;j<2;j++){
        const X=12+j*18
        poly(mid,[X+7,67,X-2,84,X-11,87,X-7,95,X+5,96,X+15,82,X+18,66],ink,3)
        line(shine,X-5,90,X+4,89,3)
      }
      if(stage)plume(28,46,2,12-stage*9,10,light)
    })
  }else{
    pair(()=>{
      const y=-11-stage*10
      poly(light,[43,47,23,37,9,y+13,12,y+3,21,y,31,y+8,42,21],ink,3)
      poly(rose,[35,36,25,29,15,y+13,20,y+7,26,y+13],null)
      line(w,14,y+7,16,y+16,3)
      if(stage)plume(26,79,1-stage*6,53,12,cream)
      paw(29,91,cream,true)
    })
    gem(84,74,12,cream)
  }
  if(id===0){
    poly(mid,[18,33,37,22,83,29,83,75,64,87,18,80],ink,4)
    poly('#ffec7e',[18,33,37,22,83,29,64,40],ink)
    poly(dark,[64,40,83,29,83,75,64,87],ink)
    poly(mid,[66,41,81,33,81,59,77,59,77,64,72,64,72,67,66,67],null)
    poly(deep,[66,80,81,71,81,74,66,83],null)
    poly(light,[18,33,64,40,64,87,18,80],ink)
    poly(mid,[20,69,26,69,26,73,38,73,38,76,54,76,54,73,62,73,62,85,20,78],null)
    line(dark,20,78,62,84,2)
    line(shine,20,35,61,41,2);line(shine,20,35,20,62,2)
    line(w,23,39,30,40,2);rect(w,23,40,3,5);rect(shine,34,41,3,2)
    line(w,26,32,38,25,2);line(w,38,25,51,27,2)
    rect(deep,74,43,4,5);rect(deep,70,49,3,3)
    // Twin leaves
    oval('#efa326',49,31,10,2,null)
    line(ink,49,29,49,19,5);line('#61b930',49,28,49,20,2)
    poly('#76d937',[48,22,37,22,31,19,24,10,35,10,43,13,47,17],ink,3)
    poly('#b5f347',[28,12,37,12,44,16,46,20,36,16],null)
    poly('#20ac50',[49,22,51,14,56,9,63,6,76,6,71,14,64,21,58,23],ink,3)
    poly('#83df32',[51,20,55,13,62,9,72,8,66,13,58,15],null)
    rect('#cefa53',61,10,6,2)
  }else if(!pyramid&&!round){
    const n=shape.n
    const top=ring(n,30,36,17),drop=40
    for(let j=0;j<n;j++){
      const [x,y]=top[j],[X,Y]=top[(j+1)%n]
      if(X<=x)continue
      poly(X-x>=34?light:x>=50?dark:mid,[x,y,X,Y,X,Y+drop,x,y+drop],ink,3)
      line(deep,x+2,y+drop-3,X-2,Y+drop-3,2)
    }
    poly(shine,top.flat(),ink,3)
    for(const [x,y] of top)rect(ink,x-1,y-1,3,3)
  }else if(pyramid){
    const apex=[50,12],bottom=ring(shape.n,73,41,14)
    for(let j=0;j<bottom.length;j++){
      const [x,y]=bottom[j],[X,Y]=bottom[(j+1)%bottom.length]
      if(X<=x)continue
      poly(X-x>=38?light:x>=50?dark:mid,[...apex,x,y,X,Y],ink,3)
      line(mid,x+3,y-4,X-3,Y-4,2)
    }
    if(id===4)poly(gold,[50,12,44,6,46,-5,51,2,56,-10,58,4],ink,2)
    if(id===6)line(shine,50,14,50,34,3)
    if(id===7)star(50,4,8,'#ffe051')
  }else if(id===8){
    oval(ink,50,73,33,14,null);oval(mid,50,73,30,11,null)
    rect(ink,17,30,67,44);rect(mid,20,30,61,46)
    oval(light,46,68,26,14,null);rect(light,20,30,52,39);rect(dark,74,32,5,43)
    line(shine,24,41,24,60,2)
    oval(ink,50,30,33,13,null);oval(shine,50,30,30,10,null);oval(light,50,29,21,6,null)
    bead(44,18,7,7,light);bead(60,10,5,5,shine)
  }else{
    oval(ink,50,74,38,13,null);oval(mid,50,74,35,10,null)
    poly(light,[50,11,13,74,87,74],ink,3)
    rect(light,16,71,69,6);oval(light,46,74,29,6,null)
    poly(mid,[50,15,84,74,68,78],null)
    line(shine,46,24,20,69,2)
    bead(50,4,8,8,'#ff5579')
    line('#68c846',50,0,56,-7,3)
    line(w,41,36,53,32,3)
  }
  if(id===0){
    if(!back){
      oval(ink,14,67,20,17,null);oval('#92dd5b',14,67,17,14,null)
      oval('#e1f899',14,73,16,7,null)
      rect('#d6ff85',7,55,9,3)
    }else{
      line(dark,33,61,41,68,3);line(dark,41,68,50,59,3)
    }
    if(stage)blossom(49,stage===1?7:-6)
    if(stage===2)pair(()=>gem(23,4,5,gold))
  }
  if(id===1){
    poly(light,[63,63,91,75,104,93,83,87,85,94,58,77],ink,3)
    line(shine,69,71,94,86,3)
    pair(()=>plume(back?33:29,back?66:77,15,95,7,mid))
    if(stage)plume(63,61,104+stage*5,68,8,shine)
    if(stage===2)pair(()=>star(14,13,7,gold))
  }
  if(id===2&&stage)blossom(50,4)
  if(id===3){
    pair(()=>{line(ink,22,27,10,13,3);gem(10,13,3,mid)})
    if(stage)plume(50,19,50,-9-stage*8,9,gold)
  }
  if(id===4){
    pair(()=>paw(17,77,light,true))
    if(stage)pair(()=>plume(40,25,22,-6-stage*6,7,cream))
  }
  if(id===5){
    pair(()=>plume(36,69,9,61,9,cream))
    if(stage)star(50,1,7+stage*2,gold)
  }
  if(id===6&&stage)star(50,4,7+stage*2,'#72edff')
  if(id===7){
    star(50,94,7,gold)
    if(stage===2)pair(()=>star(22,-6,8,shine))
  }
  if(id===8){
    pair(()=>paw(41,88,light))
    if(stage)pair(()=>gem(18,-2,5,shine))
    if(back)for(let j=0;j<3;j++)oval(shine,37+j*12,55+j%2*6,4,4,null)
    if(stage===2)poly(gold,[31,10,26,-17,41,-7,50,-25,59,-7,74,-17,69,10],ink,3)
  }
  if(id===9){
    pair(()=>paw(23,77,cream))
    if(stage)blossom(28,8)
    if(stage===2)blossom(72,8)
  }
  if(back)return
  const cx=[14,43,50,50,39,55,50,50,50,50][id],cy=[66,55,58,57,60,59,58,59,57,60][id]
  const d=[8,12,11,12,9,10,11,9,13,10][id]
  for(const k of [-1,1]){
    const x=cx+k*d,y=cy
    if(id===6){
      oval(ink,x,y,11,12,null);oval(cream,x,y,9,10,null);oval(gold,x,y,6,7,null)
    }else if(id===3)oval(ink,x,y,8,9,null)
    else oval(rose,x+3*k,y+6,4,2,null)
    if(blink)rect(ink,x-4,y,8,2)
    else{
      oval(id===3?'#79ffda':ink,x,y,id===6?5:3,id===0?4:5,null)
      rect(w,x-2,y-3,3,3)
      if(id===4||id===7)line(ink,x+4*k,y-7,x-2*k,y-4,2)
      if(id===2||id===5)line(ink,x,y-3,x+5*k,y-6,2)
    }
  }
  if(id===6)poly(gold,[45,63,50,60,55,63,50,70],ink,2)
  else if(id===8){
    oval(ink,50,67,9,7,null);oval(light,50,67,7,5,null);oval(deep,50,67,4,3,null)
  }else if([0,2,5,9].includes(id)){
    line(ink,cx-5,cy+4,cx-3,cy+6,2);line(ink,cx-3,cy+6,cx,cy+4,2)
    line(ink,cx,cy+4,cx+3,cy+6,2);line(ink,cx+3,cy+6,cx+5,cy+4,2)
    if(id===5||id===9)poly(id===5?ink:rose,[cx-3,cy,cx+3,cy,cx,cy+3],ink)
  }else{
    poly('#86294a',[cx-6,cy+3,cx+6,cy+3,cx+4,cy+9,cx,cy+11,cx-4,cy+9],ink,2)
    rect(rose,cx-2,cy+7,5,2)
    if(id===7||id===4)for(const x of [cx-4,cx+2])rect(w,x,cy+4,2,4)
  }
}
