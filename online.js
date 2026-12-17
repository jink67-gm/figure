// No admin SDK or deployment. Only public Firebase web configuration is fetched.
const projectId='figure-f463f'
const databaseURL='https://'+projectId+'-default-rtdb.asia-southeast1.firebasedatabase.app'
const sdk='https://www.gstatic.com/firebasejs/13.5.1/firebase-'
let client,latest,failed,pending,subscribed=false,offset=0
export const now=()=>Date.now()+offset
export const ticket=uid=>uid.slice(-6).toUpperCase()
export async function connect(teacher=false){
  if(client)return client
  const response=await fetch(databaseURL+'/setup/apiKey.json',{signal:AbortSignal.timeout(10000),cache:'no-store'})
  if(!response.ok)throw Error('setup')
  const apiKey=await response.json()
  if(typeof apiKey!=='string'||apiKey.length<20)throw Error('setup')
  const [app,auth,db]=await Promise.all(['app','auth','database'].map(n=>import(sdk+n+'.js')))
  const instance=app.initializeApp({projectId,apiKey,databaseURL,authDomain:projectId+'.firebaseapp.com'},teacher?'referee':'player')
  const login=auth.initializeAuth(instance,{persistence:teacher?auth.inMemoryPersistence:auth.browserSessionPersistence})
  const store=db.getDatabase(instance),ref=path=>db.ref(store,path)
  db.onValue(ref('.info/serverTimeOffset'),s=>offset=s.val()||0)
  client={auth,login,db,ref}
  return client
}
async function student(){
  const c=await connect()
  await c.login.authStateReady()
  const user=c.login.currentUser||(await c.auth.signInAnonymously(c.login)).user
  return {...c,uid:user.uid}
}
export async function leave(s){
  const {uid,ref,db}=await student()
  if(uid!==s.uid)return
  const path='rooms/'+s.code
  if(s.matchId)await db.set(ref(path+'/matches/'+s.matchId+'/quit/'+uid),true)
  else await db.remove(ref(path+'/requests/'+uid))
}
export async function request(action,extra,session){
  const {uid,db,ref}=await student()
  if(!session){
    const {code,id,form}=extra
    if(action!=='join'||!/^\d{6}$/.test(code))return {error:'교실 번호를 확인해 줘.'}
    const path='rooms/'+code
    try{
      const seat=(await db.get(ref(path+'/seats/'+uid))).val()
      if(!seat)await db.set(ref(path+'/requests/'+uid),id+17*form)
      session={code,uid,matchId:seat}
      sessionStorage.setItem('sparkRoom',JSON.stringify(session))
    }catch{return {error:'방 번호와 교실 개설 여부를 확인해 줘.'}}
  }
  if(session.uid!==uid||!session.code)return {error:'다시 참가해 줘.'}
  const path='rooms/'+session.code
  const stop=()=>{failed=true}
  if(!subscribed){
    subscribed=true
    const watch=id=>{
      session.matchId=id
      sessionStorage.setItem('sparkRoom',JSON.stringify(session))
      db.onValue(ref(path+'/matches/'+id+'/views/'+uid),s=>{
        latest=s.val()
        if(!latest)stop()
      },stop)
    }
    if(session.matchId)watch(session.matchId)
    else{
      const cancel=db.onValue(ref(path+'/seats/'+uid),s=>{
        if(s.val()){cancel();watch(s.val())}
      },stop)
    }
    db.onValue(ref(path+'/requests/'+uid),()=>{},stop)
  }
  if(failed)return {error:'교실이 닫혔거나 참가 시간이 끝났어.'}
  if(!latest)return {session,ticket:ticket(uid)}
  if(!latest.end&&now()>=latest.deadline)return {session,end:'timeout'}
  if((action==='play'||action==='answer')&&extra.key&&latest.key===extra.key&&pending!==extra.key){
    pending=extra.key
    try{await db.set(ref(path+'/matches/'+session.matchId+'/inputs/'+uid+'/'+extra.key),extra.move)}
    catch{pending=null;throw Error('submission unavailable')}
  }
  if(pending&&pending===latest.key)return {session,pending:true}
  return {...latest,session}
}
