// Ease vertical wheel input on the native page scroller. Touch and keys stay native.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const wheelScale = 0.85;
  const wheelCoastMs = 228;
  let frame = 0, lastTime = 0, current = 0, target = 0, applied = 0;
  let lead = 0, fineInput = false;

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }

  function animate(now) {
    // A link, browser navigation or another control may have moved the page.
    if (Math.abs(scrollY - applied) > 1) return stop();
    const dt = lastTime ? Math.min(50, now - lastTime) : 1000 / 60;
    lastTime = now;
    // Soften each wheel notch first, then let the page coast to the same
    // destination. Both stages converge without bouncing past the target.
    lead += (target - lead) * (1 - Math.exp(-dt / (fineInput ? 16 : 34)));
    current += (lead - current) * (1 - Math.exp(-dt / (fineInput ? 52 : wheelCoastMs)));
    const done = Math.abs(target - current) < 0.6;
    if (done) current = target;
    // Keep subpixel precision between frames, without starting a second CSS animation.
    applied = current;
    window.scrollTo({top: current, behavior: 'instant'});
    if (done) stop();
    else frame = requestAnimationFrame(animate);
  }

  function nativeScroll(event) {
    if (document.fullscreenElement || document.querySelector('dialog[open]')) return true;
    if (['hidden', 'clip'].includes(getComputedStyle(root).overflowY)) return true;
    for (const el of event.composedPath()) {
      if (el === document.body || el === root) break;
      if (!(el instanceof Element)) continue;
      if (el.matches('input, textarea, select') || el.isContentEditable) return true;
      const style = getComputedStyle(el);
      if ((style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          (el.scrollHeight > el.clientHeight || style.overscrollBehaviorY !== 'auto')) return true;
    }
    return false;
  }

  function wheel(event) {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey ||
        event.shiftKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        nativeScroll(event)) return stop();

    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientHeight : 1;
    const delta = event.deltaY * unit;
    const max = Math.max(0, root.scrollHeight - root.clientHeight);
    // On reversal, discard the previous glide and start at the visible position.
    if (!frame || Math.abs(scrollY - applied) > 1 || (target - current) * delta < 0) {
      current = lead = target = applied = scrollY;
      fineInput = event.deltaMode === 0 && Math.abs(delta) < 40;
    }
    // Reduce wheel travel while keeping fine trackpad and whole-page distances intact.
    const travel = fineInput || event.deltaMode === 2 ? delta : delta * wheelScale;
    target = Math.max(0, Math.min(max, target + travel));
    if (target === current) return stop();
    event.preventDefault();
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function updateMotion() {
    stop();
    if (reduced.matches) removeEventListener('wheel', wheel);
    else addEventListener('wheel', wheel, {passive: false});
  }
  for (const type of ['pointerdown', 'touchstart', 'keydown', 'resize', 'pagehide', 'hashchange']) {
    addEventListener(type, stop, {passive: true, capture: true});
  }
  reduced.addEventListener('change', updateMotion);
  updateMotion();
})();
