/* TheDayZero voice assistant ("Ask Noor's AI").
   Free and on-device: speech in through the browser's SpeechRecognition (Chrome, Edge, Safari),
   speech out through speechSynthesis. No API key, no server, nothing recorded or stored.
   Where the browser can't listen (Firefox, some in-app browsers) the visitor types instead.
   Answers come from the KB below: edit the facts there when prices, times or offers change.
   Load after tdz.js:  <script src="/assets/tdz-voice.js?v=1" defer></script> */
(function(){
  'use strict';
  var D = document, W = window;
  if (D.getElementById('tdzVa') || /^\/(weekend-founder\/read|admin)\//.test(location.pathname)) return;
  var T = W.TDZ || {}, india = T.india !== false;
  function money(n){ return T.money ? T.money(n) : '₹' + n.toLocaleString('en-IN'); }
  function track(n, p){ try { if (W.gtag) gtag('event', n, p || {}); } catch(e){} }
  var WA = 'https://wa.me/919629843122?text=';
  var risen = !!T.oneRisen, PRICE = money(T.one || 4999);
  var BOOK = '/#slots';

  /* Knowledge base: [keywords, answer]. The highest keyword score wins. */
  var KB = [
    [['when','time','date','day','schedule','timing','start','next','slot','slots','weekend'],
      'You pick the times. Slots are open on Saturdays from 12 PM to 8 PM and Sundays from 11 AM to 8 PM, India time. You can see the open slots on this site before you pay, and choose four that suit you.'],
    [['price','cost','fee','fees','much','pay','charge','rupees','dollar','money','4999','7999','cheap','expensive','discount','offer'],
      india ? (risen ? '1:1 coaching is ₹7,999 for four live sessions, paid on Razorpay with UPI, card or net banking.'
                     : '1:1 coaching is ₹4,999 for four live sessions. From 1 January 2027 it is ₹7,999, so book before then to pay ₹4,999. You pay on Razorpay with UPI, card or net banking.')
            : '1:1 coaching is ' + PRICE + ' for four live sessions. You pay by card on Topmate.'],
    [['what','learn','build','website','app','outcome','get','include','included','cover','syllabus','topics'],
      'You build your own product with Noor, one to one, over four live sessions. Week one, discovery: find the idea that fits you. Week two, prompt engineering and co-work. Week three, code and agent automation. Week four, work on your app and put it live for sales. You also get the prompts Noor uses, and WhatsApp help between sessions.'],
    [['code','coding','programming','developer','technical','beginner','experience','skills','know'],
      'No coding needed. You describe what you want in plain words and the AI writes it. Noor built a full iOS and Android app this way.'],
    [['where','online','zoom','meet','google','link','join','offline','location','venue'],
      'It is live online on Google Meet. When you book a slot, the Meet link comes to your email.'],
    [['language','tamil','english','hindi'],
      'Noor teaches in English, with Tamil wherever it helps. You can ask questions in either.'],
    [['need','bring','laptop','phone','mobile','prepare','requirement','account'],
      'A laptop, a free Claude or ChatGPT account, and an idea you want to build. If you don\'t have an idea yet, tell Noor on WhatsApp what you do.'],
    [['refund','cancel','miss','reschedule','attend','cant','can\'t','busy','move'],
      'To move a session, message Noor on WhatsApp before it starts and pick another weekend slot. For refunds, ask Noor on WhatsApp before you pay.'],
    [['who','noor','teacher','trainer','instructor','founder','about','experience'],
      'Noor Mohammed J has 16 years in tech and still works a full-time job. On weekends he built four live products with AI: Murugaaa, Mentell, Plotskart and MandapKart. Together they earn ' + (india ? '₹50,000 to ₹75,000' : 'around 600 to 900 US dollars') + ' a month.'],
    [['one','1:1','personal','private','individual','mentor','coaching','own','product','startup','idea','class','course'],
      'TheDayZero teaches one to one. You get four live sessions with Noor on weekend slots you pick, for ' + PRICE + (india && !risen ? ', going up to ₹7,999 on 1 January 2027' : '') + '. You build until your product is live and taking payments.'],
    [['business','shop','company','sme','owner','clinic','store','automation'],
      'Yes, bring your business to the sessions. You and Noor pick the one thing AI should fix first, build it and put it live. It is the same 1:1 coaching, ' + PRICE + ' for four sessions.'],
    [['college','school','students','staff','team','corporate','institution','group','training','workshop','faculty','csr','ngo'],
      'The site offers 1:1 coaching. For a college, company or NGO, Noor can plan a training with you. Message Noor on WhatsApp or email noormohammed.j@gmail.com for a plan.'],
    [['agent','assistant','bot','voice','you','yourself','made','built','ai'],
      'I am a voice assistant Noor built with AI. In 1:1 coaching you learn the same way of building, so you could build an agent like me for your own work.'],
    [['contact','whatsapp','email','call','phone number','reach','talk'],
      'You can WhatsApp Noor on plus 91 96298 43122, or email noormohammed.j@gmail.com.'],
    [['book','register','enroll','enrol','signup','sign','seat','buy','ready'],
      'Great. Pick an open slot on the page first, then pay. You confirm the time on Noor\'s calendar right after.']
  ];
  var PITCH = 'Noor built this assistant with AI. In 1:1 coaching you can build your own. Tap Book 1:1 when you are ready.';
  var GREET = 'Hi, I\'m Noor\'s AI assistant. Noor built me for TheDayZero, and you can build one like me in 1:1 coaching. Ask me anything about 1:1 coaching: times, price, what you\'ll build, or anything else.';
  var STOP = /\b(the|a|an|is|are|do|does|i|me|my|can|will|to|of|for|in|on|it|this|that|there|what's|whats|please|tell|about)\b/g;

  function answer(q){
    var s = ' ' + q.toLowerCase().replace(/[?.!,]/g, ' ') + ' ', best = null, top = 0;
    KB.forEach(function(row, i){
      var sc = 0;
      row[0].forEach(function(k){ if (s.indexOf(k.length < 4 ? ' ' + k + ' ' : k) > -1) sc += k.length < 4 ? 1.5 : 1 + k.length / 10; });
      if (i === 2 && /\b(what|how)\b/.test(s) && sc < 2.2) sc *= .6; // "what" alone is weak
      if (sc > top){ top = sc; best = row[1]; }
    });
    if (!best || top < 1) return 'I\'m not sure about that one. Noor can answer it on WhatsApp. 1:1 coaching is four live sessions on weekend slots you pick, for ' + PRICE + '.';
    return best;
  }

  /* ---------- UI ---------- */
  var css = D.createElement('style');
  css.textContent = [
    /* Noor's face as the button: tap the avatar to talk */
    '.tdz-va-fab{position:fixed;z-index:930;right:24px;bottom:24px;display:flex;align-items:center;gap:12px;height:56px;padding:4px 20px 4px 4px;border:1px solid #dcdcd8;border-radius:999px;background:#fff;color:#111;font:500 14px Inter,system-ui,sans-serif;cursor:pointer;transition:border-color .25s;-webkit-tap-highlight-color:transparent}',
    '.tdz-va-fab:hover{border-color:#111}',
    '.tdz-va-fab img{display:block;width:46px;height:46px;border-radius:50%;object-fit:cover;filter:grayscale(1)}',
    '.tdz-va-fab:hover img{filter:none}',
    '@keyframes tdzVaRing{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.35);opacity:0}}',
    '@keyframes tdzVaPing{0%{transform:scale(.85);opacity:.6}80%,100%{transform:scale(1.35);opacity:0}}',
    '@media (max-width:860px){.tdz-va-fab{right:16px;bottom:16px;padding:4px;height:56px}.tdz-va-fab span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}html[data-has-mcta] .tdz-va-fab{bottom:82px}}',
    '.tdz-va{position:fixed;z-index:960;right:20px;bottom:20px;width:min(400px,calc(100vw - 32px));max-height:calc(100dvh - 40px);display:flex;flex-direction:column;background:#fff;color:#111;border:1px solid #111;border-radius:6px;box-shadow:0 30px 70px -34px rgba(0,0,0,.45);font-family:Inter,system-ui,sans-serif;transform:translateY(24px) scale(.98);opacity:0;pointer-events:none;transition:transform .45s cubic-bezier(.16,1,.3,1),opacity .25s}',
    '.tdz-va.on{transform:none;opacity:1;pointer-events:auto}',
    '@media (max-width:620px){.tdz-va{right:0;left:0;bottom:0;width:100%;border-radius:0;border-width:1px 0 0}}',
    '.tdz-va-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px 10px}',
    '.tdz-va-h .tdz-va-who{display:flex;align-items:center;gap:12px;min-width:0}',
    '.tdz-va-h .tdz-va-hav{position:relative;flex:none;width:48px;height:48px;border-radius:50%}',
    '.tdz-va-h .tdz-va-hav img{width:100%;height:100%;border-radius:50%;object-fit:cover;filter:grayscale(1)}',
    '.tdz-va-h .tdz-va-hav::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:1px solid #111;opacity:0}',
    '.tdz-va.talking .tdz-va-h .tdz-va-hav::after{animation:tdzVaRing 1.1s cubic-bezier(.16,1,.3,1) infinite}',
    '.tdz-va-h b{font-family:"Bodoni Moda",Didot,serif;font-weight:600;font-size:22px;letter-spacing:-.01em}',
    '.tdz-va-h small{display:block;font-size:12.5px;color:#73736f}',
    '.tdz-va-x{width:36px;height:36px;border-radius:50%;border:1px solid #dcdcd8;background:#fff;font-size:18px;line-height:1;cursor:pointer}',
    '.tdz-va-log{flex:1;overflow:auto;padding:4px 18px 10px;display:flex;flex-direction:column;gap:8px;min-height:120px;max-height:340px}',
    '.tdz-va-m{max-width:88%;padding:10px 14px;border-radius:18px;font-size:15px;line-height:1.4;animation:tdzVaIn .35s cubic-bezier(.16,1,.3,1)}',
    '@keyframes tdzVaIn{from{opacity:0;transform:translateY(6px)}}',
    '.tdz-va-m.bot{background:#f3f3f0;border-bottom-left-radius:4px}',
    '.tdz-va-m.me{align-self:flex-end;background:#111;color:#fff;border-bottom-right-radius:4px}',
    '.tdz-va-pitch{background:#f3f3f0;border-radius:18px;padding:14px;font-size:14.5px;line-height:1.4}',
    '.tdz-va-pitch b{display:block;font-size:15.5px;margin-bottom:8px}',
    '.tdz-va-lead{display:grid;gap:8px;background:#fff;border:1px solid #111;border-radius:6px;padding:14px;font-size:14.5px;line-height:1.4}',
    '.tdz-va-lead input{min-height:44px;border:1px solid #b9b9b4;border-radius:12px;padding:0 12px;font:15px Inter,system-ui,sans-serif;color:#111}',
    '.tdz-va-lead input:focus{outline:none;border-color:#111}',
    '.tdz-va-lead button{min-height:44px;border:0;border-radius:999px;background:#111;color:#fff;font:550 14.5px Inter,system-ui,sans-serif;cursor:pointer}',
    '.tdz-va-lead .err{margin:0;color:#b3261e;font-size:13px;font-weight:600}',
    '.tdz-va-pitch a{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;background:#111;color:#fff;font-weight:550;text-decoration:none}',
    '.tdz-va-chips{display:flex;gap:6px;overflow-x:auto;padding:0 18px 10px;scrollbar-width:none}',
    '.tdz-va-chips button{flex:none;font:500 13px inherit;font-family:inherit;padding:7px 11px;border-radius:999px;border:1px solid #dcdcd8;background:#fff;color:#111;cursor:pointer}',
    '.tdz-va-chips button:hover{border-color:#111}',
    '.tdz-va-in{display:flex;align-items:center;gap:8px;padding:10px 12px 14px;border-top:1px solid #dcdcd8}',
    '.tdz-va-in input{flex:1;min-width:0;min-height:46px;border:1px solid #b9b9b4;border-radius:999px;padding:0 16px;font:15px inherit;font-family:inherit;color:#111}',
    '.tdz-va-in input:focus{outline:none;border-color:#111}',
    '.tdz-va-mic{flex:none;width:54px;height:54px;border-radius:50%;border:0;background:#111;color:#fff;display:grid;place-items:center;cursor:pointer;position:relative}',
    '.tdz-va-mic.rec{background:#e0362c;color:#fff}',
    '.tdz-va-mic.rec::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:3px solid #e0362c;animation:tdzVaPing 1.2s infinite}',
    '.tdz-va-send{flex:none;min-height:46px;padding:0 14px;border-radius:999px;border:1px solid #111;background:#fff;font:550 14px inherit;font-family:inherit;cursor:pointer}',
    '.tdz-va-wave{display:flex;gap:3px;align-items:center;height:16px;margin-left:6px}',
    '.tdz-va-wave i{width:3px;height:100%;border-radius:2px;background:#111;animation:tdzVaWave .9s ease-in-out infinite}',
    '.tdz-va-wave i:nth-child(2){animation-delay:.15s}.tdz-va-wave i:nth-child(3){animation-delay:.3s}',
    '@keyframes tdzVaWave{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}',
    '.tdz-va-fine{padding:0 18px 12px;font-size:11.5px;color:#73736f}',
    '@media (prefers-reduced-motion:reduce){.tdz-va,.tdz-va-fab,.tdz-va-m{transition:none;animation:none}.tdz-va-fab .av,.tdz-va-fab .rg,.tdz-va-fab .tk i b,.tdz-va-mic.rec::after,.tdz-va-wave i{animation:none}}',
    '@media print{.tdz-va,.tdz-va-fab{display:none!important}}'
  ].join('\n');
  D.head.appendChild(css);

  var MIC = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2m0 3a3 3 0 0 1 3-3a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3a3 3 0 0 1-3-3z"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M8 21l8 0"/><path d="M12 17l0 4"/></svg>';
  var AV = '/assets/noor-avatar.webp';
  var fab = D.createElement('button');
  fab.type = 'button'; fab.className = 'tdz-va-fab'; fab.id = 'tdzVaFab';
  fab.innerHTML = '<img src="' + AV + '" alt="" width="46" height="46"><span>Ask Noor\'s AI</span>';
  fab.setAttribute('aria-label', 'Talk to Noor\'s AI about 1:1 coaching');

  var box = D.createElement('div');
  box.className = 'tdz-va'; box.id = 'tdzVa'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Noor\'s AI assistant');
  box.innerHTML =
    '<div class="tdz-va-h"><div class="tdz-va-who"><span class="tdz-va-hav"><img src="' + AV + '" alt="" width="48" height="48"></span><div><b>Noor\'s AI</b><small id="tdzVaSt">Built by Noor for TheDayZero. Ask by voice or text.</small></div></div><button class="tdz-va-x" type="button" aria-label="Close">×</button></div>' +
    '<div class="tdz-va-log" id="tdzVaLog" aria-live="polite"></div>' +
    '<div class="tdz-va-chips" id="tdzVaChips"></div>' +
    '<form class="tdz-va-in" id="tdzVaForm"><button class="tdz-va-mic" id="tdzVaMic" type="button" aria-label="Tap to talk">' + MIC + '</button>' +
    '<label class="sr" for="tdzVaQ" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Your question</label><input id="tdzVaQ" type="text" autocomplete="off" placeholder="Or type your question"><button class="tdz-va-send" type="submit">Ask</button></form>' +
    '<p class="tdz-va-fine">Answers come from TheDayZero\'s coaching details. Your voice is turned into text by your browser and isn\'t stored.</p>';

  function mount(){ D.body.appendChild(fab); D.body.appendChild(box); }
  if (D.body) mount(); else D.addEventListener('DOMContentLoaded', mount);

  var log = box.querySelector('#tdzVaLog'), st = box.querySelector('#tdzVaSt'), input = box.querySelector('#tdzVaQ'), mic = box.querySelector('#tdzVaMic');
  var asked = 0, pitched = false, opened = false, asks = [];

  ['How much is it?', 'What will I build?', 'When are the slots?', 'Do I need coding?', 'Who built you?'].forEach(function(q){
    var b = D.createElement('button'); b.type = 'button'; b.textContent = q;
    b.addEventListener('click', function(){ ask(q, 'chip'); });
    box.querySelector('#tdzVaChips').appendChild(b);
  });

  /* speech out */
  var synth = W.speechSynthesis, voice = null;
  function pickVoice(){
    if (!synth) return;
    var vs = synth.getVoices() || [];
    var pref = india ? [/en-IN/i, /en-GB/i, /en-US/i] : [/en-GB/i, /en-US/i, /en-IN/i];
    for (var i = 0; i < pref.length && !voice; i++) voice = vs.filter(function(v){ return pref[i].test(v.lang); })[0] || null;
  }
  if (synth){ pickVoice(); if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice); }
  function say(text){
    if (!synth) return;
    try { synth.cancel(); var u = new SpeechSynthesisUtterance(text.replace(/₹/g, ' rupees ').replace(/1:1/g, 'one to one')); if (voice) u.voice = voice; u.onstart = function(){ box.classList.add('talking'); }; u.onend = u.onerror = function(){ box.classList.remove('talking'); }; u.lang = voice ? voice.lang : 'en-IN'; u.rate = 1.02; synth.speak(u); } catch(e){}
  }

  function add(text, who){
    var m = D.createElement('div'); m.className = 'tdz-va-m ' + who; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function pitch(){
    if (pitched) return; pitched = true;
    var p = D.createElement('div'); p.className = 'tdz-va-pitch';
    p.innerHTML = '<b>Noor built this assistant with AI.</b>In 1:1 coaching you can build one like it for your own work.<br><br>';
    var a = D.createElement('a'); a.href = BOOK; a.textContent = 'Book 1:1 · ' + PRICE + ' →'; a.setAttribute('data-cta', 'voice_agent_book');
    a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', function(){ track('voice_agent_book', {asked:asked}); close(); });
    p.appendChild(a); log.appendChild(p);
    /* lead capture: name + WhatsApp, straight to the lead sheet via TDZ.lead */
    var f = D.createElement('form'); f.className = 'tdz-va-lead'; f.noValidate = true;
    f.innerHTML = '<b>Not ready to book? Get the 1:1 details on WhatsApp.</b>' +
      '<input name="n" type="text" autocomplete="name" placeholder="Your name" aria-label="Your name">' +
      '<input name="w" type="tel" inputmode="tel" autocomplete="tel" placeholder="' + (india ? 'WhatsApp number' : 'WhatsApp with country code') + '" aria-label="WhatsApp number">' +
      '<p class="err" hidden>Please add your name and a WhatsApp number.</p><button type="submit">Send me the details</button>';
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var n = f.n.value.trim(), w = f.w.value.trim(), dg = w.replace(/\D/g, '');
      if (n.length < 2 || dg.length < 8 || (india && !/^\+/.test(w) && dg.length !== 10 && !/^91\d{10}$/.test(dg))){ f.querySelector('.err').hidden = false; return; }
      var phone = /^\+/.test(w) ? '+' + dg : (dg.length === 10 ? (india ? '+91' : '+') + dg : '+' + dg);
      try { if (W.TDZ && W.TDZ.lead) W.TDZ.lead({ name:n, phone:phone, interest:'one', source:'voice_agent', note:asks.join(' | ') }); } catch(err){}
      track('voice_agent_lead', {asked:asked});
      f.innerHTML = '<b>Thanks, ' + n.replace(/[<>&"]/g, '') + '.</b>Noor will send the 1:1 details on WhatsApp soon.';
      var m = 'Thanks ' + n + '. Noor will send you the 1:1 details on WhatsApp soon.'; say(m);
    });
    log.appendChild(f); log.scrollTop = log.scrollHeight;
  }
  function ask(q, how){
    q = (q || '').trim(); if (!q) return;
    add(q, 'me'); asked++; asks.push(q.slice(0, 60));
    var a = answer(q);
    setTimeout(function(){
      add(a, 'bot');
      var extra = (asked === 2 && !pitched) ? ' ' + PITCH : '';
      say(a + extra);
      if (asked >= 2 || /book|register|seat|join/i.test(q)) pitch();
    }, 260);
    track('voice_agent_question', {how:how, n:asked});
  }

  /* speech in */
  var SR = W.SpeechRecognition || W.webkitSpeechRecognition, rec = null, listening = false;
  if (!SR){ mic.hidden = true; input.placeholder = 'Type your question'; }
  function setListening(on){
    listening = on; mic.classList.toggle('rec', on);
    st.innerHTML = on ? 'Listening<span class="tdz-va-wave" aria-hidden="true"><i></i><i></i><i></i></span>' : 'Built by Noor for TheDayZero. Ask by voice or text.';
  }
  mic.addEventListener('click', function(){
    if (!SR) return;
    if (listening){ try { rec.stop(); } catch(e){} return; }
    if (synth) synth.cancel();
    rec = new SR(); rec.lang = india ? 'en-IN' : (navigator.language || 'en-US'); rec.interimResults = true; rec.maxAlternatives = 1;
    var finalText = '', live = null;
    rec.onresult = function(e){
      var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      input.value = t; if (e.results[e.results.length - 1].isFinal) finalText = t;
    };
    rec.onerror = function(e){ setListening(false); if (e.error === 'not-allowed' || e.error === 'service-not-allowed'){ add('I can\'t hear you: the microphone is blocked. You can type your question instead.', 'bot'); } };
    rec.onend = function(){ setListening(false); var t = finalText || input.value; input.value = ''; if (t) ask(t, 'voice'); };
    try { rec.start(); setListening(true); track('voice_agent_mic'); } catch(e){ setListening(false); }
  });
  box.querySelector('#tdzVaForm').addEventListener('submit', function(e){ e.preventDefault(); var q = input.value; input.value = ''; ask(q, 'text'); });

  function open(){
    box.classList.add('on'); fab.style.visibility = 'hidden';
    if (!opened){ opened = true; add(GREET, 'bot'); say(GREET); }
    track('voice_agent_open');
    setTimeout(function(){ (SR ? mic : input).focus(); }, 300);
  }
  function close(){ box.classList.remove('on', 'talking'); fab.style.visibility = ''; if (synth) synth.cancel(); if (listening && rec) try { rec.stop(); } catch(e){} }
  fab.addEventListener('click', open);
  box.querySelector('.tdz-va-x').addEventListener('click', close);
  D.addEventListener('keydown', function(e){ if (e.key === 'Escape' && box.classList.contains('on')) close(); });
  D.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-voice]'); if (t){ e.preventDefault(); open(); } });
  W.TDZ = W.TDZ || {}; W.TDZ.voice = { open:open, answer:answer };
})();
