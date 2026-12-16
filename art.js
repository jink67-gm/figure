// Low-resolution sprites. Draw at native pixel size and scale with nearest neighbours.
const palettes = [
  'fffbb1 ffe253 ffc22f f08a23 bf5629', 'c5fff8 68eddb 39ced1 258cbc 305398',
  'ffe3fb ff9dc0 ff72a0 d74684 962962', 'edeaff c0a8ff 9c85f8 7661d6 504099',
  'ffddb1 ff8955 f6603c d4343e 902948', 'fff5c2 ffc960 f89441 d05a34 94324a',
  'e2fcfd 88e5ff 55b9fa 437bd8 3e458f', 'feccf5 db80f2 af52d8 8032ac 522682',
  'daffff 7bedfc 37c6f1 2784d2 37499a','fff4e1 ffbcda f98cbc d459a0 944779',
  'deffa5 92ed6d 51b859 28754f 174951','fffccc ffd74e f9a12a b35930 743540',
  'ffe9bc ff9c70 f14d39 b7293a 722049','deffff 79cbff 3377b8 254477 172d56'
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
  // The form changes with level, but every body retains its geometric family.
  if(stage||id>=10){
    const last=stage===2
    const [radius,height,depth]=bodySize(id,stage)
    const floor=id===11?69:84
    const top=floor-height,midY=Math.round((top+floor)/2)
    const tone=last?['#f9b636','#41e3f5','#ff739b','#9970ee','#ff6b29','#ffeecc','#e2ffff','#ac72ea','#59b6ff','#ff85b6','#55c98b','#ffe869','#f75d44','#5487bf'][id]:light
    const trim=last?gold:shine
    const wing=last?-26:-14
    const base=50-radius
    canvas.width=canvas.height=stage===0?144:stage===1?152:164
    c.translate(canvas.width/2-50,canvas.height-106)
    function fang(x,y,b,color){
      poly(color,[x-b,y,x,y+b*2,x+b,y],ink,2)
    }
    function stalk(x,y,u,v,width,color){
      line(ink,x,y,u,v,width+5);line(color,x,y,u,v,width)
    }
    function gaze(x,y,gap,stern=false){
      if(back)return
      for(const k of [-1,1]){
        const a=x+gap*k
        oval(ink,a,y,4,6,null)
        rect(w,a-2,y-4,3,3);rect(light,a,y+2,2,2)
        if(stern)line(ink,a-3*k,y-4,a+6*k,y-8,3)
        else rect(rose,a+3*k-3,y+7,6,2)
      }
      line(ink,x-4,y+5,x,y+7,2);line(ink,x,y+7,x+4,y+5,2)
    }
    function fin(x,y,u,v,color){
      poly(color,[x,y,u,v,u+4,v+19,u+17,v+30,x+6,y+14],ink,3)
      line(shine,x,y+4,u+5,v+10,2)
    }
    function crest(x,y){
      poly(gold,[x-15,y,x-20,y-17,x-7,y-10,x,y-24,x+7,y-10,x+20,y-17,x+15,y],ink,3)
      gem(x,y-7,4,deep)
    }
    if(id===0||id===10){
      const croc=id===10
      const skin=croc?mid:'#71c452'
      poly(skin,[76,67,103,62,115,46,112,75,97,86,72,81],ink,3)
      pair(()=>{
        const a=50-Math.round(radius*.63)
        stalk(a,73,a-5,93,13,skin);paw(a-5,94,skin,true)
      })
      if(croc){
        for(let j=0;j<3+stage;j++)plume(22+14*j,top,18+14*j,top-17-stage*7,8,deep)
        if(last){
          pair(()=>plume(50,top,5,-14,15,gold))
          plume(50,top,50,-26,15,deep)
          gem(50,8,7,gold)
        }
      }else{
        // A garden on the shell grows into a flowering tree.
        stalk(50,top,50,top-40,14,'#ab6744')
        pair(()=>{
          stalk(50,top-9,27,top-29,7,'#995439')
          plume(45,top,3,top-16,10,mint)
        })
        for(const [x,y,r] of (last?[[18,1,24],[82,1,24],[50,-18,29],[46,4,22]]:[[50,4,21]])){
          oval(ink,x,y,r,r-5,null);oval('#258559',x,y,r-3,r-8,null)
          oval('#76cf41',x,y-5,r-5,r-11,null)
        }
        if(last)pair(()=>blossom(17,-5))
        blossom(50,last?-22:0)
      }
      if(back)gem(base,63,16,skin)
    }else if(id===1){
      poly(dark,[76,53,106,30,119,3,115,46,107,57,118,86,100,78,79,65],ink,3)
      plume(54,top+7,27,last?-36:-16,16,mid)
      if(last)for(let j=0;j<3;j++)plume(60+j*9,top+10,48+j*17,-25+11*j,8,trim)
      pair(()=>plume(31,71,9,97,9,mid))
    }else if(id===2){
      pair(()=>{
        const tip=last?-43:-22
        poly(deep,[42,60,4,54,wing,68,wing+6,90,1,84,8,99,34,81],ink,3)
        plume(28,63,wing+8,81,11,rose)
        if(last)plume(31,67,5,99,9,gold)
        poly('#6c337d',[39,58,4,60,wing+1,40,wing+7,26,wing,11,wing+4,tip,5,tip+13,37,26],ink,3)
        plume(27,47,wing+8,tip+11,14,last?'#ff973d':rose)
        plume(22,51,wing+5,24,9,light)
        gem(wing+15,tip+30,7,cream)
        if(last){star(-6,33,8,gold);gem(-8,71,6,cream)}
        stalk(46,top,31,top-23,2,deep);gem(31,top-25,4,gold)
      })
    }else if(id===3){
      pair(()=>{
        for(let j=0;j<3;j++){
          const x=6+j*5,y=42+j*17
          stalk(29,y,x,y-10,5,deep);plume(x,y-10,x-13,y+14,6,mid)
        }
        const t=last?-43:-23
        poly(deep,[42,top,12,top-6,4,t+23,16,t,19,t+24,34,t+16,26,t+34,43,top-14],ink,3)
        line(mid,11,t+19,18,top-11,4)
        if(last){
          fin(20,44,-24,-23,dark)
          plume(29,14,0,-30,8,gold)
        }
      })
      plume(50,64,50,99,10,deep)
    }else if(id===4||id===7){
      pair(()=>{
        const tip=last?-37:-10
        poly(deep,[33,62,18,18,wing+7,tip,wing,tip+41,wing+9,40,wing,69,4,58,10,77,24,65],ink,3)
        poly(mid,[22,53,wing+10,tip+12,wing+7,tip+39,wing+16,40,wing+7,58,5,51],ink,2)
        line(ink,wing+12,tip+21,3,52,3)
        if(last)star(wing+9,tip+7,8,trim)
        if(id===4)paw(23,91,mid,true)
        else plume(39,32,20,top-8,10,mid)
      })
      if(id===4){
        stalk(75,80,113,59,10,dark)
        plume(112,62,113,13,9,mid);plume(112,61,115,36,7,gold)
      }else star(50,88,13,gold)
    }else if(id===5){
      for(let j=0;j<(last?7:3);j++){
        const t=(j/(last?6:2)-.5)*2.86
        const x=Math.round(50+(last?75:64)*Math.sin(t)),y=Math.round(75-(last?117:85)*Math.cos(t))
        plume(50,87,x,y,last?19:17,mid)
        plume(Math.round(x*.63+18),Math.round(y*.63+32),x,y,10,cream)
      }
      pair(()=>{plume(39,41,16,-10,12,deep);paw(32,91,cream)})
    }else if(id===6){
      pair(()=>{
        for(let j=0;j<5;j++)plume(36,49+j*5,wing+j*3,(last?-23:2)+j*23,12,j%2?mid:shine)
        plume(43,33,12,last?-37:-16,11,light)
        paw(31,91,gold,true)
      })
    }else if(id===8){
      pair(()=>{
        for(let j=0;j<4;j++){
          const x=wing+6+j*17,y=[last?-6:21,49,86,91][j]
          stalk(37,65,x+4,y+2,11,deep)
          stalk(x+4,y+2,x-2,y-13,8,mid)
          gem(x-2,y-13,5,trim)
        }
        if(last)plume(28,52,-10,-26,13,light)
      })
    }else if(id===9){
      pair(()=>{
        plume(39,35,last?13:8,last?-45:-31,15,cream)
        plume(39,31,13,last?-36:-23,7,rose)
        paw(27,92,cream,true)
        if(last){fin(33,49,-20,17,cream);blossom(10,40)}
      })
    }else if(id===11){
      pair(()=>{
        stalk(35,63,29,91,9,mid);paw(29,94,deep)
        plume(44,top+8,12,top-9,9,mid)
        stalk(40,top,36,top-17,4,dark);gem(36,top-19,6,deep)
        if(stage)plume(37,top+9,9,top-21,8,gold)
      })
      if(stage)pair(()=>{
        for(let j=0;j<(last?4:2);j++)plume(39,top+45+j*5,(last?-20:0)+j*8,top+4+j*21,10,j%2?gold:cream)
        if(last){
          poly(gold,[31,top+1,16,top-19,23,top-17,15,top-31,33,top-18,28,top-18],ink,2)
          star(8,top+67,7,gold)
        }
      })
    }else if(id===12){
      pair(()=>{
        for(let j=0;j<3;j++)plume(24,66+j*6,1-j*8,99-j*5,8,dark)
        const x=stage?wing:-10,y=35-stage*17
        stalk(30,69,x+10,y+23,9,dark)
        poly(mid,[x+12,y+30,x,y+13,x+1,y-12,x+14,y-27,x+13,y+4,x+31,y-14,x+30,y+14],ink,3)
        line(shine,x+5,y-7,x+5,y+10,3)
        if(last)gem(x+17,y+17,6,gold)
      })
    }else if(id===13){
      if(last)pair(()=>fin(35,21,-13,61,deep))
      pair(()=>{
        paw(29,92,gold)
        plume(31,42,stage?wing:-9,last?10:79,12,dark)
        if(last)plume(32,48,0,61,9,shine)
        if(stage===1)plume(24,58,-5,24,9,shine)
      })
    }

    if(shape.n===4&&!pyramid){
      const l=base,r=50+radius,b=floor,t=top
      poly(tone,[l,t,r-14,t+5,r-14,b+5,l,b],ink,3)
      poly(dark,[r-14,t+5,r,t-6,r,b-6,r-14,b+5],ink,3)
      poly(shine,[l,t,l+14,t-11,r,t-6,r-14,t+5],ink,3)
      line(shine,l+3,t+4,l+3,b-4,3)
      if(id===11)for(let j=top+34;j<floor-4;j+=19){
        rect(dark,l+6,j,9,9);rect(mid,r-27,j+5,8,7)
      }
    }else if(round&&!shape.point){
      oval(ink,50,floor,radius,depth,null)
      oval(mid,50,floor,radius-3,depth-3,null)
      rect(ink,base,top,radius*2+1,height);rect(tone,base+3,top,2*radius-5,height)
      rect(dark,base+2*radius-9,top,6,height)
      oval(ink,50,top,radius,depth,null);oval(shine,50,top,radius-3,depth-3,null)
    }else if(round){
      oval(ink,50,floor,radius,depth,null);oval(tone,50,floor,radius-3,depth-3,null)
      poly(tone,[50,top,base,floor,50+radius,floor],ink,3)
      rect(tone,base+3,floor-1,2*radius-6,4)
      poly(mid,[50,top+4,50+radius-2,floor,50+radius-15,floor+4],null)
    }else{
      const pts=ring(shape.n,pyramid?floor:top,radius,depth)
      for(let j=0;j<shape.n;j++){
        const [x,y]=pts[j],[u,v]=pts[(j+1)%shape.n]
        if(u<=x)continue
        const color=u-x>=radius?tone:x<50?mid:dark
        poly(color,pyramid?[50,top,x,y,u,v]:[x,y,u,v,u,v+height,x,y+height],ink,3)
      }
      if(!pyramid)poly(shine,pts.flat(),ink,3)
    }
    if(id===0||id===10){
      const x=base+3
      if(!back){
        if(id===10){
          poly(mid,[x-16,62,x-13,51,x+11,50,x+17,76,x+6,87,-15,87,-15,65],ink,3)
          line(ink,-13,76,x+12,76,3)
          for(let j=-9;j<x+8;j+=10)fang(j,76,3,cream)
          if(stage)plume(x+9,58,x-2,36,6,trim)
          gem(x-4,57,6,gold);rect(ink,x-6,54,4,8)
          rect(ink,-10,69,4,3)
        }else{
          gem(x,69,20,'#85d75d');gaze(x,67,10,last)
        }
      }else plume(58,75,78,92,9,mint)
      if(last)star(64,midY+3,10,trim)
    }else if(id===11){
      gaze(43,top+17,10,last)
      if(!back){bead(43,top+30,15,8,gold);rect(ink,36,top+27,3,3);rect(ink,47,top+27,3,3)}
      if(last)star(43,40,9,cream)
    }else if(id===12){
      pair(()=>{stalk(32,top+20,28,top,4,mid);gem(28,top-2,7,cream);if(!back)rect(ink,26,top-6,5,9)})
      if(stage)pair(()=>plume(30,60,12,top+3,9,trim))
      if(last)star(50,top,9,gold)
      if(!back){line(ink,40,top+24,60,top+24,3);fang(46,top+25,4,cream);fang(54,top+25,4,cream)}
    }else{
      const y=pyramid||id===9?floor-Math.round(height*.29):midY+4
      if(id===1){
        plume(73,69,115,98,12,mid)
        if(last)pair(()=>star(11,82,7,trim))
      }
      if(id===2){blossom(50,top-12);if(last)pair(()=>blossom(15,6))}
      if(id===3){
        plume(50,top+5,50,top-32,10,gold)
        if(last)pair(()=>{fin(18,43,-25,11,dark);gem(15,42,6,trim);plume(32,78,1,97,8,deep)})
      }
      if(id===4){
        plume(50,top,47,top-25,9,gold)
        if(last)pair(()=>{plume(27,69,1,47,12,mid);paw(11,78,dark,true);plume(45,top+14,22,top-17,7,cream)})
      }
      if(id===5)pair(()=>plume(38,72,4,56,9,cream))
      if(id===7)star(50,top-6,10,gold)
      if(id===8)pair(()=>{
        gem(31,top-14,5,shine)
        stalk(20,79,8,90,9,mid);gem(6,87,6,light)
        if(last){stalk(37,82,30,97,7,mid);gem(25,95,5,gold)}
      })
      if(id===9){pair(()=>blossom(17,66));gem(50,top,9,rose)}
      if(id===13){
        if(!back)oval(cream,50,y+12,20,Math.min(30,Math.round(height*.4)),null)
        pair(()=>plume(43,top+5,12,top-13,7,stage?gold:mid))
      }
      if(last&&[6,8,9,13].includes(id))crest(50,top-7)
      if(last&&id===5)pair(()=>{paw(29,91,cream,true);plume(40,25,23,-9,10,cream)})
      if(last&&id===7)pair(()=>plume(40,79,11,99,9,trim))
      if(id===6&&last)pair(()=>{plume(37,78,0,94,12,cream);paw(24,92,gold,true)})
      if(id===6&&!back)pair(()=>gem(38,y,10,gold))
      gaze(50,y,12,last||id===3||id===4)
      if(!back&&(id===6||id===13))fang(50,y+4,6,gold)
      if(!back&&id===8)gem(50,y+8,6,deep)
      if(back)star(50,y,9,trim)
    }
    return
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
  }else if(id===1){
    // Flying fish with a forked caudal fin.
    const reach=104
    poly(dark,[62,51,81,45,reach,21,reach-4,51,91,58,reach,80,87,76,72,65],ink,3)
    line(light,82,52,reach-4,32,3)
    poly(mid,[30,26,33,6,25,-6,50,1,64,23],ink,3)
    line(shine,38,3,46,18,3)
  }else if(id===2){
    pair(()=>{
      const x=-5,y=12
      poly('#a83a85',[34,59,17,51,x,66,x+1,80,6,91,17,87,30,69],ink,3)
      poly(rose,[16,55,x+4,69,x+7,78,8,85,21,68],null)
      gem(10,73,4,gold)
      poly('#80387b',[30,55,11,60,x,48,x-1,y+10,x+5,y,9,y+3,26,24,39,52],ink,3)
      poly(light,[27,51,12,54,x+4,39,x+3,y+10,x+9,y+6,11,y+11],null)
      poly(rose,[23,49,x+6,37,x+5,y+15,11,y+16],null)
      gem(x+11,y+17,5,cream)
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
      const tip=-10
      poly(deep,[43,29,19,17,13,3,20,tip,22,2,34,0,30,10,44,14],ink,3)
      line(light,19,4,23,14,3)
    })
    poly(dark,[40,72,50,101,60,72],ink,3)
  }else if(id===4){
    const tip=101
    poly(mid,[44,82,81,64,91,51,95,34,tip,39,101,68,87,81,61,89],ink,3)
    poly(gold,[76,80,96,63,100,47,99,65,90,76],null)
    poly('#ff5934',[94,53,81,41,84,22,91,29,tip-6,3,tip,26,tip+3,19,tip+4,39],ink,3)
    poly(gold,[94,48,88,35,94,37,tip-5,23,tip-2,39],null)
    for(let j=0;j<3;j++)plume(44,36+j*10,24-j*5,13+j*10,8,dark)
    pair(()=>paw(29,89,mid,true))
  }else if(id===5){
    function brushTail(x,y){
      poly(dark,[53,80,x-20,y+37,x-20,y+17,x,y,x-3,y+23,x+1,y+34,x-6,y+48,69,87],ink,3)
      poly(cream,[x-17,y+18,x-3,y+6,x-5,y+30,x-10,y+24,x-13,y+30],null)
    }
    brushTail(105,26)
    pair(()=>{
      poly(mid,[47,44,19,39,8,-5,31,8,46,30],ink,3)
      poly(deep,[35,32,23,30,14,5],null)
      poly(rose,[32,29,24,27,18,14],null)
      paw(32,89,cream)
    })
  }else if(id===6){
    pair(()=>{
      plume(41,43,16,-3,11,mid)
      for(let j=0;j<4;j++)plume(32,46+j*6,-6+j*5,25+j*22,10,j%2?shine:light)
      paw(34,88,gold,true)
    })
  }else if(id===7){
    pair(()=>{
      const x=-6
      poly(deep,[32,57,19,28,x+2,8,x,33,x+7,49,x,72,13,65,20,79,33,72],ink,3)
      poly(mid,[25,56,x+6,20,x+10,46,x+5,64,12,60],null)
      line(ink,x+7,25,14,63,3)
      gem(x+5,13,4,gold)
      plume(41,41,31,3,9,dark)
    })
    poly(mid,[34,77,50,96,66,77],ink,3)
  }else if(id===8){
    pair(()=>{
      const x=3
      poly(dark,[31,71,15,51,x+5,39,x-5,43,x-7,55,x+1,60,x+4,52,11,77,29,85],ink,3)
      gem(x+1,48,3,shine)
      for(let j=0;j<2;j++){
        const X=12+j*18
        poly(mid,[X+7,67,X-2,84,X-11,87,X-7,95,X+5,96,X+15,82,X+18,66],ink,3)
        line(shine,X-5,90,X+4,89,3)
      }
    })
  }else{
    pair(()=>{
      const y=-11
      poly(light,[43,47,23,37,9,y+13,12,y+3,21,y,31,y+8,42,21],ink,3)
      poly(rose,[35,36,25,29,15,y+13,20,y+7,26,y+13],null)
      line(w,14,y+7,16,y+16,3)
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
  }
  if(id===1){
    poly(light,[63,63,91,75,104,93,83,87,85,94,58,77],ink,3)
    line(shine,69,71,94,86,3)
    pair(()=>plume(back?33:29,back?66:77,15,95,7,mid))
  }
  if(id===3){
    pair(()=>{line(ink,22,27,10,13,3);gem(10,13,3,mid)})
  }
  if(id===4){
    pair(()=>paw(17,77,light,true))
  }
  if(id===5){
    pair(()=>plume(36,69,9,61,9,cream))
  }
  if(id===7){
    star(50,94,7,gold)
  }
  if(id===8){
    pair(()=>paw(41,88,light))
    if(back)for(let j=0;j<3;j++)oval(shine,37+j*12,55+j%2*6,4,4,null)
  }
  if(id===9){
    pair(()=>paw(23,77,cream))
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
