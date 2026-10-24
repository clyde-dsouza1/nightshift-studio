export function motionAllowed() {
  return document.documentElement.dataset.motion !== 'reduced'
    && document.documentElement.dataset.focus !== 'on'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function turnPage(element: HTMLElement | null, direction = 1) {
  if (!element || !motionAllowed()) return;
  const animation = element.animate([
    { opacity: .2, transform: `translateX(${36 * direction}px) rotate(${.35 * direction}deg) scale(.985)` },
    { opacity: 1, transform: 'translateX(0) rotate(0) scale(1)' },
  ], { duration: 280, easing: 'cubic-bezier(.16,1,.3,1)' });
  const masthead = element.querySelector('.masthead-line, .section-masthead');
  const headingAnimation = masthead?.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 235, delay: 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  return () => { animation.cancel(); headingAnimation?.cancel(); };
}

export function revealSections(root: HTMLElement | null) {
  const animations: Animation[] = [];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      observer.unobserve(entry.target);
      if (motionAllowed()) animations.push(entry.target.animate([
        { opacity: .25, transform: 'translateY(24px) scale(.985)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 580, easing: 'cubic-bezier(.16,1,.3,1)' }));
    }
  }, { threshold: .08 });
  root?.querySelectorAll('.settings-card, .team-message').forEach(section => observer.observe(section));
  return () => { observer.disconnect(); animations.forEach(animation => animation.cancel()); };
}

export type PageOrigin = { x: number; y: number };
export type SweepBounds = {left:number;top:number;width:number;height:number};
let activeSweep: (() => void) | undefined;

export function sweepGeometry(bounds:SweepBounds,origin?:PageOrigin) {
  const w=Math.max(1,bounds.width),h=Math.max(1,bounds.height);
  const rawX=(origin?.x??bounds.left)-bounds.left,rawY=(origin?.y??bounds.top+h/2)-bounds.top;
  const x=Math.max(0,Math.min(w,rawX)),y=Math.max(0,Math.min(h,rawY));
  const edges=[{direction:'right',distance:x/w},{direction:'left',distance:(w-x)/w},{direction:'down',distance:y/h},{direction:'up',distance:(h-y)/h}];
  const direction=edges.sort((a,b)=>a.distance-b.distance)[0].direction;
  const vertical=direction==='down'||direction==='up';
  const width=w*(vertical?1.5:2),height=h*(vertical?2:1.5);
  const tipX=direction==='right'?width:direction==='left'?0:width/2;
  const tipY=direction==='down'?height:direction==='up'?0:height/2;
  const coverX=(w-width)/2,coverY=(h-height)/2;
  const exitX=direction==='right'?w*1.1:direction==='left'?-width-w*.1:coverX;
  const exitY=direction==='down'?h*1.1:direction==='up'?-height-h*.1:coverY;
  const shapes={right:'polygon(0 0,88% 0,100% 50%,88% 100%,0 100%,12% 50%)',left:'polygon(100% 0,12% 0,0 50%,12% 100%,100% 100%,88% 50%)',down:'polygon(0 0,100% 0,100% 88%,50% 100%,0 88%,0 0)',up:'polygon(0 100%,100% 100%,100% 12%,50% 0,0 12%)'};
  return {x,y,direction,width,height,tipX,tipY,clipPath:shapes[direction as keyof typeof shapes],
    start:`translate(${x-tipX}px, ${y-tipY}px) scale(.035,.065)`,
    cover:`translate(${coverX}px, ${coverY}px) scale(1)`,
    exit:`translate(${exitX}px, ${exitY}px) scale(1)`};
}

// The nearest stage edge determines the travel direction; outer controls stay still.
export function sweepPage(origin?: PageOrigin) {
  activeSweep?.();
  const host=document.querySelector<HTMLElement>('.studio-content');
  if (!host||!motionAllowed()) return;
  const bounds=host.getBoundingClientRect(),g=sweepGeometry(bounds,origin);
  const stage=document.createElement('div'),curtain=document.createElement('div');
  stage.className='page-sweep-stage';stage.setAttribute('aria-hidden','true');
  curtain.className='page-arrow-wipe';curtain.dataset.direction=g.direction;
  curtain.dataset.originX=String(origin?.x??bounds.left);curtain.dataset.originY=String(origin?.y??bounds.top+bounds.height/2);
  curtain.dataset.localOriginX=String(g.x);curtain.dataset.localOriginY=String(g.y);
  Object.assign(curtain.style,{width:g.width+'px',height:g.height+'px',clipPath:g.clipPath,transformOrigin:`${g.tipX}px ${g.tipY}px`});
  stage.append(curtain);host.append(stage);
  const animation=curtain.animate([
    {transform:g.start,opacity:.5},
    {transform:g.cover,opacity:1,offset:.44},
    {transform:g.cover,opacity:1,offset:.57},
    {transform:g.exit,opacity:1},
  ],{duration:590,easing:'cubic-bezier(.65,0,.25,1)'});
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let cleaned=false;
  const clean=()=>{
    if(cleaned)return;cleaned=true;
    animation.onfinish=null;animation.oncancel=null;animation.cancel();stage.remove();
    observer.disconnect();media.removeEventListener('change',stop);window.removeEventListener('resize',clean);
    if(activeSweep===clean)activeSweep=undefined;
  };
  const stop=()=>{if(!motionAllowed())clean();};
  const observer=new MutationObserver(stop);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-motion','data-focus']});
  media.addEventListener('change',stop);window.addEventListener('resize',clean);
  animation.onfinish=clean;animation.oncancel=clean;activeSweep=clean;
  return clean;
}
