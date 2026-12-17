(() => {
const NS='http://www.w3.org/2000/svg';
const el=(p,t,a={},txt)=>{const e=document.createElementNS(NS,t);for(const k in a){if(k==='style')e.style.cssText=a[k];else e.setAttribute(k,a[k])}if(txt!=null)e.textContent=txt;p.appendChild(e);return e};
const $=s=>document.querySelector(s);
const C={K:'#4a5263',S:'#8a94a6',L:'#c9d1dc',O:'#ff7a1a',Y:'#ffd23f',R:'#c2410c',B:'#45c2b1',D:'#0a1820',W:'#ece5d2',P:'#0a1820'};
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pb=$('#pause');
const setPaused=v=>{paused=v;document.body.classList.toggle('paused',v);pb.setAttribute('aria-pressed',v);pb.textContent=v?'Play motion':'Pause motion'};
pb.onclick=()=>setPaused(!paused);setPaused(paused);

/* ---------- hero ---------- */
(()=>{const s=$('#heroart');
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const x=Math.floor(rnd()*112),y=Math.floor(rnd()*26);el(s,'rect',{x,y,width:1,height:1,fill:'#ece5d2',class:'star',style:`animation-delay:${(rnd()*3).toFixed(2)}s`})}
 const G={L:'10000100001000010000100001000011111',E:'11111100001000011110100001000011111',M:'10001110111010110101100011000110001',N:'10001110011010110011100011000110001',O:'01110100011000110001100011000101110',S:'01111100001000001110000010000111110'};
 const g=el(s,'g',{class:'title'});let n=0;
 'LEMNOS'.split('').forEach((ch,ci)=>{const b=G[ch];for(let i=0;i<35;i++)if(b[i]==='1'){const x=4+ci*7+(i%5),y=12+Math.floor(i/5);el(g,'rect',{x,y,width:1,height:1,fill:y<15?C.Y:(y<17?C.O:'#ece5d2'),style:`animation-delay:${(ci*0.12+(i%5)*0.02+Math.floor(i/5)*0.03).toFixed(2)}s`});n++}});
 // island
 const cx=82,top=10,base=34;
 for(let y=top;y<base;y++){const half=Math.floor((y-top)*0.95)+2;for(let x=cx-half;x<=cx+half;x++){const lit=x<cx-1+Math.floor((y-top)*0.15);el(s,'rect',{x,y,width:1,height:1,fill:lit?C.S:C.K})}}
 // forge door
 for(let y=27;y<32;y++)for(let x=79;x<83;x++)el(s,'rect',{x,y,width:1,height:1,fill:(y>28&&x>79&&x<82)?C.Y:C.O,class:'emberpx',style:`animation-delay:${((x+y)%3)*0.2}s`});
 // ember at peak
 [[cx,8,C.Y],[cx+1,8,C.Y],[cx-1,9,C.O],[cx,9,C.Y],[cx+1,9,C.O],[cx+2,9,C.O],[cx,10,C.R],[cx+1,10,C.R]].forEach(([x,y,f],i)=>el(s,'rect',{x,y,width:1,height:1,fill:f,class:'emberpx',style:`animation-delay:${i*0.11}s`}));
 for(let i=0;i<7;i++)el(s,'rect',{x:cx-1+(i%4),y:7,width:1,height:1,fill:i%2?C.Y:C.O,class:'spark',style:`--dx:${(i%3-1)*3}px;animation-delay:${i*0.31}s`});
 // sea
 for(let r=0;r<5;r++){const gw=el(s,'g',{class:'wave',style:`animation-duration:${2+r*0.5}s`});for(let x=-8;x<124;x+=8)el(gw,'rect',{x:x+(r%2)*4,y:35+r*2,width:5,height:1,fill:C.B,opacity:0.25+r*0.12})}
})();

/* ---------- flow ---------- */
const flow=$('#flow');
const nodes={
 learner:[40,40,'Learner in Term','real Mix commands'],
 screen:[808,40,'Screen','what the learner sees'],
 script:[40,188,'Mix script','the screenplay'],
 bus:[232,188,'The Bus','actions and events','busn'],
 lemnos:[424,188,'Lemnos','Bevy world','lem'],
 viud:[616,188,'viud','compositor'],
 vfl:[808,188,'Lossless take','comp.record'],
 timeline:[232,336,'timeline.json','trims, fades, audio'],
 av:[520,336,'av render','AV1 and Opus'],
 out:[808,336,'WebM or MP4','video or film']};
const edges={
 a1:['M190,215 L232,215','ctl','actions',192,178],
 a2:['M382,215 L424,215','ctl','',0,0],
 b:['M574,215 L616,215','frm','frames',576,178],
 l1:['M115,94 L115,140 L307,140 L307,188','ctl','interrupts',170,132],
 l2:['M691,188 L691,140 L883,140 L883,94','frm','live picture',740,132],
 r1:['M766,215 L808,215','frm','',0,0],
 r2:['M883,242 L883,292 L595,292 L595,336','fil','takes',700,284],
 r3:['M115,242 L115,363 L232,363','fil','markers',124,310],
 r4:['M382,363 L520,363','fil','',0,0],
 r5:['M670,363 L808,363','fil','',0,0]};
const modeDef={
 lesson:{e:['a1','a2','b','l1','l2'],n:['learner','screen','script','bus','lemnos','viud'],cap:'<strong>Interactive lesson.</strong> The script plays a scene and waits. The learner can type a real Mix command at any point, and it reaches Lemnos by the same route as the script\'s own actions.'},
 video:{e:['a1','a2','b','r1','r2','r3','r4','r5'],n:['script','bus','lemnos','viud','vfl','timeline','av','out'],cap:'<strong>Demo video.</strong> The same script runs unattended. viud records a lossless take, the script drops a marker at each action, and <code>av</code> assembles the takes with narration and music.'},
 film:{e:['a1','a2','b','r1','r2','r3','r4','r5'],n:['script','bus','lemnos','viud','vfl','timeline','av','out'],cap:'<strong>Film.</strong> Many scripts, many takes, one long timeline. Nothing new in kind, but it needs a shot manager, more render capacity and a storage plan.'}};
const edgeEls={},nodeEls={},labEls={},dots=[];
for(const k in edges){const[d,cls,lab,lx,ly]=edges[k];edgeEls[k]=el(flow,'path',{d,class:'edge '+cls});if(lab)labEls[k]=el(flow,'text',{x:lx,y:ly,class:'elabel'},lab)}
const stack=el(flow,'g',{opacity:0});[[52,176],[46,182]].forEach(([x,y])=>el(stack,'rect',{x,y,width:150,height:54,fill:'none',stroke:'#2f5566','stroke-width':2}));
for(const k in nodes){const[x,y,t,sub,cls]=nodes[k];const g=el(flow,'g',{class:'node '+(cls||'')});el(g,'rect',{x,y,width:150,height:54});el(g,'text',{x:x+12,y:y+23},t);el(g,'text',{x:x+12,y:y+41,class:'sub'},sub);nodeEls[k]=g}
el(nodeEls.bus,'path',{d:'M360,203 l5,-5 l5,5 l5,-5 l5,5 l-10,12 z',fill:C.B,class:'heart',transform:'translate(-12,-2)'});
const dotLayer=el(flow,'g');
const colour={ctl:C.B,frm:C.O,fil:C.Y};
let mode='lesson';
function setMode(m){mode=m;const def=modeDef[m];
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));
 for(const k in edgeEls){const on=def.e.includes(k);edgeEls[k].classList.toggle('on',on);if(labEls[k])labEls[k].classList.toggle('off',!on)}
 for(const k in nodeEls)nodeEls[k].classList.toggle('off',!def.n.includes(k));
 stack.setAttribute('opacity',m==='film'?1:0);
 $('#flowcap').innerHTML=def.cap;
 dotLayer.replaceChildren();dots.length=0;
 def.e.forEach((k,i)=>{const p=edgeEls[k],len=p.getTotalLength(),n=len>120?3:1;for(let j=0;j<n;j++)dots.push({p,len,off:j/n,c:el(dotLayer,'rect',{width:8,height:8,fill:colour[edges[k][1]]})})});
 drawDots(performance.now());
}
function drawDots(t){for(const d of dots){const u=((t/1000)*90/d.len+d.off)%1,pt=d.p.getPointAtLength(u*d.len);d.c.setAttribute('x',pt.x-4);d.c.setAttribute('y',pt.y-4)}}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));

