(() => {
  const canvas = document.getElementById("game");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const scoreEl = document.getElementById("score");
  const livesEl = document.getElementById("lives");
  const bestEl = document.getElementById("best");
  const msgEl = document.getElementById("msg");
  const startBtn = document.getElementById("start");
  const pauseBtn = document.getElementById("pause");

  const BEST_KEY = "nebdev-pixelcatcher-best";
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch (e) {}
  bestEl.textContent = best;

  // ---------- Fondo animado ----------
  const stars = Array.from({ length: 80 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.6 + 0.3,
    tw: Math.random() * Math.PI * 2,
    sp: 0.015 + Math.random() * 0.035,
    vy: 0.05 + Math.random() * 0.15
  }));

  // ---------- Partículas ----------
  const particles = [];
  function emit(x, y, color, n = 12, speed = 2.6) {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const v = speed * (0.4 + Math.random() * 0.8);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color, r: 1.5 + Math.random() * 2 });
    }
  }
  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.96; p.vy *= 0.96; p.vy += 0.04;
      p.life -= 0.022;
      if (p.life <= 0 || p.x < -20 || p.x > W + 20 || p.y > H + 20) particles.splice(i, 1);
    }
  }
  function drawParticles() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      const a = Math.max(0, p.life);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.6 + a * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  // ---------- Jugador ----------
  const player = { x: W / 2 - 35, y: H - 30, w: 70, h: 14, speed: 7, flash: 0 };
  let items = [];
  let score = 0, lives = 3;
  let running = false, paused = false, gameOver = false;
  let spawnTimer = 0, spawnEvery = 72, frame = 0;
  const keys = { left: false, right: false };

  function reset() {
    player.x = W / 2 - player.w / 2;
    player.flash = 0;
    items = [];
    particles.length = 0;
    score = 0; lives = 3;
    spawnTimer = 0; spawnEvery = 72; frame = 0;
    gameOver = false; paused = false;
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    msgEl.textContent = "";
    pauseBtn.disabled = false;
    startBtn.textContent = "REINICIAR";
  }

  function spawn() {
    const isBomb = Math.random() < 0.2;
    items.push({
      x: 24 + Math.random() * (W - 48),
      y: -24,
      r: isBomb ? 11 : 9,
      type: isBomb ? "bomb" : "star",
      vy: 1.05 + Math.random() * 0.75 + frame / 4500,
      spin: (Math.random() - 0.5) * 0.12,
      ang: Math.random() * Math.PI * 2
    });
  }

  function update() {
    if (!running || paused || gameOver) return;
    frame++;
    if (keys.left) player.x -= player.speed;
    if (keys.right) player.x += player.speed;
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > W) player.x = W - player.w;
    if (player.flash > 0) player.flash--;

    spawnTimer++;
    if (spawnTimer >= spawnEvery) {
      spawnTimer = 0;
      spawn();
      spawnEvery = Math.max(34, 72 - Math.floor(score / 60));
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy;
      it.ang += it.spin;
      // collision
      if (it.y + it.r >= player.y && it.y - it.r <= player.y + player.h &&
          it.x + it.r >= player.x && it.x - it.r <= player.x + player.w) {
        if (it.type === "star") {
          score += 10;
          scoreEl.textContent = score;
          emit(it.x, it.y, "#c4b5fd", 14, 2.8);
          player.flash = 8;
        } else {
          lives--;
          livesEl.textContent = lives;
          emit(it.x, it.y, "#ef4444", 18, 3.2);
          if (lives <= 0) { endGame(); }
        }
        items.splice(i, 1);
        continue;
      }
      if (it.y - it.r > H) items.splice(i, 1);
    }

    // estrellas de fondo
    for (const s of stars) {
      s.tw += s.sp;
      s.y += s.vy;
      if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
    }
    updateParticles();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStarShape(cx, cy, r, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    const pts = 5;
    for (let i = 0; i < pts * 2; i++) {
      const a = (i * Math.PI) / pts - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.42;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.restore();
  }

  function draw() {
    // fondo
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0a0614");
    bg.addColorStop(1, "#140a24");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // estrellas
    for (const s of stars) {
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = "#c4b5fd";
      ctx.shadowColor = "#8b5cf6";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // grid sutil
    ctx.strokeStyle = "rgba(139,92,246,.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // items
    for (const it of items) {
      if (it.type === "star") {
        ctx.save();
        ctx.shadowColor = "#a78bfa";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#8b5cf6";
        drawStarShape(it.x, it.y, it.r, it.ang);
        ctx.fill();
        ctx.shadowBlur = 8;
        ctx.fillStyle = "#e9d5ff";
        drawStarShape(it.x, it.y, it.r * 0.45, it.ang);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 16;
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        ctx.fill();
        // mecha
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#7f1d1d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(it.x, it.y - it.r);
        ctx.lineTo(it.x + 3, it.y - it.r - 7);
        ctx.stroke();
        // chispa
        ctx.fillStyle = "#fbbf24";
        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(it.x + 3, it.y - it.r - 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // jugador
    ctx.save();
    const flash = player.flash > 0;
    ctx.shadowColor = flash ? "#ffffff" : "#8b5cf6";
    ctx.shadowBlur = flash ? 24 : 14;
    const pg = ctx.createLinearGradient(player.x, player.y, player.x, player.y + player.h);
    pg.addColorStop(0, flash ? "#ffffff" : "#a78bfa");
    pg.addColorStop(1, flash ? "#c4b5fd" : "#6d28d9");
    ctx.fillStyle = pg;
    roundRect(player.x, player.y, player.w, player.h, 7);
    ctx.fill();
    // brillo superior
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,.35)";
    roundRect(player.x + 4, player.y + 2, player.w - 8, 4, 2);
    ctx.fill();
    ctx.restore();

    drawParticles();

    // overlay pausa/game over
    if (!running) {
      ctx.fillStyle = "rgba(0,0,0,.5)";
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.shadowBlur = 18;
      if (gameOver) {
        ctx.fillStyle = "#f87171";
        ctx.shadowColor = "#ef4444";
        ctx.font = "bold 24px 'Press Start 2P', monospace";
        ctx.fillText("GAME OVER", W / 2, H / 2 - 6);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#c4b5fd";
        ctx.font = "12px 'Press Start 2P', monospace";
        ctx.fillText("Puntos: " + score, W / 2, H / 2 + 26);
      } else {
        ctx.fillStyle = "#c4b5fd";
        ctx.shadowColor = "#8b5cf6";
        ctx.font = "bold 20px 'Press Start 2P', monospace";
        ctx.fillText("PULSÁ JUGAR", W / 2, H / 2);
      }
      ctx.shadowBlur = 0;
      ctx.textAlign = "left";
    }
    if (paused) {
      ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#c4b5fd";
      ctx.font = "bold 28px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.shadowColor = "#8b5cf6";
      ctx.shadowBlur = 18;
      ctx.fillText("PAUSA", W / 2, H / 2);
      ctx.shadowBlur = 0;
      ctx.textAlign = "left";
    }
  }

  function endGame() {
    gameOver = true; running = false;
    pauseBtn.disabled = true;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
      msgEl.textContent = "¡Nuevo récord! " + score + " puntos.";
    } else {
      msgEl.textContent = "Fin del juego. Puntos: " + score + ".";
    }
    startBtn.textContent = "REINTENTAR";
    emit(W / 2, H / 2, "#8b5cf6", 30, 4);
  }

  function loop() {
    update();
    draw();
    if (running && !paused && !gameOver) requestAnimationFrame(loop);
    else if (paused || gameOver) draw();
  }

  startBtn.addEventListener("click", () => {
    reset();
    running = true;
    msgEl.textContent = "¡A jugar!";
    requestAnimationFrame(loop);
  });

  pauseBtn.addEventListener("click", () => {
    if (!running || gameOver) return;
    paused = !paused;
    pauseBtn.textContent = paused ? "CONTINUAR" : "PAUSA";
    if (!paused) requestAnimationFrame(loop);
    else draw();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
    if (e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      if (running && !gameOver) pauseBtn.click();
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  });

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width / 2) keys.left = true; else keys.right = true;
  });
  canvas.addEventListener("pointerup", () => { keys.left = false; keys.right = false; });
  canvas.addEventListener("pointerleave", () => { keys.left = false; keys.right = false; });
  canvas.addEventListener("pointercancel", () => { keys.left = false; keys.right = false; });

  draw();
})();