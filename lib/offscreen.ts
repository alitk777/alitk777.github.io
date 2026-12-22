/**
 * Phones only. CSS loops (spinners, dashes, orbits, blinking carets) keep ticking when their chapter is
 * far off screen, and every tick costs a restyle. This marks the chapters that are out of view with
 * `cls`, so the stylesheet can pause their loops under the same media query. What is on screen, and
 * everything on larger screens, stays exactly as it was.
 */
export function pauseOffscreen(main: HTMLElement, query: string, cls: string): () => void {
  const mq = matchMedia(query);
  let io: IntersectionObserver | null = null;
  let watched: Element[] = [];

  const stop = () => {
    io?.disconnect();
    io = null;
    watched.forEach((el) => el.classList.remove(cls));
    watched = [];
  };
  const start = () => {
    if (io || typeof IntersectionObserver === "undefined") return;
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle(cls, !e.isIntersecting);
      },
      // a quarter screen of margin: a loop is already running when its chapter slides in
      { rootMargin: "25% 0px" }
    );
    watched = Array.from(main.children);
    watched.forEach((el) => io!.observe(el));
  };
  const sync = () => (mq.matches ? start() : stop());

  mq.addEventListener("change", sync);
  sync();
  return () => {
    mq.removeEventListener("change", sync);
    stop();
  };
}
