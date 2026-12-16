// Low-resolution sprites. Draw at native pixel size and scale with nearest neighbours.
const palettes = [
  'fffbb1 ffe253 ffc22f f08a23 bf5629', 'c5fff8 68eddb 39ced1 258cbc 305398',
  'ffe3fb ff9dc0 ff72a0 d74684 962962', 'edeaff c0a8ff 9c85f8 7661d6 504099',
  'ffddb1 ff8955 f6603c d4343e 902948', 'fff5c2 ffc960 f89441 d05a34 94324a',
  'e2fcfd 88e5ff 55b9fa 437bd8 3e458f', 'feccf5 db80f2 af52d8 8032ac 522682',
  'daffff 7bedfc 37c6f1 2784d2 37499a','fff4e1 ffbcda f98cbc d459a0 944779'
].map(p=>p.split(' ').map(c=>'#'+c))
function sprite(canvas,id,stage=0,blink=false,back=false,stride=0){
  const c=canvas.getContext('2d')
  canvas.width=canvas.height=100+stage*18
  c.translate(9*stage,12*stage)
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
  const aura=['#84dc39','#1bead9','#ff6790','#a355ff','#ff493f','#ffad3e','#73dbff','#9e47de','#29d5fa','#ff9bc9'][id]
  if(stage){
    pair(()=>{
      const tip=stage===2?-15:-5
      if([0,2,9].includes(id)){
        poly(aura,[28,63,tip+7,46,tip,20,12,25,29,44],ink,3)
        line(shine,tip+6,28,24,55,2)
        poly('#46ba62',[25,69,tip+6,65,tip,47,21,54],ink,3)
      }else if([3,5,7,4].includes(id)){
        poly(aura,[27,65,tip,60,tip+6,47,tip+3,17,13,31,30,57],ink,3)
        poly(shine,[19,59,tip+5,56,tip+11,37],null)
      }else{
        poly(shine,[29,65,tip+6,61,tip+14,54,tip+1,51,tip+10,44,tip,38,tip,15,13,28,33,49],ink,3)
        line(aura,tip+8,32,19,52,3);line(aura,tip+13,47,18,55,3)
      }
      if(stage===2)star(tip+7,3,7,'#ffda55')
    })
    if(stage===2)pair(()=>poly(dark,[42,70,12,76,-5,103,40,95],ink,3))
  }
  // Reverse the asymmetric body and tail when viewing the far side.
  if(back&&[0,4,5,8,9].includes(id)){c.translate(100,0);c.scale(-1,1)}
  // Tails, wings and little feet
  if(id===1||id===6)pair(()=>poly(light,[25,57,12,43,3,44,9,52,4,53,10,59,7,61,16,67,25,65],ink,3))
  if(id===7||id===3)pair(()=>poly(dark,[29,61,17,43,3,39,9,49,3,60,12,58,13,66,19,63,22,70],ink,3))
  if(id===4)poly(mid,[70,75,80,67,84,49,88,55,93,41,96,59,92,73,80,79],ink,3)
  const footY=id===4?83:85
  bead(31-stride*3,footY+stride*5,11,8)
  bead(69-stride*3,footY-stride*5,11,8)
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
    if(id===1)poly(light,[36,23,32,4,47,10,56,23],ink,3)
    if(id===2){pair(()=>poly(mid,[50,16,36,3,28,5,27,17,31,22,49,19],ink,3));bead(50,12,8,8,light)}
    if(id===3)pair(()=>poly('#ffc86b',[35,23,23,15,25,3,31,11,40,16],ink,3))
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
    if(id===4)poly('#ffca33',[50,28,41,23,41,14,46,18,51,4,59,15,59,23],ink,3)
    if(id===5)pair(()=>poly(dark,[43,37,27,38,22,19,39,27],ink,3))
    if(id===6)poly(w,[50,9,34,38,44,33,50,39,57,33,66,38],ink,3)
    if(id===7)star(50,15,11,'#ffe051')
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
    bead(50,15,10,10,'#ff5579')
    line('#68c846',50,10,56,4,3)
    line(w,41,36,53,32,3)
  }
  const cx=id===0?41:id===4?38:id===5?57:50,cy=pyramid||id===9?60:57
  if(!back){
  const d=pyramid||id===9?9:12
  for(const k of [-1,1]){
    let x=cx+k*d,y=cy+(id===0?k:0)
    oval('#ff836e',x+3*k,y+7,5,2,null)
    rect('#ffb39b',x+3*k-2,y+6,3,1)
    if(blink)rect(ink,x-4,y,8,2)
    else{
      oval(ink,x,y,3,5,null)
      rect(w,x-2,y-3,3,3);rect('#946562',x,y+2,2,2)
      if(id===3||id===4||id===7)line(ink,x+4*k,y-7,x-2*k,y-4,2)
    }
  }
  if(id===2||id===5||id===9){
    line(ink,cx-5,cy+4,cx-3,cy+6,2);line(ink,cx-3,cy+6,cx,cy+4,2)
    line(ink,cx,cy+4,cx+3,cy+6,2);line(ink,cx+3,cy+6,cx+5,cy+4,2)
  }else{
    poly('#86294a',[cx-5,cy+3,cx+5,cy+3,cx+4,cy+8,cx+2,cy+10,cx-2,cy+10,cx-4,cy+8],ink,2)
    rect('#ff8680',cx-2,cy+7,5,2)
  }
  }
  if(back){
    const x=pyramid?cx:50
    line(dark,x-6,61,x,66,3);line(dark,x,66,x+6,61,3)
    line(shine,x-4,60,x,63,2);line(shine,x,63,x+4,60,2)
  }
  if(id===0){
    bead(16,67-stride*5,7,9,light)
    bead(70,72+stride*5,8,9,light)
  }else{
    const handX=pyramid||id===9?21:17
    bead(handX,70-stride*5,7,8,light)
    bead(100-handX,70+stride*5,7,8,light)
  }
  if(stage){
    if(id===0||id===2||id===9){
      if(id===2)c.translate(0,-6)
      for(let i=0;i<6;i++)bead(49+Math.round(10*Math.sin(i*Math.PI/3)),7+Math.round(10*Math.cos(i*Math.PI/3)),7,7,id===0?'#ff8562':shine)
      bead(49,7,7,7,'#ffd346');if(id===2)c.translate(0,6)
    }else if(id===4||id===5||id===3||id===7){
      pair(()=>poly(shine,[36,27,25,8,26,-5,41,12],ink,3))
    }else{
      pair(()=>poly(aura,[37,25,29,-3,46,13,50,-7,50,25],ink,3))
    }
    if(stage===2){
      poly('#ffb524',[32,5,28,-15,40,-9,50,-22,60,-9,72,-15,68,5],ink,3)
      line('#ffea65',33,0,66,0,4)
      star(50,-6,9,aura)
      star(cx,cy+20,7,'#ffdf48')
    }
  }
}
