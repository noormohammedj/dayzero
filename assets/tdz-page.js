/* TheDayZero · small behaviours shared by the classic pages: reveal, chapter count, phone bar,
   films that play on tap, and click tracking. <body data-ga="tdz_home_cta"> names the GA4 event. */
(function(){
  'use strict';
  var D = document, W = window, B = D.body;
  function all(s, r){ return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function track(n, p){ try { if (W.gtag) gtag('event', n, p || {}); } catch(e){} }
  if (!('IntersectionObserver' in W)){ all('.rv,.end-art').forEach(function(el){ el.classList.add('seen'); }); return; }

  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('seen'); io.unobserve(e.target); } }); }, { rootMargin:'0px 0px -8% 0px', threshold:.12 });
  all('.rv,.end-art').forEach(function(el){ io.observe(el); });

  // chapter count: "03 / 07"
  var ch = all('[data-ch]'), cnt = D.querySelector('.count');
  if (cnt && ch.length){
    var two = function(n){ return (n < 10 ? '0' : '') + n; };
    var cio = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) cnt.textContent = two(ch.indexOf(e.target) + 1) + ' / ' + two(ch.length); }); }, { rootMargin:'-50% 0px -50% 0px' });
    ch.forEach(function(s){ cio.observe(s); });
  }

  // phone bar: between the first screen and the closing scene, and out of the way of the slot picker
  var bar = D.getElementById('mcta');
  if (bar){
    D.documentElement.setAttribute('data-has-mcta', '');
    var st = { top:true, slots:false, end:false };
    var watch = function(sel, k){ var el = D.querySelector(sel); if (el) new IntersectionObserver(function(es){ st[k] = es[es.length - 1].isIntersecting; bar.classList.toggle('show', !st.top && !st.slots && !st.end); }).observe(el); };
    watch('[data-top]', 'top'); watch('#slots', 'slots'); watch('.end', 'end');
  }

  // while someone is choosing a time: the lead card folds away, and on phones the voice button does too
  var sl = D.getElementById('slots');
  if (sl) new IntersectionObserver(function(es){
    var at = es[es.length - 1].isIntersecting, cap = D.querySelector('.tdz-cap.on');
    D.documentElement.toggleAttribute('data-at-slots', at);
    if (at && cap && !cap.contains(D.activeElement)){ cap.classList.remove('on'); var pill = D.querySelector('.tdz-cap-pill'); if (pill) pill.classList.add('on'); }
  }, { rootMargin:'-30% 0px -10% 0px' }).observe(sl);

  // films play with sound, on tap only
  all('[data-film]').forEach(function(f){
    var v = f.querySelector('video'), b = f.querySelector('.play');
    b.addEventListener('click', function(){ f.classList.add('on'); v.controls = true; var p = v.play(); if (p && p.catch) p.catch(function(){}); track('tdz_home_video_play'); });
    v.addEventListener('ended', function(){ f.classList.remove('on'); v.controls = false; });
  });

  D.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('[data-cta],[data-site]'); if (!a) return;
    if (a.hasAttribute('data-site')) return track('tdz_home_product_click', { site:a.getAttribute('data-site') });
    var cta = a.getAttribute('data-cta'), href = a.getAttribute('data-rzp') || a.getAttribute('href') || '';
    track(B.getAttribute('data-ga') || 'tdz_cta', { cta:cta, href:href });
    if (href.indexOf('rzp.io') !== -1){
      var val = +(a.getAttribute('data-value') || 0);
      track('begin_checkout', { value:val, currency:'INR', item_name:cta });
      try { if (W.fbq) fbq('track', 'InitiateCheckout', { value:val, currency:'INR', content_name:cta }); } catch(err){}
    }
  });
})();
