'use client';

import gsap from 'gsap';

const CITRUS_COLORS = ['#ffd23f', '#1fbf75', '#fff7e6', '#5b1fa8'];

export function triggerCitrusSplash(container: HTMLElement | null) {
  if (!container || typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const burstHost = document.createElement('span');
  burstHost.setAttribute('aria-hidden', 'true');
  burstHost.style.position = 'absolute';
  burstHost.style.left = '50%';
  burstHost.style.top = '50%';
  burstHost.style.pointerEvents = 'none';
  burstHost.style.zIndex = '30';
  container.appendChild(burstHost);

  const particles: HTMLElement[] = [];
  const count = 10;

  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    const size = 5 + (i % 3) * 2;
    dot.style.position = 'absolute';
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.borderRadius = '9999px';
    dot.style.backgroundColor = CITRUS_COLORS[i % CITRUS_COLORS.length];
    dot.style.left = '0';
    dot.style.top = '0';
    dot.style.transform = 'translate(-50%, -50%)';
    burstHost.appendChild(dot);
    particles.push(dot);
  }

  const tl = gsap.timeline({
    onComplete: () => {
      burstHost.remove();
    },
  });

  particles.forEach((dot, i) => {
    const angle = (Math.PI * 2 * i) / count;
    const distance = 28 + (i % 3) * 14;
    const targetX = Math.cos(angle) * distance;
    const targetY = Math.sin(angle) * distance;

    tl.to(
      dot,
      {
        x: targetX,
        y: targetY,
        scale: 0.25,
        opacity: 0,
        duration: 0.52,
        ease: 'expo.out',
      },
      0
    );
  });
}
