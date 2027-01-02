/* CybertechX AI — website assistant
   Needs: Font Awesome and "cybertechx studios.png" (both already on the site).
   Packages and services are read from index.html, so edit prices there only.
   Never put API keys or passwords in this file: visitors can read it. */
(() => {
  // ===== Free AI chat =====
  // Paste your Cloudflare Worker URL here (see worker/worker.js). Empty = keyword replies only.
  const AI_URL = "https://cybertechx-ai.pramudithadenuwan47.workers.dev";
  const history = [];

  // ===== Business details (edit here) =====
  const INFO = {
    wa: "94725345858",
    email: "pramudithadenuwan@yahoo.com",
    founder: "Pramuditha Denuwan",
    youtube: "https://www.youtube.com/@Cybertechx-Lk",
    tiktok: "https://www.tiktok.com/@cybertechx_lk",
    instagram: "https://www.instagram.com/itss_pramu/",
    facebook: "https://www.facebook.com/profile.php?id=61582222653775",
    linkedin: "https://www.linkedin.com/in/pramuditha-denuwan"
  };

  // ===== Read live data from the page =====
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const lines = el => el.innerHTML.split(/<br\s*\/?>/i).map(x => {
    const d = document.createElement("div");
    d.innerHTML = x;
    return d.textContent.trim();
  }).filter(Boolean);
  const packs = cat => [...document.querySelectorAll("#pk-" + cat + " .service-card")].map(c => ({
    name: c.querySelector("h3").textContent.trim(),
    info: [...c.querySelectorAll("p")].flatMap(lines)
  }));
  const services = () => [...document.querySelectorAll("#services .service-card h3")].map(h => h.textContent.trim());

  const CATS = {
    video: { re: /video|reel|tiktok|shorts|youtube|වීඩියෝ/, name: "Video Editing" },
    photo: { re: /photo|retouch|background|picture|image|ෆොටෝ|පින්තූර|ඡායාරූප/, name: "Photo Editing" },
    design: { re: /social|\bposts?\b|poster|flyer|banner|thumbnail|\bstory\b|design|පෝස්ට්/, name: "Social Media Design" },
    web: { re: /\bweb|website|landing|වෙබ්/, name: "Web Development" }
  };

  // ===== Replies in three languages: en, si (Sinhala), sg (Singlish) =====
  const T = {
    hello: {
      en: "Hello! 👋 Welcome to CybertechX LK. I'm CybertechX AI, your digital assistant. How can I help you today?",
      si: "ආයුබෝවන්! 👋 CybertechX LK වෙත සාදරයෙන් පිළිගන්නවා. මම CybertechX AI. අද ඔයාට මගෙන් මොනවද දැනගන්න අවශ්‍ය?",
      sg: "Hello! 👋 CybertechX LK walata welcome! Mama CybertechX AI. Ada oyata mokakda help ekak one?" },
    how: {
      en: "I'm doing great, thanks for asking! 😄 How can I help you?",
      si: "මම හොඳින් ඉන්නවා, ස්තුතියි! 😄 මම ඔයාට උදව් කරන්නේ කොහොමද?",
      sg: "Mama hondin innawa, thanks! 😄 Mama oyata kohomada help karanne?" },
    who: {
      en: "I'm CybertechX AI 🤖, the digital assistant of CybertechX LK. I can help with services, packages and ordering.",
      si: "මම CybertechX AI 🤖, CybertechX LK හි digital assistant. Services, packages සහ order කිරීම ගැන මට උදව් කරන්න පුළුවන්.",
      sg: "Mama CybertechX AI 🤖, CybertechX LK eke digital assistant. Services, packages, order karana eka gana mata help karanna puluwan." },
    services: { en: "Here's what we do 😃", si: "අපේ සේවාවන් 😃", sg: "Ape services 😃" },
    pick: { en: "Which service do you need prices for? 💰", si: "ඔයාට මිල දැනගන්න ඕන මොන සේවාවටද? 💰", sg: "Oyata mona service eke price da one? 💰" },
    packs: { en: "packages", si: "පැකේජ", sg: "packages" },
    order: {
      en: "Ordering is easy 🎉<br>1️⃣ Pick a package<br>2️⃣ Message us on WhatsApp or use the <a href='#contact'>contact form</a><br>3️⃣ Share your files and details",
      si: "Order කිරීම ලේසියි 🎉<br>1️⃣ Package එකක් තෝරන්න<br>2️⃣ WhatsApp හෝ <a href='#contact'>contact form</a> එකෙන් message එකක් එවන්න<br>3️⃣ Files සහ විස්තර එවන්න",
      sg: "Order karana eka lesi 🎉<br>1️⃣ Package ekak thoranna<br>2️⃣ WhatsApp ho <a href='#contact'>contact form</a> eken message ekak danna<br>3️⃣ Files saha details ewanna" },
    delivery: { en: "Confirmed delivery times ⏱", si: "තහවුරු කළ delivery කාලයන් ⏱", sg: "Confirm delivery times ⏱" },
    ask_team: { en: "For other packages, please check the exact time with our team.", si: "අනෙක් packages වල නියම කාලය අපේ team එකෙන් අහන්න.", sg: "Anith packages wala hari time eka ape team eken ahanna." },
    revisions: { en: "Revisions per package ✏️", si: "එක් එක් package එකේ revisions ✏️", sg: "Package ekin eke revisions ✏️" },
    portfolio: {
      en: "See our work in the <a href='#portfolio'>Portfolio</a> section 👀",
      si: "අපේ වැඩ <a href='#portfolio'>Portfolio</a> section එකේ බලන්න 👀",
      sg: "Ape wada <a href='#portfolio'>Portfolio</a> section eke balanna 👀" },
    about: {
      en: "CybertechX Studios is part of CybertechX LK, founded by <b>" + INFO.founder + "</b>, a Sri Lankan tech creator, video editor and graphic designer. <a href='about.html'>Meet the creator →</a>",
      si: "CybertechX Studios, CybertechX LK හි කොටසක්. නිර්මාතෘ <b>" + INFO.founder + "</b>, ශ්‍රී ලාංකික tech creator, video editor සහ graphic designer කෙනෙක්. <a href='about.html'>වැඩි විස්තර →</a>",
      sg: "CybertechX Studios kiyanne CybertechX LK eke kotasak. Founder <b>" + INFO.founder + "</b>, Sri Lankan tech creator, video editor, graphic designer kenek. <a href='about.html'>Wisthara balanna →</a>" },
    contact: { en: "Contact us 💬", si: "අපිව සම්බන්ධ කරගන්න 💬", sg: "Apiwa contact karanna 💬" },
    social: { en: "Follow us 🌐", si: "අපිව follow කරන්න 🌐", sg: "Apiwa follow karanna 🌐" },
    discount: {
      en: "I don't have confirmed information about discounts or offers. Please ask our team.",
      si: "Discounts හෝ offers ගැන තහවුරු කළ තොරතුරක් මා ළඟ නැහැ. කරුණාකර අපේ team එකෙන් අහන්න.",
      sg: "Discounts ho offers gana confirm karapu information ekak mata na. Ape team eken ahanna." },
    secret: {
      en: "Sorry, I can't share system or admin information. I can help with our services and packages.",
      si: "සමාවෙන්න, system හෝ admin තොරතුරු දෙන්න බැහැ. Services සහ packages ගැන උදව් කරන්න පුළුවන්.",
      sg: "Sorry, system ho admin details denna ba. Services saha packages gana help karanna puluwan." },
    thanks: { en: "You're welcome! 😊 Anything else?", si: "සතුටින්! 😊 තව මොනවා හරි ඕනද?", sg: "Sathutin! 😊 Thawa monawa hari oneda?" },
    bye: { en: "See you soon! 👋", si: "නැවත හමුවෙමු! 👋", sg: "Aye hambemu! 👋" },
    unknown: {
      en: "I don't have confirmed information on that 😅 Our team can help you directly:",
      si: "ඒ ගැන තහවුරු කළ තොරතුරක් මා ළඟ නැහැ 😅 අපේ team එක කෙලින්ම උදව් කරයි:",
      sg: "Eka gana confirm information ekak mata na 😅 Ape team eka direct help karai:" }
  };

  let lang = "en", lastCat = null;
  const SINGLISH = /\b(kohomada|mokak|mokakda|mokada|monawada|mona|oya|oyage|oyata|mata|mage|ape|eka|ekak|one|oni|ona|oney|ganna|kiyada|keeyada|kiyak|gana|ganan|mila|salli|puluwan|puluwanda|nadda|dawas|karanna|denna|thiyenawa|tiyenawa|hadanna|ayubowan|kawda)\b/;
  const detectLang = s => {
    if (/[\u0D80-\u0DFF]/.test(s)) return "si";
    const words = s.toLowerCase().match(/[a-z]+/g) || [];
    const hits = words.filter(w => SINGLISH.test(w));
    if (hits.some(w => w !== "one") || (hits.length && words.length < 3 && lang === "sg")) return "sg";
    return words.length >= 3 ? "en" : lang;   // short messages keep the current language
  };

  const link = (url, label) => "<a href='" + url + "' target='_blank' rel='noopener'>" + label + "</a>";
  const waLink = q => link("https://wa.me/" + INFO.wa + (q ? "?text=" + encodeURIComponent("Hi CybertechX Studios! I have a question: " + q) : ""), "WhatsApp");
  const card = p => "<b>" + esc(p.name) + "</b><br>" + p.info.map(esc).join("<br>");
  const catChips = ["Video prices", "Photo prices", "Social post prices", "Web prices"];
  const mainChips = ["Services", "Packages & prices", "Portfolio", "Contact"];

  // Lines matching a pattern, for delivery times and revisions
  const pick = (cat, re) => (cat ? [cat] : Object.keys(CATS)).flatMap(c => packs(c).flatMap(p => {
    const found = p.info.filter(x => re.test(x));
    return found.length ? ["<b>" + esc(p.name) + "</b>: " + found.map(esc).join(", ")] : [];
  }));

  function answer(raw) {
    const q = raw.toLowerCase();
    const has = re => re.test(q);
    const t = key => T[key][lang];
    const out = (html, chips) => ({ html, chips });
    const cat = Object.keys(CATS).find(c => CATS[c].re.test(q));
    if (cat) lastCat = cat;

    if (has(/api.?key|password|system prompt|database|admin|credential/)) return out(t("secret"), mainChips);
    if (has(/discount|\boffers?\b|cheap|\badu\b|අඩු|වට්ටම්/)) return out(t("discount") + "<br>" + waLink(raw), ["Packages & prices"]);
    if (has(/contact|whatsapp|e-?mail|phone|number|\bcall\b|human|support|සම්බන්ධ|අංක/))
      return out(t("contact") + "<br>📱 " + waLink() + "<br>✉️ <a href='mailto:" + INFO.email + "'>" + INFO.email + "</a>", mainChips);
    if (has(/follow|social links|facebook page|instagram page|channel|linkedin/))
      return out(t("social") + "<br>" + ["youtube", "tiktok", "instagram", "facebook", "linkedin"].map(k => link(INFO[k], k[0].toUpperCase() + k.slice(1))).join("<br>"), mainChips);
    if (has(/portfolio|sample|example|previous work|wada balan/)) return out(t("portfolio"), ["Services", "Contact"]);
    if (has(/founder|owner|creator|\bceo\b|pramuditha|about|හිමිකරු|නිර්මාතෘ|ගැන කියන්න$/) && !cat) return out(t("about"), ["Services", "Contact"]);
    if (has(/how (can|do) i (order|book)|how to|\border\b|\bbook\b|\bhire\b|ඇණවුම|ඕඩර්/)) return out(t("order"), ["Contact", "Packages & prices"]);
    if (has(/deliver|how long|\bdays?\b|dawas|kiyak|කාලය|දවස්/)) {
      const list = pick(cat || lastCat, /deliver|same day/i);
      return out((list.length ? t("delivery") + "<br>" + list.join("<br>") + "<br><br>" : "") + t("ask_team") + "<br>" + waLink(raw), ["Contact"]);
    }
    if (has(/revision/)) {
      const list = pick(cat || lastCat, /revision/i);
      if (list.length) return out(t("revisions") + "<br>" + list.join("<br>"), ["Packages & prices"]);
    }

    // A named package, e.g. "Brand Boost kiyada?"
    const named = Object.keys(CATS).flatMap(packs).find(p =>
      q.includes(p.name.replace(/^[^A-Za-z]+/, "").toLowerCase()));
    if (named) return out(card(named), ["How to order", "Contact"]);

    const wantsPrice = has(/pric|packag|cost|how much|\brates?\b|kiyada|keeyada|gana?n|mila|salli|මිල|කීයද|ගණන්|පැකේජ/);
    const use = cat || (wantsPrice ? lastCat : null);
    if (use && !(wantsPrice && has(/all|okkoma|සියලු/))) {
      const list = packs(use);
      if (list.length) return out("<b>" + CATS[use].name + " " + t("packs") + "</b><br><br>" + list.map(card).join("<br><br>"), ["How to order", "Delivery time", "Revisions"]);
    }
    if (wantsPrice) return out(t("pick"), catChips);
    if (has(/servi[cs]|what do you|mokada karanne|monawada|සේවා|මොනවද කරන්නේ/))
      return out(t("services") + "<br>" + services().map(esc).join("<br>"), catChips);

    if (has(/how are you|how r u|^kohomada|කොහොමද/)) return out(t("how"), mainChips);
    if (has(/who are you|your name|are you (a )?(bot|real|human|ai)|oya kawda|ඔයා කවුද/)) return out(t("who"), mainChips);
    if (has(/thank|thx|sthuthi|isthuthi|ස්තුති/)) return out(t("thanks"), mainChips);
    if (has(/\bbye\b|goodbye|see you|ගිහින් එන්නම්/)) return out(t("bye"));
    if (has(/\b(hi+|hello|hey|ayubowan)\b|ආයුබෝවන්|හායි|හලෝ|හෙලෝ/)) return out(t("hello"), mainChips);
    return out(t("unknown") + "<br>💬 " + waLink(raw), ["Services", "Packages & prices"]);
  }

  // Quick-reply chip -> search phrase
  const CHIP = {
    "Video prices": "video price", "Photo prices": "photo price", "Social post prices": "social price", "Web prices": "website price",
    "How to order": "how to order", "Delivery time": "delivery", "Revisions": "revisions",
    "Contact": "contact", "Packages & prices": "all prices", "Services": "services", "Portfolio": "portfolio"
  };

  const ICON_OPEN = '<i class="fas fa-comment-dots"></i>';
  const ICON_CLOSE = '<i class="fas fa-xmark"></i>';

  // ===== Styles =====
  const css = document.createElement("style");
  css.textContent = `
  .cx-btn{position:fixed;right:25px;bottom:98px;z-index:8000;width:60px;height:60px;border:none;border-radius:50%;cursor:pointer;
    background:#6d4aff;color:#fff;font-size:1.5rem;display:grid;place-items:center;
    box-shadow:0 4px 20px rgba(109,74,255,.45);transition:transform .3s,background .3s,box-shadow .3s;animation:cxPulse 2.4s infinite}
  .cx-btn{animation:cxAppear .6s ease 1.4s backwards}
  .cx-btn::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(109,74,255,.6);pointer-events:none;animation:cxRing 2.4s ease-out infinite}
  @keyframes cxRing{from{transform:scale(1);opacity:.8}to{transform:scale(1.55);opacity:0}}
  @keyframes cxAppear{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:none}}
  .cx-btn:hover{transform:scale(1.12);background:#8266ff}

  .cx-panel{position:fixed;right:25px;bottom:170px;z-index:8000;width:350px;max-width:calc(100vw - 32px);height:490px;max-height:calc(100vh - 200px);
    display:flex;flex-direction:column;overflow:hidden;border:1px solid #2a2466;border-radius:18px;
    background:rgba(28,28,30,.82);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);
    box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 1px rgba(109,74,255,.08);
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;letter-spacing:-0.022em;color:#f5f5f7;
    opacity:0;transform:translateY(18px) scale(.96);transform-origin:bottom right;pointer-events:none;transition:opacity .35s,transform .35s cubic-bezier(.2,.7,.2,1)}
  .cx-panel.open{opacity:1;transform:none;pointer-events:auto}

  .cx-head{display:flex;align-items:center;gap:.8rem;padding:1rem 1.1rem;position:relative;
    background:linear-gradient(135deg,rgba(0,0,0,.55),rgba(26,26,46,.7));border-bottom:1px solid #2a2466}
  .cx-head::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:linear-gradient(90deg,transparent,#6d4aff,#c4b5fd,transparent);opacity:.7}
  .cx-ava{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:#000;border:1px solid rgba(109,74,255,.55);box-shadow:0 0 14px rgba(109,74,255,.35)}
  .cx-ava img{width:78%;height:78%;object-fit:contain}
  .cx-head b{display:block;font-size:1rem;font-weight:600;
    background:linear-gradient(90deg,#fff,#c4b5fd,#fff);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:cxShimmer 6s linear infinite}
  @keyframes cxShimmer{to{background-position:300% center}}
  .cx-head small{color:#86868b;font-size:.76rem}
  .cx-head small::before{content:"";display:inline-block;width:7px;height:7px;margin-right:6px;border-radius:50%;background:#30d158;box-shadow:0 0 8px #30d158}
  .cx-x{margin-left:auto;width:30px;height:30px;border:1px solid #2a2466;border-radius:50%;background:transparent;color:#86868b;cursor:pointer;transition:all .3s}
  .cx-x:hover{background:#6d4aff;border-color:#6d4aff;color:#fff}

  .cx-msgs{flex:1;overflow-y:auto;padding:1rem;display:flex;flex-direction:column;gap:.65rem;scroll-behavior:smooth}
  .cx-msgs::-webkit-scrollbar{width:6px}.cx-msgs::-webkit-scrollbar-thumb{background:#2a2466;border-radius:6px}
  .cx-m{max-width:86%;padding:.65rem .95rem;border-radius:16px;font-size:.92rem;line-height:1.5;font-weight:300;animation:cxIn .4s cubic-bezier(.2,.7,.2,1) both}
  .cx-m b{font-weight:600;color:#fff}
  .cx-ai{white-space:pre-wrap;overflow-wrap:anywhere}
  .cx-m a{color:#c4b5fd;text-decoration:none;border-bottom:1px solid rgba(161,196,253,.4)}
  .cx-bot{align-self:flex-start;background:rgba(44,44,46,.55);border:1px solid #2a2466;border-bottom-left-radius:4px;color:#e5e5ea}
  .cx-me{align-self:flex-end;background:#6d4aff;color:#fff;font-weight:400;border-bottom-right-radius:4px;box-shadow:0 4px 14px rgba(109,74,255,.3)}
  @keyframes cxIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
  .cx-typing{display:flex;gap:4px;align-items:center;padding:.15rem 0}
  .cx-typing i{width:7px;height:7px;border-radius:50%;background:#c4b5fd;animation:cxDot 1s infinite}
  .cx-typing i:nth-child(2){animation-delay:.15s}.cx-typing i:nth-child(3){animation-delay:.3s}
  @keyframes cxDot{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-5px);opacity:1}}

  .cx-chips{display:flex;flex-wrap:wrap;gap:.45rem;align-self:flex-start;animation:cxIn .4s ease both}
  .cx-chip{padding:.4rem .9rem;border:1.5px solid #6d4aff;border-radius:980px;background:transparent;color:#6d4aff;font-size:.82rem;cursor:pointer;transition:all .3s ease}
  .cx-chip:hover{background:#6d4aff;color:#f5f5f7;transform:translateY(-2px);box-shadow:0 4px 14px rgba(109,74,255,.35)}

  .cx-form{display:flex;gap:.55rem;padding:.8rem;border-top:1px solid #2a2466;background:rgba(0,0,0,.25)}
  .cx-in{flex:1;min-width:0;padding:.65rem 1rem;border:1px solid #2a2466;border-radius:12px;background:#110e33;color:#f5f5f7;font-size:.92rem;outline:none;transition:border-color .3s,box-shadow .3s}
  .cx-in::placeholder{color:#86868b}
  .cx-in:focus{border-color:#6d4aff;box-shadow:0 0 0 3px rgba(109,74,255,.2)}
  .cx-send{width:42px;height:42px;flex:none;border:none;border-radius:50%;background:#6d4aff;color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(109,74,255,.3);transition:all .3s}
  .cx-send:hover{background:#8266ff;transform:scale(1.08)}
  @media (max-width:480px){.cx-btn{right:16px;bottom:92px}.cx-panel{right:16px;bottom:162px}}
  @media (prefers-reduced-motion:reduce){.cx-btn,.cx-m,.cx-chips,.cx-head b{animation:none}}`;
  document.head.appendChild(css);

  // ===== Markup =====
  const btn = document.createElement("button");
  btn.className = "cx-btn";
  btn.setAttribute("aria-label", "Open chat assistant");
  btn.innerHTML = ICON_OPEN;

  const panel = document.createElement("div");
  panel.className = "cx-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "CybertechX AI");
  panel.innerHTML = `
    <div class="cx-head">
      <div class="cx-ava"><img src="cybertechx studios.png" alt="" onerror="this.style.display='none'"></div>
      <div><b>CybertechX AI</b><small>Online</small></div>
      <button class="cx-x" aria-label="Close"><i class="fas fa-xmark"></i></button>
    </div>
    <div class="cx-msgs"></div>
    <form class="cx-form">
      <input class="cx-in" placeholder="Ask about prices, services..." maxlength="500" autocomplete="off">
      <button class="cx-send" aria-label="Send"><i class="fas fa-paper-plane"></i></button>
    </form>`;
  document.body.append(btn, panel);

  const msgs = panel.querySelector(".cx-msgs");
  const input = panel.querySelector(".cx-in");
  let started = false, lastQ = "";

  const scroll = () => { msgs.scrollTop = msgs.scrollHeight; };
  const add = (content, who, asText) => {
    const d = document.createElement("div");
    d.className = "cx-m cx-" + who;
    if (asText) d.textContent = content; else d.innerHTML = content;
    msgs.appendChild(d);
    scroll();
    return d;
  };
  const chips = list => {
    if (!list || !list.length) return;
    const c = document.createElement("div");
    c.className = "cx-chips";
    list.forEach(t => {
      const b = document.createElement("button");
      b.className = "cx-chip";
      b.type = "button";
      b.textContent = t;
      b.onclick = () => { c.remove(); ask(t, true); };
      c.appendChild(b);
    });
    msgs.appendChild(c);
    scroll();
  };

  function ask(text, fromChip) {
    text = text.trim();
    if (!text) return;
    add(text, "me", true);
    if (!fromChip) lang = detectLang(text);
    const typing = add('<span class="cx-typing"><i></i><i></i><i></i></span>', "bot");
    history.push({ role: "user", text });

    // show the start of a long answer, not its end
    const show = (bubble, reply) => {
      history.push({ role: "model", text: reply });
      msgs.scrollTop = bubble.offsetTop - msgs.offsetTop - 10;
    };
    // built-in replies: used for the quick buttons, and when the AI is unavailable
    const local = () => {
      typing.remove();
      const r = answer(fromChip ? CHIP[text] || text : text);
      const bubble = add(r.html, "bot");
      chips(r.chips);
      show(bubble, bubble.textContent);
    };
    if (fromChip || !AI_URL) return void setTimeout(local, 550);

    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 20000);
    fetch(AI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-10) }),
      signal: stop.signal
    })
      .then(res => (res.ok ? res.json() : Promise.reject(new Error("HTTP " + res.status))))
      .then(data => {
        if (!data.reply) throw new Error("empty reply");
        typing.remove();
        // AI text is added as plain text, never as HTML
        const bubble = add(data.reply, "bot", true);
        bubble.classList.add("cx-ai");
        show(bubble, data.reply);
      })
      .catch(local)
      .finally(() => clearTimeout(timer));
  }

  const open = () => {
    panel.classList.add("open");
    btn.innerHTML = ICON_CLOSE;
    if (!started) {
      started = true;
      setTimeout(() => {
        add(T.hello.en, "bot");
        chips(mainChips);
      }, 300);
    }
    setTimeout(() => input.focus(), 350);
  };
  const close = () => {
    panel.classList.remove("open");
    btn.innerHTML = ICON_OPEN;
  };

  btn.onclick = () => (panel.classList.contains("open") ? close() : open());
  panel.querySelector(".cx-x").onclick = close;
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  panel.querySelector(".cx-form").addEventListener("submit", e => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    ask(v, false);
  });
})();