/* ---------- tiles ---------- */
const T=[
['Capture and encode, in MixViu today',[
 ['works','Screen recorder in viud','','<code>comp.record</code> records a window, output or region to a lossless take at 1 to 60 frames a second. It reports dropped and repeated frames, and markers return a frame number.'],
 ['works','Lossless take format (VFL)','','An intermediate capture with a constant-rate frame timeline. A 4K frame fits well inside its per-frame cap.'],
 ['works','av render','','Rust, no ffmpeg. Assembles takes, PNG stills and solid colours from a JSON timeline with trims, fades and chapters. Up to 7680 × 4320. Writes AV1 and Opus WebM or H.264 and AAC MP4.'],
 ['works','av audio mastering','','48 kHz stereo to loudness and true-peak targets. Sound is added here, not in the game.'],
 ['works','av on the Bus','','A Mix citizen with jobs, progress events, receipts and resource ceilings, so a script can run a render and wait for the result.'],
 ['works','Changelog video pipeline','','Already produces video this way. Proof the path works end to end at its present scale.']]],
['A Bevy program as a Bus citizen, in mindwalker today',[
 ['works','Rust, Bevy 0.18.1, native Bus link','','Runs as a separate program on the desk, controlled over the Bus.'],
 ['works','Discoverable typed verbs','','About 40 verbs with schemas, plus <code>commands</code>, <code>actions</code> and <code>execute</code>.'],
 ['works','Safe retries','','Command IDs give at-most-once application. Replies carry a revision and a run number.'],
 ['works','Jobs with completion events','','Queued work reports when it actually finished, not when it was accepted.'],
 ['works','Step clock','','The simulation can be advanced tick by tick instead of in real time.'],
 ['works','Snapshots, replay, batch','','Groundwork for shots that come out the same every time.'],
 ['works','Human and agent control modes','','A person and a script can hand control back and forth. The seed of a lesson the learner can interrupt.'],
 ['works','4K window and PNG capture','','Window control to 3840 × 2160. Enough to run a 4K recording test now.'],
 ['works','Headless mode','','The same controller with no GPU, for tests.']]],
['Engine',[
 ['missing','Free camera rig','M','Position, look-at, tracking, and timed moves that report completion. Today: three numbers and four headings.'],
 ['missing','Picture-rate clock','M','Animation and camera advancing one frame at a time at 30 a second. Needs confirming in source.'],
 ['missing','Scene graph over the Bus','M','Load a set, place props, set lighting and time of day, all as actions.'],
 ['missing','Character system','L','Spawn, walk a path, play a named animation, face a target, hold an object. Nothing reusable exists.'],
 ['missing','Dialogue and captions','M','On-screen speech, subtitles and lesson text with timing the script controls.'],
 ['missing','Bus convention alignment','S','Mindwalker\'s <code>execute</code> takes <code>args</code> where MixViu uses <code>params</code>, and its Bus crates are pinned to an older revision.']]],
['Content',[
 ['missing','Character designs in 3D','M each','A style decision comes first. Blocky or low-poly built in code would match the pixel art and needs no outside tool.'],
 ['missing','Animation','L','Walk, talk, gesture, hammer. Procedural animation in Rust suits stylised characters.'],
 ['missing','Sets','L','The forge, the island, and stand-ins for MixViu ideas such as the Bus and a repo.'],
 ['unknown','Voices','?','I don\'t know what the changelog voiceover uses or whether it is pure Rust. The least certain item here.'],
 ['unknown','Music and sound','?','New material only. <code>av</code> can master it; something has to make it.'],
 ['missing','Story and curriculum','L','What each lesson teaches and in what order. No software substitutes for this.']]],
['Interactive mode',[
 ['missing','Lesson runner in Mix','M','Play a script step by step, pause for the learner, check what they did, branch, resume. The primitives exist; the runner does not.'],
 ['missing','Learner input from Term','S to M','Route a learner\'s real Mix command to Lemnos and let the lesson see it.'],
 ['unknown','Live audio','?','Either accept ALSA for interactive play or send sound cues over the Bus to a MixViu audio service. I don\'t know whether one is ready.'],
 ['missing','Progress and save','S','Which lessons are done. Snapshots could carry it.']]],
['Production',[
 ['missing','Shot manager in Mix','M','Record a shot, collect markers, write the timeline, call <code>av</code>, check the receipt. Re-render only what changed.'],
 ['cond','Frame-stepped rendering','M to L','Only if real-time capture drops frames at 4K. Lemnos would write frames at its own pace.'],
 ['missing','Render capacity','S to M','<code>av</code> runs one job at a time with no queue, and defaults to one CPU and 8 GB. Host settings; a film needs them raised.'],
 ['unknown','Storage plan','measure','Lossless 4K capture is large. Nobody has measured bytes per second for this kind of picture.'],
 ['cond','60 frames a second','M','<code>av render</code> accepts 30 only. Fine for film; a limit for smooth gameplay footage.'],
 ['missing','Publishing','S to M','Upload with title, description, chapters and thumbnail. I saw nothing for this.']]]];
