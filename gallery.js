const gallery = document.querySelector(".work-grid");
const dialog = document.querySelector("#photo-dialog");
const photo = dialog.querySelector("img");
const title = dialog.querySelector("#photo-title");

gallery.addEventListener("click", (event) => {
  const work = event.target.closest(".work");
  if (!work || !dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  event.preventDefault();
  title.textContent = work.querySelector(".work-title").textContent;
  photo.src = work.href;
  photo.alt = title.textContent;
  dialog.showModal();
});

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  const previews = gallery.querySelectorAll(".work-preview");
  const seen = new Set();
  const timers = new Map();
  const revealThreshold = 0.65;
  const resetThreshold = 0.15;

  const observer = new IntersectionObserver((entries) => {
    for (const { target: preview, intersectionRatio } of entries) {
      const card = preview.parentElement;
      if (intersectionRatio < resetThreshold) {
        seen.delete(card);
        clearTimeout(timers.get(card));
        timers.delete(card);
        card.classList.remove("is-previewing");
        continue;
      }

      if (reducedMotion.matches || intersectionRatio < revealThreshold || seen.has(card)) continue;

      seen.add(card);
      card.classList.add("is-previewing");
      if (hover.matches) {
        const timer = setTimeout(() => {
          timers.delete(card);
          card.classList.remove("is-previewing");
        }, 3000);
        timers.set(card, timer);
      }
    }
  }, { threshold: [resetThreshold, revealThreshold] });

  gallery.classList.add("has-auto-preview");
  // Paint the stacked state before revealing cards already on screen.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => previews.forEach((preview) => observer.observe(preview)));
  });
}
