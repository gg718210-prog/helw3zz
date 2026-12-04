{
  const intro = document.querySelector(".salon-intro");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  if (typeof intro.showModal === "function" && !reducedMotion.matches) {
    const title = intro.querySelector(".salon-intro-title");
    const meter = intro.querySelector(".salon-intro-meter");
    const percent = intro.querySelector(".salon-intro-percent");
    const hero = document.querySelector(".master-photo img");
    const film = intro.querySelector("video");
    const captions = ["Подготовка волос", "Кератиновое выпрямление", "Гладкость и блеск"];
    let frame;
    let finishTimer;
    let pageReady = false;
    let progress = 0;

    function dismiss() {
      cancelAnimationFrame(frame);
      clearTimeout(finishTimer);
      clearTimeout(sceneTimeout);
      reducedMotion.removeEventListener("change", dismiss);
      window.removeEventListener("pagehide", dismiss);
      film.pause();
      intro.close();
    }

    function update(value) {
      if (value === progress) return;
      progress = value;
      const stage = value < 32 ? 0 : value < 72 ? 1 : 2;
      if (intro.dataset.stage !== String(stage)) {
        intro.dataset.stage = stage;
        title.textContent = captions[stage];
      }
      meter.setAttribute("aria-valuenow", value);
      meter.style.setProperty("--progress", value / 100);
      percent.textContent = value + "%";
    }

    function tick() {
      if (film.ended && pageReady) {
        update(100);
        finishTimer = setTimeout(() => {
          intro.classList.add("is-leaving");
          finishTimer = setTimeout(dismiss, 320);
        }, 320);
        return;
      }
      update(Math.min(99, Math.floor(film.currentTime / 6 * 100)));
      frame = requestAnimationFrame(tick);
    }

    intro.querySelector("button").addEventListener("click", dismiss);
    intro.addEventListener("cancel", (event) => {
      event.preventDefault();
      dismiss();
    });
    reducedMotion.addEventListener("change", dismiss);
    window.addEventListener("pagehide", dismiss);
    intro.showModal();
    const sceneTimeout = setTimeout(dismiss, 12000);
    hero.decode().catch(() => {}).then(() => { pageReady = true; });
    film.addEventListener("error", dismiss, { once: true });
    film.src = "photos/vika-keratin.mp4";
    film.play().then(() => {
      if (!intro.open) return;
      intro.classList.add("has-scene");
      frame = requestAnimationFrame(tick);
    }, dismiss);
  }
}