const groups=$('#groups');const cnt={works:0,missing:0,cond:0,unknown:0};let ti=0;
T.forEach(([title,items])=>{const g=document.createElement('div');g.className='group';g.innerHTML=`<h3>${title}</h3>`;const w=document.createElement('div');w.className='tiles';
 items.forEach(([st,nm,sz,dt],i)=>{cnt[st]++;const b=document.createElement('button');b.className='tile '+st;b.style.setProperty('--i',i);b.setAttribute('aria-expanded','false');
  b.innerHTML=`<span class="nm"><i class="lamp ${st}"></i>${nm}</span>${sz?`<span class="sz">${sz}</span>`:''}<span class="dt">${dt}</span>`;
  b.onclick=()=>b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true');w.appendChild(b)});
 g.appendChild(w);groups.appendChild(g)});
$('#tally').innerHTML=`<div><b class="c-ember">${cnt.works}</b>pieces work today</div><div><b>${cnt.missing}</b>are missing</div><div><b class="c-bus">${cnt.cond}</b>only if needed</div><div><b class="c-hot">${cnt.unknown}</b>unknown to me</div>`;

/* ---------- camera ---------- */
const camA=$('#camA'),camB=$('#camB');
const board=(s)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)el(s,'rect',{x:115+i*18,y:70+j*18,width:17,height:17,fill:(i+j)%2?'#22424f':'#18303c'})};
board(camA);
const aLine=el(camA,'line',{stroke:C.O,'stroke-width':2,'stroke-dasharray':'4 4'});
const aCam=el(camA,'rect',{width:16,height:12,fill:C.Y});
const aTxt=el(camA,'text',{x:12,y:216,fill:'#a3b5b8','font-size':13});
const aPos=[[150,22,'north'],[262,115,'east'],[150,190,'south'],[38,115,'west']];
el(camB,'path',{d:'M40,150 C100,110 200,190 262,150',fill:'none',stroke:'#2f5566','stroke-width':2,'stroke-dasharray':'3 5'});
const camPath=el(camB,'path',{d:'M50,60 C110,30 190,40 252,70',fill:'none',stroke:'#2f5566','stroke-width':2});
const charPath=camB.querySelector('path');
const bLine=el(camB,'line',{stroke:C.O,'stroke-width':2,'stroke-dasharray':'4 4'});
const bChar=el(camB,'rect',{width:12,height:16,fill:C.B});
const bCam=el(camB,'rect',{width:16,height:12,fill:C.Y});
el(camB,'rect',{x:12,y:196,width:200,height:8,fill:'#18303c'});
const bBar=el(camB,'rect',{x:12,y:196,width:0,height:8,fill:C.O});
const bTxt=el(camB,'text',{x:12,y:24,fill:'#a3b5b8','font-size':13});
const bDone=el(camB,'text',{x:222,y:205,fill:C.B,'font-size':13,'font-weight':650},'done');
function drawCams(t){const s=t/1000;
 const k=Math.floor(s/1.3)%4,[x,y,h]=aPos[k];aCam.setAttribute('x',x-8);aCam.setAttribute('y',y-6);
 aLine.setAttribute('x1',x);aLine.setAttribute('y1',y);aLine.setAttribute('x2',151);aLine.setAttribute('y2',106);aTxt.textContent='view.set heading: '+h;
 const cyc=(s%5.2)/5.2,u=Math.min(cyc/0.77,1),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
 const cp=camPath.getPointAtLength(e*camPath.getTotalLength()),pp=charPath.getPointAtLength(e*charPath.getTotalLength());
 bCam.setAttribute('x',cp.x-8);bCam.setAttribute('y',cp.y-6);bChar.setAttribute('x',pp.x-6);bChar.setAttribute('y',pp.y-16);
 bLine.setAttribute('x1',cp.x);bLine.setAttribute('y1',cp.y);bLine.setAttribute('x2',pp.x);bLine.setAttribute('y2',pp.y-8);
 bBar.setAttribute('width',200*u);bDone.setAttribute('opacity',u>=1?1:0.15);
 bTxt.textContent='camera.move 4.0 s, tracking Cyclops';}

