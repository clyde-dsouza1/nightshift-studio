const {_electron}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Store}=require('../desktop/store.cjs');
(async()=>{
 const root=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('reading-')),store=new Store(dir);
 const rich='**A clear decision** and *a little emphasis*.\n\n- Keep the useful detail\n- Leave room to read\n\n```js\nconst literal = "**not bold in code**";\n```\n\n| Part | State |\n| --- | --- |\n| Chat | Readable |\n\n[Reference](https://example.org/reference)\n\n[Unsafe](javascript:alert(1))\n\n<img src=x onerror=alert(1)>\n\n![Linked image](https://example.org/never-autoload.png)';
 store.put('projects',{id:'p',name:'Reading fixture',folderPath:'',projectType:'general',status:'active'});
 store.put('settings',{id:'settings',lastProjectId:'p',selectedAgentId:'aki',seeded:true,uiVersion:3,theme:'sketchbook',reducedMotion:true});
 for(let i=0;i<40;i++)store.put('messages',{id:'history'+i,projectId:'p',agentId:'aki',role:i%2?'agent':'user',text:i===39?rich:('Older thought '+i+'. ')+('Enough room to read this carefully without the next response pulling us away. ').repeat(4),createdAt:i+1});
 store.put('messages',{id:'hana',projectId:'p',agentId:'hana',role:'agent',text:'A separate conversation.',createdAt:1});
 store.put('teamRooms',{id:'room',projectId:'p',kind:'group-chat',title:'Reading together',status:'completed',createdAt:1,updatedAt:1});
 for(let i=0;i<30;i++)store.put('teamMessages',{id:'group'+i,projectId:'p',roomId:'room',agentId:i%2?'aki':'owner',text:'Group thought '+i+'. '+('Keep a place in this conversation. ').repeat(8),kind:'message',createdAt:i+1});
 store.close();const env={...process.env,NIGHTSHIFT_DATA_DIR:dir};delete env.ELECTRON_RUN_AS_NODE;
 const app=await _electron.launch({...(process.env.NIGHTSHIFT_EXECUTABLE?{executablePath:process.env.NIGHTSHIFT_EXECUTABLE,args:[]}:{args:[root]}),env});
 try{
  const p=await app.firstWindow(),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('never-autoload'))requests.push(r.url());});
  await p.getByRole('textbox',{name:'Message Aki',exact:true}).waitFor();
  assert.equal(await p.evaluate(async()=>{await document.fonts.ready;return [...document.fonts].some(font=>font.family==='Nightshift Chat'&&font.status==='loaded');}),true,'local chat font loads in the actual application');
  const body=p.locator('.message-scroll');
  assert.equal(await p.locator('.chat-text strong').filter({hasText:'A clear decision'}).count(),1);
  assert.equal(await p.locator('.chat-text em').filter({hasText:'a little emphasis'}).count(),1);
  assert.match(await p.locator('.chat-text pre code').innerText(),/\*\*not bold in code\*\*/);
  assert.equal(await p.locator('.chat-text table').count(),1);
  assert.equal(await p.locator('.chat-text a[href="https://example.org/reference"]').count(),1);
  assert.equal(await p.locator('.chat-text a[href^="javascript:"]').count(),0);
  assert.equal(await p.locator('.chat-text img').count(),0);assert.deepEqual(requests,[]);
  assert.ok(await body.evaluate(el=>el.scrollHeight-el.scrollTop-el.clientHeight<5),'initial chat opens at latest');
  await app.evaluate(({app})=>{
   const load=process.mainModule.require.bind(process.mainModule),{Runtime}=load(load('path').join(app.getAppPath(),'desktop/runtime.cjs'));
   Runtime.prototype.infer=async function(){let text='';for(let i=0;i<12;i++){await new Promise(r=>setTimeout(r,200));const part=i===0?'**Reply in progress**\n\n':'Readable stream '+i+'. ';text+=part;this.emit('delta',part);}return {status:'completed',model:'offline-fixture',text:text+'\n\n**Finished without moving your place.**'};};
  });
  const input=p.getByRole('textbox',{name:'Message Aki',exact:true});
  await input.fill('Please explain this carefully');await input.press('Enter');await p.locator('.live-message .chat-text strong').waitFor();
  await body.evaluate(el=>{el.scrollTop=140;el.dispatchEvent(new Event('scroll'));});
  await p.getByText('Finished without moving your place.',{exact:true}).waitFor();
  assert.ok(Math.abs(await body.evaluate(el=>el.scrollTop)-140)<3,'stream/completion preserves reading position');
  await p.getByRole('button',{name:'Jump to latest ↓',exact:true}).waitFor();
  await p.getByRole('button',{name:'Talk to Hana',exact:true}).click();await p.getByRole('button',{name:'Talk to Aki',exact:true}).click();
  assert.ok(Math.abs(await body.evaluate(el=>el.scrollTop)-140)<3,'agent switch restores its reading position');
  await p.getByRole('button',{name:'Jump to latest ↓',exact:true}).click();
  assert.ok(await body.evaluate(el=>el.scrollHeight-el.scrollTop-el.clientHeight<5));
  await input.fill('Long draft\n'+('A little more writing room.\n').repeat(12));
  const writing=await input.boundingBox();assert.ok(writing.height>=84&&writing.height<=181);
  await p.screenshot({path:path.join(root,'designs/reina-menu-studies/production-reading.png')});
  await p.getByRole('button',{name:'Studio Room',exact:true}).click();
  const group=p.locator('.message-scroll'),groupInput=p.getByRole('textbox',{name:'Team brief',exact:true});
  await groupInput.fill('@aki Check the conversation');await groupInput.press('Enter');await p.locator('.is-streaming').waitFor();
  await group.evaluate(el=>{el.scrollTop=110;el.dispatchEvent(new Event('scroll'));});
  await p.getByText('Finished without moving your place.',{exact:true}).waitFor();
  assert.ok(Math.abs(await group.evaluate(el=>el.scrollTop)-110)<3,'group stream/completion preserves reading position');
  await p.getByRole('button',{name:'Jump to latest ↓',exact:true}).click();
  assert.ok(await group.evaluate(el=>el.scrollHeight-el.scrollTop-el.clientHeight<5));
  for(const [width,height]of [[1480,980],[1040,760],[760,900]]){
   await app.evaluate(({BrowserWindow},size)=>BrowserWindow.getAllWindows()[0].setSize(...size),[width,height]);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'readable width '+width);
   const bounds=await groupInput.boundingBox();assert.ok(bounds.width>220&&bounds.height>=84);
  }
  assert.deepEqual(errors,[]);console.log('READING PASS: personal/group safe Markdown, raw HTML/unsafe links/automatic remote images blocked, fenced literal code, live stream and completion preserve scrolled reading, per-agent place, jump latest, larger composer and 1480/1040/760 widths. Offline fixtures only.');
 }finally{await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
