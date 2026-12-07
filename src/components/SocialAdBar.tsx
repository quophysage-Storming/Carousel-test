import { useEffect, useRef } from 'react';

const SOCIAL_AD_SCRIPT_SRC = 'https://carwheelcn.com/14/d9db614777c7ea44bf5a857995fe6d82';

export function SocialAdBar() {
  const slotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = slotRef.current;
    if (!container) return;

    // Neutralize any accidental full-viewport invisible click-trap nodes injected onto body
    // without disturbing legitimate Social Bar widgets or interactive elements.
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.id === 'root' || node.contains(container)) return;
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

    // Defer 1 tick so React StrictMode dev double-mount never fires duplicate network requests
    const timer = window.setTimeout(() => {
      if (!slotRef.current) return;
      slotRef.current.innerHTML = '';
      const script = document.createElement('script');
      script.src = SOCIAL_AD_SCRIPT_SRC;
      script.async = true;
      script.setAttribute('data-cfasync', 'false');
      slotRef.current.appendChild(script);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      container.innerHTML = '';
    };
  }, []);

  return (
    <div className="px-2 sm:px-6 mt-2 shrink-0 relative z-10">
      <div
        ref={slotRef}
        id="social-ad-bar-slot"
        className="w-full flex items-center justify-center"
      />
    </div>
  );
}
