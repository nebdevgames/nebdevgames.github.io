(() => {
  const canvas = document.getElementById("game");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const CELL = 20;
  const COLS = W / CELL, ROWS = H / CELL;
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const msgEl = document.getElementById("msg");
  const startBtn = document.getElementById("start");
  const pauseBtn = document.getElementById("pause");

  const BEST_KEY = "nebdev-snake-best";
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch (e) {}
  bestEl.textContent = best;

  let snake = [], dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
  let food = { x: 5, y: 5, pulse: 0 };
  let score = 0;
  let running = false, paused = false, gameOver = false;
  let lastStep = 0, stepMs = 140;
  let frame = 0;
  const particles = [];

  const stars = Array.from({ length: 50 }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2,
    tw: Math.random() * Math.PI * 2, sp: 0.008 + Math.random() * 0.02
  }));

  function emit(x, y, color, n = 10, speed = 2.2) {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const v = speed * (0.3 + Math.random() * 0.9);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color, r: 1.2 + Math.random() * 1.6 });
    }
  }
  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vx *= 0.94; p.vy *= 0.94; p.life -= 0.02;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }
  function drawParticles() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  function placeFood() {
    let ok = false;
    while (!ok) {
      food.x = Math.floor(Math.random() * COLS);
      food.y = Math.floor(Math.random() * ROWS);
      ok = !snake.some(s => s.x === food.x && s.y === food.y);
    }
    food.pulse = 0;
  }

  function reset() {
    snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
    dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 };
    score = 0; stepMs = 140;
    scoreEl.textContent = score;
    gameOver = false; paused = false;
    particles.length = 0;
    placeFood();
    pauseBtn.disabled = false;
    msgEl.textContent = "";
    startBtn.textContent = "REINICIAR";
  }

  function step() {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) { endGame(); return; }
    if (snake.some(s => s.x === head.x && s.y === head.y)) { endGame(); return; }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      scoreEl.textContent = score;
      stepMs = Math.max(70, 140 - Math.floor(score / 50) * 5);
      emit(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, "#c4b5fd", 14, 2.6);
      placeFood();
    } else {
      snake.pop();
    }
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

  function draw() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0a0614");
    bg.addColorStop(1, "#12091f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // estrellas
    for (const s of stars) {
      const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = "#c4b5fd";
      ctx.shadowColor = "#8b5cf6";
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // grid
    ctx.strokeStyle = "rgba(139,92,246,.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += CELL) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += CELL) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // food
    food.pulse += 0.15;
    const fp = 0.5 + 0.5 * Math.sin(food.pulse);
    const fr = CELL / 2 - 4 + fp * 2;
    const fx = food.x * CELL + CELL / 2;
    const fy = food.y * CELL + CELL / 2;
    ctx.save();
    ctx.shadowColor = "#c4b5fd";
    ctx.shadowBlur = 16 + fp * 8;
    const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, fr);
    fg.addColorStop(0, "#ffffff");
    fg.addColorStop(0.5, "#c4b5fd");
    fg.addColorStop(1, "#7c3aed");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // snake
    snake.forEach((s, i) => {
      const t = i / Math.max(1, snake.length - 1);
      const size = CELL - 2 - t * 2;
      const x = s.x * CELL + (CELL - size) / 2;
      const y = s.y * CELL + (CELL - size) / 2;
      ctx.save();
      if (i === 0) {
        ctx.shadowColor = "#a78bfa";
        ctx.shadowBlur = 14;
      }
      const g = ctx.createLinearGradient(x, y, x + size, y + size);
      if (i === 0) { g.addColorStop(0, "#c4b5fd"); g.addColorStop(1, "#7c3aed"); }
      else { g.addColorStop(0, "#8b5cf6"); g.addColorStop(1, "#4c2a9e"); }
      ctx.fillStyle = g;
      roundRect(x, y, size, size, 4);
      ctx.fill();
      ctx.restore();

      // ojos en cabeza
      if (i === 0) {
        ctx.fillStyle = "#fff";
        const eyeR = 2.2;
        let e1 = { x: 0, y: 0 }, e2 = { x: 0, y: 0 };
        if (dir.x === 1) { e1 = { x: 5, y: -4 }; e2 = { x: 5, y: 4 }; }
        else if (dir.x === -1) { e1 = { x: -5, y: -4 }; e2 = { x: -5, y: 4 }; }
        else if (dir.y === -1) { e1 = { x: -4, y: -5 }; e2 = { x: 4, y: -5 }; }
        else { e1 = { x: -4, y: 5 }; e2 = { x: 4, y: 5 }; }
        const cx = s.x * CELL + CELL / 2;
        const cy = s.y * CELL + CELL / 2;
        for (const e of [e1, e2]) {
          ctx.beginPath();
          ctx.arc(cx + e.x, cy + e.y, eyeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#1a0b33";
          ctx.beginPath();
          ctx.arc(cx + e.x + dir.x * 0.8, cy + e.y + dir.y * 0.8, 1.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
        }
      }
    });

    drawParticles();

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
      best = score; bestEl.textContent = best;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
      msgEl.textContent = "¡Nuevo récord! " + score + " puntos.";
    } else {
      msgEl.textContent = "Fin del juego. Puntos: " + score + ".";
    }
    startBtn.textContent = "REINTENTAR";
    emit(snake[0].x * CELL + CELL / 2, snake[0].y * CELL + CELL / 2, "#8b5cf6", 24, 3);
  }

  function loop(ts) {
    if (!running || paused || gameOver) { draw(); return; }
    if (ts - lastStep >= stepMs) { lastStep = ts; step(); }
    frame++;
    for (const s of stars) s.tw += s.sp;
    updateParticles();
    draw();
    if (running && !paused && !gameOver) requestAnimationFrame(loop);
  }

  startBtn.addEventListener("click", () => {
    reset();
    running = true; lastStep = 0;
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

  function setDir(x, y) {
    if (dir.x === -x && dir.y === -y) return;
    if (dir.x === x && dir.y === y) return;
    nextDir = { x, y };
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { e.preventDefault(); setDir(0, -1); }
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { e.preventDefault(); setDir(0, 1); }
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { e.preventDefault(); setDir(-1, 0); }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { e.preventDefault(); setDir(1, 0); }
    if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); if (running && !gameOver) pauseBtn.click(); }
  });

  let touchStart = null;
  canvas.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  canvas.addEventListener("touchend", (e) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) setDir(1, 0); else setDir(-1, 0);
    } else {
      if (dy > 0) setDir(0, 1); else setDir(0, -1);
    }
    touchStart = null;
  }, { passive: true });

  // swipe con pointer para desktop
  let pStart = null;
  canvas.addEventListener("pointerdown", (e) => { pStart = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => {
    if (!pStart) return;
    const dx = e.clientX - pStart.x;
    const dy = e.clientY - pStart.y;
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) {
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0) setDir(1, 0); else setDir(-1, 0);
      } else {
        if (dy > 0) setDir(0, 1); else setDir(0, -1);
      }
    }
    pStart = null;
  });

  draw();
})();