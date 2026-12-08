import "./styles/site.css";
import { agent, official } from "./config/agent.js";
import { takafulPlans, articles, faqs, finder, stats, products } from "./data/content.js";
import { esc, icon, waIcon, waLink, waDigits, normalisePkMobile, validName } from "./lib/util.js";
import { calculatorSection, initCalculator } from "./lib/calculator.js";
import { enhanceSelect } from "./lib/dropdown.js";

const hasWA = !!waDigits(agent.whatsapp);
const dial = (n) => "tel:" + n.replace(/[^\d+]/g, "");
const phones = [agent.phone, agent.phone2].filter(Boolean);
const UR = (txt) => `<span class="ur" lang="ur" dir="rtl">${txt}</span>`;
const newTab = 'target="_blank" rel="noopener noreferrer"';
const link = (url, label, cls = "") => `<a class="${cls}" href="${url}" ${newTab}>${label}<span class="sr"> (opens in a new tab)</span></a>`;
const waBtn = (message, label, cls = "btn btn-wa") => `<a class="${cls}" href="${waLink(agent.whatsapp, message)}" ${newTab}>${waIcon} ${label}</a>`;
const logo = () => agent.stateLifeLogo ? `<span class="logo"><img src="${esc(agent.stateLifeLogo)}" alt="State Life Insurance Corporation of Pakistan logo" width="92" height="37" /></span>` : "";

/* ======================= MARKUP ======================= */

const nav = [["#illustration", "Premium"], ["#goals", "Goals"], ["#plans", "Plans"], ["#finder", "Plan finder"], ["#about", "About"], ...(agent.book ? [["#book", "Book"]] : []), ["#faq", "Questions"]];
const tabbar = [["#home", "Home", "shield"], ["#illustration", "Premium", "calc"], ["#plans", "Plans", "doc"], ["#finder", "Finder", "search"], ...(agent.book ? [["#book", "Book", "book"]] : []), ["#contact", "Contact", "chat"]];

const header = () => `
<header class="nav">
  <a class="brand" href="#home">${logo()}<span><strong>${esc(agent.name)}</strong><small>${esc(agent.roleShort)}</small></span></a>
  <nav aria-label="Main"><ul>${nav.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></nav>
  <a class="btn btn-main nav-cta" href="#contact">Talk to ${esc(agent.shortName || agent.name)}</a>
</header>`;

const hero = () => `
<section id="home" class="hero">
  <div class="wrap">
    <p class="hero-ur">${UR("فیصلے سے پہلے اپنا پریمیم جانیں")}</p>
    <h1>Know your premium before you decide</h1>
    <p>Move the age, pick a plan and see the yearly cost straight away. Then ask ${esc(agent.name)} anything about it.</p>
  </div>
</section>`;

const goals = () => `
<section id="goals" class="sec">
  <div class="wrap sec-head split">
    <h2>What are you protecting?</h2>
    <div class="arrows"><button type="button" data-slide="-1" aria-label="Previous">${icon("back")}</button><button type="button" data-slide="1" aria-label="Next">${icon("arrow")}</button></div>
  </div>
  <ul class="shelf" id="shelf">
    ${agent.services.map((s) => `
    <li>
      <span class="medal">${icon(s.icon)}</span>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
      <button class="btn btn-main" type="button" data-discuss="${esc(s.topic)}">Discuss this</button>
      <button class="text-btn" type="button" data-article="${s.article}">Read first</button>
    </li>`).join("")}
  </ul>
</section>`;

const yearText = (y) => y <= 3 ? ["You pay", "Your annual contribution is due and your cover is in place."]
  : y < 10 ? ["Covered", "Contributions have finished. Your cover continues."]
  : ["Maturity", "Maturity benefits, with any declared bonuses or surplus, as set out in the brochure."];

// one tenth of the ring, as an SVG arc
const arc = (i) => {
  const point = (deg) => { const a = ((deg - 90) * Math.PI) / 180; return `${(110 + 90 * Math.cos(a)).toFixed(2)} ${(110 + 90 * Math.sin(a)).toFixed(2)}`; };
  return `M${point(i * 36 + 3)} A90 90 0 0 1 ${point(i * 36 + 33)}`;
};

