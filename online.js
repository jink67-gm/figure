// Only the public HTTPS route belongs in the static site. No teacher credentials.
const endpoint='https://asia-southeast1-figure-f463f.cloudfunctions.net/duelGate'
const sdk='https://www.gstatic.com/firebasejs/13.5.1/firebase-'
let client,latest,failed,unsubscribe,offset=0,pending
export async function available(){
  const r=await fetch(endpoint,{signal:AbortSignal.timeout(10000)})
  return r.ok&&Boolean((await r.json()).databaseURL)
}
async function connect(){
  if(client)return client
  const response=await fetch(endpoint,{signal:AbortSignal.timeout(12000)})
  if(!response.ok)throw Error('configuration unavailable')
  const [app,auth,db]=await Promise.all(['app','auth','database'].map(n=>import(sdk+n+'.js')))
  const instance=app.initializeApp(await response.json())
  const login=auth.getAuth(instance)
  await login.authStateReady()
  const user=login.currentUser||(await auth.signInAnonymously(login)).user
  const store=db.getDatabase(instance)
  db.onValue(db.ref(store,'.info/serverTimeOffset'),s=>offset=s.val()||0)
  client={user,db,store}
  return client
}
async function gate(data){
  const {user}=await connect()
  const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',
    Authorization:'Bearer '+await user.getIdToken()},body:JSON.stringify(data),signal:AbortSignal.timeout(18000)})
  if(!r.ok)throw Error('room unavailable')
  return r.json()
}
export async function leave(session){
  unsubscribe?.()
  await gate({action:'leave',matchId:session.matchId})
}
export async function request(action,extra,session){
  const {user,db,store}=await connect()
  if(!session){
    session=await gate({action,...extra,pass:document.getElementById('classPass')?.value.trim().toUpperCase()})
    if(session.error)return session
    sessionStorage.setItem('cloudRoom',JSON.stringify(session))
  }
  const path='classes/'+session.classId+'/matches/'+session.matchId
  if(!unsubscribe){
    unsubscribe=db.onValue(db.ref(store,path+'/views/'+user.uid),s=>{
      latest=s.val()
      if(!latest)failed=true
    },()=>failed=true)
  }
  if(failed)return {error:'결투방 접근 권한이 만료됐어.'}
  if(!latest)return {session}
  if(!latest.end&&Date.now()+offset>=latest.deadline)return {session,end:'timeout'}
  if(action==='play'||action==='answer'){
    if(extra.key&&latest.key===extra.key&&pending!==extra.key){
      pending=extra.key
      try{await db.set(db.ref(store,path+'/inputs/'+user.uid+'/'+extra.key),extra.move)}
      catch{pending=null;throw Error('submission unavailable')}
    }
  }
  if(pending&&pending===latest.key)return {session,pending:true}
  return {...latest,session}
}
