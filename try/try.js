// The try page: Hussam's moving day. He is loaded on a small truck; the visitor picks where he moves in (their
// assistant), takes his waybill (their own connector link), and the truck leaves when the link is copied. The page
// then asks the Hussam server whether that link has been used, and the truck pulls up at the visitor's gate when
// their assistant really connects. Everything shown is set as text, never markup.
(() => {
  const ar = document.documentElement.lang === 'ar';
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const API = [].concat(window.HUSSAM_API || '');
  const STORE = 'hussam-move-1';
  const MAIL = 'hello@hirehussam.com';

  // A step is words and the assistant's own button names; the names stay in English, set apart.
  const ui = (s) => ['ui', s];
  const H = { host: true };                              // where a site's address goes in a sentence
  const T = ar ? {
    hint: 'اضغط الأرقام وشوف وش جايب معه.',
    items: {
      camera: { n: '١', title: 'وش ينجح الحين', line: 'اللي ماشي في مجالك هالأسبوع، وليش.', first: 'working' },
      horn: { n: '٢', title: 'أذن على منافسيك', line: 'إعلاناتهم وأسعارهم وتقييماتهم. ويعلّمك وش تغيّر.', first: 'watch' },
      typewriter: { n: '٣', title: 'سلايدات جاهزة', line: 'مكتوبة ومصمّمة بهوية علامتك.', first: 'slides' },
      board: { n: '٤', title: 'الخطة كاملة', line: 'وش تنشر، مين ينشر، ووين يروح الرابط.', first: 'path' },
      cabinet: { n: '٥', title: 'ملف علامتك', line: 'يقراه مرة، وما يسألك مرتين.' },
      chair: { n: '٦', title: 'كرسيه', line: 'ما عمره جلس عليه، دايم يشتغل.' },
    },
    addr: { busy: 'يدوّر…', looking: 'لحظة، أشوف الخريطة.', know: '؟ أعرف الطريق.',
      found: ['قرا ', H, ' ولقى هذي الحسابات. شيل اللي مو لك.'], none: ['قرا ', H, ' وما لقى فيه حسابات. أضف حسابك لو تبي.'],
      shut: [H, ' ما فتح له. الاسم يكفي، وأضف حسابك لو تبي.'], account: 'تمام. عندك حسابات ثانية؟', handle: 'على أي تطبيق هالحساب؟', name: 'أضف حسابها لو تبي، أو كمّل.',
      fans: 'متابع', knew: 'هذا أنت؟ شيل اللي مو لك.', to: 'إلى:', edit: 'غيّر', noTo: 'بدون عنوان.', addTo: 'اكتبه', remove: 'شيل' },
    pf: { tiktok: 'تيك توك', instagram: 'إنستقرام', snapchat: 'سناب', x: 'إكس', youtube: 'يوتيوب', facebook: 'فيسبوك', linkedin: 'لينكدإن' },
    slip: { title: 'هذي بوليصته.', note: 'باسمك أنت. لا تعطيها أحد.' },
    road: { title: 'حسام في الطريق.', note: 'كمّل الخطوات في مساعدك، وإحنا نتابع الدينّا من هنا.', tab: 'حسام في الطريق…', says: 'دقايق وأنا عندك.' },
    near: { title: 'قرّب يوصل.', note: 'مساعدك فتح له الباب.' },
    home: { title: 'وصل ونزّل عفشه.', note: 'عطه أول طلب.', tab: 'حسام وصل', says: 'وصلت. من وين نبدأ؟', inv: 'وصل كل شي. حتى الكرسي.' },
    pasted: 'الصق له الجملة. نسخناها لك.',
    apps: {
      claude: { go: 'أضفه في Claude ↗', steps: [
        ['في النافذة اللي تنفتح، تأكد من الاسم والرابط ثم اضغط ', ui('Continue'), ' و ', ui('Add'), '.'],
        ['لو طلع زر ', ui('Connect'), ' اضغطه.'],
        ['افتح محادثة جديدة، ومن زر ', ui('+'), ' شغّل ', ui('Hussam'), '.'],
      ] },
      chatgpt: { go: 'انسخ الرابط', steps: [
        ['افتح ', ui('chatgpt.com/plugins'), ' واضغط ', ui('+'), ' ثم ', ui('Add custom MCP server'), '.'],
        ['سمّه ', ui('Hussam'), '، والصق الرابط في ', ui('Connection'), '، واختر ', ui('No authentication'), '.'],
        ['وافق على التنبيه، أنشئه، ثم ثبّته.'],
      ], fine: 'يشتغل في ChatGPT Business و Enterprise و Edu، ولمدير مساحة العمل.' },
      other: { go: 'انسخ الرابط', steps: [
        ['انسخ الرابط.'],
        ['في إعدادات مساعدك، أضف موصّلًا مخصصًا والصق الرابط.'],
        ['ما يحتاج تسجيل دخول. الرابط هو المفتاح.'],
      ] },
    },
    say: { soon: 'أول ما يوصل، قل له:', now: 'قل له:', blank: '[اسم علامتك أو موقعها]',
      pre: { working: 'وش ينجح الحين في مجالي؟ علامتي', watch: 'راقب لي منافسيني. علامتي', slides: 'سوّ لي سلايدات جاهزة للنشر. علامتي', path: 'علامتي' } },
    copy: 'انسخ', copied: 'انتسخ', copyLine: 'انسخ الجملة',
    plate: 'بيتك',
    failed: 'ما قدرنا نجهّز البوليصة. جرّب بعد شوي.',
    wait: { ok: 'تم. أول ما تتحرك الدينّا نكلّمك.', bad: 'البريد هذا ما يبدو صحيح.', mail: 'فتحنا لك رسالة جاهزة. اضغط إرسال وأنت في الدور.', mailAgain: 'ما فتحت؟ اضغط هنا', mailSubject: 'احجز دوري عند حسام', mailEmail: 'بريدي:', mailBrand: 'علامتي:' },
  } : {
    hint: 'Tap a number to see what he’s bringing.',
    items: {
      camera: { n: '1', title: 'What’s working now', line: 'What’s landing in your niche this week, and why.', first: 'working' },
      horn: { n: '2', title: 'An ear on your rivals', line: 'Their ads, prices and reviews. He tells you what changed.', first: 'watch' },
      typewriter: { n: '3', title: 'Slides, typed up', line: 'Written and designed in your brand’s look.', first: 'slides' },
      board: { n: '4', title: 'The whole plan', line: 'What to post, who posts it, where the link goes.', first: 'path' },
      cabinet: { n: '5', title: 'Your brand, on file', line: 'He reads it once. Never asks twice.' },
      chair: { n: '6', title: 'His chair', line: 'Never sat in. Too busy.' },
    },
    addr: { busy: 'Looking…', looking: 'One sec, checking the map.', know: '? I know the way.',
      found: ['He read ', H, ' and found these. Drop any that aren’t yours.'], none: ['He read ', H, ' and found no accounts on it. Add yours if you like.'],
      shut: [H, ' wouldn’t open for him. The name will do; add an account if you like.'], account: 'Got it. Any other accounts?', handle: 'Which app is this account on?', name: 'Add its account if you like, or carry on.',
      fans: 'followers', knew: 'That you? Drop any that aren’t yours.', to: 'To:', edit: 'Change', noTo: 'No address yet.', addTo: 'Add one', remove: 'Remove' },
    pf: { tiktok: 'TikTok', instagram: 'Instagram', snapchat: 'Snapchat', x: 'X', youtube: 'YouTube', facebook: 'Facebook', linkedin: 'LinkedIn' },
    slip: { title: 'Here’s his waybill.', note: 'It has your name on it. Keep it to yourself.' },
    road: { title: 'He’s on the road.', note: 'Finish the steps in your assistant. We’ll watch the truck from here.', tab: 'Hussam’s on the road…', says: 'Be there in five.' },
    near: { title: 'Almost there.', note: 'Your assistant just let him in.' },
    home: { title: 'He’s in. Boxes and all.', note: 'Give him his first job.', tab: 'Hussam’s in', says: 'I’m in. Where do we start?', inv: 'Everything made it. Even the chair.' },
    pasted: 'Paste. Your first line is already copied.',
    apps: {
      claude: { go: 'Add to Claude ↗', steps: [
        ['In the window that opens, check the name and link, then press ', ui('Continue'), ' and ', ui('Add'), '.'],
        ['If it shows ', ui('Connect'), ', press it.'],
        ['Start a new chat and switch ', ui('Hussam'), ' on from the ', ui('+'), ' menu.'],
      ] },
      chatgpt: { go: 'Copy the link', steps: [
        ['Open ', ui('chatgpt.com/plugins'), ', press ', ui('+'), ', then ', ui('Add custom MCP server'), '.'],
        ['Name it ', ui('Hussam'), ', paste the link under ', ui('Connection'), ', choose ', ui('No authentication'), '.'],
        ['Accept the notice, create it, then install it.'],
      ], fine: 'Works in ChatGPT Business, Enterprise and Edu workspaces, for admins.' },
      other: { go: 'Copy the link', steps: [
        ['Copy the link.'],
        ['In your assistant’s settings, add a custom connector and paste it.'],
        ['No sign-in needed. The link is the key.'],
      ] },
    },
    say: { soon: 'When he’s in, tell him:', now: 'Tell him:', blank: '[your brand’s name or website]',
      pre: { working: 'What’s working in my niche right now? My brand is', watch: 'Keep an eye on my competitors. My brand is', slides: 'Make me a slideshow that’s ready to post. My brand is', path: 'My brand is' } },
    copy: 'Copy', copied: 'Copied', copyLine: 'Copy the line',
    plate: 'Your place',
    failed: 'We couldn’t get the waybill ready. Try again in a moment.',
    wait: { ok: 'Done. We’ll honk when he’s ready.', bad: 'That email address doesn’t look right.', mail: 'Your email is written and ready. Press send and you’re on the list.', mailAgain: 'Didn’t open? Tap here', mailSubject: 'Save my spot with Hussam', mailEmail: 'My email:', mailBrand: 'My brand:' },
  };

  // ---------- what the visitor has done so far (kept in this browser, so a return visit keeps its waybill) ----------
  // at: loaded, address (asked where to), slip, road, home. addr: 'done' once a brand is given, 'skipped' if put off.
  const S = { app: null, link: null, first: null, item: null, brand: '', site: '', accounts: [], niche: '', addr: '', at: 'loaded' };
  try { Object.assign(S, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { /* a fresh start */ }
  if (!S.link || !T.apps[S.app]) S.at = 'loaded';
  if (!Array.isArray(S.accounts)) S.accounts = [];
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  const pageTitle = document.title;

  // ---------- the street ----------
  // One world, measured in the backdrop's own pixels and scaled to the stage. The truck stays put; the street moves
  // under it. x is where the truck's nose is along the street; it falls as he drives (he faces left; the English
  // page mirrors the whole world). The backdrop repeats as itself, then its mirror image, so it never shows a seam.
  const stage = $('stage'), world = $('world'), street = $('street'), truck = $('truck');
  const rims = [...truck.querySelectorAll('.rim')], tags = [...truck.querySelectorAll('.tag')];
  const PITCH = 3167, LOOP = PITCH * 2, TRUCK_W = 752, WHEEL_R = 57, CRUISE = 430, BRAKE = 900;
  const FRONT = 179.5, REAR = 544;                       // the wheels, measured from the truck's nose
  // Where he pulls up: just short of the green gate, which comes round twice in a loop (once mirrored). The brand's
  // name goes up over the gate, and the camera pulls back from the truck to take in gate and truck together.
  const STOPS = [{ gate: 2035.5, nose: 2230 }, { gate: PITCH + 3168 - 2035.5, nose: 4489 }];
  const AHEAD = 487, WIDE = 1279;                        // the wide shot: from just past the gate to just behind the tailgate
  const SIGNS = [1136, PITCH + 3168 - 1136];             // the shop's signboard, and its mirror image
  const BUMPS = [700, 3400];                             // speed bumps
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mod = (v) => ((v % LOOP) + LOOP) % LOOP;
  let k = 1, stageW = 0, TX = 0, cam = 0, pull = 1, shown = '';
  let x = 1400, v = 0, mode = 'parked', target = 0, angle = 0, last = 0, raf = 0, nod = 0;
  let landed = false;                                    // he has stopped at the gate (the waybill is stamped then, not before)
  const plates = [];

  function build() {
    const sharp = 3168 * (stage.clientHeight / 730) * (devicePixelRatio || 1);
    const file = sharp <= 1700 ? '/assets/move/street-1584.webp' : '/assets/move/street-3168.webp';
    for (let i = -2; i <= 3; i++) {
      const img = el('img', i % 2 ? 'm' : '');
      img.alt = ''; img.decoding = 'async'; img.src = file; img.style.left = i * PITCH + 'px';
      street.append(img);
    }
    for (const n of [-1, 0, 1]) {
      for (const b of BUMPS) { const bump = el('i', 'bump'); bump.style.left = b + n * LOOP + 'px'; street.append(bump); }
      for (const at of SIGNS) {
        const sign = el('div', 'sign'); sign.style.left = at + n * LOOP + 'px'; sign.setAttribute('aria-hidden', 'true');
        const words = el('span'); words.append(el('b', '', 'تموينات الحارة'), el('small', '', 'AL HARA MARKET'));
        sign.append(words); street.append(sign);
      }
      STOPS.forEach((stop, c) => {
        const p = el('div', 'plate'); p.hidden = true; p.style.left = stop.gate + n * LOOP + 'px';
        p.append(el('span')); street.append(p); plates.push({ node: p, c });
      });
    }
    letter();
  }

  // The brand's name over the gate (a web address loses its https and www). Long names get smaller letters, then
  // a second line.
  function letter() {
    const name = S.brand.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/.*$/, '') || T.plate;
    const size = name.length <= 18 ? Math.min(46, 535 / Math.max(6, name.length)) : Math.max(13, Math.min(30, 960 / name.length));
    for (const p of plates) { const s = p.node.firstChild; s.textContent = name; s.style.fontSize = size + 'px'; }
  }

  function layout() {
    const r = stage.getBoundingClientRect();
    if (!r.height) return;
    const win = innerWidth >= 1000 ? 800 : 730;          // how much of the backdrop's height the stage shows
    k = r.height / win; stageW = r.width;
    draw(performance.now());
  }

  // How far a wheel is lifted by the nearest speed bump.
  function lift(wheelAt) {
    let near = LOOP;
    for (const b of BUMPS) { const d = mod(wheelAt - b); near = Math.min(near, d, LOOP - d); }
    return near < 62 ? 9 * (1 - (near / 62) ** 2) : 0;
  }

  function draw(now) {
    // The camera rides alongside him (cam 0) or stands back to take in the gate he stops at (cam 1).
    const e = cam * cam * (3 - 2 * cam);
    const scale = k * Math.pow(Math.min(1, stageW / (WIDE * k)), e);
    const view = stageW / scale, mid = (view - TRUCK_W) / 2;
    TX = mid + (Math.max(AHEAD, mid) - mid) * e;
    const shot = `${scale}|${TX}`;
    if (shot !== shown) {
      shown = shot;
      world.style.transform = `scale(${scale})`; world.style.width = view + 'px'; world.style.setProperty('--k', scale);
      truck.style.left = TX + 'px';
      // The inventory stickers belong to the close shot; they fade as the camera stands back.
      truck.style.setProperty('--tags', (1 - e).toFixed(3));
      tags.forEach((t) => { t.disabled = e > 0.5; });
    }
    const u = mod(x);
    street.style.transform = `translate3d(${TX - u}px,0,0)`;
    for (const r of rims) r.style.transform = `rotate(${angle}rad)`;
    const lf = lift(x + FRONT), lr = lift(x + REAR);
    let y = -(lf + lr) / 2, rot = (lf - lr) / (REAR - FRONT);
    if (v > 0) y += Math.sin(now / 70) * 0.7 * (v / CRUISE);
    if (nod) { const p = (now - nod) / 700; if (p >= 1) nod = 0; else rot += -0.012 * Math.exp(-5 * p) * Math.cos(15 * p); }
    truck.style.transform = `translate3d(0,${y.toFixed(2)}px,0) rotate(${rot.toFixed(5)}rad)`;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (mode === 'drive') v = Math.min(CRUISE, v + (CRUISE / 1.7) * dt);
    if (mode === 'arrive') {
      const d = x - target;
      v = Math.min(CRUISE, v + (CRUISE / 1.7) * dt, Math.sqrt((CRUISE * CRUISE / BRAKE) * Math.max(d, 0)) + 10);
      if (v * dt >= d) { x = target; v = 0; mode = 'home'; nod = now; landed = true; render(); speak(T.home.says, 6000); }
    }
    if (v) { x -= v * dt; angle -= (v * dt) / WHEEL_R; }
    if (mode === 'arrive') cam = Math.min(1, Math.max(0, 1 - (x - target) / pull));
    if (mode === 'home') cam = 1;
    draw(now);
    raf = (mode === 'drive' || mode === 'arrive' || nod) ? requestAnimationFrame(frame) : 0;
  }
  // A line from the cab, gone again after a moment.
  const says = $('says'); let hush = 0;
  function speak(text, ms) {
    says.firstChild.textContent = text; says.classList.add('on');
    clearTimeout(hush); hush = setTimeout(() => says.classList.remove('on'), ms);
  }
  const quiet = () => { clearTimeout(hush); says.classList.remove('on'); };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  // The name goes up over the gate he is heading for while that gate is still out of sight, so it never pops in.
  const hang = (c) => { for (const p of plates) p.node.hidden = p.c !== c; };
  function park(c) {                   // no drive: he is simply there (a return visit, or reduced motion)
    x = STOPS[c].nose; v = 0; mode = 'home'; cam = 1; landed = true; hang(c); draw(performance.now()); render(); speak(T.home.says, 6000);
  }
  function drive(fresh) {
    if (mode !== 'parked') return;
    mode = 'drive'; if (fresh) speak(T.road.says, 3600); if (!still) run();
  }
  function arrive() {
    if (mode === 'home' || mode === 'arrive') return;
    if (still) return park(0);
    const limit = x - (TX + 520);      // the nearest stop that is still off the screen ahead of him
    const ahead = STOPS.map((stop, c) => ({ c, at: stop.nose + Math.floor((limit - stop.nose) / LOOP) * LOOP }));
    const next = ahead.reduce((a, b) => (b.at > a.at ? b : a));
    target = next.at; pull = Math.min(1300, x - target); hang(next.c); mode = 'arrive'; run();
  }

  // ---------- the waybill ----------
  const main = $('move'), steps = [...document.querySelectorAll('.step')], stops = [...$('stops').children];
  const show = (name, focus) => {
    for (const s of steps) s.hidden = s.dataset.step !== name;
    if (focus) $(focus).focus({ preventScroll: true });
    if (started) settle();
  };
  let started = false;                 // the first screen opens on the headline; steps come up once the visitor acts
  // On a phone the street stays at the top and the waybill sits under it. Each new step is brought up to meet the
  // street, so the visitor never has to go looking for what just changed.
  const billEl = document.querySelector('.bill'), stageEl = document.querySelector('.stage');
  const narrow = matchMedia('(max-width:999px) and (min-height:560px)');
  function settle() {
    if (!narrow.matches || !billEl || !stageEl) return;
    requestAnimationFrame(() => {
      const top = Math.max(0, Math.round(billEl.getBoundingClientRect().top + scrollY - stageEl.offsetHeight - 14));
      document.body.style.minHeight = top + innerHeight + 'px';
      if (Math.abs(scrollY - top) > 4) scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    });
  }
  const hostOf = (site) => { try { return new URL(site).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  // The first line to give him: where to start, and the brand as it was given (its site beside it when there is one).
  const sayText = () => {
    const b = S.brand.trim(), h = hostOf(S.site);
    return `${T.say.pre[S.first || 'path']} ${b ? b + (h && h.toLowerCase() !== b.toLowerCase() ? ` (${h})` : '') : T.say.blank}.`;
  };

  function render() {
    // Between his assistant connecting and the truck stopping at the gate, the waybill says he is nearly there.
    const near = S.at === 'home' && !landed, at = near ? 'road' : S.at;
    main.dataset.state = at;
    stops[1].className = at === 'road' ? 'now' : at === 'home' ? 'done' : '';
    stops[2].className = at === 'home' ? 'done' : '';
    document.title = at === 'road' ? T.road.tab : at === 'home' ? T.home.tab : pageTitle;
    $('stamp').hidden = at !== 'home';
    tags.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.item === S.item)));
    caption();
    if (at === 'loaded' || at === 'address') return;
    const app = T.apps[S.app], words = near ? T.near : at === 'slip' ? T.slip : T[at];
    $('slip-title').textContent = words.title; $('slip-note').textContent = words.note;
    $('link').textContent = S.link;
    const add = $('add');
    add.textContent = app.go;
    if (S.app === 'claude') { add.href = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Hussam&connectorUrl=${encodeURIComponent(S.link)}`; add.removeAttribute('role'); }
    else { add.removeAttribute('href'); add.setAttribute('role', 'button'); add.tabIndex = 0; }
    add.hidden = at === 'home';
    const how = $('how');
    how.replaceChildren(...app.steps.map((parts) => { const li = el('li'); li.append(...parts.map((p) => Array.isArray(p) ? el('span', 'ui', p[1]) : p)); return li; }));
    const known0 = !!S.brand.trim() && S.addr === 'done';
    if (S.app === 'claude' && known0) how.append(el('li', '', T.pasted));
    how.hidden = at === 'home' || (at === 'slip' && S.app === 'claude');
    $('fine').textContent = app.fine || ''; $('fine').hidden = !app.fine || at === 'home';
    $('say').hidden = at === 'slip';
    $('say-label').textContent = at === 'home' ? T.say.now : T.say.soon;
    // With the brand already given, the line is whole; without it, the brand is typed into the line itself.
    const known = !!S.brand.trim() && S.addr === 'done';
    $('say-pre').textContent = known ? sayText() : T.say.pre[S.first || 'path'];
    $('brand').hidden = known;
    $('to-text').replaceChildren(...(S.brand.trim() ? [T.addr.to + ' ', el('b', '', S.brand.trim())] : [T.addr.noTo]));
    $('to-edit').textContent = S.brand.trim() ? T.addr.edit : T.addr.addTo;
    $('to').hidden = at === 'home';
    if ($('brand').value !== S.brand) $('brand').value = S.brand;
    const open = $('open-say');
    open.hidden = S.app !== 'claude'; if (!open.hidden) open.href = `https://claude.ai/new?q=${encodeURIComponent(sayText())}`;
    $('arrived').hidden = S.at !== 'road';
  }

  async function post(path, body) {
    let lastError = null;
    for (const base of API) {
      try { return await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); }
      catch (e) { lastError = e; }
    }
    throw lastError || new Error('offline');
  }

  async function copy(text, button, done) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {                                           // an older browser, or no permission: select it so one key copies
      const r = document.createRange(); r.selectNodeContents($('link')); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { document.execCommand('copy'); } catch (e2) { return false; }
    }
    if (button) { const was = button.textContent; button.textContent = done; setTimeout(() => { button.textContent = was; }, 1600); }
    return true;
  }

  const doors = [...document.querySelectorAll('.door')];
  // No server to mint a link right now: the visitor still gets a waybill, with a sample link in the real shape.
  // It connects to nothing; a real one replaces it the next time the server answers.
  const sample = () => { S.link = 'https://mcp.hirehussam.com/mcp/hsm_' + Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(36).padStart(2, '0').slice(-2)).join(''); S.sample = true; };
  async function pick(app) {
    S.app = app; $('err').hidden = true;
    if (!S.link || S.sample) {
      doors.forEach((d) => { d.disabled = true; });
      try {
        const r = await post('/api/try', { first: S.first || undefined, lang: ar ? 'ar' : 'en' });
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.link) { S.link = d.link; S.sample = false; }
        else if (r.status === 429 && d.error) { $('err').textContent = d.error; $('err').hidden = false; return; }
        else if (!S.link) sample();
      } catch (e) { if (!S.link) sample(); }
      finally { doors.forEach((d) => { d.disabled = false; }); }
    }
    if (S.at === 'loaded') S.at = S.addr ? 'slip' : 'address';
    // Kept with the link, so his first reply starts from the brand.
    if (S.addr === 'done' && S.link && !S.sample) post('/api/try/address', { link: S.link, brand: S.brand, site: S.site, accounts: S.accounts, niche: S.niche || undefined }).catch(() => {});
    save(); render();
    if (S.at === 'address') show('address', 'address-title'); else show('slip', 'slip-title');
  }
  doors.forEach((d) => { d.onclick = async () => {
    const here = !!d.closest('[data-step=place]');
    if (here) keep();
    await pick(d.dataset.app);
    if (here && S.brand && S.link) speak('\u2068' + S.brand + '\u2069' + T.addr.know, 4200);
  }; });

  // ---------- where to: the brand's site or account ----------
  // What is typed is read by the Hussam server (a site's home page gives the brand's name and the accounts it links
  // to); the visitor keeps or corrects what was found, and it is saved with their link so he starts from the brand.
  const MADE = {
    instagram: (h) => `https://www.instagram.com/${h}/`, tiktok: (h) => `https://www.tiktok.com/@${h}`, snapchat: (h) => `https://www.snapchat.com/add/${h}`,
    x: (h) => `https://x.com/${h}`, youtube: (h) => `https://www.youtube.com/@${h}`, facebook: (h) => `https://www.facebook.com/${h}`, linkedin: (h) => `https://www.linkedin.com/company/${h}`,
  };
  const acctFrom = (platform, handle) => { const h = String(handle || '').trim().replace(/^@/, ''); return MADE[platform] && /^[\w.\-]{1,60}$/.test(h) ? { platform, handle: h, url: MADE[platform](h) } : null; };
  function acctOf(text) {                // an account from its profile link
    let u; try { u = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text); } catch (e) { return null; }
    const host = u.hostname.toLowerCase().replace(/^(www|m|mobile|web)\./, ''), [a = '', b = ''] = u.pathname.split('/').filter(Boolean);
    const plain = !/^(p|reel|reels|explore|accounts|stories|share|sharer|intent|home|hashtag|search|i|watch)$/i.test(a);
    if (host === 'instagram.com') return plain ? acctFrom('instagram', a) : null;
    if (host === 'tiktok.com') return a.startsWith('@') ? acctFrom('tiktok', a) : null;
    if (host === 'snapchat.com') return a === 'add' ? acctFrom('snapchat', b) : a.startsWith('@') ? acctFrom('snapchat', a) : null;
    if (host === 'x.com' || host === 'twitter.com') return plain ? acctFrom('x', a) : null;
    if (host === 'youtube.com') return a.startsWith('@') ? acctFrom('youtube', a) : null;
    if (host === 'facebook.com') return plain ? acctFrom('facebook', a) : null;
    if (host === 'linkedin.com') return a === 'company' ? acctFrom('linkedin', b) : null;
    return null;
  }
  // With no server to ask, what was typed is still read for what it plainly is.
  function local(q) {
    const a = /\//.test(q) ? acctOf(q) : null;
    if (a) return { brand: a.handle, accounts: [a] };
    // Only an ending that sites really use makes it a site; "ray.opticssa" is an account typed without its @.
    if (!q.startsWith('@') && /^[^\s@]+\.(com|sa|net|org|co|io|app|shop|store|me|ae|kw|qa|bh|om|eg|uk|us|ai|dev|info|biz|online|site|xyz|tv|fm|edu|gov)(\.[a-z]{2})?(\/|$)/i.test(q)) { const h = hostOf(/^https?:/i.test(q) ? q : 'https://' + q); return { brand: h.split('.')[0], site: 'https://' + h, accounts: [], read: false }; }
    const h = q.replace(/^@/, '');
    return (q.startsWith('@') || /\./.test(q)) && /^[\w.\-]{1,60}$/.test(h) ? { brand: h, handle: h } : { brand: q };
  }

  let found = { brand: '', site: '', accounts: [] };     // what the "this your place?" step is showing
  function rows() {
    $('accts').replaceChildren(...found.accounts.map((a, i) => {
      const li = el('li'), x = el('button', 'x', '×'); x.type = 'button';
      x.setAttribute('aria-label', `${T.addr.remove} ${T.pf[a.platform] || a.platform} @${a.handle}`);
      x.onclick = () => { found.accounts.splice(i, 1); rows(); };
      if (!a.name) { li.append(el('span', 'pf', T.pf[a.platform] || a.platform), el('span', 'h', '@' + a.handle), x); return li; }
      // Its profile was read: show it as it is known there.
      li.className = 'card';
      const letter = el('span', 'pic', a.name.trim().charAt(0).toUpperCase());
      let pic = letter;
      if (a.picture) { pic = el('img', 'pic'); pic.alt = ''; pic.referrerPolicy = 'no-referrer'; pic.onerror = () => pic.replaceWith(letter); pic.src = a.picture; }
      const who = el('span', 'who'), line = el('small');
      const count = typeof a.followers === 'number' && a.followers >= 100 ? new Intl.NumberFormat(ar ? 'ar-SA' : 'en', { notation: 'compact', maximumFractionDigits: 1 }).format(a.followers) + ' ' + T.addr.fans : '';
      line.append(T.pf[a.platform] || a.platform, ' · ', el('bdi', '', '@' + a.handle), count ? ' · ' + count : '');
      who.append(el('b', '', a.name), line);
      li.append(pic, who, x);
      return li;
    }));
  }
  const asked = el('p', 'asked'); $('chips').before(asked);
  // What was found is shown as one line; the fields to correct it open only when asked for.
  function fold(on) {
    $('sum').hidden = !on; document.querySelector('.pair').hidden = on;
    if (!on) return;
    const n = $('niche'); $('sum-name').textContent = $('name').value.trim() || found.brand;
    $('sum-niche').textContent = n.value ? ' · ' + n.options[n.selectedIndex].textContent : '';
  }
  $('edit').onclick = () => { fold(false); $('name').focus(); };
  function asking(on, handle) {
    if (on) { $('sum').hidden = true; document.querySelector('.pair').hidden = true; } else fold(true);
    // the app is only asked for once the account is placed; changing the address later keeps the app already chosen
    const first = !S.app || S.at === 'loaded';
    $('ask-app').hidden = $('doors-here').hidden = on || !first; $('place-ok').hidden = on || first; $('acct').hidden = on; document.querySelector('label[for=acct]').hidden = on;
    asked.hidden = !on; asked.replaceChildren(...(on ? [el('bdi', '', '@' + handle)] : []));
  }
  function addAcct(a) {
    if (!a) return false;
    if (!asked.hidden) { $('place-note').textContent = T.addr.knew; asking(false); $('adder').hidden = true; $('more').hidden = false; }
    if (found.accounts.length < 8 && !found.accounts.some((b) => b.platform === a.platform && b.handle.toLowerCase() === a.handle.toLowerCase())) found.accounts.push(a);
    $('acct').value = ''; rows(); return true;
  }
  function place(d) {
    found = { brand: String(d.brand || '').slice(0, 60), site: d.site || '', accounts: (Array.isArray(d.accounts) ? d.accounts : []).filter((a) => a && MADE[a.platform] && a.handle).slice(0, 8) };
    $('name').value = found.brand; $('acct').value = d.handle && !found.accounts.length ? '@' + d.handle : '';
    // Its line of work, guessed from the site's own words where they were clear; the list comes with the answer.
    const pick = $('niche'), list = Array.isArray(d.niches) ? d.niches : [];
    pick.replaceChildren(pick.options[0], ...list.map((n) => { const o = el('option', '', n.name); o.value = n.id; return o; }));
    pick.value = list.some((n) => n.id === d.niche) ? d.niche : '';
    $('niche-field').hidden = !list.length;
    // The box for one more account stays folded away unless there is something to add.
    const open = !!d.handle && !found.accounts.length;
    $('adder').hidden = !open; $('more').hidden = open;
    // A handle nobody could place yet: it is shown once, with only the question of which app it is on.
    asking(!!d.handle && !found.accounts.length, d.handle);
    const logo = $('logo');
    logo.hidden = true; logo.onload = () => { logo.hidden = false; }; logo.onerror = () => { logo.hidden = true; };
    if (typeof d.logo === 'string' && /^https:\/\//.test(d.logo)) logo.src = d.logo; else logo.removeAttribute('src');
    const note = !found.site && found.accounts.some((a) => a.name) ? T.addr.knew : d.handle ? T.addr.handle : found.site ? (d.read === false ? T.addr.shut : found.accounts.length ? T.addr.found : T.addr.none) : found.accounts.length ? T.addr.account : T.addr.name;
    $('place-note').replaceChildren(...[].concat(note).map((part) => (part === H ? el('bdi', '', hostOf(found.site)) : part)));
    rows(); quiet(); show('place', 'place-title');
  }
  $('chips').append(...['tiktok', 'instagram', 'snapchat', 'x', 'youtube'].map((platform) => {
    const chip = el('button', '', T.pf[platform]); chip.type = 'button';
    chip.onclick = () => { const v = $('acct').value.trim(); if (!addAcct((/\//.test(v) && acctOf(v)) || acctFrom(platform, v))) $('acct').focus(); };
    return chip;
  }));
  $('more').onclick = () => { $('adder').hidden = false; $('more').hidden = true; $('acct').focus(); };
  $('acct').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const v = $('acct').value.trim(); if (/\//.test(v)) addAcct(acctOf(v)); } });
  $('find').addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = $('q').value.trim(), err = $('find-err'), go = $('find-go'), was = go.textContent;
    err.hidden = true;
    if (!q) { $('q').focus(); return; }
    go.disabled = true; go.textContent = T.addr.busy; speak(T.addr.looking, 12000);
    let status = 0, d = null;
    try { const r = await post('/api/try/find', { q, lang: ar ? 'ar' : 'en' }); status = r.status; d = await r.json().catch(() => null); } catch (e2) { /* worked out here instead */ }
    go.disabled = false; go.textContent = was;
    if (status === 503) { quiet(); return show('paused', 'paused-title'); }
    if ((status === 429 || status === 400) && d && d.error) { quiet(); err.textContent = d.error; err.hidden = false; return; }
    place(status === 200 && d ? d : local(q));
  });
  function toSlip() {
    if (S.at === 'address') S.at = 'slip';
    save(); letter(); render(); show('slip', 'slip-title');
  }
  $('skip').onclick = () => { if (!S.addr) S.addr = 'skipped'; if (S.at === 'loaded') show('where', 'where-title'); else toSlip(); };
  $('place-no').onclick = () => show('address', 'address-title');
  function keep() {
    const typed = $('acct').value.trim();
    if (/\//.test(typed)) addAcct(acctOf(typed));          // a link typed but not yet added still counts
    S.brand = ($('name').value.trim() || found.brand).slice(0, 60); S.site = found.site; S.accounts = found.accounts.map(({ platform, handle, url }) => ({ platform, handle, url })); S.niche = $('niche').value; S.addr = 'done';
    letter();
  }
  $('place-ok').onclick = () => {
    keep(); toSlip();
    if (S.brand) speak('\u2068' + S.brand + '\u2069' + T.addr.know, 4200);   // the name keeps its own direction inside the line
    // Kept with the link, so his first reply starts from the brand. If that fails, the copied line still carries it.
    if (S.link && !S.sample) post('/api/try/address', { link: S.link, brand: S.brand, site: S.site, accounts: S.accounts, niche: S.niche || undefined }).catch(() => {});
  };
  $('to-edit').onclick = () => { $('q').value = hostOf(S.site) || (S.accounts[0] ? S.accounts[0].url : ''); show('address', 'address-title'); };

  function depart() {
    if (S.at !== 'slip') return;
    S.at = 'road'; save(); render(); drive(true); watch();
  }
  function moveIn() {
    if (S.at === 'home') return;
    S.at = 'home'; save(); render(); arrive();
  }
  $('copy-link').onclick = async () => { if (await copy(S.link, $('copy-link'), T.copied)) depart(); };
  const add = $('add');
  add.addEventListener('click', async (e) => {
    if (S.app === 'claude') {                             // the link opens Claude's own dialog in a new tab
      if (S.brand.trim() && S.addr === 'done') try { navigator.clipboard.writeText(sayText()).catch(() => {}); } catch (e2) { /* he can copy it below */ }
      return depart();
    }
    e.preventDefault(); if (await copy(S.link, add, T.copied)) depart();
  });
  add.addEventListener('keydown', (e) => { if (!add.hasAttribute('href') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); add.click(); } });
  $('slip').addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', S.link); e.dataTransfer.setData('text/uri-list', S.link); e.dataTransfer.effectAllowed = 'copy'; depart(); });
  $('copy-say').onclick = () => copy(sayText(), $('copy-say'), T.copied);
  $('brand').addEventListener('input', () => { S.brand = $('brand').value.slice(0, 80); save(); letter(); const o = $('open-say'); if (!o.hidden) o.href = `https://claude.ai/new?q=${encodeURIComponent(sayText())}`; });
  $('arrived').onclick = moveIn;
  $('change').onclick = () => show('where', 'where-title');

  // What he is bringing: each numbered sticker on the load names one thing, and the first four also set where he starts.
  function caption() {                 // the line under the street
    const it = T.items[S.item], inv = $('inv');
    if (S.at === 'home' && landed) inv.textContent = T.home.inv;
    else if (it) inv.replaceChildren(el('span', 'n', it.n), el('b', '', it.title), ': ', it.line);
    else inv.textContent = T.hint;
  }
  function choose(item) {
    const it = T.items[item]; if (!it) return;
    S.item = item; if (it.first) S.first = it.first;
    save(); render();
  }
  tags.forEach((t) => { t.onclick = () => choose(t.dataset.item); });

  // ---------- has he arrived? ----------
  // While he is on the road, ask the server now and then whether this link has been used. It answers only to the link.
  let watching = 0, since = 0;
  async function ask() {
    if (!S.link || document.hidden) return true;
    try {
      const r = await post('/api/try/status', { link: S.link });
      if (r.status === 404 || r.status === 405) return false;         // an older server: the visitor says so themself
      const d = await r.json();
      if (d.brand && !S.brand.trim()) { S.brand = String(d.brand).slice(0, 80); save(); letter(); render(); }
      if (d.connected) moveIn();
    } catch (e) { /* offline for a moment */ }
    return true;
  }
  function watch() {
    if (watching) return;
    since = Date.now();
    const tick = async () => {
      watching = 0;
      const more = await ask();
      // on the road: every few seconds for half an hour; once in: a few more looks, for the brand's name
      const limit = S.at === 'home' ? 6 * 60000 : 30 * 60000;
      if (more && !(S.at === 'home' && S.brand.trim()) && Date.now() - since < limit) watching = setTimeout(tick, S.at === 'home' ? 6000 : 4000);
    };
    watching = setTimeout(tick, 2500);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (S.at === 'road' || S.at === 'home') && S.link) { clearTimeout(watching); watching = 0; watch(); } });

  // ---------- trials closed: the waiting list ----------
  $('wait').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('wait-msg'), email = $('email').value.trim();
    msg.hidden = false;
    if (!/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = T.wait.bad; return; }
    try {
      const r = await post('/api/waitlist', { email, lang: ar ? 'ar' : 'en' });
      const d = await r.json().catch(() => ({}));
      if (r.ok) { msg.textContent = T.wait.ok; $('wait').hidden = true; return; }
      if (r.status === 400 && d.error) { msg.textContent = d.error; return; }
      throw new Error('not saved');
    } catch (err) {
      // No server to keep the list: the request goes as a ready-written email instead, one press to send.
      const lines = [T.wait.mailEmail + ' ' + email, S.brand && T.wait.mailBrand + ' ' + S.brand, S.site, ...(S.accounts || []).map((x) => x.url)].filter(Boolean);
      const href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(T.wait.mailSubject) + '&body=' + encodeURIComponent(lines.join('\n'));
      const a = el('a', '', T.wait.mailAgain); a.href = href;
      msg.replaceChildren(T.wait.mail + ' ', a);
      location.href = href;
    }
  });

  // ---------- start ----------
  build();
  new ResizeObserver(layout).observe(stage);
  addEventListener('resize', layout);
  layout();
  render();
  if (S.at === 'loaded') { show('address'); $('q').addEventListener('focus', settle, { once: true }); }
  else if (S.at === 'address') show('address');
  else {
    show('slip');
    if (S.at === 'home') park(0);
    else if (S.at === 'road') { drive(); watch(); }
  }
  started = true;
})();
