// Small pulse/triangle sequencer with original themes, no samples.
let sound=read('sound',true),music=read('music',true),audioCtx,beat=0,nextBeat=0,song='',master
const tunes={
 town:[[72,76,79,83,81,79,76,74,72,74,76,79,74,71,67,69],[48,45,41,43]],
 trail:[[67,72,74,76,79,76,83,79,81,79,76,72,74,71,69,67],[48,52,41,43]],
 night:[[81,84,88,91,88,86,83,81,79,76,74,72,71,74,76,79],[45,41,48,43]],
 duel:[[76,79,81,88,86,83,84,81,83,79,76,74,71,74,78,83],[45,41,43,40]]
}
function note(midi,t,len,volume,wave='triangle',sink=master){
  if(!midi||!audioCtx)return
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain()
  osc.type=wave;osc.frequency.value=440*2**((midi-69)/12)
  gain.gain.setValueAtTime(.00001,t);gain.gain.linearRampToValueAtTime(volume,t+.011)
  gain.gain.exponentialRampToValueAtTime(.0001,t+len)
  osc.connect(gain);gain.connect(sink);osc.start(t);osc.stop(t+len+.01)
}
function syncTrack(){
  if(!master)return
  master.gain.value=music&&!document.hidden?1:0
  const mode=battle?'duel':s.zone>2?'night':s.zone?'trail':'town'
  if(song!==mode){song=mode;beat=0;nextBeat=audioCtx.currentTime+.04}
}
function unlock(){
  if(!window.AudioContext)return
  if(!audioCtx){
    audioCtx=new AudioContext();master=audioCtx.createGain();master.connect(audioCtx.destination);syncTrack()
  }
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
}
function sequence(){
  if(!music||!audioCtx||document.hidden||audioCtx.state!=='running')return
  const [melody,bass]=tunes[song],dt=song==='duel'?.103:song==='night'?.189:.144
  if(nextBeat<audioCtx.currentTime)nextBeat=audioCtx.currentTime+.02
  while(nextBeat<audioCtx.currentTime+.13){
    const k=beat%32,j=k>>1,root=bass[(beat>>3)%4],n=melody[j]
    if(k%4===0)note(root+(k%8?7:0),nextBeat,dt*3.8,.068)
    if(k%2)note(root+[12,19,24,19][j%4],nextBeat,dt*1.8,.022)
    if(k%2===0&&k!==30)note(n+((beat>>5)%2&&k>=24?12:0),nextBeat,dt*(k===28?4:2.1),.014,'square')
    nextBeat+=dt;beat++
  }
}
function fx(key='click'){
  if(!sound||!audioCtx)return
  const tones={click:[86],open:[67,72,79],select:[76,81],pluck:[84,91],confirmation:[72,76,79],error:[56,50],'power-up':[67,72,76,79,84,88,91],rustle:[62,68,76]}
  ;(tones[key]||tones.click).forEach((n,i)=>note(n,audioCtx.currentTime+i*.081,key==='click'?.09:.29,.061,'triangle',audioCtx.destination))
}
document.addEventListener('pointerdown',unlock)
document.addEventListener('keydown',unlock)
document.addEventListener('visibilitychange',syncTrack)
setInterval(sequence,75)
