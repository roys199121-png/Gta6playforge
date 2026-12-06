/* Tool 9: Headset Setup Checker */
(function () {
  'use strict';
  const STORAGE_KEY = 'tool_headset';
  const connEl = document.getElementById('hs-conn');
  const platEl = document.getElementById('hs-plat');
  const micEl = document.getElementById('hs-mic');
  const outEl = document.getElementById('hs-results');
  const resetBtn = document.getElementById('hs-reset');

  function evaluate() {
    const conn = connEl.value;
    const plat = platEl.value;
    const mic = micEl.value;

    const checks = [];
    const tips = [];
    let statusClass = 'alert-success';
    let headline = 'Direct setup supported with standard configuration.';

    if (conn === 'bluetooth' && (plat === 'ps5' || plat === 'xbox')) {
      statusClass = 'alert-warning';
      headline = 'Native Bluetooth audio is generally not supported directly on this console.';
      tips.push('Use a dedicated 2.4 GHz USB wireless dongle designed for your console, or plug into the controller via a 3.5mm cable.');
    } else if (conn === 'usb' && plat === 'xbox') {
      statusClass = 'alert-warning';
      headline = 'Standard generic USB audio headsets often do not work over USB on Xbox.';
      tips.push('Verify the headset carries official "Designed for Xbox" USB/wireless certification, or connect via the controller 3.5mm jack.');
    } else if (conn === '35mm') {
      checks.push('3.5mm TRRS (CTIA standard) plug seated firmly into controller or PC combo jack.');
      if (plat === 'pc') {
        tips.push('If your PC has separate green (audio) and pink (mic) ports, use a 3.5mm Y-splitter cable.');
      }
    } else if (conn === 'usb') {
      checks.push('USB audio device selected as both Default Output and Default Input in system sound settings.');
    } else if (conn === 'wireless-dongle') {
      checks.push('2.4 GHz USB transceiver plugged into a direct port (avoid unpowered hubs) with clear line-of-sight.');
    }

    if (mic === 'none') {
      checks.push('No headset mic selected: voice chat requires an external USB/XLR microphone or controller built-in mic (if available).');
    } else {
      checks.push('Physical mute switch/flip-to-mute boom is unmuted and mic input gain is set above 50%.');
      checks.push('In-game voice chat output/input device matches your system audio setting.');
    }

    checks.push('Audio format set to Stereo/Headphones or platform spatial audio (Windows Sonic, Dolby Atmos, or Tempest 3D) as preferred.');

    outEl.innerHTML = `
      <div class="alert ${statusClass}"><strong>Setup Assessment:</strong> ${headline}</div>
      <h3 style="margin:14px 0 8px;font-size:1rem;color:#00E5FF;">Compatibility &amp; Audio Output Checklist</h3>
      <ul style="margin:0;padding-left:20px;color:#CBD5E1;">
        ${checks.map(c => `<li style="margin-bottom:6px;"><label style="display:inline-flex;align-items:flex-start;gap:8px;font-weight:400;cursor:pointer;"><input type="checkbox" style="width:auto;margin-top:4px;"> <span>${c}</span></label></li>`).join('')}
      </ul>
      ${tips.length ? `<div class="alert alert-info" style="margin-top:12px;"><strong>Troubleshooting Tip:</strong> ${tips.join(' ')}</div>` : ''}
    `;

    PF.save(STORAGE_KEY, { conn, plat, mic });
  }

  [connEl, platEl, micEl].forEach(el => {
    if (el) el.addEventListener('change', evaluate);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      connEl.value = '35mm';
      platEl.value = 'ps5';
      micEl.value = 'boom';
      PF.clear(STORAGE_KEY);
      evaluate();
    });
  }

  const saved = PF.load(STORAGE_KEY);
  if (saved) {
    connEl.value = saved.conn || '35mm';
    platEl.value = saved.plat || 'ps5';
    micEl.value = saved.mic || 'boom';
  }
  evaluate();
})();
