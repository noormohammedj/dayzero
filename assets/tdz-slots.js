/* TheDayZero · open weekend slots, shown before payment.
   Put <div data-slots></div> on a page. The visitor picks a time, pays, and /weekend-founder/book/ opens
   Calendly on that same time (kept in localStorage as tdz_slot).

   Where the times come from:
   1. Live: the payments web app (tools/payments/payment-hook.gs, doGet ?slots=1) reads Noor's Calendly.
   2. Until that script is redeployed, or if it doesn't answer: Noor's weekly Calendly hours (HOURS below).
      The note under the times says which one the visitor is looking at. Keep HOURS in step with Calendly. */
(function(){
  'use strict';
  var D = document, W = window, T = W.TDZ || {}, box = D.querySelector('[data-slots]');
  var API = 'https://script.google.com/macros/s/AKfycbyXR3mKc1CjNwpDKkSdemEQM0oSraVkIFL0BRjbUjsHhJtJhl_vash_qeD3Arr77T94/exec?slots=1';
  var HOURS = { 6:[12, 20], 0:[11, 20] };        // India time. Saturday 12-8 PM, Sunday 11 AM-8 PM; sessions run 60 minutes
  var IST = 330 * 6e4, WEEKS = 4, NOTICE = 4 * 36e5;
  if (!box) return;
  var india = T.india !== false, tz = india ? 'Asia/Kolkata' : (T.tz || undefined);
  function fmt(o){ try { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone:tz }, o)); } catch(e){ return new Intl.DateTimeFormat('en-GB', o); } }
  var fDay = fmt({ weekday:'short' }), fNum = fmt({ day:'numeric' }), fMon = fmt({ month:'short' }), fKey = fmt({ year:'numeric', month:'2-digit', day:'2-digit' });
  var fTime = fmt({ hour:'numeric', minute:'2-digit', hour12:true }), fLong = fmt({ weekday:'long', day:'numeric', month:'long' });
  function time(d){ return fTime.format(d).replace(/\s?([ap])\.?m\.?/i, function(m, x){ return '\u00a0' + x.toUpperCase() + 'M'; }); }
  function track(n, p){ try { if (W.gtag) gtag('event', n, p || {}); } catch(e){} }

  function weekly(){
    var out = [], now = Date.now(), base = new Date(now + IST); base.setUTCHours(0, 0, 0, 0);
    for (var i = 0; i < WEEKS * 7; i++){
      var day = new Date(base.getTime() + i * 864e5), h = HOURS[day.getUTCDay()]; if (!h) continue;
      for (var m = h[0] * 60; m <= h[1] * 60 - 60; m += 30){ var t = day.getTime() + m * 6e4 - IST; if (t > now + NOTICE) out.push(new Date(t).toISOString().replace('.000Z', 'Z')); }
    }
    return out;
  }
  var price = T.money ? T.money(T.one || 4999) : '₹4,999', abroad = !india;
  var days = [], sel = 0, pick = null, live = false;
  box.classList.add('slots');
  box.innerHTML =
    '<div><div class="sl-days" role="tablist" aria-label="Weekend days"></div>' +
      '<div class="sl-times" role="group" aria-label="Start times"></div><p class="sl-note" aria-live="polite"></p></div>' +
    '<div class="sl-side"><p class="sl-pick" aria-live="polite">Pick the time for your first session.</p>' +
      '<div class="price"><b>' + price + '</b></div>' +
      '<p class="price-note">For all four live sessions.' + (india && !T.oneRisen ? ' ₹7,999 from 1 January 2027.' : '') + '</p>' +
      '<a class="btn" href="' + (T.oneUrl || 'https://rzp.io/rzp/iACekPPW') + '" data-value="' + (T.one || 4999) + '" data-cta="slots_pay" data-snd="go"' + (abroad ? ' target="_blank" rel="noopener"' : '') + '></a>' +
      '<ol>' + (abroad ? '<li>Pay by card on Topmate</li><li>Confirm your time on the calendar there</li>' : '<li>Pay by UPI, card or net banking</li><li>Confirm this time on Noor’s calendar</li>') + '<li>Book your other three sessions, any weekend</li></ol></div>';
  var elD = box.querySelector('.sl-days'), elT = box.querySelector('.sl-times'), elN = box.querySelector('.sl-note'), elP = box.querySelector('.sl-pick'), go = box.querySelector('.btn');

  function group(list){
    var map = {}; days = [];
    list.forEach(function(s){ var d = new Date(s); if (isNaN(d) || d < Date.now()) return; var k = fKey.format(d); if (!map[k]){ map[k] = { key:k, d:d, t:[] }; days.push(map[k]); } map[k].t.push(s); });
    if (pick && list.indexOf(pick) < 0) pick = null;
    if (sel >= days.length) sel = 0;
  }
  function paint(){
    elD.innerHTML = days.map(function(x, i){ return '<button type="button" role="tab" aria-selected="' + (i === sel) + '" tabindex="' + (i === sel ? 0 : -1) + '" data-i="' + i + '" aria-label="' + fLong.format(x.d) + '"><small>' + fDay.format(x.d) + '</small><b>' + fNum.format(x.d) + '</b><small>' + fMon.format(x.d) + '</small></button>'; }).join('');
    times();
  }
  function times(){
    var x = days[sel];
    elT.innerHTML = x ? x.t.map(function(s){ return '<button type="button" data-t="' + s + '" aria-pressed="' + (s === pick) + '">' + time(new Date(s)) + '</button>'; }).join('') : '<p>No open times in the next four weeks. <a href="https://wa.me/919629843122?text=Hi%20Noor%2C%20I%27d%20like%20a%201%3A1%20slot">Ask Noor on WhatsApp</a>.</p>';
    elN.textContent = (live ? 'Open right now on Noor’s calendar.' : 'Noor’s open weekend hours. Your exact time is confirmed on the calendar right after you pay.') + ' Times are in ' + (india ? 'India time (IST)' : 'your time zone' + (T.tz ? ', ' + T.tz.replace(/_/g, ' ') : '')) + '. Each session is 60 minutes on Google Meet.';
    side();
  }
  function side(){
    if (pick){ var d = new Date(pick); elP.textContent = fLong.format(d) + ', ' + time(d); }
    else elP.textContent = 'Pick the time for your first session.';
    go.innerHTML = (pick ? 'Pay ' + price + ' and confirm' : 'Pay ' + price + ', pick a time later') + ' <span class="ar" aria-hidden="true">→</span>';
  }
  function save(){ try { if (pick) localStorage.setItem('tdz_slot', JSON.stringify({ t:pick, at:Date.now() })); else localStorage.removeItem('tdz_slot'); } catch(e){} }
  elD.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; sel = +b.getAttribute('data-i'); Array.prototype.forEach.call(elD.children, function(c, i){ c.setAttribute('aria-selected', i === sel); c.tabIndex = i === sel ? 0 : -1; }); times(); });
  elD.addEventListener('keydown', function(e){ var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n) return; e.preventDefault(); var b = elD.children[(sel + n + days.length) % days.length]; b.click(); b.focus(); });
  elT.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return; var t = b.getAttribute('data-t'); pick = pick === t ? null : t;
    Array.prototype.forEach.call(elT.querySelectorAll('button'), function(c){ c.setAttribute('aria-pressed', c.getAttribute('data-t') === pick); });
    side(); save(); if (pick) track('slot_pick', { slot:pick, live:live });
  });
  group(weekly()); paint();

  // swap in the live calendar when it answers; stay on weekly hours when it doesn't
  if (W.fetch) fetch(API).then(function(r){ return r.json(); }).then(function(j){
    if (!j || !j.ok || !Array.isArray(j.slots)) return;
    live = true; var had = pick, open = days[sel] && days[sel].key; group(j.slots.slice().sort());
    days.forEach(function(x, i){ if (x.key === open) sel = i; }); paint();
    if (had && !pick){ save(); elP.textContent = 'That time has just been taken. Please pick another.'; }
  }).catch(function(){});
})();
