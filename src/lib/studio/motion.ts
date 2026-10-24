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
let activeSweep: (() => void) | undefined;

// The clicked menu item launches the arrow; a new navigation cancels the old one.
export function sweepPage(origin?: PageOrigin) {
  activeSweep?.();
  if (!motionAllowed()) return;
  const width = window.innerWidth * 1.3, height = window.innerHeight * 1.1;
  const x = Math.max(0, Math.min(window.innerWidth, origin?.x ?? 0));
  const y = Math.max(0, Math.min(window.innerHeight, origin?.y ?? window.innerHeight / 2));
  const curtain = document.createElement('div');
  curtain.className = 'page-arrow-wipe';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.dataset.originX = String(x); curtain.dataset.originY = String(y);
  Object.assign(curtain.style, { left: '0', top: '0', width: `${width}px`, height: `${height}px`, transformOrigin: '50% 50%' });
  document.body.append(curtain);
  const animation = curtain.animate([
    { transform: `translate(${x - width / 2}px, ${y - height / 2}px) scale(.035,.075)`, opacity: .25 },
    { transform: `translate(${x - width / 2 + 70}px, ${y - height / 2}px) scale(.14,.12)`, opacity: 1, offset: .15 },
    { transform: 'translate(-12vw,-5vh) scale(1)', opacity: 1, offset: .43 },
    { transform: 'translate(-12vw,-5vh) scale(1)', opacity: 1, offset: .53 },
    { transform: 'translate(110vw,-5vh) scale(1)', opacity: 1 },
  ], { duration: 650, easing: 'cubic-bezier(.65,0,.25,1)' });
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let cleaned = false;
  const clean = () => {
    if (cleaned) return;
    cleaned = true;
    animation.onfinish = null; animation.oncancel = null; animation.cancel(); curtain.remove();
    observer.disconnect(); media.removeEventListener('change', stop);
    if (activeSweep === clean) activeSweep = undefined;
  };
  const stop = () => { if (!motionAllowed()) clean(); };
  const observer = new MutationObserver(stop);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion','data-focus'] });
  media.addEventListener('change', stop);
  animation.onfinish = clean; animation.oncancel = clean;
  activeSweep = clean;
  return clean;
}
