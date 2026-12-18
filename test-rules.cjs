// Local emulator only. Never use production credentials or a real project.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const project='demo-figure'
const origin='http://127.0.0.1:56341/'
const cls='123456', match='match_1234567890', step='step_12345678901'
const c='rooms/'+cls, m=c+'/matches/'+match
const path=(user='alice',key=step)=>m+'/inputs/'+user+'/'+key
const now=Date.now(),future=now+600000
const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
function jwt(uid){
  const t=Math.floor(now/1000)
  return encode({alg:'none',typ:'JWT'})+'.'+encode({sub:uid,user_id:uid,iat:t,exp:t+3600,auth_time:t,aud:project,iss:'https://securetoken.google.com/'+project,firebase:{sign_in_provider:uid==='fake'?'password':'anonymous',identities:{}}})+'.'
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
  const proof='a'.repeat(64),creds={proof,code:cls,at:{'.sv':'timestamp'}}
  await setup('setup',{teacherProof:proof,apiKey:'fake'})
  await read('setup/teacherProof','teacher')
  await deny('setup/teacherProof',proof,'teacher')
  await read(c,'teacher')
  await deny('rooms',{test:true},'teacher')
  await deny('staff/teacher',creds,'alice')
  await deny('staff/teacher',{...creds,proof:'b'.repeat(64)},'teacher')
  await deny('staff/teacher',{proof,at:future},'teacher')
  await deny('staff/teacher',{...creds,extra:true},'teacher')
  await deny('staff/fake',creds,'fake')
  await check(200,'teacher','PUT','staff/teacher',creds)
  await read('staff/teacher','teacher')
  await read('staff/teacher','alice')
  await deny('staff/teacher/at',{'.sv':'timestamp'},'teacher')
  await deny('staff/teacher',null,'alice')
  await read(c,'teacher',200)
  await setup('setup/teacherProof','b'.repeat(64))
  await read(c,'teacher')
  await setup('setup/teacherProof',proof)
  await setup('staff/teacher/at',now-7600000)
  await read(c,'teacher')
  await check(200,'teacher','DELETE','staff/teacher')
  await check(200,'teacher','PUT','staff/teacher',creds)
  await read('setup/apiKey',null,200)
  await read('setup')
  await deny('setup/teacherUid','alice')
  await deny('rooms',{x:true},'fake')
  await check(200,'teacher','PUT',c,{owner:'teacher',until:future})
  await read(c,'teacher',200)
  await read('rooms','teacher')
  await read('rooms','fake')
  await check(200,'second','PUT','staff/second',creds)
  await read(c,'second')
  await deny(c,null,'second')
  await deny(c,{owner:'second',until:future},'second')
  await deny(c+'/owner','second','teacher')
  await deny('rooms/333333',{owner:'teacher',until:future},'teacher')
  await check(200,'second','DELETE','staff/second')
  await check(200,'second','PUT','staff/second',{...creds,code:'333333'})
  await check(200,'second','PUT','rooms/333333',{owner:'second',until:future})
  await read('rooms/333333','teacher')
  await deny('rooms/333333',null,'teacher')
  await check(200,'second','DELETE','rooms/333333')
  const req=c+'/requests/alice'
  await deny(req,1,'bob')
  for(const v of [-1,51,1.5,'1',true,{uid:'x'}])await deny(req,v)
  await check(200,'alice','PUT',req,0)
  await deny(req,1)
  await read(req,'bob')
  await check(200,'alice','DELETE',req)
  await check(200,'teacher','PUT',c,{owner:'teacher',until:future,seats:{alice:match,bob:match},matches:{[match]:room}})
  await deny(c+'/seats/alice',match)
  await deny(req,2)
  await read(c+'/seats/alice','alice',200)
  await read(c+'/seats/alice','bob')
  await deny(m+'/quit/bob',true)
  await check(200,'alice','PUT',m+'/quit/alice',true)
  await deny(m+'/quit/alice',null)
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
  for(const p of [c+'/until',m+'/p2',m+'/state',m+'/secret/answer',m+'/turns/alice/key',view+'/hp',view+'/winner',path('alice','wrong_1234567890')])await deny(p,1)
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
  for(const [field,invalid,valid] of [[m+'/state','finished','battle'],[m+'/turns/alice/deadline',now-1000,future],[m+'/expiresAt',now-1000,future],[c+'/until',null,future],[c+'/until',now-1000,future],[m+'/p1','outsider','alice']]){
    await setup(field,invalid)
    await deny(p,1)
    if(field===m+'/state')await read(view,'alice',200)
    else if(!field.includes('deadline'))await read(view)
    await setup(field,valid)
  }
  await check(200,'alice','PUT',p,2)
  await setup(c,null)
  await check(200,'teacher','DELETE','staff/teacher')
  await read(c,'teacher')
  console.log(count+' security checks passed')
}
main().catch(e=>{console.error(e);process.exitCode=1})
