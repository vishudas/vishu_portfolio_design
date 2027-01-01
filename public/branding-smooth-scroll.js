// Ease vertical wheel input on the native page scroller. Touch and keys stay native.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const wheelScale = 0.75;
  const glideMs = 1550;
  const glides = [];
  let frame = 0, target = 0, applied = 0;
  let previousInput = -Infinity, lastFrame = null;

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    glides.length = 0;
    previousInput = -Infinity;
    lastFrame = null;
  }

  function animate(now) {
    // Leave browser navigation, focus changes and anchors in control.
    if (Math.abs(scrollY - applied) > 1) return stop();

    // Each notch follows its own curve. Overlapping notches add smoothly
    // without restarting the motion or extending the older ones.
    let remaining = 0, active = 0;
    for (const glide of glides) {
      if (glide.start === null) glide.start = lastFrame ?? now - 1000 / 60;
      const t = (now - glide.start) / glide.duration;
      if (t >= 1) continue;
      remaining += glide.distance * (1 - t) ** 4 * (1 + 2.5 * t);
      glides[active++] = glide;
    }
    lastFrame = now;
    glides.length = active;
    const done = Math.abs(remaining) < 0.5;
    applied = done ? target : target - remaining;
    window.scrollTo({top: applied, behavior: 'instant'});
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
    // Start a reversal at the position actually visible to the user.
    if (frame && (Math.abs(scrollY - applied) > 1 || (target - applied) * delta < 0)) stop();
    if (!frame) target = applied = scrollY;

    // A single small wheel notch still gets the full glide. Only a stream
    // of fine, closely spaced pixel deltas needs a shorter trackpad response.
    const fine = event.deltaMode === 0 && Math.abs(delta) < 12 &&
      event.timeStamp - previousInput < 32;
    previousInput = event.timeStamp;
    const travel = fine || event.deltaMode === 2 ? delta : delta * wheelScale;
    const next = Math.max(0, Math.min(max, target + travel));
    if (next === target) {
      if (frame) event.preventDefault();
      return;
    }
    event.preventDefault();
    const duration = fine ? 180 : glideMs;
    const last = glides[glides.length - 1];
    if (last && last.start === null && last.duration === duration) {
      last.distance += next - target;
    } else {
      glides.push({distance: next - target, duration, start: null});
    }
    target = next;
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
