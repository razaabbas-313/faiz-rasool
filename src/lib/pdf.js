// One-page A4 PDF of a policy illustration. Same structure as the on-screen sheet: header with client,
// three headline figures, bonus schedule, pay vs get + timeline, protection, advisor band.
// English is drawn directly with jsPDF (vector text). Urdu passes a canvas-backed constructor (see canvasdoc.js),
// which draws the same layout mirrored. jsPDF is passed in so the same code also runs in Node tests.
import { STRINGS } from "./i18n.js";

const C = {
  navy: [0, 58, 134], primary: [0, 79, 182], gold: [168, 221, 255], soft: [243, 246, 250], tint: [248, 251, 254],
  text: [33, 37, 41], muted: [95, 102, 117], line: [221, 228, 238], white: [255, 255, 255], pale: [224, 240, 255],
};
const W = 210, H = 297, M = 14, CW = W - M * 2, FOOT = 40;

// The built-in PDF fonts only cover Latin text.
const latin = (s) => String(s ?? "").replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[^\x20-\x7E\xA0-\xFF]/g, "").trim();

export function buildPdf(jsPDF, { result: r, title, card, logo, photo, lang = "en", date = new Date() }) {
  const s = STRINGS[lang] || STRINGS.en;
  const t = s.code === "en" ? latin : (v) => String(v ?? "").trim();
  const money = s.money, o = r.outlook;
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const fill = (c) => doc.setFillColor(...c);
  const color = (c) => doc.setTextColor(...c);
  const stroke = (c, w = 0.3) => { doc.setDrawColor(...c); doc.setLineWidth(w); };
  const font = (size, bold) => { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); };
  const text = (v, x, y, opts) => doc.text(t(v), x, y, opts);
  const box = (x, y, w, h, c, radius = 3) => { fill(c); doc.roundedRect(x, y, w, h, radius, radius, "F"); };
  /** Shrinks the font until the text fits the width, then draws it. Returns the drawn width. */
  const fit = (v, x, y, max, size, bold, opts) => { let n = size; font(n, bold); while (n > 6 && doc.getTextWidth(t(v)) > max) font((n -= 0.5), bold); text(v, x, y, opts); return doc.getTextWidth(t(v)); };
  const section = (v, y) => {
    box(M, y - 4, 1.6, 5.2, C.gold, 0.8);
    font(12, true); color(C.navy); text(v, M + 4.5, y);
    return y + 4;
  };

  /* ---------- header: logo, title, who it is for ---------- */
  fill(C.navy); doc.rect(0, 0, W, 52, "F");
  box(M, 8, 46, 15, C.white, 2.5);
  if (logo) {
    const p = doc.getImageProperties(logo);
    let w = 40, h = (p.height / p.width) * w;
    if (h > 11) { h = 11; w = (p.width / p.height) * h; }
    doc.addImage(logo, "PNG", M + (46 - w) / 2, 8 + (15 - h) / 2, w, h);
  } else { font(12, true); color(C.navy); text("STATE LIFE", M + 23, 17.5, { align: "center" }); }
  font(16, true); color(C.gold); text(s.docTitle(r.plan.takaful), W - M, 15, { align: "right" });
  font(8.5); color(C.pale); text(s.date(date), W - M, 21.5, { align: "right" });
  font(8.5); color(C.pale); text(s.preparedFor, M, 33);
  color(C.white); fit(s.person(title, r.name), M, 41.5, 112, 20, true);
  font(8.5); color(C.pale); text(s.preparedBy, W - M, 33, { align: "right" });
  color(C.white); fit(card.name, W - M, 40, 62, 12, true, { align: "right" });

  /* ---------- three headline figures, overlapping the header ---------- */
  const figures = [
    [s.premium, money(r.premium), C.gold, C.navy, C.navy],
    [s.sum, money(r.sum), C.white, C.muted, C.navy],
    r.bonus && [s.maturity, money(r.bonus.maturity), C.white, C.muted, C.primary],
  ].filter(Boolean);
  const fw = (CW - 4 * (figures.length - 1)) / figures.length;
  figures.forEach(([k, v, bg, kc, vc], i) => {
    const x = M + i * (fw + 4);
    box(x - 0.5, 46.5, fw + 1, 25, C.line, 3.4);
    box(x, 47, fw, 24, bg);
    color(kc); fit(k, x + 5, 55, fw - 10, 8);
    color(vc); fit(v, x + 5, 65, fw - 10, 18, true);
  });

  /* ---------- plan details ---------- */
  let y = 75;
  box(M, y, CW, 14, C.soft);
  const details = [[s.plan, s.planName(r.plan), 76], [s.age, s.years(r.age), 36], [s.term, r.plan.term ? s.years(r.plan.term) : "-", 34], [s.monthly, money(o.perMonth), 36]];
  let x = M;
  details.forEach(([k, v, w]) => {
    font(7.5); color(C.muted); text(k, x + 5, y + 5.4);
    color(C.navy); fit(v, x + 5, y + 10.8, w - 8, 10.5, true);
    x += w;
  });

  /* ---------- bonus schedule ---------- */
  y = section(r.bonus ? s.bonusTitle : s.benefits, 97.5);
  if (r.bonus) {
    const col = [M + 4, M + 94, W - M - 4], rh = 5.7;
    box(M, y, CW, 6.8, C.soft, 1.5);
    font(8, true); color(C.muted);
    text(s.period, col[0], y + 4.5); text(s.perYear, col[1], y + 4.5); text(s.amount, col[2], y + 4.5, { align: "right" });
    y += 6.8;
    const row = (a, b, c, bold, shade) => {
      if (shade) { fill(C.tint); doc.rect(M, y, CW, rh, "F"); }
      font(9, bold); color(bold ? C.navy : C.text);
      text(a, col[0], y + 4.1); if (b) text(b, col[1], y + 4.1); text(c, col[2], y + 4.1, { align: "right" });
      stroke(C.line, 0.2); doc.line(M, y + rh, W - M, y + rh);
      y += rh;
    };
    r.bonus.rows.forEach((b, i) => row(s.row(b), s.code === "en" ? `${money(b.perYear)}  x  ${b.years}` : `${Math.round(b.perYear).toLocaleString("en-US")} × ${b.years}`, money(b.total), false, i % 2));
    row(s.totalBonus, "", money(r.bonus.total), true);
    row(s.sum, "", money(r.sum), true);
    y += 2;
    box(M, y, CW, 11.5, C.navy, 2.5);
    color(C.white); fit(s.maturityValue(o.maturityYear, o.ageAtMaturity), M + 5, y + 7.3, 110, 10.5, true);
    font(15, true); color(C.gold); text(money(r.bonus.maturity), W - M - 5, y + 8, { align: "right" });
    y += 15.5;
    color(C.muted); fit(s.bonusNote, M, y, CW, 7.5);
    y += 9;
  } else {
    color(C.text); fit(s.noBonus, M, y + 4, CW, 9);
    y += 14;
  }

  /* ---------- pay vs get, then timeline ---------- */
  if (o.timeline.length) {
    y = section(o.totalPaid ? s.payGetTitle : s.timelineTitle, y);
    if (o.totalPaid) {
      const max = Math.max(o.totalPaid, r.bonus.maturity);
      const bar = (k, v, c) => {
        color(C.muted); fit(k, M, y + 5.2, 56, 8.5);
        box(M + 60, y + 1.2, 84, 5.6, C.soft, 2);
        box(M + 60, y + 1.2, Math.max(5, (84 * v) / max), 5.6, c, 2);
        font(10.5, true); color(C.navy); text(money(v), W - M, y + 5.6, { align: "right" });
        y += 8.4;
      };
      bar(s.youPay(o.payYears), o.totalPaid, C.primary);
      bar(s.youGet, r.bonus.maturity, C.gold);
      y += 4;
    }
    const pts = o.timeline, x0 = M + 4, x1 = W - M - 4, ly = y + 6;
    stroke(C.line, 1); doc.line(x0, ly, x1, ly);
    pts.forEach((p, i) => {
      const px = x0 + ((x1 - x0) * i) / (pts.length - 1);
      const align = i === 0 ? "left" : i === pts.length - 1 ? "right" : "center";
      const tx = i === 0 ? M : i === pts.length - 1 ? W - M : px;
      font(8, true); color(C.navy); text(`${s.point(p)}  (${s.pointWhen(p)})`, tx, y + 1.5, { align });
      fill(i === pts.length - 1 ? C.gold : C.primary); doc.circle(px, ly, 1.9, "F");
      font(10, true); color(C.navy); text(money(p.amount), tx, y + 12.5, { align });
      font(7.5); color(C.muted); text(s.caption(p), tx, y + 16.6, { align });
    });
    y += 26.5;
  }

  /* ---------- protection ---------- */
  y = section(s.protection, y);
  const half = (CW - 4) / 2;
  const cover = (cx, k, v, sub) => {
    box(cx, y, half, 18.4, C.soft);
    color(C.muted); fit(k, cx + 5, y + 5.6, half - 9, 8);
    color(C.navy); fit(v, cx + 5, y + 11.8, half - 9, 13, true);
    color(C.muted); fit(sub, cx + 5, y + 16.4, half - 9, 7.2);
  };
  cover(M, s.onDeath, money(r.sum), s.deathSub(!!r.bonus));
  cover(M + half + 4, s.onAccident, money(r.sum * 2), s.accidentSub(!!r.bonus));
  color(C.text); fit(s.advice, M, y + 23, CW, 8);

  /* ---------- advisor band ---------- */
  const top = H - FOOT, mid = top + FOOT / 2;
  fill(C.navy); doc.rect(0, top, W, FOOT, "F");
  fill(C.gold); doc.rect(0, top, W, 1.4, "F");

  fill(C.gold); doc.circle(M + 10, mid, 10.4, "F");
  if (photo) { fill(C.white); doc.circle(M + 10, mid, 9.4, "F"); doc.addImage(photo, "PNG", M + 0.8, mid - 9.2, 18.4, 18.4); }
  else { fill(C.primary); doc.circle(M + 10, mid, 9.4, "F"); font(12, true); color(C.white); text(card.initials, M + 10, mid + 1.5, { align: "center" }); }

  font(8); color(C.gold); text(s.advisor, M + 26, mid - 5);
  color(C.white); fit(card.name, M + 26, mid + 2, 72, 15, true);
  color(C.pale); fit(s.role(card.role), M + 26, mid + 8, 72, 8);

  const dx = M + 106;
  const lines = [
    card.phone && [s.phone, card.phone, "tel:" + card.phone.split(" ").join("")],
    card.phone2 && [s.phone, card.phone2, "tel:" + card.phone2.split(" ").join("")],
    card.email && [s.email, card.email, "mailto:" + card.email],
    card.address && [s.address, card.address],
  ].filter(Boolean);
  if (lines.length) { stroke(C.primary, 0.4); doc.line(dx, top + 9, dx, H - 9); }
  let ly = mid - (lines.length - 1) * 3.4 + 1.2;
  lines.forEach(([name, value, url]) => {
    font(7.5); color(C.pale); text(name, dx + 6, ly);
    color(C.white);
    const w = fit(value, dx + 22, ly, W - M - (dx + 22), 9.5, true);
    if (url) doc.link(dx + 22, ly - 3.5, w, 4.8, { url });
    ly += 6.8;
  });

  return doc.finish ? doc.finish() : doc;
}

export const pdfName = (r, lang = "en") => `Illustration-${latin(r.name).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "client"}${lang === "ur" ? "-Urdu" : ""}.pdf`;
