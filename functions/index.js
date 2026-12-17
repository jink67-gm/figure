'use strict'
const {onRequest}=require('firebase-functions/v2/https')
const {onValueCreated}=require('firebase-functions/v2/database')
const {initializeApp}=require('firebase-admin/app')
const {getAuth}=require('firebase-admin/auth')
const {getDatabase}=require('firebase-admin/database')
const config=require('./config.local.json')
const {gate,apply}=require('./match.cjs')
const region='asia-southeast1'
initializeApp({databaseURL:config.web.databaseURL})
const root=getDatabase().ref('classes/'+config.classId)
exports.duelGate=onRequest({region,maxInstances:3,cors:['https://jink67-gm.github.io']},async(req,res)=>{
  res.set('Cache-Control','no-store')
  if(req.method==='GET')return res.json(config.web)
  if(req.method!=='POST'||!req.is('application/json')||!req.body||req.rawBody.length>1024)return res.sendStatus(400)
  let uid
  try{
    const claims=await getAuth().verifyIdToken((req.get('authorization')||'').replace(/^Bearer /,''))
    uid=claims.uid
    if(!/^[a-zA-Z0-9_-]{16,128}$/.test(uid)||claims.firebase.sign_in_provider!=='anonymous')return res.sendStatus(403)
  }catch{return res.sendStatus(401)}
  if(!['create','join','leave'].includes(req.body.action))return res.sendStatus(400)
  let result
  await root.transaction(c=>{
    c=c||{}
    result=gate(c,uid,req.body,config,Date.now())
    return c
  })
  res.json(result)
})
exports.duelMove=onValueCreated({region,maxInstances:4,retry:true,
  ref:'/classes/{classId}/matches/{matchId}/inputs/{uid}/{step}'},async event=>{
  const {classId,matchId,uid,step}=event.params
  if(classId!==config.classId)return
  const ref=root.child('matches/'+matchId)
  await ref.transaction(r=>{
    if(!r)return null
    if(apply(r,uid,step,Date.now()))return r
    // A cached pre-event snapshot must be checked against the server.
    return r
  })
})
