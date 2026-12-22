import gsap from "gsap";

// Two filmed shots. Everything else is progress-linked in CSS, so it plays
// on the way down and unwinds on the way back without another pin.

function opening(desktop: boolean) {
  const cam = document.getElementById("v3OvCam");
  const first = document.getElementById("v3First");
  const last = document.getElementById("v3Last");
  const shaftA = document.getElementById("v3ShaftA");
  const shaftB = document.getElementById("v3ShaftB");
  const ghost = document.getElementById("v3Ghost");
  const rule = document.getElementById("v3Rule");
  const cue = document.getElementById("v3Cue");
  const trigger = document.getElementById("v3-overture");
  if (!cam || !first || !last || !shaftA || !shaftB || !ghost || !rule || !cue || !trigger) return;

  const roles = Array.from(document.querySelectorAll<HTMLElement>("#v3Roles .v3-role"));
  const travel = desktop ? "+=130%" : "+=78%";
  const split = desktop ? 7.5 : 3.5;
  const paintRoles = (p: number) => {
    const n = roles.length;
    if (!n) return;
    const slot = 1 / n;
    const idx = Math.min(n - 1, Math.floor(p / slot));
    const frac = p / slot - idx;
    roles.forEach((el, i) => {
      let opacity = 0;
      if (i === idx) opacity = idx === n - 1 || frac < 0.78 ? 1 : 1 - (frac - 0.78) / 0.22;
      else if (i === idx + 1) opacity = frac < 0.78 ? 0 : (frac - 0.78) / 0.22;
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translateY(${((1 - opacity) * (i >= idx ? 14 : -14)).toFixed(2)}px)`;
    });
  };

  let tl!: ReturnType<typeof gsap.timeline>;
  tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger,
      start: "top top",
      end: travel,
      pin: true,
      scrub: 0.9,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: () => {
        if (tl) paintRoles(tl.progress());
      },
    },
  });

  tl.fromTo(first, { xPercent: 0 }, { xPercent: -split, duration: 1 }, 0);
  tl.fromTo(last, { xPercent: 0 }, { xPercent: split, duration: 1 }, 0);
  tl.fromTo(cam, { scale: 1, y: 0 }, { scale: 1.035, y: -18, duration: 1 }, 0);
  tl.fromTo(shaftA, { xPercent: -16, opacity: 0.28 }, { xPercent: 34, opacity: 0.9, duration: 1 }, 0);
  tl.fromTo(shaftB, { xPercent: 18, opacity: 0.22 }, { xPercent: -32, opacity: 0.72, duration: 1 }, 0);
  tl.fromTo(ghost, { yPercent: 8, opacity: 0.1 }, { yPercent: -12, opacity: 0.16, duration: 1 }, 0);
  tl.fromTo(rule, { scaleX: 0.18 }, { scaleX: 1, duration: 1 }, 0);
  tl.to(cue, { autoAlpha: 0, y: 14, duration: 0.28 }, 0);
  paintRoles(0);
}

function reel() {
  const track = document.getElementById("v3Track");
  const trigger = document.getElementById("v3-reel");
  if (!track || !trigger) return;

  const stops = Array.from(track.querySelectorAll<HTMLElement>(".v3-stop"));
  const sync = () => {
    const mid = innerWidth / 2;
    for (const card of stops) {
      const r = card.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - mid) / (innerWidth * 0.42);
      card.style.setProperty("--u", Math.max(0, 1 - dist).toFixed(3));
    }
  };

  const distance = () => Math.max(0, track.scrollWidth - innerWidth);
  gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger,
      start: "top top",
      end: () => "+=" + Math.max(innerHeight * 0.55, distance()),
      pin: true,
      scrub: 1.05,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: sync,
      onRefresh: sync,
    },
  });
  sync();
}

/** Called inside gsap.matchMedia so every tween and pin reverts with the query. */
export function mountScenes(desktop: boolean) {
  opening(desktop);
  if (desktop) reel();
  return () => {
    document.querySelectorAll<HTMLElement>("#v3Track .v3-stop").forEach((el) => el.style.removeProperty("--u"));
  };
}
