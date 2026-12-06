/* Tool 13: Storage Cleanup Priority Checker */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_storage_cleanup';
  const curFreeEl = document.getElementById('sc-cur-free');
  const targetFreeEl = document.getElementById('sc-target-free');
  const nameEl = document.getElementById('sc-game-name');
  const sizeEl = document.getElementById('sc-game-size');
  const prioEl = document.getElementById('sc-game-prio');
  const addBtn = document.getElementById('sc-add-btn');
  const listEl = document.getElementById('sc-game-list');
  const outEl = document.getElementById('sc-recommendations');
  const resetBtn = document.getElementById('sc-reset');

  const defaultGames = [
    { name: 'Open-World RPG A', size: 115, prio: 1 },
    { name: 'Competitive Shooter B', size: 85, prio: 2 },
    { name: 'Racing Sim C', size: 62, prio: 1 },
    { name: 'Co-op Survival D', size: 48, prio: 3 },
    { name: 'Action Adventure E', size: 70, prio: 2 }
  ];

  let games = JSON.parse(JSON.stringify(defaultGames));

  function prioLabel(p) {
    return p === 1 ? 'Low (Safe to remove)' : p === 2 ? 'Medium' : 'High (Prefer to keep)';
  }

  // Find optimal subset to free >= needed GB minimizing total priority penalty, then excess GB
  function optimizeCleanup(items, neededGB, maxPrioAllowed) {
    const candidates = items.filter(g => g.prio <= maxPrioAllowed && g.size > 0);
    const totalPossible = candidates.reduce((s, g) => s + g.size, 0);
    if (totalPossible < neededGB) return null;

    let best = null;
    const n = candidates.length;
    // Cap exact search at 20 items; fallback to greedy beyond 20
    if (n <= 20) {
      const limit = 1 << n;
      for (let mask = 1; mask < limit; mask++) {
        let sumSize = 0;
        let sumPrio = 0;
        let count = 0;
        for (let i = 0; i < n; i++) {
          if (mask & (1 << i)) {
            sumSize += candidates[i].size;
            sumPrio += candidates[i].prio * 10;
            count++;
          }
        }
        if (sumSize >= neededGB) {
          const score = sumPrio * 1000 + count * 50 + (sumSize - neededGB);
          if (!best || score < best.score) {
            best = { mask, sumSize, score };
          }
        }
      }
      if (!best) return null;
      const chosen = [];
      for (let i = 0; i < n; i++) {
        if (best.mask & (1 << i)) chosen.push(candidates[i]);
      }
      return { chosen, freed: best.sumSize };
    } else {
      const sorted = [...candidates].sort((a, b) => (a.prio - b.prio) || (b.size - a.size));
      const chosen = [];
      let freed = 0;
      for (const g of sorted) {
        if (freed >= neededGB) break;
        chosen.push(g);
        freed += g.size;
      }
      return freed >= neededGB ? { chosen, freed } : null;
    }
  }

  function render() {
    const curFree = PF.num(curFreeEl.value, NaN);
    const targetFree = PF.num(targetFreeEl.value, NaN);
    if (!Number.isFinite(curFree) || curFree < 0 || !Number.isFinite(targetFree) || targetFree < 0) {
      PF.showError('sc-clean-error', 'Free storage values must be non-negative numbers.');
      return;
    }
    PF.showError('sc-clean-error', '');

    listEl.innerHTML = games.length
      ? games.map((g, i) => `
        <tr>
          <td>${g.name}</td>
          <td>${PF.fmtNum(g.size, 1)} GB</td>
          <td>${prioLabel(g.prio)}</td>
          <td><button type="button" class="preset-btn" data-remove="${i}">Remove</button></td>
        </tr>
      `).join('')
      : '<tr><td colspan="4" style="color:#94A3B8;">No games added yet. Add installed games above.</td></tr>';

    listEl.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        games.splice(parseInt(btn.getAttribute('data-remove'), 10), 1);
        render();
      });
    });

    const needed = Math.max(0, targetFree - curFree);
    document.getElementById('res-needed').textContent = PF.fmtNum(needed, 1) + ' GB';
    document.getElementById('res-total-lib').textContent = PF.fmtNum(games.reduce((s, g) => s + g.size, 0), 1) + ' GB';

    if (needed === 0) {
      outEl.innerHTML = '<div class="alert alert-success">You already meet your desired free storage goal! No uninstalls needed.</div>';
    } else {
      const lowOnly = optimizeCleanup(games, needed, 1);
      const lowMed = optimizeCleanup(games, needed, 2);
      const anyPrio = optimizeCleanup(games, needed, 3);

      let html = '';
      if (lowOnly) {
        html += `<div class="alert alert-success"><strong>Scenario 1 (Low-Priority Only):</strong> Uninstall <strong>${lowOnly.chosen.map(g => g.name).join(', ')}</strong> to free <strong>${PF.fmtNum(lowOnly.freed, 1)} GB</strong> (resulting free space: ${PF.fmtNum(curFree + lowOnly.freed, 1)} GB).</div>`;
      }
      if (lowMed && (!lowOnly || lowMed.chosen.length < lowOnly.chosen.length)) {
        html += `<div class="alert alert-info"><strong>Scenario 2 (Low + Medium Priority):</strong> Uninstall <strong>${lowMed.chosen.map(g => g.name).join(', ')}</strong> to free <strong>${PF.fmtNum(lowMed.freed, 1)} GB</strong>.</div>`;
      }
      if (!lowOnly && !lowMed && anyPrio) {
        html += `<div class="alert alert-warning"><strong>Scenario (Includes High-Priority):</strong> Uninstall <strong>${anyPrio.chosen.map(g => g.name).join(', ')}</strong> to free <strong>${PF.fmtNum(anyPrio.freed, 1)} GB</strong>.</div>`;
      }
      if (!anyPrio) {
        html = `<div class="alert alert-danger">Not enough tracked games (${PF.fmtNum(games.reduce((s, g) => s + g.size, 0), 1)} GB total) to free ${PF.fmtNum(needed, 1)} GB. Add more titles or lower your target.</div>`;
      }
      outEl.innerHTML = html;
    }

    PF.save(STORAGE_KEY, { curFree, targetFree, games });
  }

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const name = (nameEl.value || '').trim();
      const size = PF.num(sizeEl.value, NaN);
      const prio = parseInt(prioEl.value, 10) || 1;
      if (!name) {
        PF.showError('sc-clean-error', 'Enter a game title before adding.');
        return;
      }
      if (!Number.isFinite(size) || size <= 0 || size > 2000) {
        PF.showError('sc-clean-error', 'Enter a valid game size between 0.1 and 2,000 GB.');
        return;
      }
      games.push({ name, size, prio });
      nameEl.value = '';
      sizeEl.value = '';
      render();
    });
  }

  [curFreeEl, targetFreeEl].forEach(el => {
    if (el) el.addEventListener('input', render);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      curFreeEl.value = 80;
      targetFreeEl.value = 220;
      games = JSON.parse(JSON.stringify(defaultGames));
      PF.clear(STORAGE_KEY);
      render();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    if (saved.curFree !== undefined) curFreeEl.value = saved.curFree;
    if (saved.targetFree !== undefined) targetFreeEl.value = saved.targetFree;
    if (Array.isArray(saved.games)) games = saved.games;
  }
  render();
})();
