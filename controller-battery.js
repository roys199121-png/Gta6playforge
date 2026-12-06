/* Tool 11: Controller Battery Planner */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_controller_battery';
  const runtimeEl = document.getElementById('cb-runtime');
  const pctEl = document.getElementById('cb-pct');
  const hrsDayEl = document.getElementById('cb-hrs');
  const chargeTimeEl = document.getElementById('cb-charge-hrs');
  const resetBtn = document.getElementById('cb-reset');

  const defaults = { runtime: 12, pct: 75, hrsDay: 3, chargeHrs: 2.5 };

  function calculate() {
    const runtime = PF.num(runtimeEl.value, NaN);
    const pct = PF.num(pctEl.value, NaN);
    const hrsDay = PF.num(hrsDayEl.value, NaN);
    const chargeHrs = PF.num(chargeTimeEl.value, NaN);

    if (!Number.isFinite(runtime) || runtime <= 0 || runtime > 200) {
      PF.showError('cb-error', 'Full-charge runtime must be between 0.5 and 200 hours.');
      return;
    }
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      PF.showError('cb-error', 'Current battery percentage must be between 0% and 100%.');
      return;
    }
    if (!Number.isFinite(hrsDay) || hrsDay <= 0 || hrsDay > 24) {
      PF.showError('cb-error', 'Daily gaming hours must be between 0.1 and 24.');
      return;
    }
    if (!Number.isFinite(chargeHrs) || chargeHrs < 0.2 || chargeHrs > 24) {
      PF.showError('cb-error', 'Full recharge time must be between 0.2 and 24 hours.');
      return;
    }
    PF.showError('cb-error', '');

    const remHours = runtime * (pct / 100);
    const remDays = remHours / hrsDay;
    const daysPerFull = runtime / hrsDay;
    const neededChargeMin = ((100 - pct) / 100) * chargeHrs * 60;

    document.getElementById('res-rem-hrs').textContent = PF.fmtNum(remHours, 1) + ' hrs';
    document.getElementById('res-rem-days').textContent = PF.fmtNum(remDays, 1) + ' days';
    document.getElementById('res-cycle').textContent = `Every ${PF.fmtNum(daysPerFull, 1)} days`;
    document.getElementById('res-charge-need').textContent = Math.round(neededChargeMin) + ' min';

    const noteEl = document.getElementById('cb-note');
    if (pct <= 20) {
      noteEl.className = 'alert alert-warning';
      noteEl.textContent = `Low battery (${pct}%): Roughly ${PF.fmtNum(remHours, 1)} hours left. Plug in for about ${Math.round(neededChargeMin)} minutes to reach 100%.`;
    } else {
      noteEl.className = 'alert alert-success';
      noteEl.textContent = `Estimated schedule: At ${hrsDay} hrs/day, a full ${runtime}-hour battery lasts about ${PF.fmtNum(daysPerFull, 1)} days between charges. Actual runtime varies with vibration, speaker, and LED brightness.`;
    }

    PF.save(STORAGE_KEY, { runtime, pct, hrsDay, chargeHrs });
  }

  [runtimeEl, pctEl, hrsDayEl, chargeTimeEl].forEach(el => {
    if (el) el.addEventListener('input', calculate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      runtimeEl.value = defaults.runtime;
      pctEl.value = defaults.pct;
      hrsDayEl.value = defaults.hrsDay;
      chargeTimeEl.value = defaults.chargeHrs;
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    runtimeEl.value = saved.runtime ?? defaults.runtime;
    pctEl.value = saved.pct ?? defaults.pct;
    hrsDayEl.value = saved.hrsDay ?? defaults.hrsDay;
    chargeTimeEl.value = saved.chargeHrs ?? defaults.chargeHrs;
  }
  calculate();
})();
