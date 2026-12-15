// Four-direction explorers. Heads, jackets, shoes and walking poses share the same pixel grid.
function traveler(id,dir=0,step=0,blink=false){
  const a=PX.sheet(26,32),{ctx,r,dot,line,box,stamp}=PX.pen(a)
  const player=id===6,prof=id===9,back=dir===1,side=dir>=2
  const ink='#261e34',w='#fff9de',skin='#ffcd92',shadow='#e79567'
  const colors={
    6:['#195878','#2482a0','#73d0dc','#3b293c','#744348'],
    9:['#91adbb','#dcecf0','#fffce8','#b4bfca','#fbfff1'],
    3:['#19584a','#3db364','#a2e873','#30294b','#71544b'],
    17:['#8f3044','#f45732','#ffad48','#762446','#d6433f'],
    19:['#324785','#3f9dd1','#94eef2','#234078','#4984c2'],
    21:['#563085','#a45ad6','#dc8be4','#332147','#aa6dc9'],
    20:['#37364b','#5c5879','#ffd94d','#bb673a','#ffcd55']
  }
  const [dark,cloth,light,hair,tint]=colors[id]||[PX.leaves[id%5][1],PX.leaves[id%5][3],PX.leaves[id%5][5],'#4f3340','#9e5544']
  if(dir===2){ctx.translate(26,0);ctx.scale(-1,1)}
  const stride=step===1?1:step===3?-1:0
  for(let k of [-1,1]){
    let u=13+k*(side?Math.abs(stride)*3+1:3),v=26-(stride===k?1:0)
    box(u-3,v-3,6,8,'#403853');r(u-2,v+2,4,2,ink);r(u-2,v+1,3,1,'#b46542')
    if(side)r(u+2,v+2,2,2,ink)
  }
  if(stride)ctx.translate(0,-1)
  if(side&&player)box(4,17,7,10,'#bd6433')
  box(7,16,12,11,dark);r(8,17,9,8,cloth);r(8,20,2,4,light)
  r(10,25,6,1,ink);r(13,25,2,1,'#ffc945')
  for(let k of [-1,1]){
    const u=side?11-stride*2:12+k*6,v=20+(k===stride?1:0)
    box(u-2,v,5,7,skin);r(u-1,v+1,3,2,cloth);r(u-1,v+3,3,1,dark)
  }
  if(!side&&!back){
    r(12,18,2,7,w)
    if(prof){r(9,20,2,5,w);r(15,20,2,5,w);r(12,18,2,6,'#218397')}
    else if(player){r(10,19,1,6,'#cd7339');r(15,19,1,6,'#cd7339')}
  }
  if(player){
    if(back){box(7,17,12,10,'#d17138');box(8,18,10,5,'#ffa538');r(12,21,2,3,w)}
    else {r(8,18,10,2,'#b33436');r(9,18,9,1,'#ff6941');r(10,20,3,1,'#f34930')}
  }
  dot(12,10,9,8,ink);dot(12,10,8,7,hair)
  if(prof||[17,21,19].includes(id)){
    for(let [x,y] of [[6,8],[9,5],[14,5],[18,7],[20,12],[5,13]]){
      dot(x,y,4,4,ink);dot(x,y,3,3,hair)
    }
    dot(12,9,8,6,hair);dot(12,7,7,4,tint)
    if(!prof){
      box(2,12,5,8,hair);box(18,12,5,8,hair)
      r(4,13,1,6,tint);r(19,14,1,5,tint)
    }
  }
  if(!back){
    let c=side?15:12
    box(c-6,9,14,9,shadow)
    r(c-5,11,12,5,skin);r(c-4,16,10,2,skin);r(c-3,18,8,1,ink)
    if(!side){r(5,11,2,4,shadow);r(19,11,2,4,shadow)}
    else{r(9,12,3,4,shadow);r(10,13,2,2,skin);r(6,10,4,3,hair)}
    for(const x of side?[18]:[9,15]){
      if(prof){box(x-2,11,6,5,'#ddfcff','#36405a');r(x-1,12,1,2,w);r(x+1,12,1,2,ink)}
      else{
        r(x,blink?14:12,2,blink?1:3,ink)
        if(!blink)r(x,12,1,1,'#8592a3')
        r(x+(x===9?-1:1),15,2,1,'#f68a70')
      }
    }
    if(prof){r(c-3,16,8,1,w);r(c-2,17,6,1,hair);r(c,16,2,1,'#744757')}
    else r(c,16,2,1,'#af5146')
    for(let i=0;i<4;i++)r(c-6+i*3,8,3,i%2?2:3,hair)
    if(side)r(6,11,3,6,hair)
  }
  if(player){
    // Amber knit hat with a teal pin and short side flap.
    stamp(2,0,['.......#####.........','....###yyyyy###......','...#yyyhhhyyyyy##....','..#yyhhyyyyyyyyoo#...','..#yhyyyyyyyyyyoo#...','.#oyyyyyyyyyyyooss#..','.#ooooooyyyyyoooss#..','#yyyyyyyyyyyyyyyyo#..','#yhhhhyyyyyyyyyyyo#..','#oyyyyyoooooooooos#..','.#################...'],{'#':ink,y:'#ffb52d',o:'#ef7828',s:'#bc4331',h:'#ffe979'})
    if(!back){
      box(side?12:6,5,5,5,'#31bfaf','#175166');r(side?13:7,6,2,1,w)
      r(5,10,2,2,ink)
    }
  }else if(prof){
    for(let [x,y] of [[7,6],[14,5],[19,8],[5,10]]){dot(x,y,3,3,tint);r(x-1,y+3,3,1,hair)}
    r(11,1,2,3,ink);r(10,2,2,2,w)
  }else{
    r(7,5,10,2,tint);r(6,6,2,3,tint)
    if(id===20){box(6,2,14,5,'#ffd44a');for(let x of [6,12,17])box(x,0,3,5,'#ffcb37')}
    else if([3,17,19,21].includes(id)){dot(6,7,3,3,dark);dot(6,7,2,2,light);r(6,6,1,2,w)}
    else{box(5,6,16,3,cloth);r(6,7,9,1,light)}
  }
  return a
}
function portrait(n){return traveler(n).toDataURL()}
function titleLogo(){
  const a=PX.sheet(61,23),{r}=PX.pen(a)
  const glyphs=[
   [[2,1,12,3],[2,1,3,9],[2,7,12,3],[7,10,3,3],[0,13,16,3]],
   [[4,0,4,2],[1,2,10,2],[2,5,8,2],[1,6,3,3],[8,6,3,3],[2,9,8,1],[13,0,3,11],[10,4,4,2],[10,8,4,2],[4,11,10,2],[3,12,3,4],[12,12,3,4],[4,15,10,2]],
   [[2,0,12,2],[2,1,3,6],[11,1,3,6],[2,6,12,2],[7,8,3,2],[0,10,16,2],[2,13,3,4],[2,15,13,2]]
  ]
  for(let pad of [2,1,0])glyphs.forEach((strokes,i)=>{
    for(let [x,y,w,h] of strokes){
      const X=3+18*i+x,Y=y+3
      if(pad)r(X-pad,Y-pad,w+pad*2,h+pad*2+1,'#202444')
      else for(let j=0;j<h;j++)r(X,Y+j,w,1,(i===2?['#eefff7','#7cf0bf','#35c590']:['#fff59d','#ffdb3b','#ffa236'])[y+j<4?0:y+j<12?1:2])
    }
  })
  return a.toDataURL()
}
