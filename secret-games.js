"use strict";

function openSecretGames(focusId = "secret-games-title") {
  showScreen("secret-games");
  element(focusId).focus({ preventScroll: true });
}

(() => {
  const bulb = element("secret-bulb");
  let consecutive = 0;
  const isBulb = (target) => target instanceof Element && bulb.contains(target);

  document.addEventListener("click", (event) => {
    if (element("welcome").hidden || !isBulb(event.target)) {
      consecutive = 0;
      return;
    }
    consecutive++;
    if (consecutive === 10) openSecretGames();
  }, true);

  document.addEventListener("keydown", (event) => {
    if (isBulb(event.target) && (event.key === "Enter" || event.key === " ")) {
      if (event.repeat) event.preventDefault();
      return;
    }
    consecutive = 0;
    if (event.key === "Escape" && !element("secret-games").hidden) {
      event.preventDefault();
      showScreen("welcome");
      bulb.focus({ preventScroll: true });
    }
  }, true);

  document.addEventListener("iskra-screen-change", () => { consecutive = 0; });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) consecutive = 0;
  });
  element("secret-games-exit").addEventListener("click", () => {
    showScreen("welcome");
    bulb.focus({ preventScroll: true });
  });
})();