const platinum = () => `
<section id="platinum" class="sec plat" aria-labelledby="plat-h">
  <div class="wrap plat-grid">
    <div class="plat-copy">
      <span class="plat-tag">Featured Takaful plan</span>
      <h2 id="plat-h">Takaful Platinum Plus</h2>
      <p class="big"><span>Pay for <em>3</em> years.</span><span>Stay covered for <em>10</em>.</span></p>
      <p class="plat-lead">A short contribution period, with protection that carries on after your payments stop.</p>
      <dl class="facts">
        <div>${icon("user")}<dt>Entry age</dt><dd>1–60</dd></div>
        <div>${icon("coins")}<dt>Minimum, yearly</dt><dd>Rs. 65,000</dd></div>
        <div>${icon("shield")}<dt>Death cover, up to</dt><dd>2× Face Value</dd></div>
      </dl>
      <div class="btns">
        <button class="btn btn-rose btn-lg" type="button" data-discuss="Takaful Platinum Plus">Ask for the illustration</button>
        ${link(takafulPlans.find((p) => p.id === "platinum").url, "Official plan page", "btn btn-ghost-light btn-lg")}
      </div>
      <p class="small">As listed on State Life's page. Terms apply, so verify in the official brochure.</p>
    </div>

    <div class="dial-card">
      <h3>Your 10 years</h3>
      <div class="dial">
        <svg viewBox="0 0 220 220" role="group" aria-label="Ten policy years. Choose a year.">
          ${Array.from({ length: 10 }, (_, i) => `<path d="${arc(i)}" class="${i < 3 ? "pay" : i === 9 ? "mat" : "cov"}${i ? "" : " on"}" data-year="${i + 1}" role="button" tabindex="0" aria-label="Year ${i + 1}" />`).join("")}
        </svg>
        <div class="dial-info" id="dial-info"><small>Year 1</small><strong>${yearText(1)[0]}</strong></div>
      </div>
      <ul class="key"><li class="pay">You pay</li><li class="cov">Covered, nothing to pay</li><li class="mat">Maturity</li></ul>
      <p class="dial-text" id="dial-text" aria-live="polite">${yearText(1)[1]}</p>
      <div class="controls">
        <button type="button" data-step="-1" aria-label="Previous year">${icon("back")}</button>
        <button type="button" id="play" class="play">Play the 10 years</button>
        <button type="button" data-step="1" aria-label="Next year">${icon("arrow")}</button>
      </div>
    </div>
  </div>
</section>`;

// Entry ages and terms as listed on State Life's product pages (see takafulPlans in data/content.js)
const AGE_MAX = 65;
const compare = {
  savings: { ages: [18, 56], length: "10–48 years", lengthLabel: "Tenure" },
  child: { ages: [18, 57], length: "10–30 years", lengthLabel: "Tenure", note: "Payer's age. The child must be 1–15." },
  endowment: { ages: [18, 65], length: "10–57 years", lengthLabel: "Tenure" },
  golden: { ages: [1, 60], length: "20 years, pay for 7", lengthLabel: "Cover" },
  platinum: { ages: [1, 60], length: "10 years, pay for 3", lengthLabel: "Cover" },
};
const pct = (age) => (((age - 1) / (AGE_MAX - 1)) * 100).toFixed(2) + "%";

const catGroups = [["", "All"], ["family", "Family and health"], ["money", "Savings and retirement"], ["work", "Business and abroad"]];
const catOf = {
  "empower-your-life": "money", "protect-your-health": "family", "takaful-products": "family", "secure-your-family": "family",
  "insurance-through-banks": "money", "wealth-management": "money", "retirement-plans": "money", "protect-your-employees": "work",
  "digital-insurance": "family", "gulf-products": "work", "alpha-insurance": "work",
};

