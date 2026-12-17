'use strict'
// One in-memory classroom. No accounts, disk writes or remote services.
const http=require('node:http'), fs=require('node:fs'), os=require('node:os')
const {randomBytes,randomInt}=require('node:crypto')
const {join}=require('node:path')
const privateIP=ip=>/^(?:127\.0\.0\.1|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(ip)
const addresses=()=>Object.values(os.networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&privateIP(x.address)).map(x=>x.address)
const sides=[4,3,5,6,3,4,5,6,0,0,4,4,4,0,5,4,0]
const pointed=id=>[4,5,6,7,9,12,15].includes(id)
const type=id=>(sides[id]?0:2)+Number(pointed(id))
function deck(id){
  const n=sides[id],p=pointed(id)
  const questions=[
    ['밑면은 어떤 모양일까?',n?['','','','삼각형','사각형','오각형','육각형'][n]:'원',['삼각형','사각형','오각형','육각형','원']],
    ['밑면은 몇 개일까?',p?'1개':'2개',['0개','1개','2개','3개']],
    n?['꼭짓점은 몇 개일까?',(p?n+1:n*2)+'개',[n,n+1,n*2,n*3].map(v=>v+'개')]:
      ['옆면을 펼치면 어떤 모양일까?',p?'부채꼴':'직사각형',['삼각형','직사각형','원','부채꼴']]
  ]
  return questions.map(([text,answer,options])=>{
    const opts=options.filter(o=>o!==answer).slice(0,3)
    opts.splice(randomInt(4),0,answer)
    return {text,opts,answer}
  })
}
function startPlayer({id,form},now){
  if(!Number.isInteger(id)||id<0||id>=sides.length||![0,1,2].includes(form))return null
  return {id,form,hp:120,energy:0,step:0,guarded:false,move:null,seen:now,token:randomBytes(24).toString('hex')}
}
function powers(a,b){
  const mod=[1,2,1,.25][(type(b.id)-type(a.id)+4)%4]
  return [18,Math.round(16*mod),0,38]
}
function resolve(r,now){
  const ps=r.players
  const hits=ps.map((a,i)=>{
    const b=ps[1-i]
    return b.move===2?(a.move===0?12:0):powers(a,b)[a.move]
  })
  r.last=ps.map((p,i)=>({move:p.move,hit:hits[i]}))
  ps.forEach((p,i)=>{
    p.hp=Math.max(0,p.hp-hits[1-i])
    p.energy=p.move===3?0:Math.min(4,p.energy+[0,1,2][p.move])
    p.guarded=p.move===2
    p.move=null
  })
  r.round++
  r.changed=now
  if(ps.some(p=>!p.hp)||r.round>30)r.end='score'
}
function createClassroom(){
  const rooms=new Map()
  const read=f=>fs.readFileSync(join(__dirname,f),'utf8')
  const page=read('index.html').replace('<body>','<body data-classroom>')
  const files=new Map([['/',[page,'text/html']]])
  for(const [,f] of page.matchAll(/(?:src|href)="([a-z]+\.(?:js|css))"/g))
    files.set('/'+f,[read(f),f.endsWith('.js')?'text/javascript':'text/css'])
  if(files.has('/game.css'))files.set('/Galmuri11-Bold.woff2',[fs.readFileSync(join(__dirname,'Galmuri11-Bold.woff2')),'font/woff2'])
  function expire(now){
    for(const [code,r] of rooms){
      if(!r.end&&(now-r.changed>120000||r.players.some(p=>now-p.seen>30000)))r.end='timeout'
      if(r.end&&now-(r.endedAt??=now)>60000)rooms.delete(code)
    }
  }
  function handle(q){
    const now=Date.now()
    expire(now)
    let {action,code,token,move}=q,r=rooms.get(code)
    if(action==='create'||action==='join'){
      const p=startPlayer(q,now)
      if(!p)return {error:'도형몬을 다시 골라 줘.'}
      if(action==='create'){
        if(rooms.size>=300)return {error:'교실이 가득 찼어. 잠시 후 다시 시도해 줘.'}
        do{code=String(randomInt(1000,10000))}while(rooms.has(code))
        r={players:[],round:1,changed:now}
        rooms.set(code,r)
      }else if(!r||r.end||r.players.length!==1)return {error:'빈자리가 없어. 방 번호를 확인해 줘.'}
      token=p.token
      r.players.push(p)
      r.changed=now
      if(r.players.length===2)r.players.forEach((a,i)=>a.quiz=deck(r.players[1-i].id))
    }
    const i=r?.players.findIndex(p=>p.token===token)
    if(i!==0&&i!==1)return {error:'방이 닫혔어. 새 방을 만들어 줘.'}
    const a=r.players[i],b=r.players[1-i]
    a.seen=now
    if(!r.end){
      if(action==='leave')r.end='leave'
      if(b&&action==='answer'&&a.step<3&&q.step===a.step&&[0,1,2,3].includes(move)){
        const x=a.quiz[a.step++]
        a.correct=x.opts[move]===x.answer
        a.solution=x.answer
        if(a.correct)a.energy++
        r.changed=now
      }
      if(b&&action==='play'&&a.step===3&&b.step===3&&q.round===r.round&&a.move===null&&
        [0,1,2,3].includes(move)&&!(move===2&&a.guarded)&&!(move===3&&a.energy<4)){
        a.move=move
        if(b.move!==null)resolve(r,now)
      }
    }
    const view=({id,form,hp,energy,guarded,step})=>({id,form,hp,energy,guarded,step})
    const x=a.quiz?.[a.step]
    return {code,token,me:view(a),other:b&&view(b),round:r.round,waiting:a.move!==null,
      correct:a.correct,solution:a.solution,question:x&&{text:x.text,opts:x.opts},powers:b&&powers(a,b),
      last:r.last&&[r.last[i],r.last[1-i]],end:r.end}
  }
  const hosts=new Set([...addresses(),'127.0.0.1','localhost'])
  const server=http.createServer(async(req,res)=>{
    const host=req.headers.host||''
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Frame-Options','DENY')
    const send=(status,body='',type='text/plain')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});res.end(body)}
    if(!privateIP(req.socket.remoteAddress)||!hosts.has(host.split(':')[0]))return send(403)
    if(req.method==='GET'&&files.has(req.url))return send(200,...files.get(req.url))
    if(req.url!=='/duel'||req.method!=='POST')return send(404)
    if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403)
    try{
      let body=''
      for await(const part of req){body+=part;if(body.length>1024)return send(413)}
      send(200,JSON.stringify(handle(JSON.parse(body))),'application/json')
    }catch{send(400)}
  })
  const timer=setInterval(()=>expire(Date.now()),10000)
  server.on('close',()=>clearInterval(timer))
  timer.unref()
  return server
}
module.exports={createClassroom}
if(require.main===module){
  const ips=addresses().filter(ip=>ip!=='127.0.0.1')
  if(!ips.length)console.log('교실 와이파이에 연결한 뒤 다시 실행하세요.')
  else createClassroom().on('error',e=>console.error('교실 열기 실패',e.code)).listen(8765,'0.0.0.0',()=>{
    console.log('도형몬  |  우리 반 결투\n학생들에게 와이파이 주소를 알려 주세요.')
    for(const ip of ips)console.log('  http://'+ip+':8765/')
    console.log('수업이 끝나면 이 창을 닫으세요.')
  })
}
