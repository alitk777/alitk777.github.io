import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";
import { $ } from "./dom";

/** the terminal types who this is, the letterbox opens, the camera pulls back over the living map */
export function playIntro(lenis: Lenis, onDone: () => void) {
  const html = document.documentElement;
  const intro = $("cvIntro");
  const finish = () => {
    html.classList.add("cv-intro-off");
    window.dispatchEvent(new Event("cv:intro-done"));
    onDone();
  };
  if (!intro || html.classList.contains("cv-intro-off")) {
    finish();
    return gsap.timeline();
  }
  lenis.stop();
  const cmd = $("cvIntroCmd")!;
  const out = $("cvIntroOut")!;
  const name = SplitText.create(".cv-pro-name", { type: "chars", charsClass: "cv-ch" });

  const tl = gsap.timeline({
    onComplete: () => {
      lenis.start();
      finish();
    },
  });
  tl.to(cmd, { duration: 0.6, text: { value: "whoami" }, ease: "none" }, 0.35)
    .add(() => {
      out.innerHTML = "<b>alireza tavakoli</b> · software engineer · architect";
    }, "+=0.25")
    .fromTo(out, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.3 })
    .to(cmd, { duration: 0.5, text: { value: "whoami && ./story --play" }, ease: "none" }, "+=0.15")
    .to("#cvIntroBar", { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, "+=0.05")
    .to(".cv-intro-term", { autoAlpha: 0, y: -10, duration: 0.3 }, "+=0.05")
    .to(".cv-intro-top", { yPercent: -100, duration: 1, ease: "power4.inOut" }, "<0.05")
    .to(".cv-intro-bot", { yPercent: 100, duration: 1, ease: "power4.inOut" }, "<")
    .fromTo("#cvOrbPro", { scale: 1.45, autoAlpha: 0, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 1, duration: 1.8, ease: "power3.out" }, "<0.1")
    .fromTo(name.chars, { yPercent: 90, autoAlpha: 0, rotate: 8 }, { yPercent: 0, autoAlpha: 1, rotate: 0, stagger: 0.035, duration: 0.8, ease: "power4.out" }, "<0.25")
    .fromTo(
      [".cv-pro-text .cv-kick", ".cv-pro-role", ".cv-pro-tag", ".cv-pro-lead", "#cvCue"],
      { y: 18, autoAlpha: 0, filter: "blur(6px)" },
      { y: 0, autoAlpha: 1, filter: "blur(0px)", stagger: 0.1, duration: 0.7, ease: "power3.out" },
      "<0.3"
    )
    .add(() => {
      intro.style.display = "none";
      name.revert();
    });
  return tl;
}
