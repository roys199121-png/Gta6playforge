/* Tool 12: Gaming Desk Space Planner */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_desk_planner';
  const ids = [
    'dp-unit', 'dp-desk-w', 'dp-desk-d',
    'dp-mon-w', 'dp-mon-d',
    'dp-con-w', 'dp-con-d',
    'dp-kb-w', 'dp-kb-d',
    'dp-spk-w', 'dp-spk-d',
    'dp-acc-w', 'dp-acc-d'
  ];
  const els = {};
  ids.forEach(id => { els[id] = document.getElementById(id); });
  const canvas = document.getElementById('dp-canvas');
  const resetBtn = document.getElementById('dp-reset');

  const defaults = {
    'dp-unit': 'cm',
    'dp-desk-w': 140, 'dp-desk-d': 70,
    'dp-mon-w': 62, 'dp-mon-d': 22,
    'dp-con-w': 26, 'dp-con-d': 36,
    'dp-kb-w': 75, 'dp-kb-d': 32,
    'dp-spk-w': 24, 'dp-spk-d': 16,
    'dp-acc-w': 18, 'dp-acc-d': 18
  };

  function drawDesk(dw, dd, items, unit) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#090B12';
    ctx.fillRect(0, 0, cw, ch);

    const pad = 28;
    const scale = Math.min((cw - pad * 2) / dw, (ch - pad * 2) / dd);
    const rx = (cw - dw * scale) / 2;
    const ry = (ch - dd * scale) / 2;

    // Desk surface
    ctx.fillStyle = '#151A2B';
    ctx.fillRect(rx, ry, dw * scale, dd * scale);
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx, ry, dw * scale, dd * scale);
    ctx.lineWidth = 1;

    // Place items sensibly top-down
    const rects = [
      { name: 'Monitor', w: items.monW, d: items.monD, x: rx + (dw * scale - items.monW * scale) / 2, y: ry + 6, color: 'rgba(0, 229, 255, 0.25)', stroke: '#00E5FF' },
      { name: 'KB + Mouse', w: items.kbW, d: items.kbD, x: rx + (dw * scale - items.kbW * scale) / 2, y: ry + dd * scale - items.kbD * scale - 6, color: 'rgba(168, 85, 247, 0.28)', stroke: '#A855F7' },
      { name: 'Console/PC', w: items.conW, d: items.conD, x: rx + dw * scale - items.conW * scale - 6, y: ry + 6, color: 'rgba(255, 77, 157, 0.25)', stroke: '#FF4D9D' },
      { name: 'Speakers', w: items.spkW, d: items.spkD, x: rx + 6, y: ry + 6, color: 'rgba(34, 197, 94, 0.22)', stroke: '#22C55E' },
      { name: 'Accessory', w: items.accW, d: items.accD, x: rx + 6, y: ry + dd * scale - items.accD * scale - 6, color: 'rgba(245, 158, 11, 0.22)', stroke: '#F59E0B' }
    ];

    rects.forEach(it => {
      const iw = it.w * scale;
      const ih = it.d * scale;
      if (iw <= 0 || ih <= 0) return;
      ctx.fillStyle = it.color;
      ctx.fillRect(it.x, it.y, iw, ih);
      ctx.strokeStyle = it.stroke;
      ctx.strokeRect(it.x, it.y, iw, ih);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(it.name, it.x + 4, it.y + Math.min(16, ih / 2 + 4));
    });

    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`Desk: ${dw} × ${dd} ${unit}`, rx, ry - 8);
  }

  function calculate() {
    const unit = els['dp-unit'].value || 'cm';
    const dw = PF.num(els['dp-desk-w'].value, NaN);
    const dd = PF.num(els['dp-desk-d'].value, NaN);
    const items = {
      monW: PF.num(els['dp-mon-w'].value, 0), monD: PF.num(els['dp-mon-d'].value, 0),
      conW: PF.num(els['dp-con-w'].value, 0), conD: PF.num(els['dp-con-d'].value, 0),
      kbW: PF.num(els['dp-kb-w'].value, 0), kbD: PF.num(els['dp-kb-d'].value, 0),
      spkW: PF.num(els['dp-spk-w'].value, 0), spkD: PF.num(els['dp-spk-d'].value, 0),
      accW: PF.num(els['dp-acc-w'].value, 0), accD: PF.num(els['dp-acc-d'].value, 0)
    };

    if (!Number.isFinite(dw) || dw <= 0 || !Number.isFinite(dd) || dd <= 0) {
      PF.showError('dp-error', 'Desk width and depth must be positive numbers.');
      return;
    }
    if (Object.values(items).some(v => !Number.isFinite(v) || v < 0)) {
      PF.showError('dp-error', 'Equipment dimensions cannot be negative.');
      return;
    }
    PF.showError('dp-error', '');

    const deskArea = dw * dd;
    const usedArea =
      items.monW * items.monD +
      items.conW * items.conD +
      items.kbW * items.kbD +
      items.spkW * items.spkD +
      items.accW * items.accD;

    const freeArea = deskArea - usedArea;
    const freePct = deskArea > 0 ? (freeArea / deskArea) * 100 : 0;
    const unitSq = unit === 'in' ? 'sq in' : 'cm²';

    document.getElementById('res-desk-area').textContent = `${PF.fmtNum(deskArea, 0)} ${unitSq}`;
    document.getElementById('res-used-area').textContent = `${PF.fmtNum(usedArea, 0)} ${unitSq}`;
    document.getElementById('res-free-area').textContent = `${PF.fmtNum(freeArea, 0)} ${unitSq}`;
    document.getElementById('res-free-pct').textContent = `${PF.fmtNum(freePct, 1)}%`;

    const widthOverlap = (items.spkW + items.monW + items.conW) > dw;
    const depthTight = (items.monD + items.kbD) > dd;
    const noteEl = document.getElementById('dp-note');

    if (freeArea < 0 || widthOverlap || depthTight) {
      noteEl.className = 'alert alert-warning';
      noteEl.textContent = 'Tight fit or overlap detected: Your gear footprints exceed desk width or depth in one or more zones. Consider a wider desk, monitor arm, or vertical console stand.';
    } else {
      noteEl.className = 'alert alert-success';
      noteEl.textContent = `Comfortable layout: ${PF.fmtNum(freePct, 1)}% of your desk surface remains open for mouse sweep and wrist comfort.`;
    }

    drawDesk(dw, dd, items, unit);

    const state = {};
    ids.forEach(id => { state[id] = els[id].value; });
    PF.save(STORAGE_KEY, state);
  }

  ids.forEach(id => {
    if (els[id]) els[id].addEventListener('input', calculate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      ids.forEach(id => { els[id].value = defaults[id]; });
      PF.clear(STORAGE_KEY);
      calculate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    ids.forEach(id => { if (saved[id] !== undefined) els[id].value = saved[id]; });
  }
  calculate();
})();
