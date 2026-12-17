'use strict'
const {randomBytes,randomInt,createHash}=require('node:crypto')
const key=()=>randomBytes(16).toString('hex')
const clean=x=>JSON.parse(JSON.stringify(x))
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
  return {id,form,hp:120,energy:0,step:0,guarded:false,move:null,seen:now}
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

function publish(r,now){
  const ps=r.players
  const view=({id,form,hp,energy,guarded,step})=>({id,form,hp,energy,guarded,step})
  r.state=r.end?'finished':ps.length===2&&ps.every(p=>p.step===3)?'battle':'quiz'
  r.views={}
  r.turns=r.turns||{}
  for(const [i,a] of ps.entries()){
    const b=ps[1-i],uid=a.uid,x=a.quiz?.[a.step]
    const ready=!r.end&&b&&(x||r.state==='battle'&&a.move==null)
    if(!ready)delete r.turns[uid]
    else if(!r.turns[uid])r.turns[uid]={key:key(),deadline:Math.min(now+120000,r.expiresAt)}
    r.views[uid]=clean({code:r.code,me:view(a),other:b&&view(b),round:r.round,waiting:a.move!=null,
      correct:a.correct,solution:a.solution,question:x&&{text:x.text,opts:x.opts},powers:b&&powers(a,b),
      last:r.last&&[r.last[i],r.last[1-i]],end:r.end,key:r.turns[uid]?.key,
      deadline:Math.min(r.changed+120000,r.expiresAt,...Object.values(r.turns).map(t=>t.deadline))})
  }
  return r
}
function apply(r,uid,k,now){
  const t=r?.turns?.[uid]
  if(!t||r.end||t.key!==k||t.deadline<=now||r.expiresAt<=now)return false
  const a=r.players.find(p=>p.uid===uid),move=r.inputs?.[uid]?.[k]
  if(!a||![0,1,2,3].includes(move))return false
  delete r.turns[uid]
  if(a.step<3){
    const x=a.quiz[a.step++]
    a.correct=x.opts[move]===x.answer
    a.solution=x.answer
    if(a.correct)a.energy++
  }else if(r.state==='battle'&&a.move==null&&!(move===2&&a.guarded)&&!(move===3&&a.energy<4)){
    a.move=move
    if(r.players.every(p=>p.move!=null))resolve(r,now)
  }
  r.changed=now
  publish(r,now)
  return true
}
function gate(c,uid,q,config,now){
  const {action,code}=q
  const err=error=>({error})
  c.members??={}
  c.matches??={}
  const m=c.members[uid]
  if(!m){
    if(typeof q.pass!=='string'||!/^[A-F0-9]{12}$/.test(q.pass))return err('처음에는 개인 초대 코드를 입력해 줘.')
    const index=config.invites.indexOf(createHash('sha256').update(q.pass).digest('hex'))
    if(index<0||Object.values(c.members).some(p=>p.index===index))return err('초대 코드를 확인해 줘.')
    c.members[uid]={index,until:now+3600000}
  }
  const member=c.members[uid]
  if(member.next>now)return err('잠시 뒤 다시 시도해 줘.')
  for(const [id,r] of Object.entries(c.matches)){
    if(r.expiresAt<=now){delete c.matches[id];continue}
    if(!r.end&&Object.values(r.views).some(v=>v.deadline<=now)){r.end='timeout';publish(r,now)}
  }
  const current=c.matches[member.active]
  if(action==='leave'){
    if(current&&!current.end&&q.matchId===member.active){
      current.end='leave'
      publish(current,now)
    }
    return {left:true}
  }
  member.next=now+1500
  member.until=now+3600000
  const result=()=>({classId:config.classId,matchId:member.active})
  if(current&&!current.end)return result()
  const p=startPlayer(q,now)
  if(!p)return err('도형몬을 다시 선택해 줘.')
  p.uid=uid
  const rooms=Object.entries(c.matches)
  if(action==='create'){
    if(rooms.length>=200)return err('교실이 가득 찼어.')
    let number
    do{number=String(randomInt(1000,10000))}while(rooms.some(([,r])=>r.code===number))
    member.active=key()
    c.matches[member.active]=publish({players:[p],p1:uid,code:number,round:1,changed:now,expiresAt:now+1800000},now)
  }else if(action==='join'){
    const pair=rooms.find(([,r])=>r.code===code&&!r.end&&!r.p2&&r.p1!==uid)
    if(!pair)return err('빈자리가 없어. 방 번호를 확인해 줘.')
    const [id,r]=pair
    member.active=id
    r.p2=uid
    r.players.push(p)
    r.players.forEach((a,i)=>a.quiz=deck(r.players[1-i].id))
    r.changed=now
    publish(r,now)
  }else return err('요청을 확인해 줘.')
  return result()
}
module.exports={gate,apply}
