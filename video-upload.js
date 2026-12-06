/* Tool 15: Video Upload Time and Size Calculator */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_video_upload';
  const resEl = document.getElementById('vu-res');
  const durEl = document.getElementById('vu-dur');
  const bitrateEl = document.getElementById('vu-bitrate');
  const speedEl = document.getElementById('vu-speed');
  const effEl = document.getElementById('vu-eff');
  const resetBtn = document.getElementById('vu-reset');

  const resPresets = { '1080p60': 15, '1440p60': 28, '4k60': 55 };
  const defaults = { res: '1080p60', dur: 20, bitrate: 15, speed: 25, eff: 85 };

  function fmtDuration(sec) {
    const s = Math.round(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}h ${m}m ${r}s`;
    if (m > 0) return `${m}m ${r}s`;
    return `${r}s`;
  }

  function calculate() {
    const dur = PF.num(durEl.value, NaN);
    const bitrate = PF.num(bitrateEl.value, NaN);
    const speed = PF.num(speedEl.value, NaN);
    const eff = PF.num(effEl.value, NaN);

    if (!Number.isFinite(dur) || dur <= 0 || dur > 1440) {
      PF.showError('vu-error', 'Video duration must be between 0.1 and 1,440 minutes.');
      return;
    }
    if (!Number.isFinite(bitrate) || bitrate <= 0 || bitrate > 1000) {
      PF.showError('vu-error', 'Video bitrate must be between 0.1 and 1,000 Mbps.');
      return;
    }
    if (!Number.isFinite(speed) || speed <= 0 || speed > 10000) {
      PF.showError('vu-error', 'Upload speed must be between 0.1 and 10,000 Mbps.');
      return;
    }
    PF.showError('vu-error', '');

    const totalBits = bitrate * 1e6 * (dur * 60);
    const fileGB = totalBits / 8e9;
    const effSpeed = speed * (eff / 100);
    const uploadSec = totalBits / (effSpeed * 1e6);

    document.getElementById('res-file-gb').textContent = fileGB >= 1
      ? PF.fmtNum(fileGB, 2) + ' GB'
      : PF.fmtNum(fileGB * 1024, 0) + ' MB';
    document.getElementById('res-upload-time').textContent = fmtDuration(uploadSec);
    document.getElementById('res-eff-speed').textContent = PF.fmtNum(effSpeed, 1) + ' Mbps';
    document.getElementById('res-data-used').textContent = PF.fmtNum(fileGB * 1.03, 2) + ' GB';

    const noteEl = document.getElementById('vu-note');
    noteEl.className = 'alert alert-info';
    noteEl.textContent = `Uploading a ${dur}-minute ${resEl.options[resEl.selectedIndex].text} clip (${PF.fmtNum(fileGB, 2)} GB) at ${PF.fmtNum(effSpeed, 1)} Mbps effective speed takes about ${fmtDuration(uploadSec)} (before YouTube HD/4K processing).`;

    PF.save(STORAGE_KEY, { res: resEl.value, dur, bitrate, speed, eff });
  }

  if (resEl) {
    resEl.addEventListener('change', () => {
      if (resPresets[resEl.value]) bitrateEl.value = resPresets[resEl.value];
      calculate();
    });
  }

  [durEl, bitrateEl, speedEl, effEl].forEach(el => {
    if (el) el.addEventListener('input', calculate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resEl.value = defaults.res;
      durEl.value = defaults.dur;
      bitrateEl.value = defaults.bitrate;
      speedEl.value = defaults.speed;
      effEl.value = defaults.eff;
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    resEl.value = saved.res ?? defaults.res;
    durEl.value = saved.dur ?? defaults.dur;
    bitrateEl.value = saved.bitrate ?? defaults.bitrate;
    speedEl.value = saved.speed ?? defaults.speed;
    effEl.value = saved.eff ?? defaults.eff;
  }
  calculate();
})();
