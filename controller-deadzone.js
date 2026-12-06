/* Tool 8: Controller Deadzone Tester (Gamepad API) */
(function () {
  'use strict';
  const startBtn = document.getElementById('gp-start');
  const stopBtn = document.getElementById('gp-stop');
  const dzSlider = document.getElementById('gp-deadzone');
  const dzLabel = document.getElementById('gp-dz-val');
  const statusEl = document.getElementById('gp-status');
  const driftEl = document.getElementById('gp-drift');
  const leftCanvas = document.getElementById('gp-left-canvas');
  const rightCanvas = document.getElementById('gp-right-canvas');
  const coordsEl = document.getElementById('gp-coords');
  const btnGrid = document.getElementById('gp-buttons');

  let running = false;
  let rafId = null;
  let deadzone = 0.10;

  function drawStick(canvas, x, y, dz, label) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.4;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#080A0F';
    ctx.fillRect(0, 0, w, h);

    // Outer boundary
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshairs
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();

    // Deadzone circle
    ctx.fillStyle = 'rgba(255, 122, 24, 0.18)';
    ctx.strokeStyle = '#FF7A18';
    ctx.beginPath();
    ctx.arc(cx, cy, r * dz, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stick position dot
    const mag = Math.hypot(x, y);
    const active = mag > dz;
    ctx.fillStyle = active ? '#22C55E' : '#FF3B5C';
    ctx.beginPath();
    ctx.arc(cx + x * r, cy + y * r, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(label, 10, 18);
  }

  function renderIdle() {
    drawStick(leftCanvas, 0, 0, deadzone, 'Left Stick (L3)');
    drawStick(rightCanvas, 0, 0, deadzone, 'Right Stick (R3)');
  }

  function poll() {
    if (!running) return;
    if (!('getGamepads' in navigator)) {
      statusEl.className = 'alert alert-danger';
      statusEl.textContent = 'Your browser does not support the HTML5 Gamepad API. Use Chrome, Edge, or Firefox, or follow the manual fallback guide below.';
      running = false;
      return;
    }

    const pads = navigator.getGamepads();
    const pad = Array.from(pads || []).find(Boolean);

    if (!pad) {
      statusEl.className = 'alert alert-warning';
      statusEl.textContent = 'Testing active: Connect a controller via USB or Bluetooth and press any button to wake it up.';
      renderIdle();
      rafId = requestAnimationFrame(poll);
      return;
    }

    statusEl.className = 'alert alert-success';
    statusEl.textContent = `Connected: ${pad.id} (${pad.axes.length} axes, ${pad.buttons.length} buttons)`;

    const lx = pad.axes[0] || 0;
    const ly = pad.axes[1] || 0;
    const rx = pad.axes[2] || 0;
    const ry = pad.axes[3] || 0;

    drawStick(leftCanvas, lx, ly, deadzone, 'Left Stick (L3)');
    drawStick(rightCanvas, rx, ry, deadzone, 'Right Stick (R3)');

    const lMag = Math.hypot(lx, ly);
    const rMag = Math.hypot(rx, ry);
    if (coordsEl) {
      coordsEl.textContent = `L: (${lx.toFixed(3)}, ${ly.toFixed(3)}) | R: (${rx.toFixed(3)}, ${ry.toFixed(3)})`;
    }

    if (driftEl) {
      if ((lMag > deadzone && lMag < 0.45) || (rMag > deadzone && rMag < 0.45)) {
        driftEl.className = 'alert alert-warning';
        driftEl.textContent = 'Possible stick drift or off-center resting value detected outside your deadzone. If you are not touching the sticks, try increasing the deadzone slider.';
      } else {
        driftEl.className = 'alert alert-info';
        driftEl.textContent = 'Release both sticks completely to check resting drift against your selected deadzone.';
      }
    }

    if (btnGrid) {
      const pressed = pad.buttons.map((b, idx) => ({ idx, pressed: b.pressed, val: b.value }));
      btnGrid.innerHTML = pressed.slice(0, 17).map(b => `
        <span class="preset-btn ${b.pressed ? 'active' : ''}" style="min-width:58px;text-align:center;">
          B${b.idx}${b.val > 0 && b.val < 1 ? ' ' + Math.round(b.val * 100) + '%' : ''}
        </span>
      `).join('');
    }

    rafId = requestAnimationFrame(poll);
  }

  if (dzSlider) {
    dzSlider.addEventListener('input', () => {
      deadzone = PF.clamp(PF.num(dzSlider.value, 0.1), 0, 0.4);
      if (dzLabel) dzLabel.textContent = deadzone.toFixed(2);
      if (!running) renderIdle();
    });
  }

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      if (running) return;
      running = true;
      startBtn.disabled = true;
      if (stopBtn) stopBtn.disabled = false;
      poll();
    });
  }

  if (stopBtn) {
    stopBtn.disabled = true;
    stopBtn.addEventListener('click', () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (startBtn) startBtn.disabled = false;
      stopBtn.disabled = true;
      statusEl.className = 'alert alert-info';
      statusEl.textContent = 'Controller testing paused. Click "Start Testing" to resume.';
    });
  }

  renderIdle();
})();
