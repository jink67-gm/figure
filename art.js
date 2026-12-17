// Low-resolution sprites. Draw at native pixel size and scale with nearest neighbours.
const palettes = [
  'fffbb1 ffe253 ffc22f f08a23 bf5629', 'c5fff8 68eddb 39ced1 258cbc 305398',
  'ffe3fb ff9dc0 ff72a0 d74684 962962', 'edeaff c0a8ff 9c85f8 7661d6 504099',
  'ffddb1 ff8955 f6603c d4343e 902948', 'fff5c2 ffc960 f89441 d05a34 94324a',
  'e2fcfd 88e5ff 55b9fa 437bd8 3e458f', 'feccf5 db80f2 af52d8 8032ac 522682',
  'daffff 7bedfc 37c6f1 2784d2 37499a','fff4e1 ffbcda f98cbc d459a0 944779',
  'deffa5 92ed6d 51b859 28754f 174951','fffccc ffd74e f9a12a b35930 743540',
  'ffe9bc ff9c70 f14d39 b7293a 722049','deffff 79cbff 3377b8 254477 172d56',
  'fbfff6 8fffc7 21e1aa 1789a0 49327e','fffadb c9baff 8984ff 533bbb 32245f','fff2fe fe91fa c150ef 593bac 272664'
].map(p=>p.split(' ').map(c=>'#'+c))

