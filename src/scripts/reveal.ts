/**
 * Scroll reveal: elements marked data-reveal fade and rise in (24 px,
 * 0.9 s expo-out) when they enter the viewport, staggered by 90 ms when
 * several enter together. CSS: .reveal-pending / .revealing in global.css.
 *
 * Only elements still below the fold at load time are hidden, so the first
 * screen (and the LCP element) is never delayed. Nothing is hidden without
 * JavaScript, with prefers-reduced-motion, or without IntersectionObserver.
 */
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion && "IntersectionObserver" in window) {
  const fold = window.innerHeight * 0.9;
  const pending = [
    ...document.querySelectorAll<HTMLElement>("[data-reveal]"),
  ].filter((el) => el.getBoundingClientRect().top > fold);

  const observer = new IntersectionObserver(
    (entries) => {
      let index = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        observer.unobserve(el);
        el.style.setProperty("--reveal-index", String(index++));
        el.classList.add("revealing");
        el.classList.remove("reveal-pending");
        // Hand transitions back to the element's own styles (hover…).
        const done = (event: TransitionEvent) => {
          if (event.target !== el || event.propertyName !== "opacity") return;
          el.classList.remove("revealing");
          el.style.removeProperty("--reveal-index");
          el.removeEventListener("transitionend", done);
        };
        el.addEventListener("transitionend", done);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );

  for (const el of pending) {
    el.classList.add("reveal-pending");
    observer.observe(el);
  }
}