const plans = () => `
<section id="plans" class="sec tint" aria-labelledby="plans-h">
  <div class="wrap">
    <div class="sec-head center"><h2 id="plans-h">Compare the Takaful plans</h2><p>Set your age to see which plans accept it.</p></div>
    <div class="compare">
      <div class="age-pick">
        <label for="cmp-age">Your age</label>
        <input id="cmp-age" type="range" min="1" max="${AGE_MAX}" value="30" />
        <output id="cmp-out" for="cmp-age">30</output>
        <p id="cmp-count" aria-live="polite"></p>
      </div>
      <ul class="rows">
        ${takafulPlans.map((p) => {
          const c = compare[p.id];
          return `
        <li data-min="${c.ages[0]}" data-max="${c.ages[1]}">
          <div class="row-name"><h3>${esc(p.name)}</h3><span>${esc(p.goal)}</span></div>
          <div class="row-age">
            <small>Entry age ${c.ages[0]}–${c.ages[1]}</small>
            <div class="track" aria-hidden="true"><i style="left:${pct(c.ages[0])};right:calc(100% - ${pct(c.ages[1])})"></i><b></b></div>
            ${c.note ? `<small class="row-note">${c.note}</small>` : ""}
          </div>
          <div class="row-len"><small>${c.lengthLabel}</small><strong>${c.length}</strong></div>
          <p class="row-fit"></p>
          <details>
            <summary>Details ${icon("plus", "ic-sm")}</summary>
            <div class="row-body">
              <p>${esc(p.desc)}</p>
              <ul>${p.points.slice(2).map((x) => `<li>${icon("check", "ic-sm")}${esc(x)}</li>`).join("")}</ul>
              <div class="btns"><button class="btn btn-main" type="button" data-discuss="${esc(p.name)}">Request consultation</button>${link(p.url, "Official information", "btn btn-line")}</div>
            </div>
          </details>
        </li>`;
        }).join("")}
      </ul>
      <p class="small">Facts are from State Life's product pages (read 30 Nov 2026). Being within the age range does not by itself mean you are eligible.</p>
    </div>
    <div class="cats">
      <h3>All State Life categories</h3>
      <div class="cat-filter" role="group" aria-label="Filter categories">
        ${catGroups.map(([id, label], i) => `<button type="button" data-group="${id}" aria-pressed="${!i}">${label}</button>`).join("")}
      </div>
      <ul class="cat-grid">
        ${products.map((p) => `<li data-in="${catOf[p.slug] || ""}">${link(official.productList + p.slug, `<span class="cat-ic">${icon(p.icon)}</span><strong>${esc(p.title)}</strong><small>${esc(p.text)}</small><i aria-hidden="true">${icon("arrow", "ic-sm")}</i>`)}</li>`).join("")}
      </ul>
      <p class="small">Category names are State Life's and the descriptions are summaries. Each card opens the official page.</p>
    </div>
  </div>
</section>`;

const finderSec = () => `
<section id="finder" class="sec" aria-labelledby="finder-h">
  <div class="wrap talk">
    <div class="talk-copy">
      <h2 id="finder-h">Not sure? Let's talk it through</h2>
      <p>Four quick answers give you a clear topic to discuss and a message that is ready to send.</p>
      <ol class="talk-steps">${["Your goal", "Your age group", "Yearly budget", "How to reach you"].map((s) => `<li><span>${s}</span><em></em></li>`).join("")}</ol>
      <p class="small">No names, personal or medical details are asked.</p>
    </div>
    <div class="win">
      <header class="win-head">
        <span class="avatar" aria-hidden="true">${agent.photo ? `<img src="${esc(agent.photo)}" alt="" />` : esc(agent.initials)}</span>
        <span><strong>${esc(agent.shortName || agent.name)}'s plan finder</strong><small>Automated guide, not a live chat</small></span>
        <button type="button" data-undo aria-label="Change last answer" title="Change last answer">${icon("back")}</button>
        <button type="button" class="again" data-reset>Restart</button>
        <i id="chat-bar" aria-hidden="true"></i>
      </header>
      <div class="chat" id="chat" aria-live="polite"></div>
      <div class="replies" id="replies"></div>
    </div>
  </div>
</section>`;

const about = () => `
<section id="about" class="sec">
  <div class="wrap about">
    <div class="face">
      <div class="face-ring">${agent.photo ? `<img src="${esc(agent.photo)}" alt="Portrait of ${esc(agent.name)}" />` : `<span aria-hidden="true">${esc(agent.initials)}</span>`}</div>
    </div>
    <div>
      <h2>I'm ${esc(agent.name)}. Ask me the awkward questions.</h2>
      <p class="role">${esc(agent.role)}${agent.officeLocation ? `, ${esc(agent.officeLocation)}` : ""}</p>
      ${agent.bio.map((b) => `<p>${esc(b)}</p>`).join("")}
      <ol class="path">
        <li><strong>You share your goals</strong><span>Family, children, savings or retirement.</span></li>
        <li><strong>We compare the options</strong><span>In plain language, with your questions noted.</span></li>
        <li><strong>You get the official illustration</strong><span>Read it at your own pace, with no obligation.</span></li>
      </ol>
    </div>
  </div>
</section>`;

