import {useCallback,useLayoutEffect,useRef,useState} from 'react';

type Position={top:number;follow:boolean;revision:string;unseen:boolean};
/** Follow output only while the reader stays at the bottom. Each channel keeps
 * its place; all scrolling is local to this transcript, never the outer page. */
export function useChatScroll(channel:string,revision:string) {
  const scrollRef=useRef<HTMLDivElement>(null);
  const positions=useRef(new Map<string,Position>());
  const current=useRef(channel),follow=useRef(true);
  const unread=useRef(false);
  const [unseen,setUnseen]=useState(false);
  useLayoutEffect(()=>{
    const el=scrollRef.current;if(!el)return;
    const switched=current.current!==channel;
    current.current=channel;
    const previous=positions.current.get(channel);
    if(switched||!previous){
      follow.current=previous?.follow??true;
      el.scrollTop=follow.current?el.scrollHeight:previous?.top??0;
      unread.current=!!previous&&!previous.follow&&(previous.unseen||previous.revision!==revision);
    }else if(follow.current){el.scrollTop=el.scrollHeight;unread.current=false;}
    else if(previous.revision!==revision)unread.current=true;
    setUnseen(unread.current);
    positions.current.set(channel,{top:el.scrollTop,follow:follow.current,revision,unseen:unread.current});
  },[channel,revision]);
  const onScroll=useCallback(()=>{
    const el=scrollRef.current;if(!el)return;
    follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<64;
    const old=positions.current.get(current.current);
    if(follow.current){unread.current=false;setUnseen(false);}
    positions.current.set(current.current,{top:el.scrollTop,follow:follow.current,revision:old?.revision??'',unseen:unread.current});
  },[]);
  const jumpToLatest=useCallback(()=>{
    const el=scrollRef.current;if(!el)return;
    follow.current=true;unread.current=false;el.scrollTop=el.scrollHeight;setUnseen(false);
    const old=positions.current.get(current.current);
    positions.current.set(current.current,{top:el.scrollTop,follow:true,revision:old?.revision??'',unseen:false});
  },[]);
  return {scrollRef,onScroll,unseen,jumpToLatest};
}
