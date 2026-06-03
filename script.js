const btnDark = document.getElementById("btn-dark");
const loader = document.getElementById("loader");
const panic = document.getElementById("panic");
const panicAudio = document.getElementById("panic-audio");
const loaderFill = document.getElementById("loader-fill");
const loaderPercent = document.getElementById("loader-percent");
const loaderStatus = document.getElementById("loader-status");
const loaderBar = document.getElementById("loader-bar");

const statusMessages = [
  "Координаттар есептелуде...",
  "Топографиялық карта жүктелуде...",
  "Геодезиялық деректер дайындалуда...",
  "Профиль ашылуда...",
];

function playClickSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "triangle";
    osc.frequency.setValueAtTime(460, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    /* Дыбыс өшік болса, сайт жұмысын жалғастырады */
  }
}

function setLoaderProgress(value) {
  const percent = Math.min(100, Math.max(0, Math.round(value)));
  if (loaderFill) loaderFill.style.width = `${percent}%`;
  if (loaderPercent) loaderPercent.textContent = `${percent}%`;
  if (loaderBar) loaderBar.setAttribute("aria-valuenow", String(percent));

  const msgIndex = Math.min(
    statusMessages.length - 1,
    Math.floor((percent / 100) * statusMessages.length)
  );
  if (loaderStatus) loaderStatus.textContent = statusMessages[msgIndex];
}

function finishLoading() {
  document.body.classList.remove("is-loading");
  document.body.classList.add("is-loaded");

  if (!loader) return;

  loader.classList.add("loader--hide");
  loader.setAttribute("aria-busy", "false");

  window.setTimeout(() => {
    loader.remove();
  }, 700);
}

function runLoader() {
  const minTime = 2200;
  const start = Date.now();
  let progress = 0;

  const tick = window.setInterval(() => {
    const elapsed = Date.now() - start;
    const target = Math.min(92, (elapsed / minTime) * 92 + progress * 0.08);
    progress += (target - progress) * 0.22;
    setLoaderProgress(progress);
  }, 40);

  const onReady = () => {
    window.clearInterval(tick);
    setLoaderProgress(100);

    const wait = Math.max(0, minTime - (Date.now() - start));
    window.setTimeout(finishLoading, wait + 350);
  };

  if (document.readyState === "complete") {
    onReady();
  } else {
    window.addEventListener("load", onReady, { once: true });
  }
}

runLoader();

if (btnDark) {
  btnDark.addEventListener("click", () => {
    playClickSound();

    // Panic overlay toggle
    const isPanic = document.body.classList.toggle("panic-mode");
    btnDark.setAttribute("aria-pressed", String(isPanic));

    if (panic) {
      panic.hidden = !isPanic;
      panic.setAttribute("aria-hidden", String(!isPanic));
    }

    // Try to play user-provided audio file (audio/akmarzhan.mp3)
    if (panicAudio) {
      if (isPanic) {
        panicAudio.currentTime = 0;
        panicAudio.play().catch(() => {
          // Autoplay restrictions can block; user may need to tap again.
        });
      } else {
        panicAudio.pause();
        panicAudio.currentTime = 0;
      }
    }
  });
}