/* ---------- clocks ---------- */
const ck=$('#clocks');
const rowY=[52,122,205];
[['Game step clock','one tick every 0.16 s'],['Picture clock (needed)','one frame every 1/30 s'],['What the recorder keeps','real-time samples from viud']].forEach(([a,b],i)=>{el(ck,'text',{x:0,y:rowY[i]-26,fill:'#ece5d2','font-size':15,'font-weight':650},a);el(ck,'text',{x:230,y:rowY[i]-26,fill:'#a3b5b8','font-size':13},b)});
el(ck,'defs');const clip=el(ck.querySelector('defs'),'clipPath',{id:'cl'});el(clip,'rect',{x:0,y:0,width:960,height:292});
const gTick=el(ck,'g',{'clip-path':'url(#cl)'}),gFrame=el(ck,'g',{'clip-path':'url(#cl)'}),gRec=el(ck,'g',{'clip-path':'url(#cl)'});
const FR=10,TK=FR*4.8,CELL=24;
const tickEls=[],frameEls=[],recEls=[],flagEls=[];
for(let i=0;i<24;i++)tickEls.push(el(gTick,'rect',{y:rowY[0]-14,width:6,height:28,fill:C.B}));
for(let i=0;i<100;i++)frameEls.push(el(gFrame,'rect',{y:rowY[1]-12,width:3,height:24,fill:C.Y}));
for(let i=0;i<42;i++){recEls.push(el(gRec,'rect',{y:rowY[2]-14,width:CELL-3,height:28}));flagEls.push(el(gRec,'path',{fill:C.Y,opacity:0}))}
const seq=[];for(let i=0;i<120;i++){let s='n';if(i%120>=30&&i%120<41)s='r';if(i===58||i===59||i===97)s='d';seq.push(s)}
const marks={8:'scene.enter',44:'camera.move',76:'say'};
const nowX=700;
el(ck,'line',{x1:nowX,y1:18,x2:nowX,y2:256,stroke:'#ece5d2','stroke-width':2,'stroke-dasharray':'2 4'});
el(ck,'text',{x:nowX+8,y:16,fill:'#ece5d2','font-size':12},'now');
const cRep=el(ck,'text',{x:0,y:282,fill:'#8a94a6','font-size':14}),cDrop=el(ck,'text',{x:250,y:282,fill:'#e5484d','font-size':14}),cMark=el(ck,'text',{x:350,y:282,fill:C.Y,'font-size':14});
function drawClocks(t){const px=(t/1000)*46;
 tickEls.forEach((e,i)=>{let x=((i*TK-px)%(24*TK)+24*TK)%(24*TK)-40;e.setAttribute('x',x);e.setAttribute('opacity',x<nowX?1:.3)});
 frameEls.forEach((e,i)=>{let x=((i*FR-px)%(100*FR)+100*FR)%(100*FR)-20;e.setAttribute('x',x);e.setAttribute('opacity',x<nowX?1:.3)});
 const first=Math.floor(px/CELL);let rep=0,drop=0,mk=0,last='';
 const passed=first+Math.floor(nowX/CELL);const loopStart=Math.floor(passed/120)*120;
 for(let i=loopStart;i<=passed;i++){const s=seq[i%120];if(s==='r')rep++;if(s==='d')drop++;if(marks[i%120]){mk++;last=marks[i%120]}}
 recEls.forEach((e,j)=>{const idx=first+j,s=seq[((idx%120)+120)%120],x=idx*CELL-px;e.setAttribute('x',x);
  e.setAttribute('fill',s==='n'?C.O:s==='r'?C.K:'#e5484d');e.setAttribute('opacity',x<nowX?1:.3);
  const f=flagEls[j],m=marks[((idx%120)+120)%120];if(m){f.setAttribute('d',`M${x+8},${rowY[2]+16} v20 h14 l-5,-6 l5,-6 h-12 v-8 z`);f.setAttribute('opacity',x<nowX?1:.3)}else f.setAttribute('opacity',0)});
 cRep.textContent='repeated: '+rep+'  (scene was still)';cDrop.textContent='dropped: '+drop;cMark.textContent='markers: '+mk+(last?'  (last: '+last+')':'');}
