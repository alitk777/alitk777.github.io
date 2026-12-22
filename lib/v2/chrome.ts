import gsap from "gsap";
import { v2Chapters, v2Id } from "@/content/v2";
import { $, qa } from "./dom";
import type { Engine, On } from "./types";

/** the faint scrollbar wakes up while moving */
export function wireChrome(engine: Engine) {
  const html = document.documentElement;
  let t: ReturnType<typeof setTimeout> | undefined;
  const onScroll = () => {
    html.classList.add("v2-scrolling");
    clearTimeout(t);
    t = setTimeout(() => html.classList.remove("v2-scrolling"), 900);
  };
  engine.lenis.on("scroll", onScroll);
  return () => {
    engine.lenis.off("scroll", onScroll);
    clearTimeout(t);
    html.classList.remove("v2-scrolling");
  };
}

/** idle motion only runs in the chapters the visitor can see (CSS pauses `.v2-a` elsewhere) */
export function wireLive(onChange?: (id: string, live: boolean) => void) {
  const secs = qa<HTMLElement>("#v2 .v2-ch");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        en.target.classList.toggle("v2-live", en.isIntersecting);
        onChange?.(en.target.id, en.isIntersecting);
      });
    },
    { rootMargin: "10% 0px 10% 0px" }
  );
  secs.forEach((s) => io.observe(s));
  return () => {
    io.disconnect();
    secs.forEach((s) => s.classList.remove("v2-live"));
  };
}

/** a cursor companion on fine pointers: the dot follows tight, the ring lags and swells over links */
export function wireCursor(on: On) {
  const html = document.documentElement;
  const cur = $("v2Cur");
  if (!cur || !matchMedia("(pointer: fine)").matches) return () => {};
  html.classList.add("v2-fine");
  const dot = cur.querySelector<HTMLElement>(".v2-cur-dot")!;
  const ring = cur.querySelector<HTMLElement>(".v2-cur-ring")!;
  const dx = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3" });
  const dy = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3" });
  const rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
  const ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });
  on(window, "pointermove", (ev) => {
    const e = ev as PointerEvent;
    dx(e.clientX);
    dy(e.clientY);
    rx(e.clientX);
    ry(e.clientY);
    const hot = !!(e.target as HTMLElement)?.closest?.("a, button, [role='button']");
    cur.classList.toggle("hot", hot);
  });
  on(window, "pointerdown", () => cur.classList.add("down"));
  on(window, "pointerup", () => cur.classList.remove("down"));
  on(document, "pointerleave", () => gsap.to(cur, { autoAlpha: 0, duration: 0.2 }));
  on(document, "pointerenter", () => gsap.to(cur, { autoAlpha: 1, duration: 0.2 }));
  return () => html.classList.remove("v2-fine");
}

/** calm mode (reduced motion): no cinema, but the pipeline still follows where the reader is */
export function wireStatic() {
  const segs = qa<HTMLAnchorElement>("#v2Pn a[data-ch]");
  const pnNo = $("v2PnNo");
  const pnSt = $("v2PnSt");
  const ids = v2Chapters.map((c) => v2Id(c.id));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const k = ids.indexOf(en.target.id);
        if (k < 0) return;
        segs.forEach((a, i) => {
          a.classList.toggle("on", i === k);
          a.classList.toggle("done", i < k);
        });
        if (pnNo) pnNo.textContent = String(k).padStart(2, "0");
        if (pnSt) pnSt.textContent = v2Chapters[k]?.stage ?? "";
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
  return () => io.disconnect();
}
