(() => {
  const canvas = document.getElementById("game");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const pScoreEl = document.getElementById("pScore");
  const cScoreEl = document.getElementById("cScore");
  const msgEl = document.getElementById("msg");
  const startBtn = document.getElementById("start");
  const pauseBtn = document.getElementById("pause");

  const PADDLE_H = 64, PADDLE_W = 12, BALL_R = 7;
  const player = { x: 16, y: H / 2 - PADDLE_H / 2, speed: 6 };
  const cpu = { x: W - 28, y: H / 2 - PADDLE_H / 2, speed: 2.7, target: H / 2 - PADDLE_H / 2 };
  const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, speed: 3.2, trail: [] };

  let pScore = 0, cScore = 0;
  let running = false, paused = false, gameOver = false;
  const keys = { up: false, down: false };
  let frame = 0;
  const particles = [];

  // estrellas de fondo
  const stars = Array.from({ length: 60 }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + 0.2,
    tw: Math.random() * Math.PI * 2, sp: 0.01 + Math.random() * 0.025
  }));

  function emit(x, y, color, n = 10, speed = 2.4) {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const v = speed * (0.3 + Math.random() * 0.9);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color, r: 1.2 + Math.random() * 1.8 });
    }
  }
  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vx *= 0.95; p.vy *= 0.95; p.life -= 0.025;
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

  function resetBall(dir) {
    ball.x = W / 2; ball.y = H / 2;
    ball.trail = [];
    const angle = (Math.random() * 0.5 - 0.25);
    ball.vx = (dir > 0 ? 1 : -1) * ball.speed * Math.cos(angle);
    ball.vy = ball.speed * Math.sin(angle);
  }

  function reset() {
    player.y = H / 2 - PADDLE_H / 2;
    cpu.y = H / 2 - PADDLE_H / 2;
    cpu.target = cpu.y;
    pScore = 0; cScore = 0;
    pScoreEl.textContent = pScore;
    cScoreEl.textContent = cScore;
    gameOver = false; paused = false; frame = 0;
    particles.length = 0;
    resetBall(Math.random() > 0.5 ? 1 : -1);
    pauseBtn.disabled = false;
    msgEl.textContent = "";
    startBtn.textContent = "REINICIAR";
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

  function update() {
    if (!running || paused || gameOver) return;
    frame++;

    if (keys.up) player.y -= player.speed;
    if (keys.down) player.y += player.speed;
    if (player.y < 0) player.y = 0;
    if (player.y + PADDLE_H > H) player.y = H - PADDLE_H;

    // CPU AI con reacción imperfecta
    if (ball.vx > 0) {
      // predicción simple con error
      const predict = ball.y + ball.vy * 12;
      cpu.target = predict - PADDLE_H / 2 + Math.sin(frame * 0.07) * 14;
    } else {
      cpu.target = H / 2 - PADDLE_H / 2;
    }
    const diff = cpu.target - cpu.y;
    const step = Math.max(-cpu.speed, Math.min(cpu.speed, diff * 0.12));
    cpu.y += step;
    if (cpu.y < 0) cpu.y = 0;
    if (cpu.y + PADDLE_H > H) cpu.y = H - PADDLE_H;

    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 9) ball.trail.shift();

    ball.x += ball.vx;
    ball.y += ball.vy;
    if (ball.y - BALL_R < 0) { ball.y = BALL_R; ball.vy *= -1; emit(ball.x, ball.y, "#c4b5fd", 6, 1.6); }
    if (ball.y + BALL_R > H) { ball.y = H - BALL_R; ball.vy *= -1; emit(ball.x, ball.y, "#c4b5fd", 6, 1.6); }

    // colisión jugador
    if (ball.x - BALL_R <= player.x + PADDLE_W && ball.x + BALL_R >= player.x &&
        ball.y >= player.y - 2 && ball.y <= player.y + PADDLE_H + 2 && ball.vx < 0) {
      ball.x = player.x + PADDLE_W + BALL_R;
      const rel = (ball.y - (player.y + PADDLE_H / 2)) / (PADDLE_H / 2);
      const newSpeed = Math.min(6, Math.hypot(ball.vx, ball.vy) * 1.03);
      ball.vx = Math.abs(newSpeed * Math.cos(rel * 0.6));
      ball.vy = newSpeed * Math.sin(rel * 0.9) * 1.1 + rel * 2;
      // normalizar velocidad
      const sp = Math.hypot(ball.vx, ball.vy);
      if (sp > 0) { ball.vx = (ball.vx / sp) * newSpeed; ball.vy = (ball.vy / sp) * newSpeed; }
      emit(ball.x, ball.y, "#a78bfa", 10, 2.2);
    }
    // colisión cpu
    if (ball.x + BALL_R >= cpu.x && ball.x - BALL_R <= cpu.x + PADDLE_W &&
        ball.y >= cpu.y - 2 && ball.y <= cpu.y + PADDLE_H + 2 && ball.vx > 0) {
      ball.x = cpu.x - BALL_R;
      const rel = (ball.y - (cpu.y + PADDLE_H / 2)) / (PADDLE_H / 2);
      const newSpeed = Math.min(6, Math.hypot(ball.vx, ball.vy) * 1.03);
      ball.vx = -Math.abs(newSpeed * Math.cos(rel * 0.6));
      ball.vy = newSpeed * Math.sin(rel * 0.9) * 1.1 + rel * 2;
      const sp = Math.hypot(ball.vx, ball.vy);
      if (sp > 0) { ball.vx = (ball.vx / sp) * newSpeed; ball.vy = (ball.vy / sp) * newSpeed; }
      emit(ball.x, ball.y, "#c4b5fd", 10, 2.2);
    }

    // scoring
    if (ball.x - BALL_R < 0) {
      cScore++; cScoreEl.textContent = cScore;
      emit(ball.x, ball.y, "#ef4444", 16, 3);
      if (cScore >= 7) endGame(false); else resetBall(1);
    }
    if (ball.x + BALL_R > W) {
      pScore++; pScoreEl.textContent = pScore;
      emit(ball.x, ball.y, "#a78bfa", 16, 3);
      if (pScore >= 7) endGame(true); else resetBall(-1);
    }

    for (const s of stars) { s.tw += s.sp; }
    updateParticles();
  }

  function draw() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0a0614");
    bg.addColorStop(1, "#12091f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // estrellas
    for (const s of stars) {
      const a = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(s.tw));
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

    // centro
    ctx.strokeStyle = "rgba(139,92,246,.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.lineDashOffset = -frame * 0.5;
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // trail
    for (let i = 0; i < ball.trail.length; i++) {
      const t = ball.trail[i];
      const a = (i + 1) / ball.trail.length;
      ctx.globalAlpha = a * 0.5;
      ctx.fillStyle = "#c4b5fd";
      ctx.shadowColor = "#c4b5fd";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(t.x, t.y, BALL_R * (0.4 + a * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // paddles
    function drawPaddle(p, color1, color2, glow) {
      ctx.save();
      ctx.shadowColor = glow;
      ctx.shadowBlur = 16;
      const g = ctx.createLinearGradient(p.x, p.y, p.x + PADDLE_W, p.y);
      g.addColorStop(0, color1);
      g.addColorStop(1, color2);
      ctx.fillStyle = g;
      roundRect(p.x, p.y, PADDLE_W, PADDLE_H, 6);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,.25)";
      roundRect(p.x + 2, p.y + 4, PADDLE_W - 4, PADDLE_H - 8, 3);
      ctx.fill();
      ctx.restore();
    }
    drawPaddle(player, "#a78bfa", "#6d28d9", "#8b5cf6");
    drawPaddle(cpu, "#c4b5fd", "#7c3aed", "#a78bfa");

    // ball
    ctx.save();
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 20;
    const bg2 = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, BALL_R);
    bg2.addColorStop(0, "#ffffff");
    bg2.addColorStop(1, "#c4b5fd");
    ctx.fillStyle = bg2;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawParticles();

    if (!running) {
      ctx.fillStyle = "rgba(0,0,0,.5)";
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.shadowBlur = 18;
      if (gameOver) {
        const won = pScore >= 7;
        ctx.fillStyle = won ? "#a78bfa" : "#f87171";
        ctx.shadowColor = won ? "#8b5cf6" : "#ef4444";
        ctx.font = "bold 24px 'Press Start 2P', monospace";
        ctx.fillText(won ? "¡GANASTE!" : "GANÓ LA CPU", W / 2, H / 2 - 6);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#c4b5fd";
        ctx.font = "12px 'Press Start 2P', monospace";
        ctx.fillText(pScore + " - " + cScore, W / 2, H / 2 + 26);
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

  function endGame(playerWon) {
    gameOver = true; running = false;
    pauseBtn.disabled = true;
    msgEl.textContent = playerWon ? "¡Ganaste!" : "Ganó la CPU.";
    startBtn.textContent = "REINTENTAR";
    emit(W / 2, H / 2, playerWon ? "#a78bfa" : "#ef4444", 36, 4);
  }

  function loop() {
    update();
    draw();
    if (running && !paused && !gameOver) requestAnimationFrame(loop);
    else draw();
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
    if (e.key === "w" || e.key === "W" || e.key === "ArrowUp") keys.up = true;
    if (e.key === "s" || e.key === "S" || e.key === "ArrowDown") keys.down = true;
    if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); if (running && !gameOver) pauseBtn.click(); }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "w" || e.key === "W" || e.key === "ArrowUp") keys.up = false;
    if (e.key === "s" || e.key === "S" || e.key === "ArrowDown") keys.down = false;
  });

  // touch: arrastrar
  let touchY = null;
  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    touchY = e.clientY - rect.top;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (touchY === null) return;
    const rect = canvas.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const scale = H / rect.height;
    player.y = y * scale - PADDLE_H / 2;
    if (player.y < 0) player.y = 0;
    if (player.y + PADDLE_H > H) player.y = H - PADDLE_H;
  });
  canvas.addEventListener("pointerup", () => { touchY = null; });
  canvas.addEventListener("pointerleave", () => { touchY = null; });
  canvas.addEventListener("pointercancel", () => { touchY = null; });

  draw();
})();