[['new frame',C.O,640],['repeat',C.K,750],['dropped','#e5484d',840]].forEach(([l,f,x])=>{el(ck,'rect',{x,y:270,width:14,height:14,fill:f});el(ck,'text',{x:x+20,y:282,fill:'#a3b5b8','font-size':13},l)});

/* ---------- purity ---------- */
(()=>{const s=$('#purity');
 const g=el(s,'g',{class:'dep'});el(g,'rect',{x:20,y:112,width:190,height:64,stroke:'#ff7a1a'});el(g,'text',{x:36,y:140},'Lemnos');el(g,'text',{x:36,y:160,class:'sub'},'Bevy, outside the four engines');
 const rows=[['ALSA','sound, via Bevy audio','Cut: build the film path with no game audio','cut',''],['libudev','gamepads','Cut: turn gamepad support off','cut','c2'],['X11 libraries','windowing','Cut: drop the x11 feature; viud is Wayland','cut','c3'],['Wayland client library','how a GPU surface is obtained','Probably stays. Your call.','stay','']];
 rows.forEach(([n,sub,v,kind,d],i)=>{const y=14+i*70;
  el(s,'path',{d:`M210,144 C300,144 300,${y+26} 390,${y+26}`,class:`link ${kind} ${d}`});
  const b=el(s,'g',{class:'dep'});el(b,'rect',{x:390,y,width:230,height:52});el(b,'text',{x:404,y:y+22},n);el(b,'text',{x:404,y:y+40,class:'sub'},sub);
  el(s,'text',{x:640,y:y+31,class:kind==='cut'?`verdict ${d}`:'',fill:kind==='stay'?'#ffd23f':undefined,'font-size':13},v)});
})();

