const assert=require('node:assert/strict')
;(async()=>{
  const {pair,judge,due}=await import('./referee.mjs')
  const now=Date.now(),r=pair('123456',[['first',0],['second',4]],now,now+7200000)
  assert(!JSON.stringify(r.views).includes('answer'))
  function play(uid,move){
    const k=r.views[uid].key
    r.inputs??={}
    r.inputs[uid]??={}
    r.inputs[uid][k]=move
    assert(due(r,now))
    assert(judge(r,now))
    assert(!judge(r,now))
  }
  for(let i=0;i<3;i++){play('first',0);play('second',1)}
  assert.equal(r.state,'battle')
  play('first',1)
  assert(!('move' in r.views.second.other))
  assert.equal(r.views.second.me.hp,120)
  play('second',2)
  assert.equal(r.views.second.me.hp,120)
  for(let i=0;i<4;i++){play('first',1);play('second',0)}
  assert.equal(r.state,'finished')
  assert.equal(r.views.second.me.hp,0)
  assert.equal(r.views.first.me.hp,48)
  assert.equal(Object.keys(r.turns).length,0)
  const timed=pair('123456',[['first',16],['second',8]],now,now+7200000)
  assert.equal(judge(timed,now+120001).end,'timeout')
  console.log('Teacher judgement checks passed')
})()
