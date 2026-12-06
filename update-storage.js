/* Tool 2: Update Storage Budget Calculator */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_update_storage';
  const availEl = document.getElementById('us-avail');
  const updateSizeEl = document.getElementById('us-update-size');
  const countEl = document.getElementById('us-count');
  const bufferEl = document.getElementById('us-buffer');
  const resetBtn = document.getElementById('us-reset');

  const defaults = { avail: 220, updateSize: 25, count: 4, buffer: 50 };

  function calculate() {
    const avail = PF.num(availEl.value, NaN);
    const updateSize = PF.num(updateSizeEl.value, NaN);
    const count = PF.num(countEl.value, NaN);
    const buffer = PF.num(bufferEl.value, NaN);

    if (!Number.isFinite(avail) || avail < 0 || avail > 100000) {
      PF.showError('us-error', 'Available storage must be between 0 and 100,000 GB.');
      return;
    }
    if (!Number.isFinite(updateSize) || updateSize < 0 || updateSize > 2000) {
      PF.showError('us-error', 'Estimated update size must be between 0 and 2,000 GB.');
      return;
    }
    if (!Number.isFinite(count) || count < 0 || count > 100 || !Number.isInteger(count)) {
      PF.showError('us-error', 'Number of expected updates must be a whole number between 0 and 100.');
      return;
    }
    if (!Number.isFinite(buffer) || buffer < 0 || buffer > 5000) {
      PF.showError('us-error', 'Safety buffer must be between 0 and 5,000 GB.');
      return;
    }
    PF.showError('us-error', '');

    const totalUpdates = updateSize * count;
    const totalNeeded = totalUpdates + buffer;
    const remaining = avail - totalNeeded;
    const usedPct = avail > 0 ? PF.clamp((totalNeeded / avail) * 100, 0, 100) : 100;

    document.getElementById('res-total-updates').textContent = PF.fmtNum(totalUpdates, 1) + ' GB';
    document.getElementById('res-total-needed').textContent = PF.fmtNum(totalNeeded, 1) + ' GB';
    document.getElementById('res-remaining').textContent = (remaining >= 0 ? '+' : '') + PF.fmtNum(remaining, 1) + ' GB';
    document.getElementById('us-bar').style.width = usedPct.toFixed(1) + '%';

    const statusEl = document.getElementById('us-status');
    if (remaining < 0) {
      statusEl.className = 'alert alert-danger';
      statusEl.textContent = `Storage shortage: You are short by ${PF.fmtNum(Math.abs(remaining), 1)} GB based on your assumptions. Consider freeing space or adjusting your buffer.`;
    } else if (remaining < 20) {
      statusEl.className = 'alert alert-warning';
      statusEl.textContent = `Tight margin: Only ${PF.fmtNum(remaining, 1)} GB remains after updates and buffer. Large patches may temporarily require extra staging space.`;
    } else {
      statusEl.className = 'alert alert-success';
      statusEl.textContent = `Healthy storage budget: You have ${PF.fmtNum(remaining, 1)} GB of extra headroom beyond your planned updates and safety buffer.`;
    }

    PF.save(STORAGE_KEY, { avail, updateSize, count, buffer });
  }

  [availEl, updateSizeEl, countEl, bufferEl].forEach(el => {
    if (el) el.addEventListener('input', calculate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      availEl.value = defaults.avail;
      updateSizeEl.value = defaults.updateSize;
      countEl.value = defaults.count;
      bufferEl.value = defaults.buffer;
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    availEl.value = saved.avail ?? defaults.avail;
    updateSizeEl.value = saved.updateSize ?? defaults.updateSize;
    countEl.value = saved.count ?? defaults.count;
    bufferEl.value = saved.buffer ?? defaults.buffer;
  }
  calculate();
})();
