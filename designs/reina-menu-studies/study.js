'use strict';
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const scene=$('#scene'),frame=$('#stage-frame'),curtain=$('#scene-curtain'),world=$('#world');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const studies={
  undertow:{label:'01 / UNDERTOW',subtitle:'A pause menu you can work inside.',foot:'The menu holds its ground. The conversation gets the stage.',palette:'petrol',rationale:'An oversized, angled menu with a citron selection blade. Only the central stage changes: the chevron enters from the selected command’s edge, leaving navigation and project controls in view. Strongest Nightshift identity; calm upright text balances the display type.'},
  signal:{label:'02 / SIGNAL',subtitle:'Find a person, follow a thought.',foot:'One shared space. A different point of view.',palette:'plum',rationale:'Orbital destinations, heavy rounded typography and aubergine/apricot contrast. A circular reveal grows inside the central stage. Character drawings stay framed beside the conversation. The orbit is experimental; its keyboard order remains conventional.'},
  fieldwork:{label:'03 / FIELDWORK',subtitle:'Keep the useful bits. Leave room in the margins.',foot:'',palette:'graphite',rationale:'A horizontal index, strong grotesk headings and graphite/butter/sage colors. A paper leaf moves right to left inside the central stage. The notebook stays editable and long passages get a steady reading column.'}
};
const palettes={
  petrol:{label:'Petrol / citron',ink:'#102127',deep:'#0a151b',surface:'#172d34',cyan:'#d4e886',accent:'#eea087',paper:'#f1ead8',muted:'#a5b8b8'},
  plum:{label:'Aubergine / apricot',ink:'#231e30',deep:'#17141f',surface:'#30283b',cyan:'#e7ba95',accent:'#b7b5e2',paper:'#f2e8dc',muted:'#b9afbf'},
  graphite:{label:'Graphite / butter',ink:'#202622',deep:'#141a16',surface:'#2b342c',cyan:'#cbdcb3',accent:'#efd68f',paper:'#f1eedf',muted:'#b3bcae'}
};
const agents={
  aki:{name:'Aki',role:'Engineering director',intro:'Oh, that can work. Let’s find the one clever bit this version needs to prove, then actually finish the damn thing.',reply:'There’s a useful little experiment in that. I’d get the smallest version moving first—something we can actually poke at—then keep the clever bits that earn their place.',phrases:['connecting a few suspiciously convenient dots…','arguing with a tiny invention…','finding the clever bit…'],delay:2100},
  nagi:{name:'Nagi',role:'Experience director',intro:'The interesting bit is how this feels after the novelty wears off. Let me talk to the right person, keep my place, and stop making the menu the main damn obstacle.',reply:'That could work. The test is whether it still feels good on the fifth go, when nobody’s impressed by the animation anymore. Keep the payoff, cut the annoying bit, and let me change my mind halfway through.',phrases:['ragequitting this sentence… trying again.','finding the bit that’s secretly annoying…','giving that idea one more chance…'],delay:2600},
  hana:{name:'Hana',role:'Design director · organizer',intro:'There is a useful idea taking shape here. I can keep its point, put the loose ends in order, and leave the final call with you.',reply:'There’s enough of a shape here to keep. I’d separate what we’ve decided from what is still a question, then give it one clear next step. Shall I put that version in the notebook?',phrases:['putting the useful bits in order…','finding the thread…','making room for one more thought…'],delay:2300},
  reina:{name:'Reina',role:'Creative director',intro:'The menu needs a silhouette you recognise before you read it. Give the drawing some presence, give the type a point of view, and let the conversation breathe.',reply:'There’s a direction in that. I’d make one gesture do the expressive work and let the rest be precise. The drawing, the type and the movement should look like they made the same decision.',phrases:['rejecting her first draft…','sharpening the idea…','making this less painfully obvious…'],delay:2200}
};
function safeLoad(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let study='undertow',page='talk',agent='reina',epoch=0,animations=[],transitionTimers=[],transitioning=false;
let manualReduce=Boolean(safeLoad('reina-study-reduced',false)),appearance=safeLoad('reina-study-atmosphere','auto'),previousFocus=null;
let notebook=safeLoad('reina-study-note','Working direction\n\n• Keep the conversation at the center.\n• Give the drawings a place in the composition.\n• Hana offers coherent notes inside the conversation.\n• Keep the menu still while the central page changes.');
let messages=safeLoad('reina-study-messages',[]),drafts=safeLoad('reina-study-drafts',{}),saved=Boolean(safeLoad('reina-study-note-kept',false));
let offerDeferred=Boolean(safeLoad('reina-study-note-deferred',false));
const keptBlock='\n\nHana / agreed direction\nKeep movement inside the central stage, let the drawings carry some personality, and keep the conversation easy to read.';
const readingPositions=new Map(),unread=new Set();
if(!Array.isArray(messages))messages=[];
if(!drafts||typeof drafts!=='object'||Array.isArray(drafts))drafts={};
if(typeof notebook!=='string')notebook='';
const history=[],pending=new Map(),replyCounts={};
const currentChannel=()=>page==='room'?'room':agent;
const reduced=()=>manualReduce||media.matches;
const announce=text=>{$('#live-status').textContent=text;};
const pointerOrigins=new WeakMap();
document.addEventListener('pointerdown',event=>{const control=event.target.closest('button');if(control)pointerOrigins.set(control,{x:event.clientX,y:event.clientY});},{capture:true});
document.addEventListener('keydown',event=>{const control=event.target.closest?.('button');if(control)pointerOrigins.delete(control);},{capture:true});

function applyPalette(){
  const value=palettes[appearance]??palettes[studies[study].palette];
  for(const key of ['ink','deep','surface','cyan','accent','paper','muted'])document.documentElement.style.setProperty('--'+key,value[key]);
  document.documentElement.style.setProperty('--line',value.paper+'2b');
  $('#theme').value=palettes[appearance]?appearance:'auto';
}
function syncReduced(){
  document.documentElement.dataset.reduced=String(reduced());
  $('#motion').setAttribute('aria-pressed',String(manualReduce));
  $('#motion').textContent=manualReduce?'On':'Off';
  $('[data-utility="motion"]').setAttribute('aria-checked',String(reduced()));
  $('#utility-motion-state').textContent=reduced()?'Reduced':'Full';
  if(reduced())cancelMotion();
}
function animate(element,keyframes,options){
  if(reduced()||!element)return null;
  const animation=element.animate(keyframes,options);
  animations.push(animation);
  animation.finished.catch(()=>{}).finally(()=>{animations=animations.filter(item=>item!==animation);});
  return animation;
}
function cancelMotion(){
  epoch++;transitionTimers.forEach(clearTimeout);transitionTimers=[];
  animations.forEach(animation=>animation.cancel());animations=[];
  curtain.replaceChildren();transitioning=false;frame.dataset.transitioning='false';
}
function stage(menuArrival=false){
  if(reduced())return;
  animate(scene,[{opacity:.25,transform:`translateX(${study==='fieldwork'?-22:22}px)`},{opacity:1,transform:'none'}],{duration:330,easing:'cubic-bezier(.16,1,.3,1)'});
  if(menuArrival)$$('.nav-item').forEach((item,index)=>animate(item,[{opacity:.2,translate:'-12px 0'},{opacity:1,translate:'0 0'}],{duration:260,delay:index*36,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));
}
function transition(draw,origin){
  cancelMotion();
  if(reduced()){draw();return;}
  const control=origin??(study==='undertow'?$('#main-menu-open'):$('.nav-item[aria-current]'));
  const token=epoch,bounds=frame.getBoundingClientRect(),source=control.getBoundingClientRect(),pointer=pointerOrigins.get(control);pointerOrigins.delete(control);
  const width=Math.max(1,frame.clientWidth),height=Math.max(1,frame.clientHeight);
  const rawX=(pointer?.x??source.left+source.width/2)-bounds.left,rawY=(pointer?.y??source.top+source.height/2)-bounds.top;
  const x=Math.max(0,Math.min(width,rawX)),y=Math.max(0,Math.min(height,rawY));
  const edge=rawX<0?'left':rawX>width?'right':rawY<0?'top':rawY>height?'bottom':Object.entries({left:x,right:width-x,top:y,bottom:height-y}).sort((a,b)=>a[1]-b[1])[0][0];
  const direction={left:'left-to-right',right:'right-to-left',top:'top-to-bottom',bottom:'bottom-to-top'}[edge];
  const wipe=document.createElement('div');wipe.className='wipe';wipe.dataset.origin=`${Math.round(x)},${Math.round(y)}`;wipe.dataset.direction=direction;wipe.dataset.originKind=pointer?'pointer':'control-center';wipe.dataset.label='NIGHTSHIFT /';
  transitioning=true;frame.dataset.transitioning='true';
  let frames;
  if(study==='signal'){
    curtain.append(wipe);
    const diameter=Math.hypot(width,height)*2.2;
    Object.assign(wipe.style,{width:diameter+'px',height:diameter+'px',borderRadius:'50%',left:(x-diameter/2)+'px',top:(y-diameter/2)+'px'});
    const vector={left:[width+diameter,0],right:[-width-diameter,0],top:[0,height+diameter],bottom:[0,-height-diameter]}[edge];
    frames=[{transform:'scale(.001)',offset:0},{transform:'scale(1)',offset:.42},{transform:'scale(1)',offset:.58},{transform:`translate(${vector[0]}px,${vector[1]}px)`,offset:1}];
  }else{
    const vertical=edge==='top'||edge==='bottom',axis=vertical?height:width,cross=vertical?width:height;
    const local={left:[x,y],right:[width-x,height-y],top:[y,width-x],bottom:[height-y,x]}[edge];
    const carrier=document.createElement('div');carrier.className='wipe-axis';
    const transforms={left:'none',right:`translate(${width}px,${height}px) rotate(180deg)`,top:`translate(${width}px,0px) rotate(90deg)`,bottom:`translate(0px,${height}px) rotate(-90deg)`};
    Object.assign(carrier.style,{position:'absolute',left:'0px',top:'0px',width:axis+'px',height:cross+'px',transformOrigin:'0 0',transform:transforms[edge]});curtain.append(carrier);carrier.append(wipe);
    const length=axis*1.6;
    Object.assign(wipe.style,{width:length+'px',height:cross*1.5+'px',left:-length+'px',top:-cross*.25+'px',clipPath:'polygon(0 0,83% 0,100% 50%,83% 100%,0 100%)',transformOrigin:`${length}px ${cross*.75}px`});
    if(study==='fieldwork')wipe.style.background='var(--paper)';
    frames=[{transform:`translate(${local[0]}px,${local[1]-cross/2}px) scaleY(.08)`,offset:0},{transform:`translate(${local[0]+axis*.5}px,${(local[1]-cross/2)*.6}px) scaleY(.3)`,offset:.2},{transform:`translate(${length}px,0px) scaleY(1)`,offset:.47},{transform:`translate(${length}px,0px) scaleY(1)`,offset:.58},{transform:`translate(${length+axis*1.1}px,0px) scaleY(1)`,offset:1}];
  }
  const animation=animate(wipe,frames,{duration:600,easing:'cubic-bezier(.4,0,.25,1)',fill:'forwards'});
  transitionTimers.push(setTimeout(()=>{if(token!==epoch)return;draw();stage();},300));
  animation.finished.then(()=>{if(token===epoch){curtain.replaceChildren();transitioning=false;frame.dataset.transitioning='false';}}).catch(()=>{});
}
function go(next,origin,back=false){
  if(next===page){if(transitioning){cancelMotion();render();}return;}
  const keyboard=origin===null||document.activeElement===origin&&origin?.matches(':focus-visible');
  transition(()=>{const previous=page;page=next;if(back)history.pop();else history.push(previous);render();if(keyboard)scene.focus({preventScroll:true});},origin);
}
function goBack(origin=null){if(transitioning){cancelMotion();render();return;}go(history.at(-1)??'talk',origin,history.length>0);}
function previewText(text){return esc(text).replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/(^|\s)\*([^*\n]+)\*(?=\s|$)/g,'$1<em>$2</em>');}
function message(name,text,owner=false){return `<article class="message ${owner?'owner':''}"><div class="speaker">${esc(name)}</div><div class="message-content">${previewText(text)}</div></article>`;}
function composer(placeholder){const channel=currentChannel();return `<button id="jump-latest" class="jump-latest" hidden>Jump to latest ↓</button><div class="typing-line is-idle" id="typing-status" role="status" aria-live="off"></div><form class="composer" id="composer"><textarea aria-label="Message" rows="3" placeholder="${placeholder}">${esc(drafts[channel]??'')}</textarea><button aria-label="Send message" title="Send · Enter" type="submit">↗</button></form><div class="composer-hint">Enter to send · Shift+Enter for a new line · scripted preview</div>`;}
function confirmation(){return `<div class="confirmation" id="offer"><div class="speaker">Hana / notebook offer</div><p>${saved?'Kept in the notebook. You can keep editing it.':offerDeferred?'Still a conversation. Nothing has been written.':'Shall I write this into the project notebook as a short direction we can all refer to?'}</p><div class="confirm-actions">${saved?'<button class="solid" id="open-note">Open notebook ↗</button><button class="ghost" id="undo-note">Undo this addition</button>':offerDeferred?'<button class="ghost" id="reoffer-note">Review notebook suggestion</button>':'<button class="solid" id="save-note">Yes, write it down</button><button class="ghost" id="not-yet">Keep talking</button>'}</div></div>`;}
function activePortrait(){if(page==='notebook')return 'hana';if(page!=='room')return agent;return pending.get('room')?.agentId??Object.keys(agents).find(id=>agents[id].name===messages.filter(m=>m.channel==='room'&&m.name!=='You').at(-1)?.name)??'hana';}

function render(){
  const priorReader=$('.reading');
  if(priorReader)readingPositions.set(priorReader.dataset.channel,{top:priorReader.scrollTop,follow:priorReader.scrollHeight-priorReader.scrollTop-priorReader.clientHeight<65});
  scene.dataset.currentScene=page;
  const oldInput=$('#composer textarea'),restoreInput=document.activeElement===oldInput&&!!oldInput;
  const selection=restoreInput?[oldInput.selectionStart,oldInput.selectionEnd]:null;
  const previousPortrait=$('.portrait')?.dataset.agent;
  const stageAgent=activePortrait(),labels={talk:'Personal channel',room:'Studio room',notebook:'Notebook',archive:'Archive'},numbers={talk:'01',room:'02',notebook:'03',archive:'04'};
  $('.nav-title').textContent=study==='signal'?'Follow a thought.':'Pick up where you left off.';
  world.className=`world ${study}`;$('#study-label').textContent=studies[study].label;$('#nav-foot').textContent=studies[study].foot;$('#rationale').textContent=studies[study].rationale;$('#current-place').textContent=labels[page];
  $('#background-word').textContent=page==='room'?'TOGETHER':page==='notebook'?'FIELD NOTES':page==='archive'?'TRACES':'TALK';
  $$('[data-page],[data-destination]').forEach(button=>{button.removeAttribute('aria-current');if((button.dataset.page??button.dataset.destination)===page)button.setAttribute('aria-current','page');});
  const portrait=`<img class="portrait" data-agent="${stageAgent}" alt="" src="../../public/art/gesture/${stageAgent}-portrait.png">`;
  const back=`<div class="scene-context"><button class="back" id="back" ${!history.length&&page==='talk'?'disabled':''} title="Back · Escape">← Back${history.length?' to '+labels[history.at(-1)]:''}</button><span class="scene-folio"><b>${numbers[page]}</b> / ${labels[page]}</span></div>`;
  if(page==='talk'){
    const person=agents[agent];
    scene.innerHTML=portrait+back+`<div class="eyebrow">${person.role} / personal channel</div><h1 class="scene-title">${person.name}.</h1><div class="agent-picker" aria-label="Choose studio member">${Object.entries(agents).map(([id,value])=>`<button data-agent="${id}" class="${id===agent?'active':''}" aria-pressed="${id===agent}">${value.name}</button>`).join('')}</div><div class="reading" tabindex="0" aria-label="Conversation history">${message('You','I want this place to feel like a studio with people in it. Less dashboard, more intent.',true)}${message(person.name,person.intro)}${messages.filter(item=>item.channel===agent).map(item=>message(item.name,item.text,item.name==='You')).join('')}${agent==='hana'?confirmation():`<div class="reply-actions"><button id="ask-hana">Shape this with Hana ↗</button><button id="bring-room">Bring it to the room ↗</button></div>`}</div>${composer('Say what you are thinking…')}`;
  }else if(page==='room'){
    scene.innerHTML=portrait+back+`<div class="eyebrow">Shared thread / after hours</div><h1 class="scene-title">In good company.</h1><div class="room-members" aria-label="Mention a member">${Object.entries(agents).map(([id,value])=>`<button data-mention="${id}">@${value.name}</button>`).join('')}</div><div class="reading group" tabindex="0" aria-label="Conversation history">${message('Nagi','One real interaction. Let me interrupt, let me change my mind, and stop making every thought do a lap of the office.')}${message('Reina','Keep the expression in the edges. The conversation should feel effortless to read.')}${message('Hana','I have the useful distinctions. We can keep talking before any of them become a notebook entry.')}${messages.filter(item=>item.channel==='room').map(item=>message(item.name,item.text,item.name==='You')).join('')}</div>${composer('Join in, or @ someone directly…')}`;
  }else if(page==='notebook'){
    scene.innerHTML=portrait+back+`<div class="eyebrow">Working memory / editable by you</div><h1 class="scene-title">The useful bits.</h1><p class="scene-subtitle">Hana keeps the shape. You keep the final say.</p><div class="folio"><label for="note">${esc($('#project').value)} / working direction</label><textarea id="note">${esc(notebook)}</textarea><div class="index-meta" role="status">Local study notebook · editable by you</div></div><div class="confirm-actions"><button class="solid" id="chat-hana">Discuss this with Hana ↗</button></div>`;
  }else{
    scene.innerHTML=portrait+back+`<div class="eyebrow">Project archive / reference shelf</div><h1 class="scene-title">Keep the good stuff.</h1><p class="scene-subtitle">A quiet index with a little history.</p><div class="archive-list">${[['01','Working direction','Editable notebook'],['02','Visual language','Three menu studies'],['03','Conversation fragments','Open studio room']].map(([number,title,detail],index)=>`<button class="archive-item" data-archive="${index}"><span><b>${number}</b>${title}<small>${detail}</small></span><span aria-hidden="true">↗</span></button>`).join('')}</div><div class="study-caption">${esc(studies[study].subtitle)}</div>`;
  }
  bindScene();updateTyping();
  const reader=$('.reading');
  if(reader){const key=currentChannel(),position=readingPositions.get(key);reader.dataset.channel=key;reader.style.scrollBehavior='auto';reader.scrollTop=position?(position.follow?reader.scrollHeight:position.top):reader.scrollHeight;const update=()=>{const near=reader.scrollHeight-reader.scrollTop-reader.clientHeight<65;if(near)unread.delete(key);$('#jump-latest').hidden=!unread.has(key)||near;readingPositions.set(key,{top:reader.scrollTop,follow:near});};reader.addEventListener('scroll',update,{passive:true});$('#jump-latest').onclick=()=>{reader.scrollTop=reader.scrollHeight;update();};update();}
  if(previousPortrait&&previousPortrait!==stageAgent&&!reduced())animate($('.portrait'),[{opacity:.1,translate:'12px 0'},{opacity:getComputedStyle($('.portrait')).opacity,translate:'0 0'}],{duration:320,easing:'ease-out'});
  if(restoreInput&&$('#composer textarea')){const input=$('#composer textarea');input.focus({preventScroll:true});input.setSelectionRange(...selection);}
}
function updateTyping(){
  const channel=currentChannel(),job=pending.get(channel),row=$('#typing-status');
  if(!row)return;
  row.classList.toggle('is-idle',!job);
  row.innerHTML=job?`<span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="typing-copy" aria-hidden="true"><strong>${agents[job.agentId].name}</strong> is ${esc(agents[job.agentId].phrases[job.phrase])}</span>`:'';
  row.setAttribute('aria-label',job?agents[job.agentId].name+' is composing a preview reply':'No reply pending');
  const form=$('#composer');form.setAttribute('aria-busy',String(!!job));form.querySelector('button').disabled=!!job;
  $$('[data-mention]').forEach(button=>button.classList.toggle('is-composing',!!job&&button.dataset.mention===job.agentId));
}
function send(form){
  const input=form.querySelector('textarea'),text=input.value.trim(),channel=currentChannel();
  if(!text||pending.has(channel))return;
  if(text.length>4000){announce('Keep this preview message under 4,000 characters.');return;}
  const mentioned=text.match(/@(aki|nagi|hana|reina)\b/i)?.[1].toLowerCase();
  const responder=page==='room'?(mentioned??'nagi'):agent;
  messages.push({channel,name:'You',text});drafts[channel]='';
  persist('reina-study-messages',messages);persist('reina-study-drafts',drafts);
  const job={agentId:responder,phrase:(replyCounts[responder]??0)%agents[responder].phrases.length};replyCounts[responder]=(replyCounts[responder]??0)+1;pending.set(channel,job);
  job.phraseTimer=setTimeout(()=>{if(pending.get(channel)!==job)return;job.phrase=(job.phrase+1)%agents[responder].phrases.length;if(currentChannel()===channel)updateTyping();},1350);
  job.timer=setTimeout(()=>{
    if(pending.get(channel)!==job)return;
    clearTimeout(job.phraseTimer);pending.delete(channel);messages.push({channel,name:agents[responder].name,text:agents[responder].reply});persist('reina-study-messages',messages);
    if(['talk','room'].includes(page)&&currentChannel()===channel){const reader=$('.reading'),follow=reader.scrollHeight-reader.scrollTop-reader.clientHeight<65;if(!follow)unread.add(channel);render();announce(agents[responder].name+' replied. This is a scripted preview response.');}else unread.add(channel);
  },agents[responder].delay);
  render();$('.reading').scrollTop=$('.reading').scrollHeight;$('#composer textarea').focus({preventScroll:true});announce(agents[responder].name+' is composing a preview reply.');
}
function bindScene(){
  $('#back').onclick=event=>goBack(event.currentTarget);
  $$('.agent-picker [data-agent]').forEach(button=>button.onclick=()=>{if(agent===button.dataset.agent){if(transitioning){cancelMotion();render();}return;}transition(()=>{agent=button.dataset.agent;render();},button);});
  $('#ask-hana')?.addEventListener('click',event=>transition(()=>{agent='hana';render();},event.currentTarget));
  $('#bring-room')?.addEventListener('click',event=>go('room',event.currentTarget));
  $('#chat-hana')?.addEventListener('click',event=>{agent='hana';go('talk',event.currentTarget);});
  $('#save-note')?.addEventListener('click',()=>{
    if(!saved){saved=true;offerDeferred=false;if(!notebook.includes(keptBlock))notebook+=keptBlock;persist('reina-study-note',notebook);persist('reina-study-note-kept',true);persist('reina-study-note-deferred',false);}
    render();announce('Written to this study’s editable notebook.');
  });
  $('#not-yet')?.addEventListener('click',()=>{offerDeferred=true;persist('reina-study-note-deferred',true);render();announce('Kept in the conversation. Nothing was added.');});
  $('#reoffer-note')?.addEventListener('click',()=>{offerDeferred=false;persist('reina-study-note-deferred',false);render();});
  $('#undo-note')?.addEventListener('click',()=>{if(!notebook.includes(keptBlock)){announce('This addition has been edited. Open the notebook to change it without overwriting your work.');return;}notebook=notebook.replace(keptBlock,'');saved=false;persist('reina-study-note',notebook);persist('reina-study-note-kept',false);render();announce('Removed only Hana’s unchanged addition. Your other notes remain.');});
  $('#open-note')?.addEventListener('click',event=>go('notebook',event.currentTarget));
  $('#note')?.addEventListener('input',event=>{notebook=event.target.value;persist('reina-study-note',notebook);});
  $$('[data-mention]').forEach(button=>button.onclick=()=>{const input=$('#composer textarea');input.value+=(input.value&&!/\s$/.test(input.value)?' ':'')+'@'+agents[button.dataset.mention].name+' ';input.dispatchEvent(new Event('input'));input.focus({preventScroll:true});});
  $$('[data-archive]').forEach(button=>button.onclick=()=>{if(button.dataset.archive==='1')window.open('references.html','_blank','noopener');else go(button.dataset.archive==='0'?'notebook':'room',button);});
  const form=$('#composer');
  if(form){
    const input=form.querySelector('textarea');
    const resize=()=>{input.style.height='auto';input.style.height=Math.min(Math.max(input.scrollHeight,88),180)+'px';};
    input.oninput=()=>{drafts[currentChannel()]=input.value;persist('reina-study-drafts',drafts);resize();};
    input.onkeydown=event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&event.keyCode!==229&&!event.repeat){event.preventDefault();send(form);}};
    form.onsubmit=event=>{event.preventDefault();send(form);};resize();
  }
}
$$('[data-page]').forEach(button=>button.onclick=()=>go(button.dataset.page,button));
$$('[data-study]').forEach(button=>button.onclick=()=>{
  if(study===button.dataset.study)return;closeMain();cancelMotion();study=button.dataset.study;
  $$('[data-study]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));applyPalette();render();stage(true);
});
const mainMenu=$('#main-menu'),mainTrigger=$('#main-menu-open');
$('.topbar').prepend(mainTrigger);const currentPlace=document.createElement('span');currentPlace.id='current-place';currentPlace.textContent='Personal channel';mainTrigger.after(currentPlace);
const allControls=document.createElement('button');allControls.id='main-controls';allControls.className='main-controls';allControls.setAttribute('role','menuitem');allControls.tabIndex=-1;allControls.textContent='All controls / appearance & motion ↗';mainMenu.append(allControls);allControls.onclick=()=>openSettings();
function placeMain(){const b=mainTrigger.getBoundingClientRect();mainMenu.style.left=Math.max(8,Math.min(innerWidth-mainMenu.offsetWidth-8,b.left+5))+'px';mainMenu.style.top=Math.max(8,Math.min(innerHeight-445,b.bottom+3))+'px';}
function closeMain(restore=false){if(mainMenu.matches(':popover-open'))mainMenu.hidePopover();if(restore)mainTrigger.focus({preventScroll:true});}
function openMain(keyboard=false){closeUtility();mainMenu.showPopover();placeMain();if(keyboard)$('[data-destination="'+page+'"]').focus({preventScroll:true});}
mainTrigger.onclick=()=>mainMenu.matches(':popover-open')?closeMain(true):openMain();
mainTrigger.onkeydown=event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();event.stopPropagation();openMain(true);}};
mainMenu.addEventListener('beforetoggle',event=>mainTrigger.setAttribute('aria-expanded',String(event.newState==='open')));
$$('[data-destination]').forEach(button=>button.onclick=()=>{const keyboard=button.matches(':focus-visible');go(button.dataset.destination,button);closeMain();if(keyboard)mainTrigger.focus({preventScroll:true});});
const utilityMenu=$('#utility-menu'),utilityTrigger=$('#settings-open');
function placeUtility(){
  const bounds=utilityTrigger.getBoundingClientRect(),width=utilityMenu.getBoundingClientRect().width;
  utilityMenu.style.left=Math.max(8,Math.min(innerWidth-width-8,bounds.right-width+16))+'px';
  utilityMenu.style.top=Math.max(8,Math.min(innerHeight-338,bounds.bottom-18))+'px';
}
function closeUtility(restore=false){if(utilityMenu.matches(':popover-open'))utilityMenu.hidePopover();if(restore)utilityTrigger.focus({preventScroll:true});}
function openUtility(focus=false){
  closeMain();utilityMenu.showPopover();placeUtility();
  if(focus)utilityMenu.querySelector('[role^="menuitem"]').focus({preventScroll:true});
}
utilityTrigger.onclick=()=>utilityMenu.matches(':popover-open')?closeUtility(true):openUtility();
utilityTrigger.onkeydown=event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();event.stopPropagation();openUtility(true);if(event.key==='ArrowUp')utilityMenu.querySelector('[data-utility="settings"]').focus({preventScroll:true});}};
utilityMenu.addEventListener('beforetoggle',event=>utilityTrigger.setAttribute('aria-expanded',String(event.newState==='open')));
function openSettings(focusTheme=false){
  const fromMain=mainMenu.matches(':popover-open');closeMain();closeUtility();cancelMotion();previousFocus=fromMain?mainTrigger:utilityTrigger;$('#overlay').hidden=false;
  $(focusTheme?'#theme':'#settings-close').focus({preventScroll:true});
  animate($('.settings'),[{opacity:.2,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
}
$$('[data-utility]').forEach(button=>button.onclick=()=>{
  if(button.dataset.utility==='motion'){
    if(media.matches){announce('Your operating system has reduced motion enabled.');return;}
    manualReduce=!manualReduce;persist('reina-study-reduced',manualReduce);syncReduced();
    announce(manualReduce?'Reduced motion on.':'Full motion on.');
  }else openSettings(button.dataset.utility==='appearance');
});
function closeSettings(){$('#overlay').hidden=true;previousFocus?.focus({preventScroll:true});}
$('#settings-close').onclick=closeSettings;
$('#overlay').onclick=event=>{if(event.target===$('#overlay'))closeSettings();};
$('#motion').onclick=()=>{manualReduce=!manualReduce;persist('reina-study-reduced',manualReduce);syncReduced();};
media.addEventListener('change',syncReduced);
$('#theme').onchange=event=>{appearance=event.target.value;persist('reina-study-atmosphere',appearance);applyPalette();};
const restoreTheme=document.createElement('button');restoreTheme.id='restore-theme';restoreTheme.className='ghost';restoreTheme.textContent='Restore study atmosphere';$('#theme').closest('.settings-row').after(restoreTheme);restoreTheme.onclick=()=>{appearance='auto';persist('reina-study-atmosphere',appearance);applyPalette();announce('Restored this study’s default atmosphere.');};
$('#project').onchange=()=>{$('#footer-story').textContent=$('#project').value+' / local visual study';if(page==='notebook')render();};
document.addEventListener('keydown',event=>{
  if(mainMenu.matches(':popover-open')){
    const buttons=$$('#main-menu [role="menuitem"]'),index=buttons.indexOf(document.activeElement);
    if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:index<0?0:(index+(['ArrowDown','ArrowRight'].includes(event.key)?1:-1)+buttons.length)%buttons.length;buttons[next].focus({preventScroll:true});}
    else if(event.key==='Escape'){event.preventDefault();closeMain(true);}
    else if(event.key==='Tab'){closeMain();mainTrigger.focus({preventScroll:true});}
    return;
  }
  if(utilityMenu.matches(':popover-open')){
    const buttons=$$('[data-utility]'),index=buttons.indexOf(document.activeElement);
    if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'].includes(event.key)){
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:index<0?0:(index+(['ArrowDown','ArrowRight'].includes(event.key)?1:-1)+buttons.length)%buttons.length;
      buttons[next].focus({preventScroll:true});
    }else if(event.key==='Escape'){event.preventDefault();closeUtility(true);}
    else if(event.key==='Tab'){closeUtility();utilityTrigger.focus({preventScroll:true});}
    return;
  }
  if(!$('#overlay').hidden){
    if(event.key==='Escape'){event.preventDefault();closeSettings();}
    if(event.key==='Tab'){const controls=Array.from($('#overlay').querySelectorAll('button,select'));if(event.shiftKey&&document.activeElement===controls[0]){event.preventDefault();controls.at(-1).focus();}else if(!event.shiftKey&&document.activeElement===controls.at(-1)){event.preventDefault();controls[0].focus();}}
    return;
  }
  if(/TEXTAREA|INPUT|SELECT/.test(document.activeElement?.tagName))return;
  if(event.key==='Escape'){event.preventDefault();goBack();}
  if(/^[1-4]$/.test(event.key)){event.preventDefault();const button=$$('[data-page]')[+event.key-1];go(button.dataset.page,study==='undertow'?mainTrigger:button);}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelMotion();});
window.addEventListener('resize',()=>{if(mainMenu.matches(':popover-open'))placeMain();if(utilityMenu.matches(':popover-open'))placeUtility();if(transitioning){cancelMotion();render();}});
window.addEventListener('scroll',()=>{if(mainMenu.matches(':popover-open'))placeMain();if(utilityMenu.matches(':popover-open'))placeUtility();},{passive:true});
window.addEventListener('pagehide',()=>{cancelMotion();for(const job of pending.values()){clearTimeout(job.timer);clearTimeout(job.phraseTimer);}pending.clear();});
syncReduced();applyPalette();render();stage(true);
