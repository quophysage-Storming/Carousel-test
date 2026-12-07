import { useEffect, useRef } from 'react';

const BANNER_AD_SRC = 'https://carwheelcn.com/21/7c8a931ec08d56c8ba18416330dec3bb';
const BANNER_CONTAINER_ID = 'container-7c8a931ec08d56c8ba18416330dec3bb';

export function BannerAd() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const target = containerRef.current;
    if (!host || !target) return;

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.id === 'root' || node.contains(host)) return;
          const style = window.getComputedStyle(node);
          const isFullViewport =
            (style.position === 'fixed' || style.position === 'absolute') &&
            node.offsetWidth >= window.innerWidth * 0.85 &&
            node.offsetHeight >= window.innerHeight * 0.85;
          if (isFullViewport) {
            node.style.pointerEvents = 'none';
            node.style.display = 'none';
          }
        });
      }
    });

    observer.observe(document.body, { childList: true });

    const timer = window.setTimeout(() => {
      if (!hostRef.current || !containerRef.current) return;
      containerRef.current.innerHTML = '';

      const existing = hostRef.current.querySelector(`script[src="${BANNER_AD_SRC}"]`);
      if (existing) existing.remove();

      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('fetchpriority', 'high');
      script.setAttribute('data-cfasync', 'false');
      script.src = BANNER_AD_SRC;
      hostRef.current.insertBefore(script, containerRef.current);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      const existing = host.querySelector(`script[src="${BANNER_AD_SRC}"]`);
      if (existing) existing.remove();
      target.innerHTML = '';
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="px-2 sm:px-6 mt-1.5 shrink-0 relative z-0 w-full flex justify-center overflow-hidden"
    >
      <div
        ref={containerRef}
        id={BANNER_CONTAINER_ID}
        className="w-full max-w-[728px] max-h-[56px] sm:max-h-[68px] overflow-hidden rounded-[14px]"
      />
    </div>
  );
}
