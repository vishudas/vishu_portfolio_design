/* Gentle wheel easing for the branding page. Native touch, keyboard and reduced-motion scrolling stay available. */
(() => {
 'use strict';
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let frame = 0, current = window.scrollY, target = current, lastTime = 0, applied = current;
 const limit = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
 const clamp = y => Math.max(0, Math.min(limit(), y));
 const cancel = () => { if (frame) cancelAnimationFrame(frame); frame = 0; current = target = applied = window.scrollY; lastTime = 0; };
 function animate(now) {
   const dt = Math.min(50, Math.max(1, now - (lastTime || now - 16.67)));
   lastTime = now;
   target = clamp(target);
   current += (target - current) * (1 - Math.exp(-dt / 115));
   const done = Math.abs(target - current) < .65;
   if (done) current = target;
   applied = current;
   window.scrollTo({top: current, behavior: 'instant'});
   if (done) { frame = 0; lastTime = 0; } else frame = requestAnimationFrame(animate);
 }
 function nestedScroll(e, dy) {
   for (let el=e.target instanceof Element?e.target:null; el && el!==document.body; el=el.parentElement) {
     if (el.matches('input,textarea,select,[contenteditable=true]')) return true;
     const overflow = getComputedStyle(el).overflowY;
     if ((overflow==='auto'||overflow==='scroll') && el.scrollHeight>el.clientHeight+1 &&
          (dy>0?el.scrollTop+el.clientHeight<el.scrollHeight-1:el.scrollTop>0)) return true;
   }
   return false;
 }
 addEventListener('wheel', e => {
   if (reduced.matches || !e.cancelable || e.defaultPrevented || e.ctrlKey || e.metaKey || Math.abs(e.deltaX)>Math.abs(e.deltaY) || document.fullscreenElement) return;
   let delta = e.deltaY * (e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
   if (!delta || nestedScroll(e,delta)) return;
   if (!frame) { current = target = applied = window.scrollY; lastTime=0; }
   if (frame && Math.sign(delta)!==Math.sign(target-current)) target=current;
   const next=clamp(target+delta*.88);
   if (Math.abs(next-target)<.01 && !frame) return;
   e.preventDefault(); target=next;
   if (!frame) frame=requestAnimationFrame(animate);
 }, {passive:false});
 addEventListener('scroll', () => {if(frame && Math.abs(window.scrollY-applied)>2) cancel();}, {passive:true});
 addEventListener('keydown', cancel, {passive:true});
 addEventListener('pointerdown', cancel, {passive:true});
 addEventListener('touchstart', cancel, {passive:true});
 addEventListener('resize', cancel, {passive:true});
 addEventListener('pagehide', cancel);
 reduced.addEventListener('change', cancel);
})();
