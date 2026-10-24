import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {memo} from 'react';

// Replies are text, never executable HTML. Remote images are links rather than
// automatic requests, and only explicit HTTPS links open outside the studio.
export const ChatText=memo(function ChatText({text}:{text:string}) {
  return <div className="chat-text"><Markdown remarkPlugins={[remarkGfm]} skipHtml components={{
    a:({href,children})=>href?.startsWith('https://')?<a href={href} target="_blank" rel="noopener noreferrer">{children}</a>:<span>{children}</span>,
    img:({src,alt})=>src?.startsWith('https://')?<a href={src} target="_blank" rel="noopener noreferrer">{alt||'Open linked image'} ↗</a>:<span>{alt||'Image'}</span>,
    table:({children})=><div className="chat-table"><table>{children}</table></div>,
  }}>{text}</Markdown></div>;
});
