/* Tool 3: Gameplay Recording Storage Calculator */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_recording_storage';
  const resEl = document.getElementById('rec-res');
  const bitrateEl = document.getElementById('rec-bitrate');
  const durEl = document.getElementById('rec-duration');
  const sessEl = document.getElementById('rec-sessions');
  const dlBtn = document.getElementById('rec-download');
  const resetBtn = document.getElementById('rec-reset');

  const resDefaults = { '720p30': 8, '1080p60': 20, '1440p60': 35, '4k60': 65 };
  const defaults = { res: '1080p60', bitrate: 20, duration: 45, sessions: 2 };
  let lastSummary = '';

  function calculate() {
    const bitrate = PF.num(bitrateEl.value, NaN);
    const duration = PF.num(durEl.value, NaN);
    const sessions = PF.num(sessEl.value, NaN);

    if (!Number.isFinite(bitrate) || bitrate <= 0 || bitrate > 2000) {
      PF.showError('rec-error', 'Bitrate must be between 0.1 and 2,000 Mbps.');
      return;
    }
    if (!Number.isFinite(duration) || duration < 0 || duration > 1440) {
      PF.showError('rec-error', 'Session duration must be between 0 and 1,440 minutes.');
      return;
    }
    if (!Number.isFinite(sessions) || sessions < 0 || sessions > 100) {
      PF.showError('rec-error', 'Sessions per day must be between 0 and 100.');
      return;
    }
    PF.showError('rec-error', '');

    // Size in GB (decimal GB = Mbps * seconds / 8000)
    const seconds = duration * 60;
    const perSessionGB = (bitrate * seconds) / 8000;
    const dailyGB = perSessionGB * sessions;
    const monthlyGB = dailyGB * 30;
    const gbPerHour = (bitrate * 3600) / 8000;

    document.getElementById('res-session-gb').textContent = PF.fmtNum(perSessionGB, 2) + ' GB';
    document.getElementById('res-daily-gb').textContent = PF.fmtNum(dailyGB, 2) + ' GB';
    document.getElementById('res-monthly-gb').textContent = monthlyGB >= 1000
      ? PF.fmtNum(monthlyGB / 1000, 2) + ' TB'
      : PF.fmtNum(monthlyGB, 1) + ' GB';
    document.getElementById('res-hour-gb').textContent = PF.fmtNum(gbPerHour, 2) + ' GB/hr';

    lastSummary = [
      'GTA6PlayForge.online — Gameplay Recording Storage Summary',
      '--------------------------------------------------------',
      `Resolution Preset: ${resEl.options[resEl.selectedIndex].text}`,
      `Video Bitrate: ${bitrate} Mbps`,
      `Session Duration: ${duration} minutes`,
      `Sessions Per Day: ${sessions}`,
      `Estimated Size Per Session: ${PF.fmtNum(perSessionGB, 2)} GB`,
      `Estimated Daily Storage: ${PF.fmtNum(dailyGB, 2)} GB`,
      `Estimated 30-Day Monthly Storage: ${PF.fmtNum(monthlyGB, 1)} GB`,
      `Hourly Rate: ${PF.fmtNum(gbPerHour, 2)} GB/hour`,
      'Note: Estimates exclude minor audio/container overhead (~1-3%).'
    ].join('\n');

    PF.save(STORAGE_KEY, { res: resEl.value, bitrate, duration, sessions });
  }

  if (resEl) {
    resEl.addEventListener('change', () => {
      if (resDefaults[resEl.value]) {
        bitrateEl.value = resDefaults[resEl.value];
      }
      calculate();
    });
  }

  [bitrateEl, durEl, sessEl].forEach(el => {
    if (el) el.addEventListener('input', calculate);
  });

  if (dlBtn) {
    dlBtn.addEventListener('click', () => {
      calculate();
      if (!lastSummary) return;
      const blob = new Blob([lastSummary], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gameplay-recording-storage-summary.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resEl.value = defaults.res;
      bitrateEl.value = defaults.bitrate;
      durEl.value = defaults.duration;
      sessEl.value = defaults.sessions;
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    resEl.value = saved.res ?? defaults.res;
    bitrateEl.value = saved.bitrate ?? defaults.bitrate;
    durEl.value = saved.duration ?? defaults.duration;
    sessEl.value = saved.sessions ?? defaults.sessions;
  }
  calculate();
})();
