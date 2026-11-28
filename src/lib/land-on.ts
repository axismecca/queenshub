/**
 * Focus a result panel and scroll its top into view. A bare `.focus()` centers
 * a panel taller than the screen, which hides the panel's heading on a phone.
 */
export function landOn(el: HTMLElement | null) {
  if (!el) return;
  el.focus({ preventScroll: true });

  const { top } = el.getBoundingClientRect();
  // Top already on screen: leave the scroll position alone.
  if (top >= 0 && top < window.innerHeight * 0.5) return;

  // `scroll-behavior` in globals.css handles smooth scrolling and reduced motion.
  el.scrollIntoView({ block: "start" });
}
