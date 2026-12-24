/* TheDayZero · the four sessions as a walk. The road (assets/scene/walk.svg) slides past as you scroll
   and the figure walks to each stop. Without JS, or with reduced motion, the stops read as a plain list. */
(function(){
  'use strict';
  var W = window, D = document, F = W.TDZFigure, box = D.querySelector('[data-walk]');
  if (!box || !F || (W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  box.classList.add('live');
  var pin = box.querySelector('.walk-pin'), art = box.querySelector('.walk-art'), road = box.querySelector('.walk-road'), man = box.querySelector('.walk-man'), path = man.querySelector('path');
  var sun = box.querySelector('.sun'), stops = Array.prototype.slice.call(box.querySelectorAll('.stop')), ticks = Array.prototype.slice.call(box.querySelectorAll('.walk-nav button'));
  var RW = 4300, RH = 446, GY = 390;                                        // road drawing, in its own units
  var KEY = [[0, 300], [.05, 505], [.2, 505], [.34, 1285], [.48, 1285], [.62, 2125], [.77, 2125], [.92, 2965], [1, 2965]];
  var POSE = ['phone', 'stand', 'point', 'wave'], CUT = [.27, .55, .845];    // where the words change
  var k = 1, vw = 0, fx = 0, x = 300, sp = 0, now = -1, near = false, raf = 0;
  function size(){
    vw = pin.clientWidth; k = art.clientHeight / RH; fx = vw * (vw < 700 ? .2 : .3);
    road.style.width = RW * k + 'px'; man.style.height = 200 * k + 'px'; man.style.width = 160 * k + 'px'; man.style.left = fx - 80 * k + 'px'; man.style.top = (GY - 196) * k + 'px';
  }
  function prog(){ var r = box.getBoundingClientRect(), t = r.height - W.innerHeight; return Math.max(0, Math.min(1, -r.top / (t || 1))); }
  function where(p){ for (var i = 1; i < KEY.length; i++) if (p <= KEY[i][0]){ var a = KEY[i - 1], b = KEY[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); } return 2965; }
  function mix(a, b, t){ var o = {}; for (var q in b) o[q] = (a[q] || 0) + ((b[q] || 0) - (a[q] || 0)) * t; return o; }
  function draw(){
    raf = 0;
    var p = prog(), to = where(p), dx = (to - x) * .16; x += dx; if (Math.abs(to - x) < .3) x = to;
    sp += (Math.min(1, Math.abs(dx) / 2.2) - sp) * .2;                       // 0 = standing, 1 = walking
    var at = p < CUT[0] ? 0 : p < CUT[1] ? 1 : p < CUT[2] ? 2 : 3;
    var w = F.walk(x * Math.PI / 77), pose = mix(Object.assign({ nod:0 }, F.POSE[POSE[at]]), w, sp), back = to < x - 1;
    path.setAttribute('d', F.man(pose)); path.setAttribute('transform', 'translate(80 ' + (196 - F.footY(pose)) + ')' + (back ? ' scale(-1 1)' : ''));
    road.style.transform = 'translate3d(' + (fx - x * k) + 'px,0,0)';
    sun.style.transform = 'translate3d(0,' + (92 - 92 * Math.min(1, p * 1.05)) + '%,0)';
    if (at !== now){
      now = at; stops.forEach(function(s, i){ s.classList.toggle('on', i === at); s.setAttribute('aria-hidden', i === at ? 'false' : 'true'); });
      ticks.forEach(function(b, i){ b.setAttribute('aria-current', i === at ? 'step' : 'false'); });
    }
    if (near && (x !== to || sp > .01)) go();
  }
  function go(){ if (!raf) raf = W.requestAnimationFrame(draw); }
  new IntersectionObserver(function(es){ near = es[0].isIntersecting; if (near) go(); }, { rootMargin:'20% 0px' }).observe(box);
  W.addEventListener('scroll', function(){ if (near) go(); }, { passive:true });
  W.addEventListener('resize', function(){ size(); go(); });
  ticks.forEach(function(b, i){ b.addEventListener('click', function(){
    var r = box.getBoundingClientRect(); W.scrollTo({ top:W.pageYOffset + r.top + (r.height - W.innerHeight) * [.12, .41, .7, .96][i], behavior:'smooth' });
  }); });
  size(); draw();
})();
