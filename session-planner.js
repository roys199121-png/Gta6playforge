/* Tool 14: Gaming Session Break Planner */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_session_planner';
  const totalEl = document.getElementById('sp-total-min');
  const intervalEl = document.getElementById('sp-interval');
  const breakEl = document.getElementById('sp-break');
  const startEl = document.getElementById('sp-start');
  const scheduleBody = document.getElementById('sp-schedule-body');
  const timerDisplay = document.getElementById('sp-timer');
  const timerState = document.getElementById('sp-timer-state');
  const startTimerBtn = document.getElementById('sp-timer-start');
  const pauseTimerBtn = document.getElementById('sp-timer-pause');
  const resetBtn = document.getElementById('sp-reset');

  let countdownSec = 45 * 60;
  let timerId = null;

  function fmtTime(minsFromMidnight) {
    const m = ((minsFromMidnight % 1440) + 1440) % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function buildSchedule() {
    const total = PF.num(totalEl.value, NaN);
    const interval = PF.num(intervalEl.value, NaN);
    const brk = PF.num(breakEl.value, NaN);
    const [sh, sm] = (startEl.value || '20:00').split(':').map(Number);

    if (!Number.isFinite(total) || total < 15 || total > 960) {
      PF.showError('sp-error', 'Available gaming time must be between 15 and 960 minutes.');
      return;
    }
    if (!Number.isFinite(interval) || interval < 15 || interval > 240) {
      PF.showError('sp-error', 'Break interval must be between 15 and 240 minutes.');
      return;
    }
    if (!Number.isFinite(brk) || brk < 1 || brk > 60) {
      PF.showError('sp-error', 'Break duration must be between 1 and 60 minutes.');
      return;
    }
    PF.showError('sp-error', '');

    let cursor = (sh || 0) * 60 + (sm || 0);
    let rem = total;
    let block = 1;
    let playTotal = 0;
    let breakTotal = 0;
    const rows = [];

    while (rem > 0) {
      const playMin = Math.min(interval, rem);
      rows.push({
        type: 'Play Block ' + block,
        start: fmtTime(cursor),
        end: fmtTime(cursor + playMin),
        dur: playMin + ' min',
        tip: 'Focus & enjoy'
      });
      cursor += playMin;
      rem -= playMin;
      playTotal += playMin;

      if (rem > brk) {
        rows.push({
          type: 'Break ' + block,
          start: fmtTime(cursor),
          end: fmtTime(cursor + brk),
          dur: brk + ' min',
          tip: 'Stand up, hydrate, 20-20-20 eye rest'
        });
        cursor += brk;
        rem -= brk;
        breakTotal += brk;
      }
      block++;
    }

    scheduleBody.innerHTML = rows.map(r => `
      <tr>
        <td><strong>${r.type}</strong></td>
        <td>${r.start} – ${r.end}</td>
        <td>${r.dur}</td>
        <td>${r.tip}</td>
      </tr>
    `).join('');

    document.getElementById('res-play-time').textContent = playTotal + ' min';
    document.getElementById('res-break-time').textContent = breakTotal + ' min';

    if (!timerId) {
      countdownSec = interval * 60;
      updateTimerDisplay();
    }

    PF.save(STORAGE_KEY, { total, interval, brk, start: startEl.value });
  }

  function updateTimerDisplay() {
    const m = Math.floor(countdownSec / 60);
    const s = countdownSec % 60;
    if (timerDisplay) {
      timerDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
  }

  if (startTimerBtn) {
    startTimerBtn.addEventListener('click', () => {
      if (timerId) return;
      timerState.className = 'alert alert-info';
      timerState.textContent = 'Break timer running while this tab stays open.';
      timerId = setInterval(() => {
        if (countdownSec > 0) {
          countdownSec--;
          updateTimerDisplay();
        } else {
          clearInterval(timerId);
          timerId = null;
          timerState.className = 'alert alert-warning';
          timerState.textContent = 'Break time! Step away from the screen, stretch, and rest your eyes.';
        }
      }, 1000);
    });
  }

  if (pauseTimerBtn) {
    pauseTimerBtn.addEventListener('click', () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        timerState.className = 'alert alert-info';
        timerState.textContent = 'Timer paused.';
      }
    });
  }

  [totalEl, intervalEl, breakEl, startEl].forEach(el => {
    if (el) el.addEventListener('input', buildSchedule);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
      totalEl.value = 180;
      intervalEl.value = 50;
      breakEl.value = 10;
      startEl.value = '20:00';
      PF.clear(STORAGE_KEY);
      buildSchedule();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    totalEl.value = saved.total ?? 180;
    intervalEl.value = saved.interval ?? 50;
    breakEl.value = saved.brk ?? 10;
    startEl.value = saved.start ?? '20:00';
  }
  buildSchedule();
})();