const money = (n) => "Rs " + n.toLocaleString("en-US");

const bookSec = () => {
  const b = agent.book;
  if (!b) return "";
  const title = b.title || `${agent.name}'s book on insurance`;
  // Urdu text gets the Nastaliq face and right-to-left direction
  const say = (v) => (/[؀-ۿ]/.test(v) ? UR(esc(v)) : esc(v));
  const facts = [["Language", b.language], ["Pages", b.pages || ""], ["Delivery", b.delivery]].filter(([, v]) => v);
  return `
<section id="book" class="sec book" aria-labelledby="book-h">
  <div class="wrap book-grid">
    <div class="book-stage${b.cover ? " photo" : ""}">
      <div class="book-3d">
        ${b.cover
          ? `<img src="${esc(b.cover)}" alt="The book ${esc(b.titleEnglish || title)} by ${esc(agent.name)}" width="768" height="1376" loading="lazy" />`
          : `<div class="cover"><span>${esc(b.title || "A book on insurance")}</span><strong>${esc(agent.name)}</strong></div>`}
      </div>
    </div>
    <div>
      <span class="book-tag">Written by ${esc(agent.name)}</span>
      <h2 id="book-h">${say(title)}</h2>
      ${b.titleEnglish ? `<p class="book-en">${esc(b.titleEnglish)}</p>` : ""}
      ${b.subtitle ? `<p class="book-sub">${say(b.subtitle)}</p>` : ""}
      <p>${esc(b.description || `Order a copy of the book ${agent.name} has written about insurance.`)}</p>
      ${b.highlights.length ? `<ul class="book-points">${b.highlights.map((h) => `<li>${icon("check", "ic-sm")}${esc(h)}</li>`).join("")}</ul>` : ""}
      ${facts.length ? `<dl class="book-facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(String(v))}</dd></div>`).join("")}</dl>` : ""}

      <form class="order" id="order-form" novalidate>
        <div class="order-top">
          <p class="price">${b.price ? `${money(b.price)}<small> per copy</small>` : "Ask for the price"}</p>
          <div class="qty" role="group" aria-label="Number of copies">
            <button type="button" data-qty="-1" aria-label="One copy fewer">−</button>
            <output id="qty">1</output>
            <button type="button" data-qty="1" aria-label="One copy more">+</button>
          </div>
        </div>
        <div class="order-fields">
          <div class="field"><label for="o-name">Your name</label><input id="o-name" autocomplete="name" maxlength="60" /><p class="err" id="eo-name" role="alert"></p></div>
          <div class="field"><label for="o-phone">Mobile number</label><input id="o-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="03XX XXXXXXX" /><p class="err" id="eo-phone" role="alert"></p></div>
          <div class="field wide"><label for="o-address">Delivery address</label><textarea id="o-address" rows="2" autocomplete="street-address" maxlength="200"></textarea><p class="err" id="eo-address" role="alert"></p></div>
        </div>
        <button class="btn btn-main btn-lg btn-block" type="submit">Order the book${b.price ? ` <span id="total">${money(b.price)}</span>` : ""}</button>
        <p class="small">No payment is taken on this website. You arrange payment and delivery directly with ${esc(agent.name)}.</p>
        <div class="result" id="order-result" tabindex="-1" hidden></div>
      </form>
    </div>
  </div>
</section>`;
};

const stateLife = () => `
<section id="statelife" class="sec band">
  <div class="wrap">
    <div class="sec-head"><h2>Plans from State Life, established ${official.established}</h2><p>State Life describes itself as Pakistan's largest life and health insurer.</p></div>
    <dl class="nums">${stats.map((s) => `<div><dd>${s.n}${esc(s.suf)}</dd><dt>${esc(s.label)}</dt></div>`).join("")}</dl>
    <p class="small">Figures as published on State Life's website (checked 30 Nov 2026), which does not state their period or currency.</p>
    <blockquote>“A community-pooling system in which participants contribute their savings into the common fund to help those who need it the most.”<cite>How State Life describes Takaful</cite></blockquote>
  </div>
</section>`;

const faqSec = () => `
<section id="faq" class="sec">
  <div class="wrap narrow">
    <div class="sec-head center"><h2>Questions, answered</h2></div>
    <label class="search">${icon("search")}<span class="sr">Search the questions</span><input id="faq-q" type="search" placeholder="Search: nominee, claim, premium" autocomplete="off" /></label>
    <div class="faqs">
      ${faqs(agent.name, official).map((f) => `<details data-text="${esc((f.q + " " + f.a.replace(/<[^>]+>/g, "")).toLowerCase())}"><summary>${esc(f.q)}${icon("plus")}</summary><p>${f.a}</p></details>`).join("")}
      <p id="faq-empty" hidden>Nothing matches. Try another word, or ask ${esc(agent.name)} below.</p>
    </div>
  </div>
</section>`;

const contact = () => `
<section id="contact" class="sec contact">
  <div class="wrap narrow">
    <div class="sec-head center"><h2>Book a free consultation</h2><p>${hasWA ? "Your message opens in WhatsApp for you to send." : `Fill this in and copy the ready message to send to ${esc(agent.name)}.`}</p></div>
    <form id="contact-form" class="card-form" novalidate>
      <div class="field"><label for="f-name">Full name</label><input id="f-name" autocomplete="name" maxlength="60" /><p class="err" id="e-name" role="alert"></p></div>
      <div class="field"><label for="f-phone">Mobile number</label><input id="f-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="03XX XXXXXXX" /><p class="err" id="e-phone" role="alert"></p></div>
      <div class="field wide"><label for="f-interest">Topic</label>
        <select id="f-interest"><option value="">Choose a topic</option>${[...agent.services.map((s) => s.topic), ...takafulPlans.map((p) => p.name), "Not sure yet"].map((t) => `<option>${esc(t)}</option>`).join("")}</select>
        <p class="err" id="e-interest" role="alert"></p></div>
      <div class="field wide"><label for="f-msg">Message (optional)</label><textarea id="f-msg" rows="3" maxlength="400"></textarea></div>
      <button class="btn btn-main btn-lg wide" type="submit">Prepare my message</button>
      <p class="small wide">${esc(agent.privacyNote)}</p>
      <div class="result wide" id="result" tabindex="-1" hidden></div>
    </form>
    <ul class="reach">
      ${hasWA ? `<li>${waBtn(`Assalam-o-Alaikum ${agent.name}, I'd like to discuss my options.`, "WhatsApp")}</li>` : ""}
      ${phones.map((n) => `<li><a class="btn btn-ghost-light" href="${dial(n)}">${icon("phone", "ic-sm")} ${esc(n)}</a></li>`).join("")}
      ${agent.email ? `<li><a class="btn btn-ghost-light" href="mailto:${esc(agent.email)}">${icon("mail", "ic-sm")} ${esc(agent.email)}</a></li>` : ""}
    </ul>
  </div>
</section>`;

const footer = () => `
<footer class="foot">
  <div class="wrap">
    <p class="foot-name">${esc(agent.name)}</p>
    <p>${esc(agent.roleShort)}</p>
    <p class="foot-contact">${[...phones.map((n) => `<a href="${dial(n)}">${esc(n)}</a>`), agent.email && `<a href="mailto:${esc(agent.email)}">${esc(agent.email)}</a>`].filter(Boolean).join("")}</p>
    <h2>Already a policyholder?</h2>
    <ul>
      <li>${link(official.policyLogin, "Check your policy")}</li>
      <li>${link(official.epay, "Pay a premium")}</li>
      <li>${link(official.complaints, "File a complaint")}</li>
      <li>${link(official.site, "State Life website")}</li>
      <li><a href="tel:${official.helpline.tel}">Helpline ${official.helpline.display}</a></li>
    </ul>
    <p class="small">© ${new Date().getFullYear()} ${esc(agent.name)}. This is not an official State Life website.</p>
  </div>
</footer>`;

document.getElementById("app").innerHTML = header() +
  `<main id="main">` + hero() + calculatorSection(agent) + goals() + platinum() + plans() + finderSec() + about() + bookSec() + stateLife() + faqSec() + contact() + `</main>` +
  footer() +
  `<nav class="tabbar" aria-label="Quick links">${tabbar.map(([h, l, ic]) => `<a href="${h}">${icon(ic)}<span>${l}</span></a>`).join("")}</nav>
  <dialog id="dlg" aria-labelledby="dlg-title"><div id="dlg-body"></div></dialog>
  <div class="toast" id="toast" role="status"></div>`;

/* ======================= BEHAVIOUR ======================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const goTo = (el) => el.scrollIntoView({ behavior: calm ? "auto" : "smooth" });

$$("select").forEach(enhanceSelect);
initCalculator(agent);

/* highlight the current section in both navigations */
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((es) => es.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    $$(".nav a, .tabbar a").forEach((a) => a.toggleAttribute("data-on", a.getAttribute("href") === "#" + target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section").forEach((s) => spy.observe(s));
}
addEventListener("scroll", () => $(".nav").classList.toggle("solid", scrollY > 20), { passive: true });

/* goal shelf arrows */
$$("[data-slide]").forEach((b) => b.addEventListener("click", () => {
  const shelf = $("#shelf");
  shelf.scrollBy({ left: +b.dataset.slide * shelf.firstElementChild.offsetWidth * 1.05, behavior: calm ? "auto" : "smooth" });
}));

/* Platinum Plus dial: tap a year, step through, or play all ten */
const arcs = $$("[data-year]"), play = $("#play");
let year = 1, timer = 0;
const show = (y) => {
  year = ((y + 9) % 10) + 1;
  const [title, text] = yearText(year);
  arcs.forEach((p, i) => p.classList.toggle("on", i === year - 1));
  $("#dial-info").innerHTML = `<small>Year ${year}</small><strong>${title}</strong>`;
  $("#dial-text").textContent = text;
};
const stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play the 10 years"; };
const start = () => {
  stop();
  show(1);
  play.textContent = "Pause";
  timer = setInterval(() => { show(year + 1); if (year === 10) stop(); }, 900);
};
play.addEventListener("click", () => (timer ? stop() : start()));
$$("[data-step]").forEach((b) => b.addEventListener("click", () => { stop(); show(year + +b.dataset.step); }));
arcs.forEach((p) => {
  const choose = () => { stop(); show(+p.dataset.year); };
  p.addEventListener("click", choose);
  p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); } });
});
// runs once by itself when it comes into view
if (!calm && "IntersectionObserver" in window) {
  const once = new IntersectionObserver(([en]) => { if (en.isIntersecting) { once.disconnect(); start(); } }, { threshold: 0.6 });
  once.observe($(".dial"));
}

/* plan comparison: which plans accept this age */
const ageInput = $("#cmp-age");
const compareAge = () => {
  const age = +ageInput.value;
  let fits = 0;
  $$(".rows > li").forEach((row) => {
    const ok = age >= +row.dataset.min && age <= +row.dataset.max;
    if (ok) fits++;
    row.classList.toggle("out", !ok);
    $(".row-fit", row).textContent = ok ? "Accepts your age" : "Outside the age range";
    $(".track b", row).style.left = pct(age);
  });
  $("#cmp-out").textContent = age;
  $("#cmp-count").textContent = `${fits} of ${takafulPlans.length} plans accept age ${age}`;
  ageInput.style.setProperty("--fill", pct(age));
};
ageInput.addEventListener("input", compareAge);
compareAge();

/* category filter */
$(".cat-filter").addEventListener("click", (e) => {
  const b = e.target.closest("[data-group]");
  if (!b) return;
  $$("[data-group]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  $$(".cat-grid li").forEach((li) => { li.hidden = !!b.dataset.group && li.dataset.in !== b.dataset.group; });
});

/* articles */
const dlg = $("#dlg");
const openArticle = (id) => {
  const a = articles.find((x) => x.id === id);
  $("#dlg-body").innerHTML = `<h2 id="dlg-title">${esc(a.title)}</h2>${a.body.map((p) => `<p>${esc(p)}</p>`).join("")}
    <p class="small">Source: ${link(a.source.url, esc(a.source.label))}. Educational information only.</p>
    <button class="btn btn-main" type="button" data-close>Close</button>`;
  dlg.showModal();
};
dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });

/* copy + ready message */
const toast = (msg) => {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2200);
};
const messageBlock = (message) => `
  <textarea class="msg" rows="7" readonly aria-label="Prepared message">${esc(message)}</textarea>
  <div class="btns">${hasWA ? waBtn(message, "Send on WhatsApp") : ""}<button class="btn btn-line" type="button" data-copy>Copy message</button></div>`;

const discuss = (topic) => {
  const sel = $("#f-interest");
  if (![...sel.options].some((o) => o.text === topic)) sel.add(new Option(topic, topic));
  sel.value = topic;
  goTo($("#contact"));
};

document.addEventListener("click", async (e) => {
  const d = e.target.closest("[data-discuss]"), a = e.target.closest("[data-article]"), c = e.target.closest("[data-copy]");
  if (d) discuss(d.dataset.discuss);
  if (a) openArticle(a.dataset.article);
  if (c) {
    const box = c.closest(".result, .answer").querySelector(".msg");
    try { await navigator.clipboard.writeText(box.value); toast("Message copied"); }
    catch { box.select(); toast("Press and hold to copy"); }
  }
});

/* plan finder, as a conversation */
const questions = [
  { q: "Assalam-o-Alaikum! What matters most to you right now?", opts: finder.goals.map((g) => g.label), icons: finder.goals.map((g) => g.icon) },
  { q: "Which age group are you in?", opts: finder.ages },
  { q: "Roughly what could you set aside each year?", opts: finder.budgets },
  { q: "How should we get back to you?", opts: finder.contact, icons: ["chat", "phone", "mail"] },
];
let answers = [], typing = 0;
const chat = $("#chat"), replies = $("#replies");

const result = () => {
  const g = finder.goals.find((x) => x.label === answers[0]);
  const message = [`Assalam-o-Alaikum ${agent.name},`, "I used the plan finder and would like to discuss:", `• Goal: ${answers[0]}`, `• Age group: ${answers[1]}`, `• Yearly budget: ${answers[2]}`, `• Contact me by: ${answers[3]}`].join("\n");
  return `<div class="bubble them answer new">
    <p class="topic">${icon(g.icon)}<span><small>A good topic to discuss</small><strong>${esc(g.topic)}</strong></span></p>
    <p>${esc(g.hint)}</p>
    ${messageBlock(message)}
    <p class="small">Educational only, not a policy recommendation.</p>
  </div>`;
};

const renderChat = (waiting = false) => {
  const next = questions[answers.length];
  const said = answers.map((a, i) => `<p class="bubble them">${questions[i].q}</p><p class="bubble you">${esc(a)}</p>`).join("");
  chat.innerHTML = said + (waiting
    ? '<p class="bubble them dots" aria-label="Typing"><b></b><b></b><b></b></p>'
    : next ? `<p class="bubble them new">${next.q}</p>` : result());
  replies.innerHTML = waiting || !next ? "" : next.opts.map((o, i) => `<button type="button" data-reply="${esc(o)}">${next.icons ? icon(next.icons[i], "ic-sm") : ""}${esc(o)}</button>`).join("");

  $$(".talk-steps li").forEach((li, i) => {
    li.classList.toggle("done", i < answers.length);
    li.classList.toggle("now", i === answers.length);
    $("em", li).textContent = answers[i] || "";
  });
  $("#chat-bar").style.width = `${(answers.length / questions.length) * 100}%`;
  $("#finder [data-undo]").disabled = !answers.length;
  // keep the newest message in view without moving the page
  const answer = $(".answer", chat);
  chat.scrollTop = answer ? answer.offsetTop - 12 : chat.scrollHeight;
};

$(".win").addEventListener("click", (e) => {
  const r = e.target.closest("[data-reply]");
  if (r) answers.push(r.dataset.reply);
  else if (e.target.closest("[data-undo]")) answers.pop();
  else if (e.target.closest("[data-reset]")) answers = [];
  else return;
  clearTimeout(typing);
  if (!r || calm) return renderChat();
  renderChat(true);
  typing = setTimeout(() => renderChat(), 650);
});
renderChat();

/* FAQ search */
$("#faq-q").addEventListener("input", (e) => {
  const term = e.target.value.trim().toLowerCase();
  let shown = 0;
  $$(".faqs details").forEach((d) => { d.hidden = !d.dataset.text.includes(term); if (!d.hidden) shown++; });
  $("#faq-empty").hidden = shown > 0;
});

/* contact form */
const rules = {
  name: [(v) => validName(v), "Enter your name (letters only, at least 2)."],
  phone: [(v) => !!normalisePkMobile(v), "Enter a Pakistani mobile number, e.g. 0300 1234567."],
  interest: [(v) => !!v, "Choose a topic."],
};
const check = (key) => {
  const input = $("#f-" + key), [ok, message] = rules[key], valid = ok(input.value);
  $("#e-" + key).textContent = valid ? "" : message;
  input.setAttribute("aria-invalid", String(!valid));
  return valid;
};
Object.keys(rules).forEach((k) => $("#f-" + k).addEventListener("input", () => $("#f-" + k).getAttribute("aria-invalid") === "true" && check(k)));
$("#contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = Object.keys(rules).filter((k) => !check(k));
  if (bad.length) return $("#f-" + bad[0]).focus();
  const note = $("#f-msg").value.trim();
  const out = $("#result");
  out.hidden = false;
  out.innerHTML = messageBlock([`Assalam-o-Alaikum ${agent.name},`, "I'd like a free consultation.", `Name: ${$("#f-name").value.trim()}`, `Mobile: ${normalisePkMobile($("#f-phone").value)}`, `Topic: ${$("#f-interest").value}`, note && `Message: ${note}`].filter(Boolean).join("\n"));
  out.focus();
});

/* book order: builds a message to send; nothing is charged or stored */
const order = $("#order-form");
if (order) {
  let qty = 1;
  const price = agent.book.price;
  $$("[data-qty]", order).forEach((b) => b.addEventListener("click", () => {
    qty = Math.min(20, Math.max(1, qty + +b.dataset.qty));
    $("#qty").textContent = qty;
    if (price) $("#total").textContent = money(price * qty);
    $("#order-result").hidden = true;
  }));
  const needs = {
    name: [validName, "Enter your name (letters only, at least 2)."],
    phone: [(v) => !!normalisePkMobile(v), "Enter a Pakistani mobile number, e.g. 0300 1234567."],
    address: [(v) => v.trim().length >= 10, "Enter the full delivery address."],
  };
  const test = (key) => {
    const input = $("#o-" + key), [ok, message] = needs[key], valid = ok(input.value);
    $("#eo-" + key).textContent = valid ? "" : message;
    input.setAttribute("aria-invalid", String(!valid));
    return valid;
  };
  Object.keys(needs).forEach((k) => $("#o-" + k).addEventListener("input", () => $("#o-" + k).getAttribute("aria-invalid") === "true" && test(k)));
  order.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = Object.keys(needs).filter((k) => !test(k));
    if (bad.length) return $("#o-" + bad[0]).focus();
    const out = $("#order-result");
    out.hidden = false;
    out.innerHTML = `<p><strong>${hasWA ? "Your order is ready to send." : `Copy your order and send it to ${esc(agent.name)}.`}</strong></p>` + messageBlock([
      `Assalam-o-Alaikum ${agent.name},`,
      `I'd like to order your book${agent.book.title ? ` "${agent.book.title}"` : ""}.`,
      `Copies: ${qty}`,
      price ? `Total: ${money(price * qty)}` : "Please tell me the price.",
      `Name: ${$("#o-name").value.trim()}`,
      `Mobile: ${normalisePkMobile($("#o-phone").value)}`,
      `Address: ${$("#o-address").value.trim()}`,
    ].join("\n"));
    out.focus();
  });
}

/* gentle reveal on scroll */
if (!calm && "IntersectionObserver" in window) {
  const seen = new IntersectionObserver((es) => es.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    target.classList.remove("wait");
  }), { rootMargin: "0px 0px -10% 0px" });
  $$(".sec-head, .plat-grid, .compare, .book-grid, .about, .nums, .faqs, .card-form").forEach((el) => { el.classList.add("rv", "wait"); seen.observe(el); });
}
