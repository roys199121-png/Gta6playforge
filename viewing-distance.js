/* Tool 5: TV Viewing Distance Calculator */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_viewing_distance';
  const sizeEl = document.getElementById('tv-size');
  const resEl = document.getElementById('tv-res');
  const distEl = document.getElementById('tv-dist');
  const unitEl = document.getElementById('tv-unit');
  const resetBtn = document.getElementById('tv-reset');
  const canvas = document.getElementById('tv-canvas');

  const defaults = { size: 55, res: '4k', dist: 7.5, unit: 'ft' };

  function drawDiagram(sizeIn, curFt, minFt, maxFt) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#080A0F';
    ctx.fillRect(0, 0, w, h);

    const maxScale = Math.max(maxFt * 1.35, curFt * 1.15, 12);
    const padX = 36;
    const usableW = w - padX * 2;
    const tvX = padX;
    const midY = h / 2;

    // Optimal zone
    const xMin = padX + (minFt / maxScale) * usableW;
    const xMax = padX + (maxFt / maxScale) * usableW;
    ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
    ctx.fillRect(xMin, 24, Math.max(8, xMax - xMin), h - 56);
    ctx.strokeStyle = '#22C55E';
    ctx.strokeRect(xMin, 24, Math.max(8, xMax - xMin), h - 56);

    // TV Screen line
    const tvHalf = Math.min(48, Math.max(18, sizeIn * 0.6));
    ctx.strokeStyle = '#FF7A18';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tvX, midY - tvHalf);
    ctx.lineTo(tvX, midY + tvHalf);
    ctx.stroke();
    ctx.lineWidth = 1;

    // FOV lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(tvX, midY - tvHalf);
    ctx.lineTo(xMax, midY);
    ctx.moveTo(tvX, midY + tvHalf);
    ctx.lineTo(xMax, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Current seat marker
    const xCur = Math.min(w - 18, padX + (curFt / maxScale) * usableW);
    ctx.fillStyle = '#FF3B5C';
    ctx.beginPath();
    ctx.arc(xCur, midY, 8, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`TV (${sizeIn}")`, tvX - 8, midY + tvHalf + 18);
    ctx.fillStyle = '#22C55E';
    ctx.fillText('Optimal Zone', xMin + 4, 18);
    ctx.fillStyle = '#FF3B5C';
    ctx.fillText('Your Seat', Math.max(padX + 20, xCur - 26), midY - 14);
  }

  function calculate() {
    const size = PF.num(sizeEl.value, NaN);
    const res = resEl.value || '4k';
    const dist = PF.num(distEl.value, NaN);
    const unit = unitEl.value || 'ft';

    if (!Number.isFinite(size) || size < 15 || size > 150) {
      PF.showError('tv-error', 'Enter a TV or monitor size between 15 and 150 inches.');
      return;
    }
    if (!Number.isFinite(dist) || dist <= 0 || dist > 50) {
      PF.showError('tv-error', 'Enter a positive viewing distance.');
      return;
    }
    PF.showError('tv-error', '');

    // 30 deg to 40 deg FOV formula: distance = (screenWidth / 2) / tan(fov/2)
    // For 16:9, width = size * 0.8716 inches
    const widthIn = size * 0.8716;
    const minIn = (widthIn / 2) / Math.tan((40 * Math.PI / 180) / 2); // 40 deg cinema/gaming
    const maxIn = (widthIn / 2) / Math.tan((30 * Math.PI / 180) / 2); // 30 deg mixed

    let minFt = minIn / 12;
    let maxFt = maxIn / 12;
    if (res === '1080p') {
      minFt *= 1.25;
      maxFt *= 1.35;
    } else if (res === '1440p') {
      minFt *= 1.08;
      maxFt *= 1.15;
    }

    const curFt = unit === 'm' ? dist * 3.28084 : dist;
    const fmtDist = (ft) => unit === 'm'
      ? PF.fmtNum(ft / 3.28084, 2) + ' m'
      : PF.fmtNum(ft, 1) + ' ft';

    document.getElementById('res-opt-range').textContent = `${fmtDist(minFt)} – ${fmtDist(maxFt)}`;
    document.getElementById('res-sweet-spot').textContent = fmtDist((minFt + maxFt) / 2);
    const curFov = 2 * Math.atan((widthIn / 2) / (curFt * 12)) * (180 / Math.PI);
    document.getElementById('res-fov').textContent = PF.fmtNum(curFov, 1) + '°';

    const noteEl = document.getElementById('tv-note');
    if (curFt < minFt) {
      noteEl.className = 'alert alert-warning';
      noteEl.textContent = `You are sitting closer than recommended (${fmtDist(curFt)}). Moving back toward ${fmtDist(minFt)} reduces eye strain and helps you see the full HUD.`;
    } else if (curFt > maxFt) {
      noteEl.className = 'alert alert-info';
      noteEl.textContent = `You are sitting farther than the sweet spot (${fmtDist(curFt)}). At this distance, fine ${res.toUpperCase()} details are harder to distinguish; moving closer or choosing a larger screen helps.`;
    } else {
      noteEl.className = 'alert alert-success';
      noteEl.textContent = `Great placement! Your ${fmtDist(curFt)} seating distance sits squarely inside the ideal ${fmtDist(minFt)}–${fmtDist(maxFt)} gaming range.`;
    }

    drawDiagram(size, curFt, minFt, maxFt);
    PF.save(STORAGE_KEY, { size, res, dist, unit });
  }

  [sizeEl, resEl, distEl, unitEl].forEach(el => {
    if (el) el.addEventListener('input', calculate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      sizeEl.value = defaults.size;
      resEl.value = defaults.res;
      distEl.value = defaults.dist;
      unitEl.value = defaults.unit;
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    sizeEl.value = saved.size ?? defaults.size;
    resEl.value = saved.res ?? defaults.res;
    distEl.value = saved.dist ?? defaults.dist;
    unitEl.value = saved.unit ?? defaults.unit;
  }
  calculate();
})();