// Draw each pose once on a subpixel grid, then sample crisp, whole pixels.
const spriteCache=new Map()
function sprite(canvas,id,rank=0,blink=false,back=false){
  const key=[id,rank,blink,back].join('/')
  if(!spriteCache.has(key))spriteCache.set(key,drawCreature(id,rank,blink,back))
  canvas.width=canvas.height=100
  canvas.getContext('2d').drawImage(spriteCache.get(key),0,0)
}
function drawCreature(id,s,blink,back){
  const out=PX.sheet(100,100),ctx=out.getContext('2d')
  const source=PX.sheet(300,300),g=source.getContext('2d',{willReadFrequently:true})
  g.scale(3,3)
  g.lineJoin=g.lineCap='round'
  const ink='#231c39',white='#fffef5',cream='#fff0b5',pink='#ff7886',gold='#ffbd28'
  const baseColors=palettes[id]
  const rare=id>=14
  id=speciesBase(id)
  const leaf=['#dcff78','#95e735','#4fbd43','#198556','#195166']
  const honey=['#fffab7','#ffdf53','#ffad26','#dc5926','#873149']
  const snow=['#ffffff','#fff5d9','#ffdab0','#e29886','#9a505b']
  const berry=['#ffede9','#ff92a0','#ff486c','#cb245b','#741d50']
  const ice=['#ffffff','#baffff','#60def4','#4082da','#343379']
  const last=s===2
  // Higher forms pick up jewel tones; keep a common shadow for each family.
  const regalia=[
    ['#ffe266','#ffb728'],['#61dcff','#2494ed'],['#ff94d0','#f43f83'],['#aa88ff','#7746d6'],
    ['#ff7241','#eb3047'],['#ffda6c','#fc852c'],['#b7faff','#50bdec'],['#d383ff','#8055dd'],
    ['#59d8ff','#2785ef'],['#ffacbc','#ed4e83'],['#58d5a0','#11977d'],['#ffe676','#ffae25'],
    ['#ff865f','#d9224e'],['#87e3fa','#2daacc']
  ]
  const p=last&&!rare?[baseColors[0],...regalia[id],...baseColors.slice(3)]:baseColors
  const [f,l,m,d,v]=p
  function fill(path,color,edge=ink,width=1.6){
    const q=typeof path==='string'?new Path2D(path):path
    if(color){g.fillStyle=color;g.fill(q)}
    if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke(q)}
    return q
  }
  function line(path,col=ink,w=1.4){return fill(path,null,col,w)}
  function oval(x,y,a,b,color,edge=null,width=1.5){
    const q=new Path2D();q.ellipse(x,y,a,b,0,0,Math.PI*2)
    return fill(q,color,edge,width)
  }
  const dot=(x,y,r,color,edge)=>oval(x,y,r,r,color,edge)
  function bands(x,y,X,Y,colors){
    const grad=g.createLinearGradient(x,y,X,Y)
    colors.forEach((color,i)=>{
      grad.addColorStop(i/colors.length,color)
      grad.addColorStop((i+1)/colors.length,color)
    })
    return grad
  }
  function shade(q,y,h,a=p,edge=ink){
    return fill(q,bands(0,y,0,y+h,[a[0],a[1],a[1],a[2],a[3]]),edge)
  }
  function ball(x,y,rx,ry,a=p,edge=ink){
    const path=oval(x,y,rx,ry,a[3])
    g.save();g.clip(path)
    oval(x-rx*.12,y-ry*.27,rx*.98,ry*1.03,a[2])
    oval(x-rx*.19,y-ry*.45,rx*.85,ry*.91,a[1])
    oval(x-rx*.28,y-ry*.61,rx*.36,ry*.19,a[0])
    g.restore()
    if(edge)fill(path,null,edge)
  }
  function at(x,y,angle,scale,fn){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);fn();g.restore()
  }
  function pair(fn){
    fn();g.save();g.translate(100,0);g.scale(-1,1);fn();g.restore()
  }
  function jewel(x,y,r,a=honey){
    ball(x,y,r,r,a);dot(x-r*.36,y-r*.36,Math.max(1,r*.28),white)
  }
  function star(x,y,r,a=honey){
    at(x,y,0,r/10,()=>{
      fill('M0 -11 L3 -3 9 0 3 3 0 11 -3 3 -9 0 -3 -3Z',a[2],ink,1.8)
      fill('M0 -8 L0 0 -6 0 -2 -2Z',white,null)
      fill('M0 0 L6 0 2 2 0 8Z',a[4],null)
    })
  }
  function petal(x,y,angle,len,a=leaf){
    at(x,y,angle,len/24,()=>{
      fill('M0 0 Q-14 -9 0 -24 Q15 -6 0 0Z',a[3],ink,1.65)
      fill('M0 -2 Q-10 -9 0 -22 Q7 -11 5 -8 L0 -12Z',a[1],null)
      line('M0 0 L0 -14',a[4],1.2)
      line('M-4 -10 L-2 -16',a[0],1.7)
    })
  }
  function flower(x,y,size,a=berry){
    at(x,y,0,size,()=>{
      for(let j=0;j<5;j++)at(0,0,j*Math.PI*.4,1,()=>ball(0,-5,4.3,5.4,a))
      jewel(0,0,4,honey)
    })
  }
  function paw(x,y,scale,a=p,claw=false){
    at(x,y,0,scale,()=>{
      ball(0,0,9,6.4,a)
      for(const i of [-3,2])line('M'+i+' 5 l1 -3',a[4],1.2)
      if(claw)for(const i of [-6,-1,4])fill('M'+i+' 2 q-2 1 -2 4 l4 -1 -1 -3Z',cream,ink,1)
    })
  }
  function eye(x,y,angle=0,size=1){
    at(x,y,angle,size,()=>{
      if(blink){line('M-4 1 Q0 -2 4 1',ink,2);return}
      oval(0,0,3.8,5.3,ink)
      oval(.3,2.1,2.5,2.1,v)
      oval(.6,3,1.8,1,m)
      dot(-1.2,-2.1,1.65,white)
      dot(1.3,.2,.78,white)
    })
  }
  function face(x,y,gap=10,style='happy',scale=1){
    if(back)return
    const fierce=style==='bold'
    for(const k of [-1,1]){
      eye(x+k*gap,y,k*(fierce?-.36:.08),scale)
      if(fierce)line('M'+(x+k*(gap-3))+' '+(y-3)+'l'+k*7+' -4',ink,2)
      else oval(x+k*(gap+2),y+6,3.2,1.55,pink)
    }
    at(x,y+3,0,.95,()=>{
      if(style==='happy'){
        fill('M-4 0 Q0 1 4 0 Q4 7 0 7 Q-4 7 -4 0Z','#722341',ink,1.4)
        oval(0,4.7,2.4,1.3,pink)
      }else if(style==='cat'){
        fill('M-2 -2 H2 L0 0Z',ink,ink,1)
        line('M-5 1 Q-3 4 0 1 Q3 4 5 1')
      }else if(style!=='none')line('M-4 1 Q0 4 5 0',ink,1.7)
    })
  }
  function ear(x,y,angle,scale,a=p,inner=pink){
    at(x,y,angle,scale,()=>{
      fill('M-8 1 Q-11 -14 -2 -25 Q10 -17 9 3Z',a[2])
      fill('M-6 -3 L-2 -21 Q4 -15 6 -4 L0 -1Z',a[4],null)
      fill('M-5 -3 L-2 -16 3 -4Z',inner,null)
      line('M-8 -6 Q-7 -15 -3 -21',a[0],1.6)
    })
  }
  function crown(x,y,z=1){
    at(x,y,0,z,()=>{
      shade('M-11 0 L-15 -14 -6 -9 0 -18 6 -9 15 -14 11 0 Q0 5 -11 0Z',-17,21,honey)
      line('M-10 -3 Q0 0 10 -3',cream,2)
      jewel(0,-6,3.4,berry)
    })
  }
  // Front face, shadow side, then the upper base. Keep the face inside one facet.
  function box(x,y,width,h,side,depth,a=p){
    const r=x+width,b=y+h
    fill('M'+x+' '+y+'l'+width+' 3v'+h+'l-'+width+' -3Z',bands(x,y,x+4,b,[a[0],a[1],a[1],a[1],a[2],a[3]]))
    at(r,y+3,0,1,()=>{
      fill('M0 0 l'+side+' -'+depth+'v'+h+'l-'+side+' '+depth+'Z',bands(0,0,0,h,[a[2],a[3],a[3],a[4]]))
      line('M2 2v'+(h-6),a[1],1.5)
    })
    fill('M'+x+' '+y+'l'+side+' -'+depth+' '+width+' 3 -'+side+' '+depth+'Z',a[0])
    line('M'+(x+2)+' '+(y+4)+'v'+Math.round(h*.47),a[0],2)
    line('M'+(x+4)+' '+(y+4)+'l7 .5',white,2)
  }
  function cylinder(x,y,r,h,a=p){
    const b=y+h
    fill('M'+(x-r)+' '+y+'v'+h+'q'+r+' 16 '+(r*2)+' 0v-'+h+'Z',
      bands(x-r,y,x+r,y,[a[2],a[1],a[1],a[1],a[2],a[3]]))
    oval(x,y,r,8,a[0],ink)
    oval(x+1,y,r-6,4.4,a[1]);oval(x-4,y-1,r*.48,2.4,a[0])
    line('M'+(x-r+4)+' '+(y+7)+'v'+Math.round(h*.49),white,2)
    line('M'+(x-r+2)+' '+(b-3)+'q'+(r-2)+' 14 '+(2*r-4)+' 0',a[3],3)
  }
  function facets(y,b,r){
    const n=shapes[id].n,point=shapes[id].point
    const ring=Array.from({length:n},(_,j)=>{
      const a=(j-.5)*2*Math.PI/n+(point&&n<5?(n===3?-.56:-.35):0)+(back?Math.PI:n===3&&!point?-.22:0)
      return [50+Math.round(r*Math.sin(a)),Math.round((point?b:y)+Math.cos(a)*(point?10:11))]
    })
    const apex=[50,y]
    for(let i=0;i<n;i++){
      const [x,Y]=ring[i],[u,V]=ring[(i+1)%n]
      if(x>=u)continue
      const coords=point?[...apex,x,Y,u,V]:[x,Y,u,V,u,V+b-y,x,Y+b-y]
      const main=u-x>r*.9
      const colors=main?[f,l,l,l,m,d]:x<50?[l,m,m,d]:[m,d,d,v]
      fill('M'+coords.join(' ')+'Z',bands(50,y,50,b+7,colors))
      if(point&&main){
        line('M50 '+(y+8)+'L'+(x+4)+' '+(Y-5),f,1.7)
        line('M'+(x+5)+' '+(Y-4)+'L'+(u-4)+' '+(V-4),v,1.1)
      }
    }
    if(!point){
      fill('M'+ring.flat().join(' ')+'Z',f)
      const [x,Y]=ring[0]
      if(!back){
        line('M'+(x+2)+' '+(Y+3)+'v10',white,2)
        line('M'+(x+2)+' '+(Y+2)+'h8',white,2)
      }
      if(!back)line('M'+(ring[0][0]+8)+' '+(ring[0][1]-1)+'L50 '+(y-4),white,1.5)
    }
  }
  if(rare){
    oval(50,49,43,43,null,gold,2)
    oval(50,49,40,40,null,cream,1)
    pair(()=>{star(10,32,6);star(18,17,4,ice)})
  }
  if(id===0){
    const y=[42,48,53][s]
    shade('M70 66 Q88 67 94 54 Q97 78 68 80Z',56,26,leaf)
    paw(44,84,.94,leaf);paw(74,82,1,leaf)
    ball(54,78,29,11,honey)
    box(29-s*3,y,43+s*5,79-y,13,10,honey)
    line('M45 '+(y+7)+' l9 1 M58 '+(y+8)+'h3',white,2)
    if(s)petal(63,68,.66,13,leaf)
    for(let j=0;j<3;j++)at(39+j*14,72,0,.78,()=>fill('M-6 0L-3 -5H3L6 0 3 5H-3Z','#ed8b21','#ba561e',1.4))
    oval(54,y-3,13,3,'#e29329')
    if(last){
      shade('M47 50 Q53 39 37 25 L48 23 54 32 65 20 71 27 Q57 37 61 50Z',22,30,['#ffdc86','#dc9854','#af593a','#693344'])
      for(const [x,Y,a] of [[34,25,16],[72,25,17],[53,19,18],[54,30,13]])ball(x,Y,a,a*.84,leaf)
      flower(33,19,.82);flower(69,30,.8);flower(53,11,.88)
    }else{
      line('M52 39 Q56 28 48 21',ink,5);line('M52 39 Q56 28 48 21',leaf[2],2.4)
      petal(53,32,-1.1,26);petal(52,32,.95,29)
      if(s)flower(51,18,1.25)
    }
    paw(36,87,1.1,leaf,true);paw(69,88,1.08,leaf,true)
    if(back){
      ball(25,62,15,14,leaf)
      petal(26,53,-.65,11)
      box(29-s*3,y,43+s*5,79-y,13,10,honey)
      for(let j=0;j<3;j++)at(37+j*14,67,0,.92,()=>shade('M-7 -4L0 -8 7 -4V4L0 8 -7 4Z',-9,18,honey,'#a64e26'))
    }else{
      ball(23,63,20,17,leaf)
      oval(22,72,14,6,cream)
      dot(19,52,2,leaf[3]);dot(24,54,1.5,leaf[3])
      face(21,63,10,s?'cat':'happy',.95)
    }
  }else if(id===10){
    const y=51-s*4
    shade('M66 56 Q87 57 94 38 Q101 78 68 79Z',44,34)
    line('M88 62L93 52',f,2)
    for(let j=0;j<4;j++)petal(39+j*12,y-1,.34,14+s*4+(j%2)*4,s===2?honey:leaf)
    paw(38,84,1,p,true);paw(75,84,1,p,true)
    box(25,y,46,76-y,14,9)
    for(let j=0;j<3;j++)at(40+j*12,61,0,.8,()=>fill('M-5 -3L0 3 5 -3Z',d,null))
    if(last){ear(36,46,.48,.94,honey,cream);star(59,61,8)}
    if(s)petal(82,65,.19,19+s*5,s===1?leaf:honey)
    if(!back){
      ball(26,60,16,15,p)
      ball(24,51,8,8,p)
      jewel(23,51,5,honey);oval(23,51,1.5,4,ink);dot(22,49,1,white)
      line('M16 46L28 49',ink,2)
      shade('M35 59 Q10 60 8 63 Q1 66 5 76 Q11 84 32 80 Q43 77 38 65Z',60,22)
      line('M5 73 Q18 78 35 72',ink,2)
      for(let j=0;j<3;j++)at(10+j*9,74,0,1,()=>fill('M-2 0L1 -5 3 0Z',white,ink,1))
      dot(10,65,1.5,v);dot(16,65,1.4,v)
    }else {ball(20,62,14,10,p);ball(24,53,7,7,p);box(25,y,46,76-y,14,9);petal(46,75,1.23,26)}
    paw(48,85,1.16,p,true)
  }else if(id===11){
    const y=42-s*8
    pair(()=>{
      line('M42 73L36 90',ink,10);line('M42 73L36 90',l,6)
      paw(35,90,.89,[cream,d,v,v,ink])
      if(s)for(let j=0;j<s+1;j++)petal(38,61+j*5,-.85-j*.43,22+6*s,j%2?ice:snow)
      if(last)petal(39,40,-.76,24,ice)
      ear(34,y+1,-1.08,.77,p,cream)
      line('M40 '+y+'l-4 -17',ink,6);line('M40 '+y+'l-4 -17',m,3)
      jewel(36,y-17,4,honey)
    })
    box(32,y,30,77-y,9,6)
    for(let j=0;j<s+1;j++)at(40+11*(j%2),70-j*8,.4,.84,()=>fill('M-5 -3L1 -6 6 -2 4 5 -3 5Z',d,null))
    if(!back){
      ball(46,y+20,13,7,snow)
      dot(42,y+20,1.2,v);dot(50,y+20,1.2,v)
      eye(38,y+11,.05,.83);eye(54,y+11,-.05,.83)
    }
    if(s)pair(()=>petal(41,y-1,-.37,14+4*s,leaf))
    if(last){star(48,y-5,8);star(56,64,5);pair(()=>petal(36,53,-1.39,21,honey))}
    if(back)for(let j=0;j<3+s;j++)petal(53,43+j*7,1,10,honey)
  }else if(id===1){
    const y=36+s*3
    shade('M65 51 Q81 47 95 26 Q99 47 88 58 Q98 66 95 82 Q78 67 63 70Z',32,50)
    line('M91 37L82 52M90 73L81 64',f,2)
    shade('M36 37 Q44 24 30 10 Q59 10 65 38Z',12,24)
    if(s)for(let j=0;j<s+1;j++)petal(54+j*6,35,.32+j*.24,24+j*2,ice)
    facets(y,76-s,31+s*4)
    shade('M58 67 Q74 63 90 86 Q69 85 56 76Z',60,26,ice)
    if(s)shade('M33 70 Q24 83 4 84 Q10 67 16 67Z',63,22,ice)
    if(last)for(let j=0;j<3;j++)petal(69,60+j*5,1.1+j*.5,24-j*3,ice)
    for(let j=0;j<3;j++)line('M'+(61+j*4)+' 49l-2 6',d,1.5)
    face(45,59,10,last?'bold':'happy')
    if(back||last)star(54,38,6)
    if(last){line('M19 70Q39 76 53 71',ice[0],2);jewel(24,43,4,honey)}
  }else if(id===2){
    const y=36-s*3
    pair(()=>{
      at(37,57,0,.84+s*.1,()=>{
        shade('M0 0 Q-33 -9 -32 18 Q-31 39 -12 29 Q-4 24 0 0Z',3,28,berry)
        ball(-20,16,8,9,honey)
        fill('M0 7 C-26 7 -38 -10 -32 -40 Q-29 -54 -16 -42 Q4 -32 4 -1Z',v)
        shade('M-2 -1 Q-33 -3 -28 -37 Q-21 -46 -9 -28Z',-39,39,s?berry:p,d)
        fill('M-6 -6 Q-26 -11 -23 -26 Q-13 -23 -6 -6Z',f,null)
        jewel(-21,-30,5,last?ice:honey)
        if(last)star(-19,15,6)
      })
      line('M45 36 Q42 11 32 15',ink,2.5);jewel(32,15,3)
      paw(41,86,.84)
    })
    facets(y,78,26-s*2)
    if(s)flower(50,y-6,.82+s*.16)
    if(last)pair(()=>{flower(19,73,.78);petal(30,76,-2.75,20,berry)})
    pair(()=>{dot(19,38,2.3,white);dot(16,44,1.4,white)})
    face(50,58,8,'cat',.84)
    if(back)flower(50,58,1.1)
  }else if(id===3){
    pair(()=>{
      for(let j=0;j<3;j++){
        at(28,53+j*13,-.35+j*.34,1,()=>shade('M0 0 Q-20 -15 -21 8 L-17 14 Q-12 1 -3 7Z',-6,19))
      }
      at(34,38,-s*.11,.82+s*.105,()=>{
        shade('M-5 3 Q-25 -10 -11 -32 L-8 -18 1 -23 -2 -10 9 -6 6 3Z',-32,34,[cream,l,d,v,ink])
        line('M-14 -11Q-17 -17 -12 -24',l,2)
      })
      if(last)petal(24,57,-.88,27,ice)
    })
    facets(39-s*2,78,29+s*2)
    if(s)petal(50,37,0,19+s*7,honey)
    if(last)pair(()=>{petal(28,47,-.52,30,ice);jewel(22,53,5,honey);petal(31,77,-2.28,22,p)})
    if(back){line('M50 50V85',v,2);pair(()=>dot(40,65,4,gold))}
    else{
      ball(50,64,16,11,[l,d,v,ink,ink])
      oval(50,65,15,9,ink)
      for(const k of [-1,1])at(50+k*7,64,-k*.35,1,()=>{oval(0,0,3,5,'#60fff1');dot(-1,-2,1.4,white)})
      pair(()=>fill('M37 71 L43 72 41 79Z',cream))
    }
  }else if(id===4||id===7){
    const fire=id===4,a=fire?berry:p,t=fire?honey:palettes[3]
    const y=fire?30-6*s:27-5*s
    if(fire){
      line('M65 79 Q91 86 89 54',ink,10);line('M65 79 Q91 86 89 54',d,6)
      shade('M89 62 Q76 55 83 41 L87 46 93 29 Q103 58 89 62Z',31,31,berry)
      fill('M89 59 Q83 54 92 45 Q96 54 89 59Z',gold,null)
      for(let j=0;j<3;j++)petal(34,55+j*8,-1.11,18+j*2,honey)
    }
    if(!fire&&s)pair(()=>{petal(37,47,-.56,30+6*s,ice);star(20,72,5,honey)})
    if(s||!fire)pair(()=>{
      at(34,65,.08,.79+.12*s,()=>{
        fill('M0 5 Q-18 -10 -29 2 Q-23 -16 -32 -25 Q-29 -45 -9 -53 Q-15 -30 4 -20Z',v)
        shade('M-4 -1 Q-14 -15 -23 -7 Q-20 -25 -29 -26 Q-24 -40 -14 -46 Q-16 -28 -3 -21Z',-43,39,fire?berry:t,d)
        line('M-15 -41 Q-17 -26 -11 -10 M-15 -29 L-27 -26',v,2)
        jewel(-13,-49,3.2,t)
      })
    })
    pair(()=>{
      if(!fire)ear(38,46,-.37,1.04,p,pink)
      if(fire){ball(32,80,7,9,p);paw(31,87,1.03,p,true)}
      else paw(38,88,.67,t)
    })
    facets(y,78,fire?35+s*3:30+s*2)
    if(fire){
      at(50,y,0,.83,()=>shade('M0 2 Q-15 -4 -8 -17 L-4 -10 3 -20 7 -7 11 -9 Q12 2 0 2Z',-20,23,honey))
      pair(()=>{
        if(last)petal(39,45,-.56,22,snow)
        paw(26,76,.86,p,true)
      })
    }else{
      star(50,y,9);if(last)pair(()=>star(12,66,6,ice))
      pair(()=>petal(42,79,-1.21,14,t))
    }
    const fy=fire?63:66
    if(last&&!fire)pair(()=>petal(38,77,-2.55,20,t))
    if(back){
      for(let i=0;i<3;i++)petal(50,48+14*i,.05,15,t)
    }else{
      if(!fire)ball(50,fy+1,16,11,[l,m,d,v,ink])
      else oval(45,fy+5,11,6,cream)
      face(fire?45:50,fy,fire?9:8,fire?'bold':'happy',fire?.96:.86)
      if(!fire)pair(()=>fill('M46 69H49L48 73Z',white,null))
    }
  }else if(id===5){
    const y=34-s*7
    const tail=(x,Y,angle,z)=>at(x,Y,angle,z,()=>{
      shade('M0 0 Q-27 -9 -17 -34 Q-12 -45 -2 -61 Q12 -43 13 -26 Q14 -6 0 0Z',-57,58)
      fill('M-17 -33 Q-10 -46 -2 -61 Q9 -47 12 -30 L4 -35 0 -25 -8 -35 -13 -27Z',cream,ink,1.2)
      line('M-12 -23 Q-12 -14 -6 -11',f,2.6)
    })
    if(last)pair(()=>tail(45,63,-.39,1))
    if(s)pair(()=>tail(43,75,-.59,.96))
    tail(67,85,.42,.91)
    pair(()=>{
      ear(36,48,-.41,1.36,p,pink)
      ball(35,81,6,8,snow);paw(34,87,.94,snow)
    })
    facets(y,77,37+s*2)
    pair(()=>{
      shade('M37 71 Q23 69 16 57 Q29 60 35 54Z',54,18,snow)
      line('M31 74L24 69',d,1.4)
    })
    if(last)pair(()=>petal(36,33,-.68,30,honey))
    if(s)star(50,y+3,8)
    if(last)pair(()=>petal(40,77,-1.32,25,snow))
    if(!back){
      oval(45,67,11,6,cream)
      face(45,61,8,'cat',.87)
    }else tail(58,87,-.97,.77)
  }else if(id===6){
    const y=28-6*s
    pair(()=>{
      paw(37,88,.95,honey,true)
      at(32,65,-.13*s,.8+s*.073,()=>{
        for(let j=3;j>=0;j--){
          at(3,7-j*5,-1.1-(3-j)*.35,1,()=>{
            shade('M0 6 Q-14 -7 0 -32 Q11 -26 5 0Z',-28,28,j%2?ice:p)
            line('M0 -19L0 -4',d,1.1)
          })
        }
      })
      ear(40,43,-.56,1.17,ice,f)
      if(s)petal(27,45,-.57,21+6*s,ice)
    })
    facets(y,79,34+s*2)
    if(!back){
      pair(()=>{
        ball(39,61,12,13,snow)
        jewel(39,61,8,honey);eye(39,61,0,1.19)
        line('M28 50L43 54',v,2.6)
      })
      fill('M45 67 L50 63 55 67 50 74Z',gold)
    }else for(let j=0;j<3;j++)line('M39 '+(48+j*11)+'l11 6 11 -6',d,3)
    if(s)pair(()=>petal(43,82,-2.52,13,ice))
    if(last){crown(50,23,.92);pair(()=>{jewel(20,66,5,honey);petal(34,79,-1.83,22,ice)})}
    else star(50,37,6,ice)
  }else if(id===8){
    const y=36-s*7,b=74
    pair(()=>{
      for(let j=0;j<3;j++){
        const a=['M33 62 Q7 73 9 47 Q10 40 16 45','M34 73 Q13 92 10 75','M48 75 Q33 98 22 85'][j]
        line(a,ink,12);line(a,d,8);line(a,m,5)
      }
      jewel(10,48,3,ice)
      if(s)petal(35,44,-.89,27,ice)
      if(last){petal(29,57,-.86,27,ice);jewel(32,73,5,honey)}
    })
    cylinder(50,y,26+s,b-y)
    pair(()=>{
      ball(39,83,10,10)
      dot(37,89,2,cream)
    })
    if(last){crown(50,19,.94);pair(()=>star(18,21,5,ice))}
    else {jewel(44,y-8,6,ice);jewel(57,y-17,4,ice)}
    jewel(77,16,4,ice);dot(84,8,2,white)
    if(!back){
      face(50,55,13,'none',1.08)
      ball(50,66,8,6,p);oval(50,66,4.7,3,v)
    }else for(let i=0;i<3;i++)oval(39+11*i,57+7*(i%2),4,6,f)
  }else if(id===9){
    const y=33-s*6
    pair(()=>{
      at(39,46,-.4-s*.09,1,()=>{
        ball(0,-21,10,24,snow)
        oval(0,-22,5,17,pink,d,1)
        line('M-2 -33V-19',l,2)
      })
      paw(32,87,1.12,snow)
    })
    ball(78,69,13,12,snow)
    const r=30+3*s
    oval(50,78,r,8,m,ink)
    shade('M50 '+y+'L'+(50-r)+' 78 Q50 91 '+(50+r)+' 78Z',y,60)
    fill('M50 '+(y+4)+'L'+(49+r)+' 77 L'+(40+r)+' 80Z',d,null)
    pair(()=>{
      ball(29,75,7,9,snow)
      if(s)flower(26,69,.78)
    })
    jewel(50,y,8,berry);petal(50,y-5,.67,12)
    if(last)pair(()=>{petal(38,72,-1.18,31,snow);flower(23,38,.75);petal(42,79,-1.94,24,snow)})
    pair(()=>{dot(39,76,1.8,white);dot(35,72,1.3,white)})
    if(!back){oval(50,68,10,6,cream);face(50,60,9,'cat',.89)}
    else ball(50,76,10,10,snow)
  }else if(id===12){
    const y=46-s*6
    pair(()=>{
      for(let j=0;j<3;j++){
        const Y=66+j*7
        line('M33 '+Y+'q-15 -6 -22 9',ink,7);line('M33 '+Y+'q-15 -6 -22 9',d,3.6)
      }
      line('M31 72Q9 62 16 43',ink,10);line('M31 72Q9 62 16 43',m,6)
      at(17,42-s*5,-.17,.87+s*.11,()=>{
        shade('M0 13 C-18 12 -17 -18 -2 -22 L-4 -4 Q7 -9 10 -18 Q23 7 0 13Z',-22,36)
        line('M-10 -5 Q-11 1 -6 5',f,2.5)
        if(last)star(1,2,6)
      })
    })
    facets(y,79,39+2*s)
    pair(()=>{
      line('M37 60L32 47',ink,7)
      ball(32,47,7,8,snow)
      if(!back)eye(33,47,0,.89)
    })
    if(!back){oval(45,69,9,4,cream);line('M40 68 Q45 73 50 68',ink,1.5)}
    else pair(()=>{jewel(39,71,3,honey);dot(32,76,2,cream)})
    if(s)star(50,y,8)
    if(last)pair(()=>{petal(16,36,-.2,28,honey);petal(21,36,.21,20,berry)})
    if(last)pair(()=>{petal(31,70,-1.07,17,honey);jewel(29,75,4,honey)})
  }else if(id===13){
    const y=36-s*7
    pair(()=>{
      paw(35,88,1.19,honey)
      at(32,50,s*.62,s?.76:1,()=>shade('M0 0 Q-22 3 -24 31 Q-6 27 5 12Z',0,32,[f,l,d,v,ink]))
    })
    cylinder(50,y,24,78-y,[f,m,d,v,ink])
    if(!back){
      fill('M32 73 Q28 40 43 43 L50 48 57 43 Q72 40 68 73 Q66 85 50 84 Q34 85 32 73Z',f,null)
      face(50,56,10,'none',.89)
      fill('M43 62 L50 59 57 62 50 68Z',gold,ink,1.3)
    }
    line('M26 68 Q50 80 74 68',ink,8);line('M26 68 Q50 80 74 68',last?gold:berry[2],5)
    star(65,72,6,honey)
    if(last)pair(()=>{petal(35,77,-2.18,25,ice);star(15,38,6,ice)})
    if(last)crown(50,21)
    else pair(()=>petal(41,y-4,-1.12,16+6*s,ice))
  }
  if(rare){
    if(id===2)pair(()=>{petal(33,71,-2.35,28,leaf);star(19,41,7);jewel(20,70,5,ice)})
    if(id===5)pair(()=>{petal(40,79,-1.67,31,p);star(24,59,6)})
    if(id===8)pair(()=>{petal(39,76,-2.26,24,p);jewel(29,40,5,honey)})
    star(50,id===2?42:32,7)
    pair(()=>star(9,86,4,ice))
  }
  // Keep the silhouette opaque even where a curve crossed a pixel centre.
  const raw=g.getImageData(0,0,300,300).data
  const img=ctx.createImageData(100,100),data=img.data
  for(let y=0;y<100;y++)for(let x=0;x<100;x++){
    const i=((y*3+1)*300+x*3+1)*4,k=(y*100+x)*4
    if(raw[i+3]<110)continue
    data[k]=raw[i];data[k+1]=raw[i+1];data[k+2]=raw[i+2];data[k+3]=255
  }
  ctx.putImageData(img,0,0)
  return out
}
