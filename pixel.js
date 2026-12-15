// Original 16 px tiles, characters and landscape. All coordinates are whole pixels.
const PX=(()=>{
 const ink='#272339',white='#fff9df'
 function sheet(w,h){
   const a=document.createElement('canvas');a.width=w;a.height=h
   return a
 }
 function pen(canvas){
   const ctx=canvas.getContext('2d')
   ctx.imageSmoothingEnabled=false
   const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)}
   function line(x,y,u,v,c,w=1){
     let n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
     for(let i=0;i<=n;i++)r(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),w,w,c)
   }
   function dot(x,y,a,b,c){
     for(let j=-b;j<=b;j++){const s=Math.round(a*Math.sqrt(1-(j/(b+.28))**2));r(x-s,y+j,2*s+1,1,c)}
   }
   function box(x,y,w,h,c,d=ink){
     r(x+1,y,w-2,h,d);r(x,y+1,w,h-2,d);r(x+1,y+1,w-2,h-2,c)
   }
   function stamp(x,y,rows,pal){
     rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(pal[k])r(x+i,y+j,1,1,pal[k])}))
   }
   return {r,line,dot,box,stamp,ctx}
 }
 function rand(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}}
 const land=[
   ['#91d85b','#79c853','#b4e967','#438f53','#ffd98c','#efb771','#ffe9ae','#296e4e'],
   ['#9ce25e','#7ed44f','#c2ee75','#4d9d49','#f8dd92','#ecbc73','#ffedb4','#24794e'],
   ['#ecc05e','#dea052','#f6d575','#b37349','#ffda9c','#da9863','#ffe8b0','#96464a'],
   ['#70cdb3','#59bba3','#95e7ba','#368799','#f5daa3','#d7a576','#ffedb3','#27516b'],
   ['#b79ada','#a686cb','#dbc5ed','#8352a5','#f7ccb8','#d598aa','#ffe3ce','#543579']
 ]
 const leaves=[
  ['#173d43','#16614d','#268351','#43ad52','#73d149','#bbed5a'],
  ['#153b41','#165849','#237b4b','#38a452','#6dcc47','#b4ee54'],
  ['#552c40','#9b3c3b','#c85534','#ee7836','#ffac42','#ffde6b'],
  ['#243458','#225275','#1d818a','#2fa6a4','#53cfb1','#91f4cc'],
  ['#302951','#4a3477','#6a48a4','#965acd','#c889f4','#f1b5ff'],
  ['#593548','#954658','#c65a70','#ef7891','#ffa7ab','#ffe5bd']
 ]
 const roofs=[
  ['#692f41','#a43441','#ca4142','#ec5550','#ff8065','#ffc185'],
  ['#2b3866','#344b8e','#3d64b8','#4884da','#6ba9ff','#b6e7ff'],
  ['#7c3a29','#af552d','#da732b','#f89233','#ffb942','#ffe685'],
  ['#184a4c','#166464','#238377','#29a082','#56c392','#9beba2'],
  ['#413167','#5b3780','#7d4caa','#9764c3','#bd86ec','#ebbdff']
 ]
 const bank=['#2b5d7a','#307fba','#3ba9d4','#65ceee','#b2f2f2']
 // Broadleaf trees built from layered clusters and alternating sun and shade.
 function tree(z,v=0,small=false){
   const a=sheet(36,42),{r,line,dot}=pen(a),p=leaves[z],rng=rand(11+v*87)
   dot(18,37,15,4,'#234f513c');dot(18,37,10,3,'#25444770')
   for(let j=0;j<8;j++){
     let w=j>4?4+Math.floor((j-4)*1.3):4
     r(18-w,31+j,w*2,1,'#342d39');r(19-w,31+j,w*2-2,1,'#83513e')
     r(20-w,31+j,2,1,'#b27647')
   }
   r(18,33,1,6,'#553637')
   const cl=[[17,12,10,11],[11,18,9,11],[24,18,9,10],[9,25,8,7],[26,25,8,7],[18,26,10,9]]
   for(let [x,y,w,h] of cl)dot(x,y,w,h,p[0])
   for(let [x,y,w,h] of cl)dot(x,y,w-1,h-1,p[1])
   for(let [x,y,w,h] of cl.reverse()){
     dot(x,y-1,w-2,h-2,p[2]);dot(x-1,y-3,w-3,h-4,p[3])
     for(let k=0;k<16;k++){
       const X=x+rng(w*2-4)-w+2,Y=y+rng(9)-5
       const b=Math.min(4,Math.max(1,3-Math.floor((Y-y+1)/3)-(X>x+2?1:0)))
       line(X,Y,X+2,Y-1,p[b]);r(X+1,Y,2,1,p[b])
     }
   }
   for(const [x,y] of [[8,22],[15,25],[25,21],[9,14],[17,8],[22,14],[15,18]]){
     dot(x,y,4,3,p[3]);dot(x-1,y-1,3,2,p[4])
     r(x-2,y-3,3,1,p[5]);r(x-3,y-2,1,1,p[5])
     line(x+2,y+3,x+4,y+1,p[2]);r(x,y+4,2,1,p[1])
   }
   dot(16,8,6,5,p[4]);r(13,4,6,2,p[5]);r(11,6,4,2,p[5])
   for(let i=0;i<32;i++){
     const x=rng(21)+7,y=6+rng(23)
     r(x,y,2,1,p[y<14?5:4]);r(x+2,y-1,1,1,p[y<14?5:4])
   }
   if(v===2||z===5)for(const [x,y] of [[8,18],[23,11],[21,26],[15,11],[30,24]]){
     dot(x,y,2,2,z===5?'#ffdfd9':'#a5483e');dot(x,y-1,1,1,z===5?'#fffadb':'#ff754a');r(x-1,y-2,1,1,white)
   }
   return a
 }
 function flower(p,x,y,color){
   const {r}=p
   r(x-2,y,5,1,'#29834c');r(x-1,y-1,3,3,'#31884e');r(x,y-2,1,3,'#23764b')
   r(x-2,y-3,5,2,'#bd545a');r(x-1,y-4,3,4,color);r(x-2,y-3,5,2,color)
   r(x,y-3,1,2,'#f59b28');r(x-1,y-4,1,1,white)
 }
 function ground(p,x,y,z,rng){
   let col=land[z];const {r}=p
   r(x,y,16,16,col[0])
   for(let n=0;n<5;n++){
     let a=x+rng(14),b=y+rng(14)
     r(a,b,2,1,col[1]);r(a+2,b+1,1,1,col[2])
   }
   if(!rng(4)){
     let a=x+3+rng(7),b=y+4+rng(10)
     r(a,b,5,1,col[1]);r(a+2,b-2,1,2,col[3]);r(a-1,b-1,2,1,col[3]);r(a+4,b-1,2,1,col[3])
     r(a+2,b-3,1,1,col[2])
   }
 }
 function pathTile(p,x,y,z,rng,sides){
   const {r}=p,col=land[z];r(x,y,16,16,col[4])
   for(let i=0;i<6;i++){
     let a=x+2+rng(12),b=y+2+rng(12)
     r(a,b,rng(3)+1,1,i%2?col[6]:col[5])
   }
   sides.forEach((yes,i)=>{
     if(!yes)return
     for(let k=0;k<16;k++){
       const s=rng(2)+(k<2||k>13?1:0)
       for(let j=0;j<=s+1;j++)r(x+(i%2?k:i===0?j:15-j),y+(i%2?i===1?j:15-j:k),1,1,j<s?col[0]:j===s?col[5]:col[6])
     }
   })
 }
 function bush(p,x,y,z){
   const {dot,r}=p,c=leaves[z]
   dot(x,y-3,8,5,c[0]);dot(x,y-5,7,6,c[1]);dot(x,y-6,6,5,c[3]);dot(x-1,y-8,4,3,c[4])
   for(let i=-5;i<=5;i+=3){r(x+i,y-5+(i%2),2,2,c[2]);r(x+i,y-8,2,1,c[5])}
 }
 function tall(p,x,y,z){
   const {r,line}=p,c=leaves[z]
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
     const a=x+2+5*i+(j%2),b=y+7+j*8
     r(a-2,b-3,5,4,c[2])
     for(let k=-1;k<=1;k++){
       const high=4+((i+2*j+k+4)%3),u=a+2*k
       line(a,b,u,b-high,c[1],2);line(a,b-2,u,b-high,c[3]);r(u,b-high-1,1,2,c[4]);r(u,b-high-2,1,1,c[5])
     }
   }
 }
 function water(p,x,y,z,rng,sides){
   const {r}=p
   r(x,y,16,16,bank[2])
   for(let i=0;i<3;i++){
     const a=x+rng(11),b=y+rng(14)
     r(a,b,4,1,i?bank[3]:bank[1]);r(a+4,b+1,2,1,bank[3])
   }
   sides.forEach((yes,i)=>{
     if(!yes)return
     for(let j=0;j<6;j++){
       let c=[land[z][3],'#885541','#d89253','#855040',bank[1],bank[3]][j]
       if(i===3)c=[land[z][3],bank[0],bank[3],bank[4],bank[3],bank[2]][j]
       if(i%2)r(x,y+(i===1?j:15-j),16,1,c)
       else r(x+(i===0?j:15-j),y,1,16,c)
     }
   })
 }
 function bridge(p,x,y,rail){
   const {r,box}=p
   r(x,y,16,16,'#83453c')
   for(let n=0;n<16;n+=4){
     r(x+n,y,3,16,'#e2924d');r(x+n,y,1,16,'#ffc474')
     r(x+n+1,y+((n*3)%11),1,4,'#ba6a3d')
   }
   if(rail){
     const v=y+(rail===1?0:15)
     r(x,v-6,16,5,'#643941');r(x,v-5,16,2,'#ffbf66')
     box(x+4,v-11,7,13,'#98553c','#472c35');box(x+4,v-12,7,6,'#ffda87','#472c35')
   }
 }
 function fence(p,x,y){
   const {r,box}=p
   r(x,y-1,16,2,'#36684477')
   for(let k of [4,9]){
     r(x,y-k,16,4,'#794744');r(x,y-k+1,16,1,'#ffe9a0');r(x,y-k+2,16,1,'#db9753')
   }
   for(let a of [x+1,x+10]){
     box(a,y-11,5,13,'#edb268','#774443');r(a+1,y-10,3,2,'#fff2ac');r(a+1,y-8,1,7,'#ffe298');r(a+3,y-8,1,7,'#bc7144')
   }
 }
 function rock(p,x,y,z){
   const {dot,r}=p
   dot(x,y-4,8,5,'#684356');dot(x,y-6,7,5,'#947069');dot(x-1,y-8,5,3,'#d7ad92')
   r(x-3,y-10,4,1,'#ffe5b4');r(x+4,y-5,2,2,'#725159')
   if(z===4){for(let i=-1;i<=1;i++){
     let a=x+i*4,b=y-(i===0?18:11)
     for(let j=b;j<y;j++){const w=Math.min(j-b,3);r(a-w,j,1+w*2,1,'#48397e');r(a-w+1,j,w,1,'#6ad6ef');r(a,j,w,1,'#8363d8')}
     r(a-1,b+3,1,5,white)
   }}
 }
 function sign(p,x,y,d){
   const {r,box,stamp}=p
   box(x-2,y-12,5,13,'#c1703f','#582f39');box(x-9,y-17,19,12,'#ffd685','#663646')
   r(x-8,y-16,17,1,white);r(x-8,y-7,17,1,'#d68746')
   const arrow=['...x...','..xxx..','.xxxxx.','xxxxxxx','..xxx..','..xxx..','..xxx..']
   p.ctx.save();p.ctx.translate(x,y-11);p.ctx.rotate(d*Math.PI/2);stamp(-3,-3,arrow,{x:'#904337'});p.ctx.restore()
 }
 function treasure(p,x,y){
   const {r,box}=p
   box(x-8,y-11,17,12,'#bf4630');box(x-8,y-12,17,7,'#f75a34');r(x-6,y-11,12,1,'#ffad41')
   for(let u of [-6,4])r(x+u,y-10,2,10,'#ffc137')
   box(x-2,y-7,5,5,'#ffe266');r(x,y-6,1,2,ink)
 }
 function emblem(p,x,y,type){
   const {stamp}=p
   const icons={
     clinic:['.rr...rr.','rwwr.rrrr','rwrnrrrrr','rrnrrrrrr','nnrrrrrrn','.nrrrrrn.','..nrrrn..','...nrn...','....n....'],
     shop:['...yyy...','..y...y..','..y...y..','ggggggggg','gwwgggwgg','ggggggggg','ggggggggg','.ggggggg.','.bbbbbbb.'],
     home:['....g....','...ggg...','..ggggg..','.ggggggg.','ggggggggg','.yyyyyyy.','.yybbbyy.','.yybbbyy.','.yybbbyy.'],
     gym:['....y....','..yyyyy..','yybbbbbby','yybwwwbyy','yybwgwbyy','.ybwwway.','..ybbby..','...yyy...','....y....'],
     star:['....y....','....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.yy...yy.']
   }
   stamp(x-4,y-4,icons[type],{r:'#ff4655',w:white,n:'#ac2747',g:'#0c997f',y:'#ffcb36',b:'#28365b',a:'#44b8ef'})
 }
 function house(p,x,y,type,z){
   const {r,box,line,dot}=p
   const roof=roofs[{clinic:0,star:1,home:3,shop:2,gym:[1,3,0,1,4][z]}[type]]
   const dark='#493043',st='#91604a',wall='#ffdfa7',light='#fff4ca',gym=type==='gym',star=type==='star'
   dot(x,y-2,46,6,'#2b514b54')
   box(x-37,y-39,75,39,wall,dark)
   r(x-36,y-31,72,15,light)
   for(let j=0;j<6;j++)for(let k=0;k<9;k++)r(x-35+k*8+j%2*3,y-25+4*j,3,1,'#f1bf86')
   r(x-36,y-5,73,4,st);r(x-36,y-5,73,1,'#d69666')
   for(let i=-36;i<=36;i+=9)r(x+i,y-4,1,3,dark)
   for(let k of [-1,1]){
     const a=x+k*23
     box(a-7,y-25,15,16,st,dark);r(a-6,y-24,13,14,'#ffc26b');r(a-5,y-23,11,11,'#31527c')
     r(a-5,y-18,11,6,'#49a5cd');r(a-5,y-15,11,3,'#86e4e4')
     line(a-4,y-17,a,y-21,white);line(a+1,y-16,a+4,y-19,'#a3eeff')
     r(a-6,y-19,13,1,'#fff7cf');r(a,y-23,1,11,white)
     box(a-9,y-11,19,4,'#b8673e',dark);r(a-8,y-10,17,1,'#ffcd72')
     for(let i=0;i<3;i++)flower(p,a-5+i*5,y-10,i===1?'#ff7286':'#ffed88')
     for(let u of [34,12]){
       box(x+k*u-2,y-29,5,25,st,dark);r(x+k*u-1,y-28,1,23,'#e28d53')
     }
     r(x+k*34-3,y-8,7,5,'#74463f');r(x+k*34-3,y-7,7,1,'#ffce7f')
   }
   box(x-9,y-27,19,28,st,dark);box(x-7,y-24,15,25,'#693b3e',ink)
   r(x-5,y-21,11,20,'#b4603e');r(x-4,y-20,9,7,'#4f95b2');r(x-4,y-17,9,2,'#8df0ef');r(x,y-21,1,20,'#834539')
   r(x-5,y-13,11,2,'#663c3d');r(x+3,y-10,2,2,'#ffe570')
   box(x-10,y-2,21,5,'#a98c82',dark);r(x-9,y-1,19,1,white)
   r(x-37,y-32,75,5,'#784344');r(x-36,y-27,73,2,'#d99260')
   for(let j=0;j<32;j++){
     const w=star?Math.floor(41*Math.sqrt(1-((j-31)/33)**2)):31+Math.floor(j*.36)
     const b=y-64+j
     r(x-w-1,b,w*2+3,1,dark)
     if(!j)continue
     r(x-w,b,w*2+1,1,roof[[1,4,3,3,3,2,2,1][j%8]])
     for(let i=-w+(j>>3)%2*5+1;i<w-2;i+=10){
       if(j%8>1)r(x+i,b,1,1,roof[2]);if(j%8===2)r(x+i+1,b,5,1,roof[4])
       if(j%8===6)r(x+i+2,b,4,1,roof[3])
     }
     r(x-w,b,2,1,roof[4]);r(x+w-2,b,3,1,roof[1])
   }
   box(x-43,y-33,87,5,roof[0],dark);r(x-42,y-32,85,1,roof[4])
   if(!star){
     box(x-33,y-66,67,6,roof[2],dark);r(x-31,y-65,63,2,roof[4]);r(x-29,y-65,47,1,roof[5])
     box(x-25,y-73,11,17,st,dark);r(x-24,y-72,5,15,'#c98768')
     box(x-27,y-75,15,6,'#ecb48c',dark);r(x-25,y-74,11,2,light)
   }else{
     box(x-13,y-71,27,9,roof[2],dark);box(x-10,y-77,21,9,roof[4],dark)
     r(x-1,y-88,3,13,dark);emblem(p,x,y-86,'star')
     for(let i of [-22,-14,15,23]){line(x+i,y-55,x+i-6*(i<0?-1:1),y-36,roof[4])}
   }
   if(type==='shop'){
     for(let i=0;i<11;i++){let a=x-38+7*i;box(a,y-34,8,10,i%2?'#fffae3':'#42bd9a',dark)}
   }else{
     for(let i=0;i<=18;i++){
       r(x-i,y-48+i,2*i+1,1,light)
       for(let k of [-1,1]){
         r(x+k*i-3,y-51+i,7,4,dark);r(x+k*i-2,y-51+i,5,2,roof[4])
       }
     }
     r(x-20,y-30,41,2,dark)
   }
   dot(x,y-35,9,9,dark);dot(x,y-35,8,8,'#f5a943');dot(x,y-35,7,7,gym||star?'#36476d':white)
   emblem(p,x,y-35,type)
   if(gym||star)for(let k of [-1,1]){
     let a=x+k*42
     box(a-1,y-38,3,39,'#ca7d45');dot(a,y-39,2,2,'#ffdd62')
     box(a-5,y-34,11,23,roof[2]);r(a-4,y-32,9,2,'#ffd764');emblem(p,a,y-23,'star')
   }
 }
 return {ink,white,pen,sheet,rand,land,leaves,tree,flower,ground,pathTile,bush,tall,water,bridge,fence,rock,sign,treasure,house,emblem}
})()
