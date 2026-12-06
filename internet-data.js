/* Tool 10: Monthly Internet Data Calculator */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_internet_data';
  const hoursEl = document.getElementById('id-hours');
  const daysEl = document.getElementById('id-days');
  const mbHrEl = document.getElementById('id-mbhr');
  const gamesEl = document.getElementById('id-games');
  const updatesEl = document.getElementById('id-updates');
  const streamHrsEl = document.getElementById('id-stream-hrs');
  const streamQualEl = document.getElementById('id-stream-qual');
  const capEl = document.getElementById('id-cap');
  const resetBtn = document.getElementById('id-reset');

  const streamRatesGB = { '720p': 1.5, '1080p': 3.0, '4k': 7.0 };
  const defaults = { hours: 2.5, days: 25, mbHr: 80, games: 100, updates: 45, streamHrs: 15, streamQual: '1080p', cap: 1000 };

  function calculate() {
    const hours = PF.num(hoursEl.value, NaN);
    const days = PF.num(daysEl.value, NaN);
    const mbHr = PF.num(mbHrEl.value, NaN);
    const games = PF.num(gamesEl.value, NaN);
    const updates = PF.num(updatesEl.value, NaN);
    const streamHrs = PF.num(streamHrsEl.value, NaN);
    const streamQual = streamQualEl.value || '1080p';
    const cap = PF.num(capEl.value, NaN);

    if ([hours, days, mbHr, games, updates, streamHrs, cap].some(v => !Number.isFinite(v) || v < 0)) {
      PF.showError('id-error', 'All inputs must be valid non-negative numbers.');
      return;
    }
    if (hours > 24 || days > 31) {
      PF.showError('id-error', 'Daily hours cannot exceed 24 and gaming days cannot exceed 31.');
      return;
    }
    PF.showError('id-error', '');

    const playGB = (hours * days * mbHr) / 1000;
    const downloadGB = games + updates;
    const streamGB = streamHrs * (streamRatesGB[streamQual] || 3.0);
    const totalGB = playGB + downloadGB + streamGB;

    document.getElementById('res-play-gb').textContent = PF.fmtNum(playGB, 1) + ' GB';
    document.getElementById('res-dl-gb').textContent = PF.fmtNum(downloadGB, 1) + ' GB';
    document.getElementById('res-stream-gb').textContent = PF.fmtNum(streamGB, 1) + ' GB';
    document.getElementById('res-total-gb').textContent = PF.fmtNum(totalGB, 1) + ' GB';

    const bar = document.getElementById('id-bar');
    const note = document.getElementById('id-note');
    if (cap > 0) {
      const pct = PF.clamp((totalGB / cap) * 100, 0, 100);
      bar.style.width = pct.toFixed(1) + '%';
      if (totalGB > cap) {
        note.className = 'alert alert-danger';
        note.textContent = `Over budget by ${PF.fmtNum(totalGB - cap, 1)} GB (${PF.fmtNum((totalGB / cap) * 100, 0)}% of your ${cap} GB cap). Downloads and ${streamQual} streaming drive most of the usage.`;
      } else {
        note.className = 'alert alert-success';
        note.textContent = `Within your ${cap} GB monthly budget: ${PF.fmtNum(cap - totalGB, 1)} GB remaining (${PF.fmtNum(pct, 1)}% used).`;
      }
    } else {
      bar.style.width = '0%';
      note.className = 'alert alert-info';
      note.textContent = `Total estimated monthly usage is ${PF.fmtNum(totalGB, 1)} GB. Enter a monthly ISP data cap above to track remaining allowance.`;
    }

    PF.save(STORAGE_KEY, { hours, days, mbHr, games, updates, streamHrs, streamQual, cap });
  }

  [hoursEl, daysEl, mbHrEl, gamesEl, updatesEl, streamHrsEl, streamQualEl, capEl].forEach(el => {
    if (el) el.addEventListener('input', calculate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      hoursEl.value = defaults.hours;
      daysEl.value = defaults.days;
      mbHrEl.value = defaults.mbHr;
      gamesEl.value = defaults.games;
      updatesEl.value = defaults.updates;
      streamHrsEl.value = defaults.streamHrs;
      streamQualEl.value = defaults.streamQual;
      capEl.value = defaults.cap;
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    hoursEl.value = saved.hours ?? defaults.hours;
    daysEl.value = saved.days ?? defaults.days;
    mbHrEl.value = saved.mbHr ?? defaults.mbHr;
    gamesEl.value = saved.games ?? defaults.games;
    updatesEl.value = saved.updates ?? defaults.updates;
    streamHrsEl.value = saved.streamHrs ?? defaults.streamHrs;
    streamQualEl.value = saved.streamQual ?? defaults.streamQual;
    capEl.value = saved.cap ?? defaults.cap;
  }
  calculate();
})();
