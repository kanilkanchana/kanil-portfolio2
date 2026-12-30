// Static SVG artwork extracted from the supplied Human -> Robot Scroll Slider.
// Its demo page styles and script are intentionally not embedded.
const RUNNER_SVG = "<svg viewBox=\"0 0 132 106\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\" overflow=\"visible\"><defs><linearGradient id=\"robo-shell\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f8fafc\"/><stop offset=\"65%\" stop-color=\"#dbeafe\"/><stop offset=\"100%\" stop-color=\"#93c5fd\"/></linearGradient><linearGradient id=\"gun-body\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"55%\" stop-color=\"#1e293b\"/><stop offset=\"100%\" stop-color=\"#334155\"/></linearGradient><linearGradient id=\"cyan-grad\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#67e8f9\"/><stop offset=\"100%\" stop-color=\"#a855f7\"/></linearGradient><filter id=\"glow\" x=\"-50%\" y=\"-50%\" width=\"200%\" height=\"200%\"><feGaussianBlur stdDeviation=\"2.4\" result=\"blur\"/><feMerge><feMergeNode in=\"blur\"/><feMergeNode in=\"SourceGraphic\"/></feMerge></filter></defs><ellipse class=\"m-shadow\" cx=\"46\" cy=\"95\" rx=\"18\" ry=\"4.4\" fill=\"rgba(34,211,238,0.36)\"/><g class=\"m-bob\"><g class=\"m-leg-back\" style=\"transform-origin: 40px 66px;\"><g class=\"m-h-leg-b\"><rect x=\"35\" y=\"65\" width=\"9\" height=\"22\" rx=\"4\" fill=\"#1e293b\"/><rect x=\"34\" y=\"84\" width=\"13\" height=\"6.5\" rx=\"3\" fill=\"#475569\"/></g><g class=\"m-r-leg-b\" opacity=\"0\"><rect x=\"34.5\" y=\"65\" width=\"10\" height=\"19\" rx=\"3.5\" fill=\"url(#robo-shell)\" stroke=\"#67e8f9\" stroke-width=\"1\"/><circle cx=\"39.5\" cy=\"75\" r=\"2.2\" fill=\"#a855f7\"/><path d=\"M32 84 H46 Q49 84 49 87 V90 H32 Z\" fill=\"#a855f7\"/></g></g><g class=\"m-leg-front\" style=\"transform-origin: 52px 66px;\"><g class=\"m-h-leg-f\"><rect x=\"48\" y=\"65\" width=\"9\" height=\"22\" rx=\"4\" fill=\"#334155\"/><rect x=\"47\" y=\"84\" width=\"14\" height=\"6.5\" rx=\"3\" fill=\"#64748b\"/></g><g class=\"m-r-leg-f\" opacity=\"0\"><rect x=\"47.5\" y=\"65\" width=\"10\" height=\"19\" rx=\"3.5\" fill=\"url(#robo-shell)\" stroke=\"#22d3ee\" stroke-width=\"1\"/><circle cx=\"52.5\" cy=\"75\" r=\"2.2\" fill=\"#22d3ee\"/><path d=\"M46 84 H60 Q63 84 63 87 V90 H46 Z\" fill=\"#22d3ee\"/></g></g><g class=\"m-arm-back\" style=\"transform-origin: 32px 47px;\"><g class=\"m-h-arm-b\"><rect x=\"24\" y=\"45\" width=\"8.5\" height=\"20\" rx=\"4\" fill=\"#3b4d63\"/><circle cx=\"28.2\" cy=\"66\" r=\"4\" fill=\"#eab68d\"/></g><g class=\"m-r-arm-b\" opacity=\"0\"><circle cx=\"28.5\" cy=\"46.5\" r=\"4.5\" fill=\"#a855f7\"/><rect x=\"23\" y=\"48\" width=\"9.5\" height=\"17\" rx=\"4\" fill=\"url(#robo-shell)\" stroke=\"#a855f7\" stroke-width=\"1\"/><rect x=\"24.5\" y=\"64\" width=\"6.5\" height=\"6\" rx=\"2.5\" fill=\"#c084fc\"/></g></g><g class=\"m-h-torso\"><rect x=\"31\" y=\"42\" width=\"30\" height=\"27\" rx=\"8\" fill=\"#1e293b\" stroke=\"#475569\" stroke-width=\"1\"/><path d=\"M40 42 L46 50 L52 42\" fill=\"#334155\"/><line x1=\"46\" y1=\"50\" x2=\"46\" y2=\"68\" stroke=\"#475569\" stroke-width=\"1.2\"/></g><g class=\"m-r-torso\" opacity=\"0\"><rect x=\"29.5\" y=\"41.5\" width=\"33\" height=\"27.5\" rx=\"9\" fill=\"url(#robo-shell)\" stroke=\"#22d3ee\" stroke-width=\"1.3\"/><rect x=\"36\" y=\"48\" width=\"20\" height=\"11\" rx=\"4\" fill=\"#0f172a\"/><circle cx=\"43\" cy=\"53.5\" r=\"3.2\" fill=\"#22d3ee\" filter=\"url(#glow)\"/><rect x=\"49\" y=\"51.8\" width=\"4.5\" height=\"3.4\" rx=\"1.2\" fill=\"#a855f7\"/><rect x=\"34\" y=\"62.5\" width=\"24\" height=\"3.5\" rx=\"1.8\" fill=\"url(#cyan-grad)\"/></g><g class=\"m-head\"><rect class=\"m-h-neck\" x=\"42\" y=\"36\" width=\"8\" height=\"8\" rx=\"3\" fill=\"#eab68d\"/><g class=\"m-antenna\" opacity=\"0\"><line x1=\"46\" y1=\"15\" x2=\"46\" y2=\"5\" stroke=\"#cbd5e1\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"46\" cy=\"4\" r=\"3.4\" fill=\"#00f2ff\" filter=\"url(#glow)\"/></g><g class=\"m-h-head\"><circle cx=\"30\" cy=\"27\" r=\"3.4\" fill=\"#d9a074\"/><circle cx=\"62\" cy=\"27\" r=\"3.4\" fill=\"#d9a074\"/><ellipse cx=\"46\" cy=\"27\" rx=\"15\" ry=\"13.5\" fill=\"#f0c199\"/><path d=\"M30 24 C30 12, 62 12, 62 24 C58 17, 49 16, 42 18 C36 19, 32 22, 30 24 Z\" fill=\"#1e293b\"/><circle cx=\"41\" cy=\"26.5\" r=\"2.1\" fill=\"#0f172a\"/><circle cx=\"51\" cy=\"26.5\" r=\"2.1\" fill=\"#0f172a\"/><circle cx=\"36.5\" cy=\"30\" r=\"2\" fill=\"#f87171\" opacity=\"0.28\"/><circle cx=\"55.5\" cy=\"30\" r=\"2\" fill=\"#f87171\" opacity=\"0.28\"/><path d=\"M41.5 32 Q46 36 50.5 32\" fill=\"none\" stroke=\"#9a3412\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g><g class=\"m-r-head\" opacity=\"0\"><rect x=\"24\" y=\"21\" width=\"5.5\" height=\"12\" rx=\"2.7\" fill=\"#a855f7\"/><rect x=\"62.5\" y=\"21\" width=\"5.5\" height=\"12\" rx=\"2.7\" fill=\"#22d3ee\"/><rect x=\"28\" y=\"13.5\" width=\"36\" height=\"26.5\" rx=\"10\" fill=\"url(#robo-shell)\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><rect x=\"32.5\" y=\"18.5\" width=\"27\" height=\"16.5\" rx=\"6\" fill=\"#0b1324\"/><circle cx=\"40.5\" cy=\"26\" r=\"2.8\" fill=\"#22d3ee\" filter=\"url(#glow)\"/><circle cx=\"51.5\" cy=\"26\" r=\"2.8\" fill=\"#a855f7\" filter=\"url(#glow)\"/><path d=\"M42.5 30.8 Q46 33.4 49.5 30.8\" fill=\"none\" stroke=\"#67e8f9\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g></g><g class=\"m-arm-front\" style=\"transform-origin: 60px 47px;\"><g class=\"m-h-arm-f\"><rect x=\"59\" y=\"45\" width=\"9\" height=\"20\" rx=\"4.2\" fill=\"#475569\"/><circle cx=\"63.5\" cy=\"66\" r=\"4.1\" fill=\"#f0c199\"/></g><g class=\"m-r-arm-f\" opacity=\"0\"><circle cx=\"63\" cy=\"46.5\" r=\"4.8\" fill=\"#22d3ee\"/><rect x=\"59.5\" y=\"48\" width=\"10\" height=\"17\" rx=\"4\" fill=\"url(#robo-shell)\" stroke=\"#22d3ee\" stroke-width=\"1.1\"/><rect x=\"61.2\" y=\"64\" width=\"6.8\" height=\"6.2\" rx=\"2.5\" fill=\"#22d3ee\"/></g></g><g class=\"m-gun\" opacity=\"0\"><path d=\"M56 49 L66 47 L66 56 L58 55 Z\" fill=\"#1e293b\" stroke=\"#475569\" stroke-width=\"1\"/><path d=\"M68 56 L73 56 L71.5 64 L66.5 64 Z\" fill=\"#0f172a\" stroke=\"#334155\" stroke-width=\"0.9\"/><path d=\"M64 46.5 H94 L98 49.5 V55.5 H64 Z\" fill=\"url(#gun-body)\" stroke=\"#22d3ee\" stroke-width=\"1.2\"/><path d=\"M74 46.5 L76 41.5 H87 L88.5 46.5 Z\" fill=\"#0b1324\" stroke=\"#a855f7\" stroke-width=\"1\"/><line x1=\"78.5\" y1=\"43.8\" x2=\"84.5\" y2=\"43.8\" stroke=\"#00f2ff\" stroke-width=\"1.4\" filter=\"url(#glow)\"/><rect x=\"70\" y=\"49.5\" width=\"17\" height=\"3.6\" rx=\"1.6\" fill=\"#00f2ff\" filter=\"url(#glow)\"/><rect x=\"73\" y=\"49.5\" width=\"1.6\" height=\"3.6\" fill=\"#0f172a\"/><rect x=\"77.5\" y=\"49.5\" width=\"1.6\" height=\"3.6\" fill=\"#0f172a\"/><rect x=\"82\" y=\"49.5\" width=\"1.6\" height=\"3.6\" fill=\"#0f172a\"/><rect x=\"97\" y=\"48.5\" width=\"18\" height=\"2.6\" rx=\"1\" fill=\"#e2e8f0\" stroke=\"#22d3ee\" stroke-width=\"0.7\"/><rect x=\"97\" y=\"52.6\" width=\"15\" height=\"2.4\" rx=\"1\" fill=\"#cbd5e1\" stroke=\"#a855f7\" stroke-width=\"0.7\"/><rect x=\"97\" y=\"51.1\" width=\"16\" height=\"1.5\" fill=\"#00f2ff\" filter=\"url(#glow)\"/><rect x=\"113\" y=\"47.8\" width=\"4.5\" height=\"7.8\" rx=\"1.2\" fill=\"#0f172a\" stroke=\"#00f2ff\" stroke-width=\"1\"/><g class=\"m-muzzle\" opacity=\"0\"><circle cx=\"120\" cy=\"51.7\" r=\"7.5\" fill=\"#00f2ff\" opacity=\"0.55\" filter=\"url(#glow)\"/><ellipse cx=\"124\" cy=\"51.7\" rx=\"10\" ry=\"3.2\" fill=\"#ffffff\"/></g></g></g></svg>";
const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
const range = (p,a,b) => clamp((p-a)/(b-a),0,1);
let instance = 0;

