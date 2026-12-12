(() => {
  const D = window.NEB, $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const NAV = [["", "INICIO"], ["games/", "JUEGOS"], ["minigames/", "MINIJUEGOS"], ["canciones/", "CANCIONES"], ["about/", "SOBRE"], ["projects/", "PROYECTOS"], ["updates/", "NOVEDADES"]];

  /* ---------- Sonido (apagado por defecto, preferencia guardada) ---------- */
  let on = false, ctx;
  try { on = localStorage.getItem("nebdev-sound") === "on"; } catch (e) {}
  const sfx = (f = 440, d = .07, type = "square") => {
    if (!on) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + d);
      g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  };

  /* ---------- Componentes compartidos ---------- */
  const KNOWN = ["games", "minigames", "canciones", "about", "projects", "updates"];
  const segs = location.pathname.split("/").filter(Boolean);
  const knownIndex = segs.findIndex(s => KNOWN.includes(s));
  const inSub = knownIndex >= 0;
  const fileCount = segs.length && segs[segs.length - 1] === "index.html" ? 1 : 0;
  const depth = inSub ? (segs.length - fileCount - knownIndex) : 0;
  const rootPrefix = "../".repeat(depth);
  const currentSection = inSub ? segs[knownIndex] : (KNOWN.includes(segs[segs.length - 1]) ? segs[segs.length - 1] : "");
  const current = currentSection ? currentSection + "/" : "";
  const header = $("#site-header");
  header.innerHTML = `<a class="skip" href="#main">Saltar al contenido</a>
  <div class="bar">
    <a class="logo" href="${rootPrefix}index.html" aria-label="NEBDEV, inicio">NEB<span>DEV</span></a>
    <button class="px-btn sm menu-btn" aria-expanded="false" aria-controls="nav">MENÚ</button>
    <nav id="nav" aria-label="Principal">${NAV.map(([key, l]) => `<a href="${rootPrefix}${key === "" ? "index.html" : key + "index.html"}" ${key === current ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
    <button class="px-btn sm snd" aria-pressed="${on}"><span class="snd-ico" aria-hidden="true"></span><span class="snd-txt">${on ? "SONIDO ON" : "SONIDO OFF"}</span></button>
  </div>`;
  $("#site-footer").innerHTML = `<div class="foot"><a class="logo" href="${rootPrefix}index.html">NEB<span>DEV</span></a>
    <nav aria-label="Pie">${NAV.map(([key, l]) => `<a href="${rootPrefix}${key === "" ? "index.html" : key + "index.html"}">${l}</a>`).join("")}</nav>
    <p>© ${new Date().getFullYear()} NEBDEV. Desarrollo independiente de videojuegos.</p></div>`;

  const mb = $(".menu-btn"), nav = $("#nav");
  mb.onclick = () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); sfx(520); };
  const sb = $(".snd");
  sb.onclick = () => {
    on = !on; try { localStorage.setItem("nebdev-sound", on ? "on" : "off"); } catch (e) {}
    sb.setAttribute("aria-pressed", on); $(".snd-txt").textContent = on ? "SONIDO ON" : "SONIDO OFF"; sfx(660, .12);
  };

  /* ---------- Render de juegos ---------- */
  const card = g => {
    const imgSrc = g.image ? (g.image.startsWith("/") ? rootPrefix + g.image.slice(1) : g.image) : "";
    const art = imgSrc ? `<img src="${esc(imgSrc)}" alt="Captura de ${esc(g.name)}" loading="lazy" decoding="async">`
      : `<div class="ph" aria-hidden="true"><b>${esc(g.name[0])}</b><small>SIN CAPTURA</small></div>`;
    const btn = g.url ? `<a class="px-btn" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer" data-sfx>${esc(g.cta || "JUGAR")}<span class="sr"> ${esc(g.name)} (pestaña nueva)</span></a>`
      : `<span class="px-btn off" role="link" aria-disabled="true">PRÓXIMAMENTE</span>`;
    return `<article class="card"><div class="art">${art}<span class="tag ${g.status}">${esc(g.statusLabel)}</span></div>
      <div class="body"><h3>${esc(g.name)}</h3><p class="genre">${esc(g.genre)}</p><p>${esc(g.description)}</p>${btn}</div></article>`;
  };
  const gg = $("#game-grid"); if (gg) gg.innerHTML = D.GAMES.map(card).join("");
  const fg = $("#featured-grid"); if (fg) fg.innerHTML = D.GAMES.filter(g => g.featured).map(card).join("");
  const pl = $("#project-list");
  if (pl) pl.innerHTML = D.PROJECTS.length ? D.PROJECTS.map(p => `<article class="panel"><h3>${esc(p.name)}</h3><p class="genre">${esc(p.type || "")}</p><p>${esc(p.description || "")}</p>${p.url ? `<a class="px-btn" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" data-sfx>VER PROYECTO</a>` : ""}</article>`).join("")
    : `<div class="panel empty"><h3>Todavía no hay otros proyectos</h3><p>Cuando se sumen, van a aparecer en esta lista. Mientras tanto, mirá los juegos.</p><a class="px-btn" href="${rootPrefix}games/index.html" data-sfx>VER JUEGOS</a></div>`;
  const ul = $("#update-list");
  if (ul) ul.innerHTML = D.UPDATES.map(u => `<li class="panel"><h3>${esc(u.title)}</h3>${u.date ? `<time datetime="${esc(u.date)}">${esc(u.date)}</time>` : ""}<p>${esc(u.text)}</p></li>`).join("");

  /* ---------- Render de Sobre ---------- */
  const about = D.ABOUT;
  if (about) {
    const nameEl = $("#about-name"); if (nameEl) nameEl.textContent = about.name || "";
    const roleEl = $("#about-role"); if (roleEl) roleEl.textContent = about.role || "";
    const bioEl = $("#about-bio"); if (bioEl) bioEl.textContent = about.bio || "";
    const avatarEl = $("#about-avatar");
    if (avatarEl) {
      if (about.avatar) {
        const src = about.avatar.startsWith("/") ? rootPrefix + about.avatar.slice(1) : about.avatar;
        avatarEl.innerHTML = `<img src="${esc(src)}" alt="Avatar de ${esc(about.name || "NEBDEV")}">`;
      } else {
        avatarEl.textContent = (about.name || "N").charAt(0);
      }
    }
    const toolsEl = $("#about-tools");
    if (toolsEl) toolsEl.innerHTML = (about.tools || []).map(t => `<span>${esc(t)}</span>`).join("");
    const linksEl = $("#about-links");
    if (linksEl) linksEl.innerHTML = (about.links || []).map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" data-sfx>${esc(l.label)}</a>`).join("");
  }

  /* ---------- Barra de progreso de scroll ---------- */
  const progress = document.createElement("div");
  progress.style.cssText = "position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#7c3aed,#c4b5fd);z-index:50;pointer-events:none";
  document.body.appendChild(progress);
  const updateProgress = () => {
    const h = document.documentElement;
    const total = h.scrollHeight - h.clientHeight;
    progress.style.width = (total > 0 ? (h.scrollTop / total) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* ---------- Sonidos de interacción ---------- */
  document.addEventListener("click", e => { if (e.target.closest("[data-sfx], nav a, .logo")) sfx(880, .09); });
  document.addEventListener("pointerover", e => { const c = e.target.closest(".card"); if (c && !c.dataset.h) { c.dataset.h = 1; sfx(330, .04); } });
  document.addEventListener("pointerout", e => { const c = e.target.closest(".card"); if (c && !c.contains(e.relatedTarget)) delete c.dataset.h; });
})();
