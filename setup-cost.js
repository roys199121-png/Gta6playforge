/* Tool 4: Complete Gaming Setup Cost Estimator */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_setup_cost';
  const currEl = document.getElementById('sc-currency');
  const fields = {
    system: document.getElementById('sc-system'),
    display: document.getElementById('sc-display'),
    controller: document.getElementById('sc-controller'),
    headset: document.getElementById('sc-headset'),
    accessories: document.getElementById('sc-accessories'),
    games: document.getElementById('sc-games'),
    extra: document.getElementById('sc-extra')
  };
  const resetBtn = document.getElementById('sc-reset');

  const currencyDefaults = {
    USD: { system: 500, display: 350, controller: 70, headset: 100, accessories: 120, games: 70, extra: 50 },
    INR: { system: 54990, display: 28000, controller: 6000, headset: 7500, accessories: 8000, games: 5000, extra: 3500 },
    EUR: { system: 549, display: 330, controller: 70, headset: 95, accessories: 110, games: 75, extra: 45 },
    GBP: { system: 479, display: 300, controller: 65, headset: 85, accessories: 100, games: 70, extra: 40 }
  };

  const tierBenchmarks = {
    USD: { entry: 950, mid: 1650, high: 2900 },
    INR: { entry: 82000, mid: 145000, high: 255000 },
    EUR: { entry: 900, mid: 1550, high: 2750 },
    GBP: { entry: 800, mid: 1380, high: 2450 }
  };

  function calculate() {
    const curr = currEl.value || 'USD';
    const vals = {};
    for (const [k, el] of Object.entries(fields)) {
      const n = PF.num(el.value, NaN);
      if (!Number.isFinite(n) || n < 0 || n > 100000000) {
        PF.showError('sc-error', 'All budget fields must be valid non-negative numbers.');
        return;
      }
      vals[k] = n;
    }
    PF.showError('sc-error', '');

    const total = Object.values(vals).reduce((a, b) => a + b, 0);
    const hardwareTotal = vals.system + vals.display;
    const peripheralsTotal = vals.controller + vals.headset + vals.accessories;
    const softwareExtra = vals.games + vals.extra;

    document.getElementById('res-total').textContent = PF.fmtCurrency(total, curr);
    document.getElementById('res-hw').textContent = PF.fmtCurrency(hardwareTotal, curr);
    document.getElementById('res-periph').textContent = PF.fmtCurrency(peripheralsTotal, curr);
    document.getElementById('res-soft').textContent = PF.fmtCurrency(softwareExtra, curr);

    const bench = tierBenchmarks[curr] || tierBenchmarks.USD;
    const tierEl = document.getElementById('sc-tier-note');
    if (total === 0) {
      tierEl.className = 'alert alert-info';
      tierEl.textContent = 'Enter your planned hardware and accessory prices to compare against typical setup tiers.';
    } else if (total <= bench.entry) {
      tierEl.className = 'alert alert-success';
      tierEl.textContent = `Value / Entry Tier: Below or near the ${PF.fmtCurrency(bench.entry, curr)} benchmark (ideal for a standard 1080p/1440p console or budget setup).`;
    } else if (total <= bench.mid) {
      tierEl.className = 'alert alert-info';
      tierEl.textContent = `Mid-Range Tier: Comparable to a ${PF.fmtCurrency(bench.mid, curr)} setup with a high-refresh monitor or 4K TV and quality audio.`;
    } else {
      tierEl.className = 'alert alert-warning';
      tierEl.textContent = `Enthusiast Tier: Exceeds the ${PF.fmtCurrency(bench.mid, curr)} mid-range tier (approaching or above the ${PF.fmtCurrency(bench.high, curr)} 4K flagship benchmark).`;
    }

    PF.save(STORAGE_KEY, { curr, vals });
  }

  currEl.addEventListener('change', () => {
    const d = currencyDefaults[currEl.value] || currencyDefaults.USD;
    Object.keys(fields).forEach(k => { fields[k].value = d[k]; });
    calculate();
  });

  Object.values(fields).forEach(el => el.addEventListener('input', calculate));

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const curr = currEl.value || 'USD';
      const d = currencyDefaults[curr] || currencyDefaults.USD;
      Object.keys(fields).forEach(k => { fields[k].value = d[k]; });
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved && saved.vals) {
    currEl.value = saved.curr || 'USD';
    Object.keys(fields).forEach(k => {
      if (saved.vals[k] !== undefined) fields[k].value = saved.vals[k];
    });
  }
  calculate();
})();
