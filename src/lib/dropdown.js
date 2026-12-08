// Replaces the browser's <select> menu with a styled one. The <select> stays in the page
// (visually hidden) as the source of truth, so form code keeps reading and setting its value.
import { esc, icon } from "./util.js";

export function enhanceSelect(sel) {
  const wrap = document.createElement("div");
  wrap.className = "dd";
  sel.before(wrap);
  wrap.append(sel);

  const label = document.querySelector(`label[for="${sel.id}"]`);
  if (label) label.id ||= `${sel.id}-label`;
  wrap.insertAdjacentHTML("beforeend", `
    <button type="button" class="dd-btn" id="${sel.id}-btn" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${sel.id}-list"${label ? ` aria-labelledby="${label.id} ${sel.id}-btn"` : ""}><span></span>${icon("down", "ic-sm")}</button>
    <ul class="dd-list" id="${sel.id}-list" role="listbox"${label ? ` aria-labelledby="${label.id}"` : ""} hidden></ul>`);
  const btn = wrap.querySelector(".dd-btn"), list = wrap.querySelector(".dd-list");
  sel.classList.add("dd-native");
  sel.tabIndex = -1;
  sel.setAttribute("aria-hidden", "true");

  let active = 0, typed = "", typedAt = 0;

  const sync = () => {
    btn.firstElementChild.textContent = sel.options[sel.selectedIndex]?.text ?? "";
    btn.classList.toggle("empty", !sel.value);
    for (const name of ["aria-invalid", "aria-describedby"]) {
      if (sel.hasAttribute(name)) btn.setAttribute(name, sel.getAttribute(name));
      else btn.removeAttribute(name);
    }
  };

  const highlight = (i) => {
    active = Math.max(0, Math.min(sel.options.length - 1, i));
    [...list.children].forEach((li, n) => li.classList.toggle("active", n === active));
    const li = list.children[active];
    btn.setAttribute("aria-activedescendant", li.id);
    if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight;
  };

  const open = () => {
    list.innerHTML = [...sel.options].map((o, i) => `<li id="${sel.id}-o${i}" role="option" data-i="${i}" aria-selected="${i === sel.selectedIndex}"><span>${esc(o.text)}</span>${icon("check", "ic-sm")}</li>`).join("");
    list.hidden = false;
    // fit the list to the space on screen (allowing for the phone header and action bar),
    // opening upwards only when there is clearly more room above
    const box = btn.getBoundingClientRect(), edge = innerWidth < 1100 ? 76 : 12;
    const below = innerHeight - box.bottom - edge, above = box.top - edge;
    const up = below < Math.min(list.scrollHeight, 220) && above > below;
    wrap.classList.toggle("up", up);
    list.style.maxHeight = `${Math.max(132, Math.min(280, (up ? above : below) - 6))}px`;
    btn.setAttribute("aria-expanded", "true");
    highlight(sel.selectedIndex);
  };

  const close = () => {
    list.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    btn.removeAttribute("aria-activedescendant");
  };

  const choose = (i) => {
    close();
    if (i === sel.selectedIndex) return;
    sel.selectedIndex = i;
    sync();
    sel.dispatchEvent(new Event("input", { bubbles: true }));
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  };

  btn.addEventListener("click", () => (list.hidden ? open() : close()));
  btn.addEventListener("blur", () => { close(); sel.dispatchEvent(new Event("blur")); });
  list.addEventListener("pointerdown", (e) => e.preventDefault()); // keep focus on the button
  list.addEventListener("click", (e) => { const li = e.target.closest("[data-i]"); if (li) choose(+li.dataset.i); });
  label?.addEventListener("click", (e) => { e.preventDefault(); btn.focus(); });

  btn.addEventListener("keydown", (e) => {
    const isOpen = !list.hidden;
    const move = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: sel.options.length - 1 }[e.key];
    if (move !== undefined) {
      e.preventDefault();
      if (isOpen) highlight(move); else open();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (isOpen) choose(active); else open();
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      close();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      if (!isOpen) open();
      typed = (Date.now() - typedAt > 600 ? "" : typed) + e.key.toLowerCase();
      typedAt = Date.now();
      const hit = [...sel.options].findIndex((o) => o.text.toLowerCase().startsWith(typed));
      if (hit >= 0) highlight(hit);
    }
  });

  // keep the button in step when other code changes the select
  const value = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
  Object.defineProperty(sel, "value", {
    get: () => value.get.call(sel),
    set: (v) => { value.set.call(sel, v); sync(); },
  });
  sel.focus = (opts) => btn.focus(opts);
  new MutationObserver(sync).observe(sel, { attributes: true, attributeFilter: ["aria-invalid", "aria-describedby"] });
  sync();
}
