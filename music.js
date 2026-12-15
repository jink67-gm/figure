// Original chip scores. One row per bar, eight pulses per row.
// First digit is the chord root. 1..7 are scale degrees, 8..c continue up.
// A dash ties the previous note and a dot leaves a rest.
let sound=read('sound',true),music=read('music',true),audioCtx,master,song='',beat=0,nextBeat=0
let musicLevel=Number(read('musicLevel',65)),band,noise,waves
function score(title,bpm,key,minor,style,bars){
  return {title,bpm,key,minor,style,bars:bars.split(' ')}
}
const tunes={
 town:score('우체통 옆 첫걸음',106,62,false,'hop',
  '13-5.8--7 65--3.23- 46-54.31- 52---.125 13-5.8-9- 6a--8.65- 26-42-456 57---.5-7 48--a986- 37-5.3--- 69-8.6-5- 24---.234 45-6.8-a- 39--8753- 52-4.7-9- 18----.12'),
 meadow:score('풀잎을 넘어서',126,60,false,'skip',
  '15.335-68 59-7.5-23 46.446-58 35---3.23 65.568-9a 48-6.4.68 29-864-32 55--.2-34 1a-98.5-8 39-75.3-5 48-65.4-6 52--.5-67 6a.889-a8 26-42.4-6 57-59.7-2 18---.3-4'),
 ridge:score('붉은 바위 고개',114,62,true,'march',
  '11-5.5534 35--.3-21 62-3.6-53 74--.2-34 15-8.8854 63-16--.3 45-4.2-34 15---.321 38.5.3-58 79-7.4-57 6a-8.6-53 45-4.1-34 18-558-9a 69-86.5-3 74-2.4742 11---.3-4'),
 lake:score('물결에 잠든 달',78,65,false,'glass',
  '43--.5-68 39---.753 68--.3-2- 2.4-6---- 45--.6-58 39--.735- 24---.2-4 55----... 6a--.8-56 48---.645 32--.3-57 69--8.65- 24--.2-46 53---.27- 18--.5-32 11----...'),
 peak:score('수정 별자리',92,63,true,'glass',
  '18---.58a 6c--a8-65 74-7.9--8 35---.3-5 48-64.1-4 19--8.535 67-86--.5 74---.2-4 38-5.a--8 79-7.b--9 6a--865-3 41---.4-6 18-9a.5-8 6c--a8-65 74.7.9-74 18----...'),
 cave:score('메아리 동굴',82,60,true,'hush',
  '11--.5... 6.3--.6-5 41---..42 5.5--.... 18...5.32 63--.1... 74--.7-42 11----...'),
 quiz:score('도형 연구 노트',96,60,false,'hush',
  '13-5..2-3 6.5--.6-8 46--.4.31 52----... 13-5..8-9 37-5..3-5 46--54-32 55---..12 68--.5.68 39---7.53 24--.2-1- 5.5---.23 46--.8-65 33--.5-32 24.2.4-65 52----...'),
 duel:score('풀숲의 도전자',138,62,true,'rush',
  '15.15.858 79-74.2-4 68.36.865 74-27.454 15.15.859 3a-85.3-5 46-418-64 75-4.2-34 18-58.9a8 6c-a8.6-5 79-79.874 35-3.1-35 48.68.a86 65-36.8-6 74.24.757 18--.5-34'),
 gym:score('배지를 걸고',146,64,true,'rush',
  '11.158.58 6a-86.356 74.479.79 38-5.3235 48-4.6-8a 6c-a8.6-5 79.749.74 15-3.1-35 1a.85.a85 7b.97.b97 6c-a8.658 49-86.4-6 38.58.ac8 79-74.2-4 6a.68.653 55---.235'),
 final:score('별빛 리그의 왕관',154,60,true,'rush',
  '18-885.35 69-a8.6-8 7b-997.47 3a-85.3-5 4b-86.468 1c-a8.5-3 74.279.74 15--.3-58 6a-6.acba 7b-7.b987 1c-85.a85 39-85.3-5 48.468.a8 6c.8ac.86 79.74.579 18---.535')
}
function currentTheme(){
  if(battle)return !battle.live?'quiz':battle.n===4&&battle.gym?'final':battle.gym||battle.kind==='cave'?'gym':'duel'
  return s.room==='cave'?'cave':['town','meadow','ridge','lake','peak'][s.zone]
}
function pitch(track,degree){
  const steps=track.minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]
  const d=degree-1
  return track.key+steps[d%7]+12*Math.floor(d/7)
}
function instruments(){
  const c=audioCtx
  waves={}
  for(const [name,h] of Object.entries({reed:[0,1,.14,.29,.04,.13,0,.05],bell:[0,1,.17,0,.12,0,.02],pulse:[0,1,.42,.22,0,.14,.08,0,.04]})){
    waves[name]=c.createPeriodicWave(new Float32Array(h.length),new Float32Array(h))
  }
  noise=c.createBuffer(1,Math.ceil(c.sampleRate*.16),c.sampleRate)
  const data=noise.getChannelData(0)
  let seed=153
  for(let i=0;i<data.length;i++){seed=seed*16807%2147483647;data[i]=seed/1073741824-1}
}
function note(midi,t,len,volume,wave='triangle',sink=band){
  if(!midi||!audioCtx||!sink)return
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain()
  if(waves[wave])osc.setPeriodicWave(waves[wave])
  else osc.type=wave
  osc.frequency.value=440*2**((midi-69)/12)
  const g=gain.gain
  g.setValueAtTime(0,t);g.linearRampToValueAtTime(volume,t+.008)
  g.exponentialRampToValueAtTime(volume*(wave==='bell'?.07:.42),t+len*.75)
  g.exponentialRampToValueAtTime(.0001,t+len)
  osc.connect(gain);gain.connect(sink);osc.start(t);osc.stop(t+len+.01)
}
function drum(kind,t,vol){
  const c=audioCtx,g=c.createGain(),kick=kind==='kick',snare=kind==='snare'
  const dur=kick?.145:snare?.12:.045
  let node
  if(kick){
    node=c.createOscillator()
    node.frequency.setValueAtTime(148,t);node.frequency.exponentialRampToValueAtTime(48,t+.09)
    node.connect(g)
  }else{
    node=c.createBufferSource();node.buffer=noise
    const filter=c.createBiquadFilter()
    filter.type=snare?'bandpass':'highpass';filter.frequency.value=snare?1850:6200
    node.connect(filter);filter.connect(g)
  }
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  g.connect(band);node.start(t);node.stop(t+dur)
}
function pulse(track,index,t){
  const {style,bars}=track,dt=30/track.bpm
  const bar=Math.floor(index/8)%bars.length,k=index%8,row=bars[bar],root=+row[0]
  const second=Math.floor(index/(bars.length*8))%2,part=bar>=bars.length/2
  const rush=style==='rush',soft=style==='hush'||style==='glass'
  const degree=parseInt(row[k+1],16)
  if(degree){
    let span=1
    while(row[k+1+span]==='-')span++
    const n=pitch(track,degree)
    note(n,t,dt*span*(soft?1.19:.95),soft?.103:.087,soft?'bell':rush?'pulse':'reed')
    if(soft||span>1)note(n,t+dt*1.5,dt*span*.77,.019,'bell')
    if((part||second)&&span>=2)note(n-12,t,dt*span*.94,.038,'triangle')
  }
  const bass=pitch(track,root)-24
  const pattern={hop:'0...4...',skip:'0..404..',march:'0.0.4.0.',glass:'0...4...',hush:'0.......',rush:'0.704.07'}[style]
  if(pattern[k]!=='.')note(bass+({0:0,4:7,7:12}[pattern[k]]),t,dt*(soft?4:rush?1.16:1.85),.126,'triangle')
  const arp=soft?'0.2.4.72':rush?'02472424':'..2..4.2'
  if(arp[k]!=='.'&&!(style==='hush'&&k===7)){
    const d=root+Number(arp[k])
    note(pitch(track,d)-12,t,dt*(soft?2.5:1.2),soft?.042:.035,second?'reed':'triangle')
  }
  if((part||second)&&k===0){
    for(let j of [0,2,4])note(pitch(track,root+j)-12,t,dt*6,.018,'sine')
  }
  if(soft)return
  if(k===0||k===4||(rush&&k===3))drum('kick',t,rush?.135:.085)
  if(k===2||k===6)drum('snare',t,rush?.067:.039)
  if(k%2)drum('hat',t,rush?.027:.016)
  if(rush&&k===7&&bar%4===3)drum('snare',t+dt/2,.047)
}
function volume(){
  if(!master)return
  const t=audioCtx.currentTime
  master.gain.setTargetAtTime(music&&!document.hidden?musicLevel/100:0,t,.022)
}
function syncTrack(){
  if(!master)return
  const mode=currentTheme()
  volume()
  if(song===mode)return
  const t=audioCtx.currentTime
  if(band){
    const old=band
    old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.07)
    setTimeout(()=>old.disconnect(),600)
  }
  band=audioCtx.createGain();band.connect(master)
  band.gain.setValueAtTime(0,t);band.gain.linearRampToValueAtTime(1,t+.24)
  song=mode;beat=0;nextBeat=t+.035
  sequence()
}
function unlock(){
  if(!window.AudioContext)return
  if(!audioCtx){
    audioCtx=new AudioContext();master=audioCtx.createGain();master.gain.value=0
    master.connect(audioCtx.destination);instruments();syncTrack()
  }
  if(audioCtx.state==='suspended'||audioCtx.state==='interrupted')audioCtx.resume().catch(()=>{})
}
function sequence(){
  if(!music||!audioCtx||document.hidden||audioCtx.state!=='running'||!musicLevel)return
  const track=tunes[song],now=audioCtx.currentTime
  if(nextBeat<now)nextBeat=now+.015
  while(nextBeat<now+.19){
    pulse(track,beat++,nextBeat)
    nextBeat+=30/track.bpm
  }
}
function setMusicLevel(input){
  musicLevel=+input.value;save('musicLevel',musicLevel)
  $('musicValue').textContent=musicLevel+'%'
  volume()
}
function fx(key='click'){
  if(!sound||!audioCtx)return
  const tones={click:[86],open:[67,72,79],select:[76,81],pluck:[84,91],confirmation:[72,76,79],error:[56,50],'power-up':[67,72,76,79,84,88,91],rustle:[62,68,76]}
  ;(tones[key]||tones.click).forEach((n,i)=>note(n,audioCtx.currentTime+i*.081,key==='click'?.09:.29,.061,'triangle',audioCtx.destination))
}
document.addEventListener('pointerdown',unlock)
document.addEventListener('keydown',unlock)
document.addEventListener('visibilitychange',syncTrack)
document.addEventListener('click',unlock)
setInterval(sequence,60)