/* ---------- sprites ---------- */
const grid=(svg,rows,pal,extra=[])=>{const g=el(svg,'g',{class:'sprite'});
 rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=r[x];if(c!=='.')el(g,'rect',{x,y,width:1,height:1,fill:pal[c]||C[c]})}});
 extra.forEach(([x,y,f])=>el(g,'rect',{x,y,width:1,height:1,fill:f}));return g};
const CY=['................','.....HH..HH.....','....BBBBBBBB....','...BBBBBBBBBB...','...BBWWWWWWBB...','...BBWWPPWWBB...','...BBWWPPWWBB...','...BBBWWWWBBB...','...BBBBBBBBBB...','....BBDDDDBB....','..BBBBBBBBBBBB..','..BB.BBBBBB.BB..','..BB.BBBBBB.BB..','.....BBBBBB.....','.....BB..BB.....','....DDD..DDD....'];
const SM=['................','.....HHHHHH.....','....HBBBBBBH....','....BBBBBBBB....','....BPBBBBPB....','....BBBBBBBB....','....GGGGGGGG....','....GGGGGGGG....','.....GGGGGG.....','...BBAAAAAABB...','..BBBAAAAAABBB..','..BB.AAAAAA.BB..','..BB.AAAAAA.BB..','.....AAAAAA.....','.....BB..BB.....','....DDD..DDD....'];
const GD=['................','................','................','......CCCC......','.....CCCCCC.....','.....CBBBBC.....','.....CPBBPC.....','.....CBBBBC.....','....CCCCCCCC....','....CCCCCCCC..Y.','...CCCCCCCCCBYOY','...CCCCCCCC...Y.','....CCCCCCCC....','....CCCCCCCC....','.....BB..BB.....','....DDD..DDD....'];
const hammer=[[13,8,C.L],[14,8,C.L],[15,8,C.L],[13,9,C.S],[14,9,C.S],[15,9,C.S],[14,10,C.K],[14,11,C.K]];
const lamp=[[14,8,C.Y],[13,9,C.Y],[14,9,'#fff'],[15,9,C.Y],[14,10,C.Y],[14,11,C.K]];
const bolt=[[15,6,C.Y],[14,7,C.Y],[14,8,C.Y],[15,8,C.Y],[14,9,C.Y],[13,10,C.O],[14,10,C.Y],[13,11,C.O]];
const cast=[
 ['Cyclops','the mascot','The lead. The learner\'s companion.',CY,{B:'#45c2b1',D:'#1d6f66',H:'#ece5d2',W:'#ece5d2',P:'#0a1820'},[],1,0],
 ['Brontes','"thunder"','The builder. Does the work a brief describes.',CY,{B:'#c9743a',D:'#7a3f17',H:'#ffd23f',W:'#ece5d2',P:'#0a1820'},hammer,1,0],
 ['Arges','"bright"','The reviewer. Finds what is wrong with it.',CY,{B:'#d9c36a',D:'#8a7426',H:'#ece5d2',W:'#ffffff',P:'#0a1820'},lamp,1,0],
 ['Steropes','"lightning"','The runner. Schedules and the nightly batch.',CY,{B:'#7f9bd1',D:'#3d568a',H:'#ffd23f',W:'#ece5d2',P:'#0a1820'},bolt,1,0],
 ['Hephaestus','master of the forge','Sets the brief and the standard. Appears rarely.',SM,{B:'#b98a62',D:'#4a5263',H:'#4a5263',G:'#c9d1dc',A:'#c2410c',P:'#0a1820'},hammer,0,1],
 ['Cedalion','the guide','Speaks to the learner. The voice of tutorials.',GD,{C:'#6d5aa8',B:'#e3c9a6',D:'#3a2f63',P:'#0a1820',Y:'#ffd23f',O:'#ff7a1a'},[],0,1]];
