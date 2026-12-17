// Local emulator only. Never use production credentials or a real project.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const project='demo-figure'
const origin='http://127.0.0.1:56341/'
const cls='class_1234567890', match='match_1234567890', step='step_12345678901'
const c='classes/'+cls, m=c+'/matches/'+match
const path=(user='alice',key=step)=>m+'/inputs/'+user+'/'+key
const now=Date.now(),future=now+600000
const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
function jwt(uid){
  const t=Math.floor(now/1000)
  return encode({alg:'none',typ:'JWT'})+'.'+encode({sub:uid,user_id:uid,iat:t,exp:t+3600,auth_time:t,aud:project,iss:'https://securetoken.google.com/'+project,firebase:{sign_in_provider:'anonymous',identities:{}}})+'.'
}
let count=0
async function check(expected,user,method,p,value){
  const url=origin+p+'.json?ns='+project+(user&&user!=='admin'?'&auth='+jwt(user):'')
  const headers={'Content-Type':'application/json'}
  if(user==='admin')headers.Authorization='Bearer owner'
  const res=await fetch(url,{method,headers,body:JSON.stringify(value),redirect:'error'})
  const msg=await res.text()
  assert.equal(res.status,expected,user+' '+method+' '+p+' '+msg.slice(0,400))
  if(user!=='admin')count++
  return msg
}
const setup=(p,v)=>check(200,'admin','PUT',p,v)
const deny=(p,v,u='alice')=>check(401,u,'PUT',p,v)
const read=(p,u='alice',status=401)=>check(status,u,'GET',p)
async function main(){
  await setup('.settings/rules',JSON.parse(fs.readFileSync(__dirname+'/database.rules.json')))
  const meta={key:step,deadline:future}
  const room={p1:'alice',p2:'bob',expiresAt:future,state:'quiz',turns:{alice:meta,bob:meta},views:{alice:{hp:120},bob:{hp:120}},secret:{answer:3}}
  await setup(c,{members:{alice:{until:future},bob:{until:future},other:{until:future}},matches:{[match]:room}})
  const view=m+'/views/alice'
  assert.deepEqual(JSON.parse(await read(view,'alice',200)),{hp:120})
  for(const p of ['',c,c+'/members',m,m+'/secret',m+'/turns/alice',m+'/views',m+'/views/bob',path()])await read(p)
  for(const user of [null,'bob','other','outsider']){
    await read(view,user)
    await deny(path(),1,user)
  }
  for(const user of ['other','outsider']){
    await deny(path(user),0,user)
    await read(m+'/views/'+user,user)
  }
  for(const p of [c+'/members/alice/until',m+'/p2',m+'/state',m+'/secret/answer',m+'/turns/alice/key',view+'/hp',view+'/winner',path('alice','wrong_1234567890')])await deny(p,1)
  for(const v of [-1,4,1.5,'1',true,{choice:1},[1],{'.value':1,'.priority':5},null])await deny(path(),v)
  await check(401,'alice','PATCH',m,{['inputs/alice/'+step]:2,'views/alice/hp':999})
  await check(200,'alice','PUT',path(),0)
  await read(path(),'bob')
  await read(path())
  await deny(path(),2)
  await check(401,'alice','DELETE',path())
  await check(200,'bob','PUT',path('bob'),3)
  await setup(m+'/state','battle')
  const next='next_12345678901',p=path('alice',next)
  await setup(m+'/turns/alice',{key:next,deadline:future})
  for(const [field,invalid,valid] of [[m+'/state','finished','battle'],[m+'/turns/alice/deadline',now-1000,future],[m+'/expiresAt',now-1000,future],[c+'/members/alice/until',null,future],[c+'/members/alice/until',now-1000,future],[m+'/p1','outsider','alice']]){
    await setup(field,invalid)
    await deny(p,1)
    if(field===m+'/state')await read(view,'alice',200)
    else if(!field.includes('deadline'))await read(view)
    await setup(field,valid)
  }
  await check(200,'alice','PUT',p,2)
  console.log(count+' security checks passed')
}
main().catch(e=>{console.error(e);process.exitCode=1})
