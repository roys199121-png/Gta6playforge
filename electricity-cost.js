/* Tool 1: Electricity Cost Calculator */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_electricity';
  const wattsEl = document.getElementById('el-watts');
  const hoursEl = document.getElementById('el-hours');
  const rateEl = document.getElementById('el-rate');
  const currEl = document.getElementById('el-currency');
  const resetBtn = document.getElementById('el-reset');
  const presets = document.querySelectorAll('[data-watts]');

  const defaults = { watts: 220, hours: 3, rate: 0.16, currency: 'USD' };

  function calculate() {
    const watts = PF.num(wattsEl.value, NaN);
    const hours = PF.num(hoursEl.value, NaN);
    const rate = PF.num(rateEl.value, NaN);
    const currency = currEl.value || 'USD';

    if (!Number.isFinite(watts) || watts < 0 || watts > 5000) {
      PF.showError('el-error', 'Enter a valid power draw between 0 and 5,000 watts.');
      return;
    }
    if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
      PF.showError('el-error', 'Daily gaming hours must be between 0 and 24.');
      return;
    }
    if (!Number.isFinite(rate) || rate < 0 || rate > 500) {
      PF.showError('el-error', 'Enter a valid electricity rate per kWh (0 or higher).');
      return;
    }
    PF.showError('el-error', '');

    const dailyKwh = (watts / 1000) * hours;
    const monthlyKwh = dailyKwh * 30;
    const yearlyKwh = dailyKwh * 365;

    const dailyCost = dailyKwh * rate;
    const monthlyCost = monthlyKwh * rate;
    const yearlyCost = yearlyKwh * rate;

    document.getElementById('res-daily-cost').textContent = PF.fmtCurrency(dailyCost, currency);
    document.getElementById('res-monthly-cost').textContent = PF.fmtCurrency(monthlyCost, currency);
    document.getElementById('res-yearly-cost').textContent = PF.fmtCurrency(yearlyCost, currency);
    document.getElementById('res-daily-kwh').textContent = PF.fmtNum(dailyKwh, 2) + ' kWh';
    document.getElementById('res-monthly-kwh').textContent = PF.fmtNum(monthlyKwh, 1) + ' kWh';
    document.getElementById('res-yearly-kwh').textContent = PF.fmtNum(yearlyKwh, 0) + ' kWh';

    const noteEl = document.getElementById('el-summary-note');
    if (watts === 0 || hours === 0) {
      noteEl.className = 'alert alert-info';
      noteEl.textContent = 'Set power consumption and daily hours above zero to estimate your electricity bill impact.';
    } else {
      noteEl.className = 'alert alert-success';
      noteEl.textContent = `At ${watts}W for ${hours} hrs/day, your setup uses ${PF.fmtNum(monthlyKwh, 1)} kWh per 30-day month (${PF.fmtCurrency(monthlyCost, currency)}).`;
    }

    PF.save(STORAGE_KEY, { watts, hours, rate, currency });
  }

  presets.forEach(btn => {
    btn.addEventListener('click', () => {
      wattsEl.value = btn.getAttribute('data-watts');
      presets.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      calculate();
    });
  });

  [wattsEl, hoursEl, rateEl, currEl].forEach(el => {
    if (el) el.addEventListener('input', calculate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      wattsEl.value = defaults.watts;
      hoursEl.value = defaults.hours;
      rateEl.value = defaults.rate;
      currEl.value = defaults.currency;
      presets.forEach(b => b.classList.remove('active'));
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    wattsEl.value = saved.watts ?? defaults.watts;
    hoursEl.value = saved.hours ?? defaults.hours;
    rateEl.value = saved.rate ?? defaults.rate;
    currEl.value = saved.currency ?? defaults.currency;
  }
  calculate();
})();
