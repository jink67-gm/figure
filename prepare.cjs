'use strict'
const fs=require('node:fs')
const {randomBytes,createHash}=require('node:crypto')
const digest=s=>createHash('sha256').update(s).digest('hex')
const {apiKey,authDomain,databaseURL,projectId,appId}=require('./firebase.local.json')
if(![apiKey,authDomain,databaseURL,projectId,appId].every(Boolean))throw Error('Missing web configuration')
const file='invites.local.txt'
if(!fs.existsSync(file)){
  const codes=Array.from({length:40},()=>randomBytes(6).toString('hex').toUpperCase())
  fs.writeFileSync(file,codes.join('\r\n'),{flag:'wx',mode:0o600})
}
const codes=fs.readFileSync(file,'utf8').trim().split(/\r?\n/)
if(new Set(codes).size!==40||codes.some(s=>!/^[A-F0-9]{12}$/.test(s)))throw Error('Invalid invites')
fs.writeFileSync('functions/config.local.json',JSON.stringify({
  web:{apiKey,authDomain,databaseURL,projectId,appId},classId:digest(codes.join(':')).slice(0,32),invites:codes.map(digest)
}))
console.log('40 individual classroom passes ready')
