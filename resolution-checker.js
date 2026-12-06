/* Tool 7: Resolution Compatibility Checker */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_resolution';
  const wEl = document.getElementById('rc-width');
  const hEl = document.getElementById('rc-height');
  const hzEl = document.getElementById('rc-hz');
  const sizeEl = document.getElementById('rc-size');
  const presets = document.querySelectorAll('[data-res]');
  const resetBtn = document.getElementById('rc-reset');

  const defaults = { w: 2560, h: 1440, hz: 144, size: 27 };

  function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
  }

  function calculate() {
    const w = Math.round(PF.num(wEl.value, NaN));
    const h = Math.round(PF.num(hEl.value, NaN));
    const hz = PF.num(hzEl.value, NaN);
    const size = PF.num(sizeEl.value, NaN);

    if (!Number.isFinite(w) || w < 320 || w > 15360 || !Number.isFinite(h) || h < 240 || h > 8640) {
      PF.showError('rc-error', 'Enter a valid resolution (width 320–15360 px, height 240–8640 px).');
      return;
    }
    if (!Number.isFinite(hz) || hz < 24 || hz > 600) {
      PF.showError('rc-error', 'Refresh rate must be between 24 and 600 Hz.');
      return;
    }
    if (!Number.isFinite(size) || size < 10 || size > 150) {
      PF.showError('rc-error', 'Screen diagonal must be between 10 and 150 inches.');
      return;
    }
    PF.showError('rc-error', '');

    const d = gcd(w, h);
    let ratioStr = `${w / d}:${h / d}`;
    const decRatio = w / h;
    if (Math.abs(decRatio - 16 / 9) < 0.02) ratioStr = '16:9';
    else if (Math.abs(decRatio - 21 / 9) < 0.06) ratioStr = '21:9 (Ultrawide)';
    else if (Math.abs(decRatio - 32 / 9) < 0.06) ratioStr = '32:9 (Super Ultrawide)';
    else if (Math.abs(decRatio - 16 / 10) < 0.02) ratioStr = '16:10';

    const totalPx = w * h;
    const mp = totalPx / 1000000;
    const ppi = Math.sqrt(w * w + h * h) / size;
    // Approx raw 8-bit RGB Gbps with ~10% blanking
    const gbps = (totalPx * 24 * hz * 1.1) / 1e9;

    document.getElementById('res-aspect').textContent = ratioStr;
    document.getElementById('res-mp').textContent = PF.fmtNum(mp, 2) + ' MP';
    document.getElementById('res-ppi').textContent = PF.fmtNum(ppi, 1) + ' PPI';
    document.getElementById('res-bw').textContent = PF.fmtNum(gbps, 2) + ' Gbps';

    const noteEl = document.getElementById('rc-note');
    const is169 = Math.abs(decRatio - 16 / 9) < 0.02;
    let msg = `Display profile: ${w}×${h} (${ratioStr}) at ${hz} Hz needs roughly ${PF.fmtNum(gbps, 1)} Gbps uncompressed (8-bit). `;
    if (!is169) {
      msg += 'Non-16:9 screens may show black bars (pillarboxing/letterboxing) on consoles or in games without native ultrawide HUD scaling. ';
    } else {
      msg += '16:9 is the standard aspect ratio across modern consoles and PC displays. ';
    }
    if (gbps > 14.4) {
      msg += 'High-bandwidth link recommended (HDMI 2.1 or DisplayPort 1.4+ with DSC).';
      noteEl.className = 'alert alert-warning';
    } else {
      msg += 'Fits comfortably within HDMI 2.0 (14.4 Gbps effective) or DisplayPort 1.4.';
      noteEl.className = 'alert alert-success';
    }
    noteEl.textContent = msg;

    PF.save(STORAGE_KEY, { w, h, hz, size });
  }

  presets.forEach(btn => {
    btn.addEventListener('click', () => {
      const [pw, ph] = btn.getAttribute('data-res').split('x');
      wEl.value = pw;
      hEl.value = ph;
      presets.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      calculate();
    });
  });

  [wEl, hEl, hzEl, sizeEl].forEach(el => {
    if (el) el.addEventListener('input', calculate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      wEl.value = defaults.w;
      hEl.value = defaults.h;
      hzEl.value = defaults.hz;
      sizeEl.value = defaults.size;
      presets.forEach(b => b.classList.remove('active'));
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    wEl.value = saved.w ?? defaults.w;
    hEl.value = saved.h ?? defaults.h;
    hzEl.value = saved.hz ?? defaults.hz;
    sizeEl.value = saved.size ?? defaults.size;
  }
  calculate();
})();