export function startScrollRunner(root, preview = false, warEnabled = false) {
  const q = name => root.querySelector('[data-runner="' + name + '"]');
  const host=q('svg'), anchor=q('anchor'), fill=q('fill'), input=q('input'), hit=q('hit'), canvas=q('fx');
  const ctx=canvas?.getContext('2d');
  if(!host||!anchor||!fill||!input||!hit||!ctx)return ()=>{};
  const prefix='scroll-runner-'+(++instance)+'-';
  host.innerHTML=RUNNER_SVG.replace(/id="(robo-shell|gun-body|cyan-grad|glow)"/g,(_,id)=>'id="'+prefix+id+'"').replace(/url\(#(robo-shell|gun-body|cyan-grad|glow)\)/g,(_,id)=>'url(#'+prefix+id+')');
  const part=name=>host.querySelector('.m-'+name);
  const attr=(name,key,value)=>part(name)?.setAttribute(key,String(value));
  const opacity=(name,value)=>attr(name,'opacity',clamp(value,0,1).toFixed(3));
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress=()=>clamp(window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight),0,1);
  let current=preview?0:progress(), target=current, phase=0, lastStage=-1, lastTime=performance.now();
  let frame=0, dragging=null, warMix=0, aim=0, flash=0, recoil=0, fireWait=.8, currentTarget=null, nextScan=0;
  let width=1,height=1, originX=0,originY=0, dpr=1;
  const sparks=[], bolts=[];
  let disposed=false;
  function resize() {
    const b=canvas.getBoundingClientRect();
    width=Math.max(1,b.width);height=Math.max(1,b.height);
    originX=b.left;originY=b.top;dpr=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function emit(x,y,color,count) {
    if(reduce)return;
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,s=30+Math.random()*85;
      sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-18,life:.35+Math.random()*.2,color});
    }
  }
  function getArena(){
    if(preview||!warEnabled)return null;
    const arena=document.getElementById('about');
    if(!arena?.querySelector('.war-effects-canvas'))return null;
    const b=arena.getBoundingClientRect();
    return Math.min(b.bottom,window.innerHeight)-Math.max(b.top,0)>Math.min(160,window.innerHeight*.25)?arena:null;
  }
  function requestTarget(arena,fire=false){
    const b=anchor.getBoundingClientRect();
    const detail={arena,x:b.left+b.width*.38,y:b.top+b.height*.52,slot:currentTarget?.slot,fire,target:null};
    window.dispatchEvent(new CustomEvent('portfolio-scroll-runner-shot',{detail}));
    return detail.target;
  }
  function setProgress(p){
    target=clamp(p,0,1);
    if(!preview)window.scrollTo({top:target*Math.max(0,document.documentElement.scrollHeight-window.innerHeight),behavior:'instant'});
  }
  function scrub(e){
    const b=root.getBoundingClientRect(),pad=Math.min(48,b.width*.14);
    setProgress((e.clientX-b.left-pad)/Math.max(1,b.width-pad*2));
  }
  function down(e){
    if(e.button!==0)return;
    e.preventDefault();dragging=e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrub(e);
  }
  function move(e){if(dragging===e.pointerId)scrub(e);}
  function up(e){if(dragging===e.pointerId)dragging=null;}
  function scroll(){if(dragging===null&&!preview)target=progress();}
  function change(){setProgress(Number(input.value)/1000);}
  function point(name,x,y){
    const m=part(name)?.getScreenCTM();
    if(m)return {x:m.a*x+m.c*y+m.e-originX,y:m.b*x+m.d*y+m.f-originY};
    const b=anchor.getBoundingClientRect();return{x:b.left+b.width*.7-originX,y:b.top+b.height*.5-originY};
  }
  function tick(now){
    if(disposed)return;
    const dt=clamp((now-lastTime)/1000,.001,.05);lastTime=now;
    if(preview&&dragging===null&&!reduce)target=(Math.sin(now*.0007-Math.PI/2)+1)/2;
    const previous=current;
    current=reduce?target:current+(target-current)*(1-Math.exp(-dt*11));
    if(Math.abs(target-current)<.0001)current=target;
    const velocity=Math.abs(current-previous)/dt;
    const b=root.getBoundingClientRect(),pad=Math.min(48,b.width*.14);
    anchor.style.left=(pad+current*Math.max(1,b.width-pad*2))+'px';
    fill.style.width=(current*100)+'%';
    if(dragging===null)input.value=String(Math.round(target*1000));
    const arena=getArena();
    warMix=reduce?(arena?1:0):warMix+((arena?1:0)-warMix)*(1-Math.exp(-dt*6));
    const transformP=current*(1-warMix);
    const arms=range(transformP,.14,.34), armor=range(transformP,.32,.52), face=range(transformP,.48,.66);
    const gun=Math.max(range(transformP,.64,.78),warMix);
    const moving=velocity>.01&&!reduce;
    phase+=dt*(moving?7+Math.min(14,velocity*16):2.2);
    const swing=reduce?0:Math.sin(phase)*(moving?Math.min(24,9+velocity*22):3.2);
    const bob=reduce?0:-Math.abs(Math.sin(phase))*(moving?4.2:1.4);
    attr('bob','transform','translate(0 '+bob.toFixed(2)+')');
    attr('shadow','rx',18+(1-Math.abs(bob)/6)*1.4);
    attr('leg-back','transform','rotate('+(-swing)+' 40 66)');
    attr('leg-front','transform','rotate('+swing+' 52 66)');
    for(const name of ['leg-b','leg-f','torso']){opacity('r-'+name,armor);opacity('h-'+name,1-armor);}
    for(const name of ['arm-b','arm-f']){opacity('r-'+name,arms);opacity('h-'+name,1-arms);}
    opacity('r-head',face);opacity('h-head',1-face);opacity('h-neck',1-face);
    const ant=range(face,.35,1);opacity('antenna',ant);attr('antenna','transform','translate(0 '+((1-ant)*9)+')');
    attr('arm-back','transform','rotate('+(swing*.85)+' 32 47)');
    if(arena&&!reduce&&now>=nextScan){currentTarget=requestTarget(arena);nextScan=now+200;}
    if(!arena)currentTarget=null;
    const anchorBox=anchor.getBoundingClientRect();
    const gripX=anchorBox.left+anchorBox.width*.51,gripY=anchorBox.top+anchorBox.height*.48;
    const desiredAim=currentTarget?Math.atan2(currentTarget.y-gripY,currentTarget.x-gripX)*180/Math.PI:0;
    const facing=currentTarget&&currentTarget.x<gripX?-1:1;
    const localAim=clamp(facing===-1?Math.atan2(currentTarget.y-gripY,gripX-currentTarget.x)*180/Math.PI:desiredAim,-85,25);
    aim+= (localAim-aim)*(1-Math.exp(-dt*10));
    host.style.transform='scaleX('+facing+')';
    attr('arm-front','transform','rotate('+(-gun*72+gun*aim+(1-gun)*(-swing*.85))+' 60 47)');
    flash=Math.max(0,flash-dt*8);recoil=Math.max(0,recoil-dt*20);fireWait-=dt;
    opacity('gun',gun);
    const gs=.45+gun*.55;
    attr('gun','transform','translate('+(-recoil-(1-gun)*14)+' 0) rotate('+aim+' 66 52) translate(72 52) scale('+gs+') translate(-72 -52)');
    if(!reduce&&gun>.9&&fireWait<=0&&(!arena||currentTarget)){
      const hitTarget=arena?requestTarget(arena,true):null;
      if(!arena||hitTarget){
        const from=point('gun',118,52);
        const to=hitTarget?{x:hitTarget.x-originX,y:hitTarget.y-originY}:{x:from.x+Math.max(160,width*.4),y:from.y};
        flash=1;recoil=3.5;fireWait=arena?1.4+Math.random()*.45:.75+Math.random()*.25;
        bolts.push({x:from.x,y:from.y,tx:to.x,ty:to.y,life:arena ? .24 : .48,max:arena ? .24 : .48,color:arena?'#fbbf24':'#22d3ee'});
        emit(from.x,from.y,arena?'#fbbf24':'#22d3ee',8);
      }else fireWait=.35;
    }
    opacity('muzzle',flash);
    const stage=transformP>=.66?4:transformP>=.48?3:transformP>=.32?2:transformP>=.14?1:0;
    if(stage!==lastStage){if(lastStage>=0){const p=point('bob',46,50);emit(p.x,p.y,['#f59e0b','#a855f7','#22d3ee','#00f2ff','#10b981'][stage],15);}lastStage=stage;}
    ctx.clearRect(0,0,width,height);
    for(let i=bolts.length-1;i>=0;i--){
      const bolt=bolts[i];bolt.life-=dt;
      if(bolt.life<=0){bolts.splice(i,1);continue;}
      const t=1-bolt.life/bolt.max,head=Math.min(1,t*2),tail=Math.max(0,head-.22);
      ctx.save();ctx.globalAlpha=clamp(bolt.life/bolt.max*1.7,0,1);ctx.lineCap='round';
      ctx.strokeStyle=bolt.color;ctx.shadowColor=bolt.color;ctx.shadowBlur=8;ctx.lineWidth=3.5;
      ctx.beginPath();ctx.moveTo(bolt.x+(bolt.tx-bolt.x)*tail,bolt.y+(bolt.ty-bolt.y)*tail);ctx.lineTo(bolt.x+(bolt.tx-bolt.x)*head,bolt.y+(bolt.ty-bolt.y)*head);ctx.stroke();
      ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();ctx.restore();
    }
    for(let i=sparks.length-1;i>=0;i--){
      const s=sparks[i];s.life-=dt;if(s.life<=0){sparks.splice(i,1);continue;}
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=100*dt;
      ctx.save();ctx.globalAlpha=clamp(s.life/.5,0,1);ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(s.x,s.y,1.6,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    frame=requestAnimationFrame(tick);
  }
  const ro=new ResizeObserver(resize);ro.observe(root);ro.observe(canvas);
  resize();
  hit.addEventListener('pointerdown',down);anchor.addEventListener('pointerdown',down);
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',resize);
  input.addEventListener('input',change);
  frame=requestAnimationFrame(tick);
  return ()=>{
    disposed=true;cancelAnimationFrame(frame);ro.disconnect();
    hit.removeEventListener('pointerdown',down);anchor.removeEventListener('pointerdown',down);
    window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
    window.removeEventListener('scroll',scroll);window.removeEventListener('resize',resize);input.removeEventListener('input',change);
    ctx.clearRect(0,0,width,height);host.replaceChildren();
  };
}
