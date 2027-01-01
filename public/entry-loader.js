(() => {
  const icon = document.createElement('link');
  icon.rel = 'icon';
  icon.href = '/favicon.ico?v=1';
  document.head.appendChild(icon);

  // Branding pages already include this script. Run it even when the intro is skipped.
  if (!document.querySelector('script[src="/branding-smooth-scroll.js"]')) {
    import('/branding-smooth-scroll.js');
  }

  const root = document.documentElement;
  if (!root.classList.contains('folio-loading')) return;
  const overlay = document.createElement('div');
  overlay.id = 'folio-entry-loader';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-label', 'Loading portfolio');
  overlay.innerHTML = `<div class="folio-loader-lockup" aria-hidden="true">
    <svg class="folio-signature" viewBox="0 0 245 90" xmlns="http://www.w3.org/2000/svg">
      <path class="folio-flourish" pathLength="1" d="M-95 53 C-58 14 -20 25 13 33 S64 33 78 13"/>
      <path pathLength="1" style="--delay:.58s;--duration:.43s" d="M19 24 C24 24 28 31 31 43 L44 76 Q47 83 52 72 L76 15"/>
      <path pathLength="1" style="--delay:.91s;--duration:.24s" d="M88 47 L82 69 Q79 80 88 78 Q97 76 103 65"/>
      <path pathLength="1" style="--delay:1.03s;--duration:.14s" d="M92 32 l1 -2"/>
      <path pathLength="1" style="--delay:1.10s;--duration:.29s" d="M129 46 C119 36 105 43 107 54 C108 60 130 60 125 70 C121 81 105 82 100 73"/>
      <path pathLength="1" style="--delay:1.25s;--duration:.37s" d="M135 77 L150 19 Q153 12 155 19 C158 36 146 51 139 57 Q153 41 162 47 Q168 50 163 66 Q160 80 168 79 Q176 77 180 68"/>
      <path pathLength="1" style="--delay:1.46s;--duration:.36s" d="M186 46 Q177 64 181 75 Q185 84 197 76 Q207 67 212 46 Q206 66 210 75 Q217 85 230 65"/>
    </svg>
    <span class="folio-portfolio">${[...'Portfolio'].map((letter,i)=>`<span style="--i:${i}">${letter}</span>`).join('')}</span>
  </div><div class="folio-curtain" aria-hidden="true"></div>`;
  document.body.prepend(overlay);
  root.classList.add('folio-loader-ready');
  const start = performance.now();
  let leaving = false;
  let fallback;
  const cleanup = () => {
    overlay.remove();
    root.classList.remove('folio-loading', 'folio-loader-ready');
    root.dataset.entryState = 'complete';
    try { sessionStorage.setItem('vishu-entry-seen-v1','1'); } catch {}
  };
  const leave = () => {
    if (leaving) return;
    leaving = true;
    clearTimeout(fallback);
    overlay.classList.add('folio-loader-leave');
    root.dataset.entryState = 'revealing';
    root.classList.add('folio-entry-revealing');
    overlay.addEventListener('animationend', (event) => {
      if (event.target === overlay && event.animationName === 'folio-exit') cleanup();
    });
    setTimeout(cleanup, 1180);
  };
  const ready = () => setTimeout(leave, Math.max(0, 2700 - (performance.now() - start)));
  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready, {once:true});
  fallback = setTimeout(leave, 3500);
  window.addEventListener('pagehide', cleanup, {once:true});
})();