const cg=$('#castgrid');
cast.forEach(([n,m,role,rows,pal,extra,eye,sug],i)=>{const d=document.createElement('div');d.className='who'+(sug?' sug':'');
 const sv=document.createElementNS(NS,'svg');sv.setAttribute('viewBox','0 0 16 16');sv.setAttribute('class','px');sv.setAttribute('aria-hidden','true');
 const g=grid(sv,rows,pal,extra);g.style.animationDelay=(i*0.17)+'s';
 if(eye){el(g,'rect',{x:5,y:4,width:6,height:4,fill:pal.B,class:'lid',style:`animation-delay:${i*0.7}s`})}
 d.appendChild(sv);d.insertAdjacentHTML('beforeend',`<strong>${n}</strong><div class="muted small">${m}</div><div class="role">${role}</div>${sug?'<div class="tag">suggested</div>':''}`);cg.appendChild(d)});
grid($('#acmon'),['................','.......Y........','......YOY.......','.......Y........','................','..LLLLLLLLLLLL..','SSSSSSSSSSSSSS..','.KSSSSSSSSSSSS..','...KKSSSSSSS....','.....KSSSS......','.....KSSSS......','....KKSSSSS.....','...KKSSSSSSS....','..KKSSSSSSSSS...','..KKKKKKKKKKK...','................'],C).classList.remove('sprite');
$('#acmon').querySelectorAll('rect').forEach(r=>{if(r.getAttribute('y')<4)r.classList.add('emberpx')});
grid($('#fulmen'),['................','..........YYY...','.........YYY....','........YYY.....','.......YYY......','......YYY.......','.....YYYYYYYY...','....YYYYYYYY....','........YYO.....','.......YYO......','......YOO.......','.....YOO........','....OOR.........','...OR...........','...R............','................'],C).classList.replace('sprite','emberpx');

