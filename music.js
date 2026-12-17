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
    effectsBus=audioCtx.createGain();effectsBus.gain.value=0;effectsBus.connect(audioCtx.destination)
    effectsVolume();master.connect(audioCtx.destination);instruments();syncTrack()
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
// Sound effects share the audio clock, but have a separate gain control.
let soundLevel=Number(read('soundLevel',75)),effectsBus,lastEffect=-1
function effectsVolume(){
  if(effectsBus)effectsBus.gain.setTargetAtTime(sound&&!document.hidden?soundLevel/100:0,audioCtx.currentTime,.009)
}
function toggleEffects(){
  sound=!sound;save('sound',sound);effectsVolume()
}
function setSoundLevel(input){
  soundLevel=+input.value;save('soundLevel',soundLevel)
  $('soundValue').textContent=soundLevel+'%'
  effectsVolume()
}
function stepSound(tile,foot){
  const surface=tile==='tall'||tile==='flowers'||tile==='lawn'?'grass':
    tile==='bridge'||tile==='bridgeV'||tile==='floor'&&s.room!=='cave'?'wood':
    tile==='stairs'||s.room==='cave'?'stone':'dirt'
  fx(surface,foot)
}
const chimes={
  click:[.04,83],select:[.06,72,79],open:[.078,64,71,76],
  correct:[.074,76,83,88],miss:[.115,62,57],
  heal:[.075,67,72,76,79,84],buy:[.066,83,90,0,95],
  loot:[.075,60,67,72,76,0,84],start:[.065,55,62,67,74],
  caught:[.08,72,79,76,0,84],win:[.088,67,72,76,0,79],
  level:[.07,72,74,76,79,84],evolve:[.075,60,64,67,72,76,79,0,84,88],
  badge:[.095,67,72,76,79,0,76,79,84],champion:[.092,60,67,72,0,76,79,84,0,81,83,84,91],
  faint:[.095,64,60,55,48],swap:[.05,64,71,79],guard:[.052,69,76,81,88]
}
function fx(key='click',id=0,delay=0){
  if(!sound||!soundLevel||!effectsBus||document.hidden)return
  const c=audioCtx,t=c.currentTime+.003+delay
  if(key==='click'&&c.currentTime-lastEffect<.055)return
  lastEffect=c.currentTime
  const beep=(at,pitch,len,level=.102,wave='reed')=>note(pitch,t+at,len,level,wave,effectsBus)
  function shape(node,start,dur,level){
    const g=c.createGain()
    g.gain.setValueAtTime(0,start)
    g.gain.linearRampToValueAtTime(level,start+.005)
    g.gain.exponentialRampToValueAtTime(.0001,start+dur)
    node.connect(g);g.connect(effectsBus)
  }
  function sweep(at,a,b,dur,level=.15,wave='triangle'){
    const o=c.createOscillator(),start=t+at
    o.type=wave;o.frequency.setValueAtTime(a,start)
    o.frequency.exponentialRampToValueAtTime(b,start+dur)
    shape(o,start,dur,level);o.start(start);o.stop(start+dur+.005)
  }
  function hiss(at,a,b,dur,level=.14){
    const start=t+at,n=c.createBufferSource(),f=c.createBiquadFilter()
    n.buffer=noise;n.loop=true;f.type='bandpass';f.Q.value=.84
    f.frequency.setValueAtTime(a,start);f.frequency.exponentialRampToValueAtTime(b,start+dur)
    n.connect(f);shape(f,start,dur,level);n.start(start);n.stop(start+dur+.005)
  }
  function punch(at,strength=1){
    sweep(at,225,48,.195,.27*strength);hiss(at,2700,340,.135,.23*strength)
  }
  if(chimes[key]){
    const [dt,...line]=chimes[key]
    line.forEach((p,i)=>{
      if(!p)return
      const end=i===line.length-1
      const len=key==='click'?.085:end?.32:dt*1.65
      beep(dt*i,p,len,key==='click'?.065:.103,key==='miss'?'triangle':'reed')
      if(end&&line.length>3)beep(dt*i,p-12,.43,.09,'triangle')
    })
    if(key==='evolve')sweep(0,260,1900,.61,.095)
    if(key==='guard')sweep(0,315,1440,.34,.13,'sine')
    return
  }
  const alt=id?1.12:1
  switch(key){
    case 'dirt':hiss(0,830*alt,240,.081,.072);sweep(0,142*alt,69,.062,.055);break
    case 'grass':hiss(0,3200*alt,750,.112,.066);hiss(.04,1150,2200,.073,.035);break
    case 'stone':hiss(0,2300,880,.057,.088);sweep(0,420*alt,182,.055,.058);break
    case 'wood':sweep(0,300*alt,160,.096,.076);hiss(0,1080,520,.045,.058);break
    case 'door':sweep(0,205,430,.153,.12);hiss(.13,1480,420,.086);sweep(.135,177,70,.108);break
    case 'rustle':hiss(0,4300,690,.196);hiss(.075,1400,3700,.132);break
    case 'cry':{
      const f=[435,605,703,312,365,540,718,273,388,650,182,514,259,810,920,467,612][id]
      sweep(0,f,f*(id%2?1.65:.73),.142,.11)
      sweep(.118,f*1.32,f*(id%3?.61:1.85),.218,.103)
      beep(.12,62+id,.15,.05,'pulse');break
    }
    case 'drink':for(let j=0;j<3;j++)sweep(.089*j,270+j*103,740+j*190,.118,.157,'sine');break
    case 'catch':sweep(0,190,1220,.27);sweep(.2,1500,87,.36,.12);beep(.54,84,.11);beep(.68,91,.12);break
    case 'block':beep(0,78,.31,.116,'bell');beep(.012,85,.31,.1,'bell');hiss(0,4900,1200,.1);break
    case 'basic':hiss(0,470,2550,.165);punch(.138);break
    case 'strike':
      if(id===0){punch(.06,.7);punch(.18)}
      if(id===1){sweep(0,2500,200,.174,.135);punch(.135)}
      if(id===2){for(let j=0;j<3;j++)sweep(j*.055,162,63,.1);punch(.18)}
      if(id===3){sweep(0,250,1150,.19);hiss(.05,2500,600,.17);punch(.18)}
      break
    case 'special':
      // Species order follows the field guide. Attacks land near 370 ms.
      switch(speciesBase(id)){
        case 0:for(let j=0;j<4;j++)hiss(j*.083,830+j*300,5100,.205,.19);break
        case 1:for(let j=0;j<4;j++)sweep(j*.08,720+j*90,275,.126,.11);break
        case 2:[76,84,79,88,83,91].forEach((p,j)=>beep(.06*j,p,.239,.112,'bell'));break
        case 3:for(let j=0;j<3;j++)sweep(j*.1,145,695-j*82,.26,.155);break
        case 4:hiss(0,380,3400,.51,.29);sweep(.046,165,44,.4,.25);hiss(.17,2700,300,.27,.21);break
        case 5:for(let j=0;j<5;j++){beep(j*.069,88-j*3,.15,.082);sweep(j*.069,480,960,.13,.082)}break
        case 6:[91,85,94,90].forEach((p,j)=>{hiss(j*.088,6200,3810,.047,.103);beep(j*.088,p,.26,.097,'bell')});break
        case 7:[67,74,79,83,86,91,95].forEach((p,j)=>beep(j*.052,p,.2,.084,'pulse'));break
        case 8:hiss(0,1750,180,.46,.226);hiss(.16,740,4460,.36,.244);sweep(.067,110,290,.33,.175);break
        case 10:sweep(0,200,52,.31,.2);hiss(.1,560,150,.26,.14);break
        case 11:for(let j=0;j<5;j++)sweep(j*.06,280+j*175,960,.08,.12);break
        case 12:punch(.09);punch(.22);break
        case 13:for(let j=0;j<4;j++)beep(j*.086,82-j*4,.15,.1,'bell');break
        case 9:for(let j=0;j<6;j++)sweep(.062*j,790+j*83,297,.135,.148,'sine');break
      }
      punch(.362,1.1);break
  }
}
document.addEventListener('pointerdown',unlock)
document.addEventListener('keydown',unlock)
document.addEventListener('visibilitychange',()=>{syncTrack();effectsVolume()})
document.addEventListener('click',unlock)
setInterval(sequence,60)
