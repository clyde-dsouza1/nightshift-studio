import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, ArrowUpRight, ArrowLeft, Settings, Users, Palette, Coffee, PanelRight, Moon, Eye, Gauge } from 'lucide-react';
import { useStudio } from '@/lib/studio/store';
import { AGENTS } from '@/lib/studio/model';
import { THEMES, themeById } from '@/lib/studio/themes';
import type { View } from './Shell';

type Branch = 'main' | 'tools' | 'people' | 'appearance';
type Props = { view: View; navigate: (view: View) => void; inboxCount: number; openRoster: () => void; openUsage: () => void };
const destinations: {id: View; label: string; aria: string}[] = [
  {id:'desk',label:'Talk',aria:'Personal chat'}, {id:'team',label:'Studio Room',aria:'Studio Room'},
  {id:'notebook',label:'Notebook',aria:'Studio notebook'}, {id:'assets',label:'Project library',aria:'Project library'},
];

export function StudioMenu({ view, navigate, inboxCount, openRoster, openUsage }: Props) {
  const { settings, actions } = useStudio();
  const trigger = useRef<HTMLButtonElement>(null), menu = useRef<HTMLDivElement>(null);
  const [open,setOpen] = useState(false), [branch,setBranch] = useState<Branch>('main');
  const focusOnCommit=useRef(false);
  const currentTheme=themeById(settings.theme), panelAvailable=view==='desk'||view==='notebook';
  const close=(restore=false)=>{menu.current?.hidePopover();if(restore)trigger.current?.focus({preventScroll:true});};
  const place=()=>{const el=menu.current,button=trigger.current;if(!el||!button)return;const b=button.getBoundingClientRect();el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,b.left+4))+'px';el.style.top=Math.max(8,Math.min(innerHeight-el.offsetHeight-8,b.bottom+6))+'px';};
  const focusFirst=()=>menu.current?.querySelector<HTMLElement>('[role^="menuitem"]:not(:disabled)')?.focus({preventScroll:true});
  const show=(keyboard=false)=>{focusOnCommit.current=keyboard;setBranch('main');menu.current?.showPopover();place();if(keyboard&&open)focusFirst();};
  const chooseBranch=(next:Branch)=>{focusOnCommit.current=true;setBranch(next);if(branch===next)focusFirst();};
  const go=(next:View)=>{navigate(next);close(true);};
  useEffect(()=>{const el=menu.current;if(!el)return;const toggle=(event:Event)=>setOpen((event as ToggleEvent).newState==='open');el.addEventListener('toggle',toggle);const resize=()=>{if(el.matches(':popover-open'))place();};window.addEventListener('resize',resize);return()=>{el.removeEventListener('toggle',toggle);window.removeEventListener('resize',resize);};},[]);
  useLayoutEffect(()=>{if(open){place();if(focusOnCommit.current){focusOnCommit.current=false;focusFirst();}}},[open,branch]);
  const keyboard=(event:React.KeyboardEvent<HTMLDivElement>)=>{
    const controls=Array.from(menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)')??[]),index=controls.indexOf(document.activeElement as HTMLElement);
    if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'].includes(event.key)){
      event.preventDefault();event.stopPropagation();
      if(event.key==='ArrowLeft'&&branch!=='main'){chooseBranch('main');return;}
      const next=event.key==='Home'?0:event.key==='End'?controls.length-1:index<0?0:(index+(['ArrowDown','ArrowRight'].includes(event.key)?1:-1)+controls.length)%controls.length;
      controls[next]?.focus({preventScroll:true});
    } else if(event.key==='Escape'){event.preventDefault();event.stopPropagation();if(branch!=='main')chooseBranch('main');else close(true);}
    else if(event.key==='Tab'){close();trigger.current?.focus({preventScroll:true});}
  };
  return <>
    <button ref={trigger} className="studio-menu-trigger" aria-label="Open studio menu" aria-haspopup="menu" aria-expanded={open} aria-controls="studio-menu" onClick={()=>open?close(true):show()} onKeyDown={event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();show(true);}}}><span className="menu-orbit" aria-hidden="true">◒</span><span>Menu</span><ChevronDown size={13}/></button>
    <div ref={menu} id="studio-menu" className={`studio-menu-popover branch-${branch}`} popover="auto" role="menu" aria-label={branch==='main'?'Studio destinations':branch==='tools'?'All studio tools':branch==='people'?'Studio members':'Studio appearance'} onKeyDown={keyboard}>
      {branch==='main'?<>
        <span className="studio-menu-orbit" aria-hidden="true"/>
        {destinations.map((item,index)=><button key={item.id} role="menuitem" tabIndex={-1} aria-label={item.aria} aria-current={view===item.id?'page':undefined} className="studio-menu-blade" data-destination={item.id} style={{'--fan-index':index,'--drop-x':`${[0,30,42,27][index]}px`,'--drop-y':`${50+index*74}px`,'--drop-angle':`${[-9,-3,4,10][index]}deg`} as React.CSSProperties} onClick={()=>go(item.id)}><span>{item.label}</span><ArrowUpRight size={20}/></button>)}
        <div className="studio-menu-footer"><button role="menuitem" tabIndex={-1} onClick={()=>chooseBranch('people')}><Users size={14}/>Talk to someone <ArrowUpRight size={13}/></button><button role="menuitem" tabIndex={-1} onClick={()=>chooseBranch('tools')}><Settings size={14}/>All tools & controls <ArrowUpRight size={13}/></button><span aria-hidden="true">↑ ↓ Choose · Enter Go · Esc Close</span></div>
      </>:<div className="studio-menu-sheet">
        <header><button role="menuitem" tabIndex={-1} className="studio-menu-back" aria-label="Back to main menu" onClick={()=>chooseBranch('main')}><ArrowLeft size={14}/>Menu</button><span>{branch==='tools'?'The useful controls':branch==='people'?'Who are we talking to?':'A different afterhours'}</span></header>
        <div className="studio-menu-list">
          {branch==='people'?<>{['aki','hana','nagi','reina'].map(id=>{const agent=AGENTS.find(a=>a.id===id)!;return <button key={id} role="menuitem" tabIndex={-1} aria-label={`Talk to ${agent.name}`} aria-current={view==='desk'&&settings.selectedAgentId===id?'page':undefined} onClick={()=>{actions.updateSettings({selectedAgentId:id});go('desk');}}><span className="studio-menu-initial">{agent.initial}</span><span><b>{agent.name}</b><small>{{aki:'Engineering',hana:'Design',nagi:'Experience',reina:'Creative'}[id]}</small></span><ArrowUpRight size={15}/></button>;})}<button role="menuitem" tabIndex={-1} onClick={()=>{close(true);openRoster();}}>Meet the whole studio <ArrowUpRight size={14}/></button></>:branch==='appearance'?<>
            {THEMES.map(theme=><button key={theme.id} role="menuitemradio" tabIndex={-1} aria-label={theme.name} aria-checked={currentTheme.id===theme.id} onClick={()=>{actions.updateSettings({theme:theme.id});close(true);}}><span className="theme-swatch" style={{background:theme.canvas,borderColor:theme.accent}}/><span><b>{theme.name}</b><small>{theme.description}</small></span>{currentTheme.id===theme.id&&<span aria-hidden="true">●</span>}</button>)}
            <button role="menuitemcheckbox" tabIndex={-1} aria-checked={!settings.hideArtwork} onClick={()=>actions.updateSettings({hideArtwork:!settings.hideArtwork})}><Eye size={15}/><span>Character drawings<small>{settings.hideArtwork?'Hidden':'Visible'}</small></span></button>
          </>:<>
            <button role="menuitem" tabIndex={-1} onClick={()=>go('inbox')}>Needs you {inboxCount>0&&<span className="count-badge">{inboxCount}</span>}</button>
            <button role="menuitem" tabIndex={-1} onClick={()=>go('bible')}>Project bible <ArrowUpRight size={14}/></button>
            <button role="menuitem" tabIndex={-1} onClick={()=>go('memory')}>Memory <ArrowUpRight size={14}/></button>
            <button role="menuitem" tabIndex={-1} onClick={()=>go('atlas')}>Feature Atlas <ArrowUpRight size={14}/></button>
            <button role="menuitem" tabIndex={-1} onClick={()=>{close(true);openRoster();}}><Users size={15}/>Meet the studio</button>
            <button role="menuitem" tabIndex={-1} onClick={()=>chooseBranch('appearance')}><Palette size={15}/>Appearance & themes <ArrowUpRight size={14}/></button>
            <button role="menuitemcheckbox" tabIndex={-1} aria-checked={settings.focusMode??false} onClick={()=>actions.updateSettings({focusMode:!settings.focusMode})}><Coffee size={15}/><span>Focus mode<small>{settings.focusMode?'On · fewer decorations':'Off'}</small></span></button>
            <button role="menuitemcheckbox" tabIndex={-1} aria-checked={settings.reducedMotion??false} onClick={()=>actions.updateSettings({reducedMotion:!settings.reducedMotion})}><Moon size={15}/><span>Less motion<small>{settings.reducedMotion?'On':'Off · system preference also applies'}</small></span></button>
            <button role="menuitemcheckbox" tabIndex={-1} aria-checked={settings.rightPanelOpen??false} disabled={!panelAvailable} onClick={()=>{actions.updateSettings({rightPanelOpen:!settings.rightPanelOpen});close(true);}}><PanelRight size={15}/><span>{settings.rightPanelOpen?'Hide side panel':'Show side panel'}<small>{panelAvailable?'Project context & suggestions':'Available in chat and notebook'}</small></span></button>
            <button role="menuitem" tabIndex={-1} onClick={()=>{close();openUsage();}}><Gauge size={15}/>Usage and limits</button>
            <button role="menuitem" tabIndex={-1} aria-label="Settings & status" onClick={()=>go('settings')}><Settings size={15}/>Settings & status <ArrowUpRight size={14}/></button>
          </>}
        </div>
      </div>}
    </div>
  </>;
}