/* ---------- stages ---------- */
const S=[
['Lab test','Mindwalker at 3840 × 2160, a Mix script sending a few commands with markers, <code>comp.record</code>, then <code>av render</code>. Existing code only.','A playable 4K WebM with <code>dropped</code> at zero. Bytes per second and encode time recorded.'],
['Lemnos skeleton','A new repo made by copying the reusable files, not by forking. MixViu Bus convention. No audio, no gamepad, no X11. One empty set.','Starts on a desk, answers <code>actions</code>, and the remaining C dependencies are listed and signed off.'],
['Camera and clock','A free camera with timed moves and completion events. Animation on a 1/30 second clock.','The same script recorded twice gives identical frame hashes.'],
['One character, one scene','Cyclops walks, turns, and says one captioned line at the forge.','A 20 second shot rendered from one Mix script.'],
['First demo video','A shot manager, three to five shots, narration and music through <code>av</code>, chapters.','A two to three minute video rebuilt from scratch by one command.'],
['First interactive lesson','A lesson runner and Term input, reusing the scenes from stage 4.','A newcomer completes it without help, and the same script still renders the video.'],
['The rest of the cast','Five more characters and more sets.','Each has a short scene.'],
['Series, then film','A regular run of lessons and videos, later joined and extended.','Decided by whether stages 4 and 5 were worth watching.']];
const st=$('#stones'),sp=$('#stage');let cur=0,auto=true;
S.forEach(([n],i)=>{const b=document.createElement('button');b.className='stone'+(i===0?' now':'');b.innerHTML=`<b>${i}</b>${n}`;b.onclick=()=>{auto=false;show(i)};st.appendChild(b)});
function show(i){cur=i;[...st.children].forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-pressed',j===i)});
 sp.innerHTML=`<h3>Stage ${i}: ${S[i][0]}</h3><dl><dt>Build</dt><dd>${S[i][1]}</dd><dt>Pass test</dt><dd>${S[i][2]}</dd></dl>`}
show(0);setInterval(()=>{if(auto&&!paused)show((cur+1)%S.length)},4200);

/* ---------- loop ---------- */
let clock=0,lastT=performance.now();
setMode('lesson');
function frame(now){const dt=now-lastT;lastT=now;if(!paused){clock+=dt;drawDots(clock);drawCams(clock);drawClocks(clock)}requestAnimationFrame(frame)}
drawCams(0);drawClocks(0);requestAnimationFrame(frame);
})();
