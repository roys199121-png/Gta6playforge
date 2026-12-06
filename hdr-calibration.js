/* Tool 6: HDR Calibration Assistant */
(function () {
  'use strict';
  const canvas = document.getElementById('hdr-canvas');
  const stage = document.getElementById('hdr-stage');
  const fsBtn = document.getElementById('hdr-fullscreen');
  const patBtns = document.querySelectorAll('[data-pattern]');
  const guideEl = document.getElementById('hdr-guide');

  const guides = {
    black: 'Black Level Pattern: In a dim room, adjust your display Brightness / Black Level so box 0% stays pure black while boxes 2% and 4% remain barely distinguishable from the background.',
    white: 'Peak Brightness Pattern: Adjust Contrast or Peak Brightness so the 96% and 98% squares remain distinct from the 100% white background without clipping into a single flat white block.',
    contrast: 'Contrast & Checkerboard Pattern: Look for sharp transitions between black and white squares without blooming, haloing, or gray washout.',
    gradient: 'Gradient Banding Pattern: Inspect the smooth horizontal ramps from 0% to 100%. Visible vertical steps indicate 8-bit banding or aggressive color compression.',
    color: 'Color Saturation Pattern: Verify that primary (Red, Green, Blue) and secondary (Cyan, Magenta, Yellow) patches appear vivid without neon oversaturation or crushed dark tones.'
  };

  let currentPattern = 'black';

  function drawPattern(type) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (type === 'black') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
      const steps = [0, 1, 2, 3, 4, 6, 8, 12, 16];
      const boxW = Math.floor((w - 80) / steps.length);
      steps.forEach((pct, i) => {
        const v = Math.round((pct / 100) * 255);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(40 + i * boxW + 6, 70, boxW - 12, h - 140);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '13px monospace';
        ctx.fillText(pct + '%', 40 + i * boxW + 14, h - 42);
      });
    } else if (type === 'white') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      const steps = [84, 88, 92, 94, 96, 98, 99, 100];
      const boxW = Math.floor((w - 80) / steps.length);
      steps.forEach((pct, i) => {
        const v = Math.round((pct / 100) * 255);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(40 + i * boxW + 6, 70, boxW - 12, h - 140);
        ctx.fillStyle = '#334155';
        ctx.font = '13px monospace';
        ctx.fillText(pct + '%', 40 + i * boxW + 12, h - 42);
      });
    } else if (type === 'contrast') {
      const cols = 12;
      const rows = 6;
      const cw = w / cols;
      const ch = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#000000' : '#FFFFFF';
          ctx.fillRect(c * cw, r * ch, cw, ch);
        }
      }
      const grad = ctx.createLinearGradient(40, 0, w - 40, 0);
      grad.addColorStop(0, '#000000');
      grad.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = grad;
      ctx.fillRect(40, h / 2 - 28, w - 80, 56);
      ctx.strokeStyle = '#00E5FF';
      ctx.strokeRect(40, h / 2 - 28, w - 80, 56);
    } else if (type === 'gradient') {
      const bars = [
        ['#000000', '#FFFFFF'],
        ['#000000', '#FF0000'],
        ['#000000', '#00FF00'],
        ['#000000', '#0000FF']
      ];
      const bh = h / bars.length;
      bars.forEach((pair, i) => {
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, pair[0]);
        g.addColorStop(1, pair[1]);
        ctx.fillStyle = g;
        ctx.fillRect(0, i * bh, w, bh - 4);
      });
    } else if (type === 'color') {
      ctx.fillStyle = '#111522';
      ctx.fillRect(0, 0, w, h);
      const colors = [
        { name: 'Red', hex: '#FF2A2A' },
        { name: 'Green', hex: '#10E84B' },
        { name: 'Blue', hex: '#2563EB' },
        { name: 'Cyan', hex: '#00E5FF' },
        { name: 'Magenta', hex: '#FF4D9D' },
        { name: 'Yellow', hex: '#FACC15' }
      ];
      const cw = (w - 80) / colors.length;
      colors.forEach((c, i) => {
        ctx.fillStyle = c.hex;
        ctx.fillRect(40 + i * cw + 6, 48, cw - 12, h - 110);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillText(c.name, 40 + i * cw + 14, h - 34);
      });
    }

    if (guideEl) guideEl.textContent = guides[type] || '';
  }

  patBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentPattern = btn.getAttribute('data-pattern');
      patBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      drawPattern(currentPattern);
    });
  });

  if (fsBtn && stage) {
    fsBtn.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) {
          await stage.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch (e) {
        if (guideEl) {
          guideEl.textContent = 'Fullscreen mode was blocked by your browser. You can still inspect the pattern directly on this page or press F11.';
        }
      }
    });
  }

  drawPattern(currentPattern);
})();
