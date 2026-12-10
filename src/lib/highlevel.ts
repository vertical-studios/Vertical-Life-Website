// HighLevel forms, surveys and calendars load when the visitor scrolls near them (at once when they sit in view, like a hero form).
// Elements opt in with data-hl-src, data-hl-id and data-hl-h. Surveys also pass data-hl-frame-id (HighLevel's resize
// script finds a survey by its bare ID, a form by "inline-" + ID), data-hl-scrolling and data-hl-consent, matching
// HighLevel's own embed code. Safe to call from every component that renders one.
export function initHighLevel() {
  const w = window as Window & { __hlInit?: boolean };
  if (w.__hlInit) return;
  w.__hlInit = true;
  const load = (el: HTMLElement) => {
    if (el.dataset.loaded) return;
    el.dataset.loaded = "1";
    const f = document.createElement("iframe");
    f.src = el.dataset.hlSrc!; f.id = el.dataset.hlFrameId || "inline-" + el.dataset.hlId; f.title = el.dataset.hlTitle || "Form";
    f.style.cssText = `width:100%;height:${el.dataset.hlH}px;border:none;display:block`;
    if (el.dataset.hlScrolling) f.setAttribute("scrolling", el.dataset.hlScrolling);
    if (el.dataset.hlConsent) { f.dataset.cookieConsent = "true"; f.dataset.cookieConsentProvider = "auto"; }
    // Once it loads, the box follows the iframe, which HighLevel's script resizes to fit its content.
    f.addEventListener("load", () => { el.style.minHeight = ""; }, { once: true });
    el.replaceChildren(f);
    if (!document.querySelector('script[src*="form_embed.js"]')) {
      const s = document.createElement("script"); s.src = "https://link.msgsndr.com/js/form_embed.js"; s.async = true; document.body.appendChild(s);
    }
  };
  const frames = document.querySelectorAll<HTMLElement>("[data-hl-src]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { load(e.target as HTMLElement); io.unobserve(e.target); } }), { rootMargin: "600px 0px" });
    frames.forEach((f) => io.observe(f));
  } else frames.forEach(load);
}
