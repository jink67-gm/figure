// Battle art is painted at a low, fixed pixel density. The field platforms
// use the same coordinates as the DOM combatants, including on small screens.
function battleScene(){
  if(!battle)return
  const canvas=$('backdrop'),bounds=$('game').getBoundingClientRect()
  const scale=Math.max(1,Math.min(bounds.width/216,bounds.height/230))
  const w=canvas.width=Math.round(bounds.width/scale),h=canvas.height=Math.round(bounds.height/scale)
  const {r,dot,box,line,ctx}=PX.pen(canvas),rng=PX.rand(532)
  const z=s.zone,c=PX.land[z],tree=PX.leaves[z],night=z>=3,cave=battle.kind==='cave',gym=battle.gym
  const horizon=Math.max(54,Math.floor(h*.34))
  const terrainColor=cave?'#796782':gym?'#9398b5':c[0]
  const sky=z===2?['#fc9470','#ffaa68','#ffc773','#ffdc91','#ffeda7','#fff3bc']:
    night?['#2a2b68','#3e458b','#5450ab','#7868bf','#b985cf','#f4a3bf']:
    ['#38afe3','#52c4ed','#69d2f4','#84def7','#9be5fc','#c5f4f9']
  if(gym){
    r(0,0,w,horizon,'#37314c')
    for(let j=0;j<horizon;j+=8)for(let i=j%16?-10:0;i<w;i+=20)r(i,j,19,7,'#494665')
    for(let i=Math.floor(w/2)%72-72;i<w;i+=72){
      box(i-9,0,19,horizon,'#77728d')
      r(i-7,0,4,horizon,'#a7a6bd');r(i+5,0,3,horizon,'#514e6d')
      box(i-12,horizon-12,25,11,'#9e90a5')
      box(i+16,8,41,horizon-19,'#ffcf75')
      r(i+18,10,37,horizon-23,'#35375d')
      for(let a=0;a<4;a++)for(let j=0;j<7;j++)r(i+20+5*j,15+7*a,3,4,rng(2)?'#fff2a8':'#ec9561')
      const x=i
      box(x-10,5,21,35,gym.color)
      for(let j=0;j<10;j++)r(x-9+j,39+j,19-2*j,1,gym.color)
      r(x-9,10,19,2,'#ffe283');PX.emblem(PX.pen(canvas),x,25,'star')
    }
    r(0,horizon-6,w,6,'#383553');r(0,horizon-4,w,2,'#d4ae79')
  }else if(cave){
    r(0,0,w,horizon,'#302841')
    for(let i=0;i<w;i+=3){
      const l=rng(28)
      r(i,0,3,l,'#4c365d');r(i,horizon-l,3,l,'#5e4671')
    }
    for(let i=0;i<w;i+=16)PX.rock(PX.pen(canvas),i,horizon-2,4)
  }else{
    for(let j=0;j<horizon;j++)r(0,j,w,1,sky[Math.floor(6*j/horizon)])
    if(night){
      for(let j=0;j<70;j++)r(rng(w),rng(horizon-10),1,1,'#fffbd9')
      dot(Math.floor(w*.8),23,10,10,'#fff6b5');dot(Math.floor(w*.8)+4,20,9,9,sky[1])
    }
    for(let i=0;i<w;i+=53){
      let x=i+rng(19),y=20+rng(22)
      for(let j=0;j<4;j++)dot(x+j*6,y-rng(4),10,4+rng(6),night?'#897cce':'#fffde8')
      r(x-9,y+3,39,3,night?'#7567be':'#dff7ff')
    }
    for(let layer=0;layer<3;layer++){
      let l=0
      for(let x=0;x<w;x++){
        l+=rng(3)-1
        let top=Math.floor(horizon-18+layer*7+Math.sin(x/19+layer*9)*9+Math.sin(x/7)*2+l*.12)
        r(x,top,1,horizon-top,night?['#7a65b8','#514993','#3e3e81'][layer]:['#71b9c8','#478fa7',tree[2]][layer])
      }
    }
    for(let i=-6;i<w;i+=8){
      let y=horizon-4-rng(5)
      dot(i,y,9,8,tree[1]);dot(i,y-3,8,6,tree[2]);dot(i-2,y-6,5,3,tree[3])
      r(i-4,y-8,3,1,tree[4])
    }
    if(z===3){
      r(0,horizon-4,w,15,'#538cd5')
      for(let i=0;i<75;i++)r(rng(w),horizon-3+rng(13),rng(10)+1,1,'#91e2ff')
    }
  }
  const ground=horizon+(z===3&&!gym?10:0)
  r(0,ground,w,h-ground,terrainColor)
  if(gym||cave){
    for(let i=ground;i<h;i+=14){
      r(0,i,w,1,'#24243f44')
      for(let j=i%28?-14:0;j<w;j+=28)r(j,i,1,14,'#24243f44')
    }
  }else{
    for(let i=0;i<w*1.1;i++){
      const x=rng(w),y=ground+rng(h-ground)
      r(x,y,1+rng(6),1,rng(2)?c[1]:c[2])
      if(rng(10)===2)PX.flower(PX.pen(canvas),x,y,['#fffbce','#ff8a70','#ffda53'][rng(3)])
    }
    for(let x of [1,w-1]){
      const tr=PX.tree(z)
      ctx.drawImage(tr,x-28,ground-47,52,60)
      for(let i=0;i<h-ground;i+=12)PX.bush(PX.pen(canvas),x+rng(8)-4,ground+i,z)
    }
  }
  for(let id of battle.live?['mine','theirs']:['subject']){
    const el=id==='subject'?$(id):$(id).querySelector('canvas')
    const rect=el.getBoundingClientRect()
    const x=Math.round((rect.left+rect.width/2-bounds.left)/scale)
    const y=Math.round((rect.bottom-bounds.top-rect.height*.075)/scale)
    const a=Math.max(24,Math.floor(rect.width*.7/scale)),b=Math.max(6,Math.floor(a*.185))
    dot(x,y+3,a,b,gym?'#545075':tree[1])
    dot(x,y+1,a,b,gym?gym.color:tree[3])
    dot(x,y,a-3,b-1,gym?'#ded8bd':c[2])
    dot(x,y,a-8,b-3,gym?'#eee5d5':c[0])
    dot(x,y+1,Math.round(a*.55),Math.floor(b*.56),'#231c3d4d')
    for(let i=0;!gym&&i<24;i++){
      let u=rng(a*2)-a,v=Math.floor(b*Math.sqrt(1-(u/a)**2))
      r(x+u,y+v-2,2,2,tree[3]);r(x+u,y+v-3,1,1,tree[4])
    }
  }
}
