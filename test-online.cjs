const assert=require('node:assert/strict')
const {gate,apply}=require('./functions/match.cjs')
const digest=v=>require('node:crypto').createHash('sha256').update(v).digest('hex')
const passes=['A','B','C'].map(x=>x.repeat(12))
const cfg={classId:'demoClass1234567',invites:passes.map(digest)}
const c={},uid='studentAAAAAAAAA',uid2='studentBBBBBBBBB',uid3='studentCCCCCCCCC'
const now=Date.now(),create={action:'create',id:0,form:2,pass:passes[0]}
assert(gate(c,uid,{...create,pass:''},cfg,now).error)
const {matchId}=gate(c,uid,create,cfg,now)
assert(gate(c,uid2,create,cfg,now).error)
const r=c.matches[matchId],join={action:'join',code:r.code,id:4,form:0,pass:passes[1]}
assert.equal(gate(c,uid2,join,cfg,now).matchId,matchId)
assert(gate(c,uid3,{...join,pass:passes[2]},cfg,now).error)
assert(!JSON.stringify(r.views).includes('answer'))
assert(!JSON.stringify(r.views).includes('token'))
function play(u,move){
  const k=r.views[u].key
  r.inputs??={}
  r.inputs[u]??={}
  r.inputs[u][k]=move
  assert(apply(r,u,k,now+1))
  assert(!apply(r,u,k,now+2))
}
for(let i=0;i<3;i++){play(uid,0);play(uid2,1)}
assert.equal(r.state,'battle')
play(uid,1)
assert(!r.views[uid2].other.move)
assert.equal(r.views[uid2].me.hp,120)
play(uid2,2)
assert.equal(r.views[uid2].me.hp,120)
for(let i=0;i<4;i++){play(uid,1);play(uid2,0)}
assert.equal(r.state,'finished')
assert.equal(r.views[uid2].me.hp,0)
assert.equal(r.views[uid].me.hp,48)
assert.equal(Object.keys(r.turns).length,0)
console.log('Entry, private views, turn replay and result checks passed')
