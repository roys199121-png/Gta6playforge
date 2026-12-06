/* GTA6PlayForge.online — Core App & Utilities */
(function () {
  'use strict';

  const TOOLS_INDEX = [
    { name: 'Electricity Cost Calculator', url: '/tools/gta-6-electricity-cost-calculator/', cat: 'PC & Hardware', desc: 'Estimate daily, monthly, and yearly power costs for your gaming PC or console.' },
    { name: 'Update Storage Budget Calculator', url: '/tools/gta-6-update-storage-calculator/', cat: 'Storage Tools', desc: 'Plan SSD free space for future game updates and safety buffers.' },
    { name: 'Gameplay Recording Storage Calculator', url: '/tools/gameplay-recording-storage-calculator/', cat: 'Storage Tools', desc: 'Calculate GB needed for 1080p, 1440p, and 4K gameplay capture.' },
    { name: 'Complete Gaming Setup Cost Estimator', url: '/tools/gta-6-gaming-setup-cost-calculator/', cat: 'Gaming Setup', desc: 'Budget your console or PC, display, peripherals, and games in INR or USD.' },
    { name: 'TV Viewing Distance Calculator', url: '/tools/gaming-tv-viewing-distance-calculator/', cat: 'Gaming Setup', desc: 'Find the optimal seating distance for 1080p, 1440p, and 4K gaming TVs.' },
    { name: 'HDR Calibration Assistant', url: '/tools/gaming-hdr-calibration-assistant/', cat: 'PC & Hardware', desc: 'Browser-based black level, contrast, gradient, and color test patterns.' },
    { name: 'Resolution Compatibility Checker', url: '/tools/gta-6-resolution-compatibility-checker/', cat: 'PC & Hardware', desc: 'Calculate aspect ratio, PPI, megapixels, and bandwidth requirements.' },
    { name: 'Controller Deadzone Tester', url: '/tools/controller-deadzone-tester/', cat: 'PC & Hardware', desc: 'Test analog stick drift, deadzones, triggers, and buttons via Gamepad API.' },
    { name: 'Headset Setup Checker', url: '/tools/gaming-headset-compatibility-checker/', cat: 'Gaming Setup', desc: 'Check USB, 3.5mm, and wireless headset setup steps and mic fixes.' },
    { name: 'Monthly Internet Data Calculator', url: '/tools/gta-6-monthly-internet-data-calculator/', cat: 'Gaming Utilities', desc: 'Separate online play, downloads, and streaming against your monthly data cap.' },
    { name: 'Controller Battery Planner', url: '/tools/controller-battery-life-calculator/', cat: 'Gaming Utilities', desc: 'Estimate remaining wireless controller playtime and charging schedules.' },
    { name: 'Gaming Desk Space Planner', url: '/tools/gaming-desk-space-planner/', cat: 'Gaming Setup', desc: 'Visualize monitor, console, keyboard, and speakers on a top-down desk canvas.' },
    { name: 'Storage Cleanup Priority Checker', url: '/tools/gaming-storage-cleanup-calculator/', cat: 'Storage Tools', desc: 'Find the best combination of games to uninstall to hit your SSD space goal.' },
    { name: 'Gaming Session Break Planner', url: '/tools/gaming-session-break-planner/', cat: 'Gaming Utilities', desc: 'Schedule healthy gaming blocks with live browser-based break reminders.' },
    { name: 'Video Upload Time & Size Calculator', url: '/tools/gameplay-video-upload-calculator/', cat: 'Gaming Utilities', desc: 'Estimate gameplay video file sizes and upload times for YouTube creators.' }
  ];

  window.PF = {
    tools: TOOLS_INDEX,
    num(val, fallback = 0) {
      const n = parseFloat(val);
      return Number.isFinite(n) ? n : fallback;
    },
    clamp(val, min, max) {
      return Math.min(Math.max(val, min), max);
    },
    save(key, data) {
      try {
        localStorage.setItem('pf_' + key, JSON.stringify(data));
      } catch (e) { /* ignore storage quota errors */ }
    },
    load(key, fallback = null) {
      try {
        const raw = localStorage.getItem('pf_' + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    clear(key) {
      try { localStorage.removeItem('pf_' + key); } catch (e) {}
    },
    fmtNum(n, decimals = 2) {
      if (!Number.isFinite(n)) return '0';
      return n.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    },
    fmtCurrency(n, code = 'USD') {
      const symbols = { USD: '$', INR: '₹', EUR: '€', GBP: '£' };
      const sym = symbols[code] || '$';
      const locale = code === 'INR' ? 'en-IN' : 'en-US';
      const val = Number.isFinite(n) ? n : 0;
      return sym + val.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    showError(containerId, msg) {
      const el = document.getElementById(containerId);
      if (!el) return;
      if (!msg) {
        el.innerHTML = '';
        el.style.display = 'none';
      } else {
        el.style.display = 'block';
        el.innerHTML = `<div class="alert alert-danger" role="alert">${msg}</div>`;
      }
    }
  };

  // Mobile Menu Toggle
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Search Modal
  const searchOpen = document.getElementById('search-open-btn');
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('global-search-input');
  const searchResults = document.getElementById('global-search-results');
  const searchClose = document.getElementById('search-close-btn');

  function renderSearch(query) {
    if (!searchResults) return;
    const q = (query || '').trim().toLowerCase();
    const matches = q
      ? TOOLS_INDEX.filter(t =>
          t.name.toLowerCase().includes(q) ||
          t.cat.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q))
      : TOOLS_INDEX;

    if (!matches.length) {
      searchResults.innerHTML = '<p style="padding:14px;color:#94A3B8;margin:0;">No matching tools found. Try keywords like storage, controller, TV, or upload.</p>';
      return;
    }

    searchResults.innerHTML = matches.map(t => `
      <a class="search-item" href="${t.url}">
        <div>
          <strong>${t.name}</strong>
          <small>${t.desc}</small>
        </div>
        <span class="search-cat">${t.cat}</span>
      </a>
    `).join('');
  }

  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.add('open');
    renderSearch('');
    if (searchInput) {
      searchInput.value = '';
      setTimeout(() => searchInput.focus(), 40);
    }
  }

  function closeSearch() {
    if (searchModal) searchModal.classList.remove('open');
  }

  if (searchOpen) searchOpen.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', (e) => renderSearch(e.target.value));
  }
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape' && searchModal && searchModal.classList.contains('open')) {
      closeSearch();
    }
  });

  // Cookie Consent Banner
  const banner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('cookie-accept');
  const essentialBtn = document.getElementById('cookie-essential');
  if (banner && !PF.load('cookie_consent')) {
    banner.classList.add('show');
  }
  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      PF.save('cookie_consent', { level: 'all', ts: Date.now() });
      banner.classList.remove('show');
    });
  }
  if (essentialBtn) {
    essentialBtn.addEventListener('click', () => {
      PF.save('cookie_consent', { level: 'essential', ts: Date.now() });
      banner.classList.remove('show');
    });
  }
})();
