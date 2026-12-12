(() => {
  const audio = document.getElementById("player");
  if (!audio) return;
  const trackTitle = document.getElementById("trackTitle");
  const seek = document.getElementById("seek");
  const curEl = document.getElementById("cur");
  const durEl = document.getElementById("dur");
  const playBtn = document.getElementById("play");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");
  const list = document.getElementById("trackList");

  const tracks = [
    { title: "MAIN MENU", src: "OsvalDino-Main-Menu.mp3", desc: "Tema principal del menú." },
    { title: "JURASSIC WORLD", src: "OsvalDino-Jurassic-World.mp3", desc: "Mundo jurásico." },
    { title: "VOLCANO WORLD", src: "OsvalDino-Volcano-World.mp3", desc: "Mundo volcánico." },
    { title: "DARK WORLD", src: "OsvalDino-Dark-World.mp3", desc: "Mundo oscuro." },
    { title: "CYBER WORLD", src: "OsvalDino-Cyber-World.mp3", desc: "Mundo cyber." }
  ];

  let index = 0;
  let isSeeking = false;

  function fmt(t) {
    if (!isFinite(t)) return "0:00";
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60).toString().padStart(2, "0");
    return m + ":" + s;
  }

  function renderList() {
    list.innerHTML = tracks.map((t, i) => `
      <li class="track ${i === index ? "active" : ""}" data-i="${i}">
        <button class="track-btn" type="button" data-i="${i}">
          <span class="track-num">${String(i + 1).padStart(2, "0")}</span>
          <span class="track-info">
            <span class="track-title">${t.title}</span>
            <span class="track-desc">${t.desc}</span>
          </span>
        </button>
        <a class="track-dl" href="${t.src}" download aria-label="Descargar ${t.title}">↓</a>
      </li>`).join("");
    list.querySelectorAll(".track-btn").forEach(btn => {
      btn.addEventListener("click", () => loadTrack(Number(btn.dataset.i), true));
    });
  }

  function loadTrack(i, autoplay) {
    index = (i + tracks.length) % tracks.length;
    const t = tracks[index];
    audio.src = t.src;
    trackTitle.textContent = t.title;
    renderList();
    if (autoplay) {
      audio.play().catch(() => {});
      playBtn.textContent = "PAUSA";
    } else {
      playBtn.textContent = "PLAY";
    }
  }

  playBtn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().catch(() => {});
      playBtn.textContent = "PAUSA";
    } else {
      audio.pause();
      playBtn.textContent = "PLAY";
    }
  });

  prevBtn.addEventListener("click", () => loadTrack(index - 1, true));
  nextBtn.addEventListener("click", () => loadTrack(index + 1, true));

  audio.addEventListener("loadedmetadata", () => {
    durEl.textContent = fmt(audio.duration);
    seek.value = 0;
  });

  audio.addEventListener("timeupdate", () => {
    if (isSeeking) return;
    if (audio.duration) {
      seek.value = (audio.currentTime / audio.duration) * 100;
      curEl.textContent = fmt(audio.currentTime);
    }
  });

  audio.addEventListener("ended", () => loadTrack(index + 1, true));

  seek.addEventListener("input", () => {
    isSeeking = true;
    curEl.textContent = fmt((seek.value / 100) * (audio.duration || 0));
  });
  seek.addEventListener("change", () => {
    if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
    isSeeking = false;
  });

  audio.addEventListener("play", () => { playBtn.textContent = "PAUSA"; });
  audio.addEventListener("pause", () => { playBtn.textContent = "PLAY"; });

  // keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); playBtn.click(); }
    if (e.key === "ArrowRight") { e.preventDefault(); audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5); }
    if (e.key === "ArrowLeft") { e.preventDefault(); audio.currentTime = Math.max(0, audio.currentTime - 5); }
  });

  renderList();
  loadTrack(0, false);
})();
