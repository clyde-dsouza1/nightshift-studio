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
