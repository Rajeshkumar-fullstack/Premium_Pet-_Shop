/**
 * PAW HAVEN - RTL / LTR Direction Manager
 * File: assets/js/rtl.js
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'pawhaven_direction';
  const DIR_LTR = 'ltr';
  const DIR_RTL = 'rtl';

  function getPreferredDirection() {
    return localStorage.getItem(STORAGE_KEY) || DIR_LTR;
  }

  function applyDirection(direction) {
    document.documentElement.setAttribute('dir', direction);
    localStorage.setItem(STORAGE_KEY, direction);
    updateRTLToggleButtons(direction);
  }

  function updateRTLToggleButtons(direction) {
    const buttons = document.querySelectorAll('.rtl-toggle-btn');
    buttons.forEach(btn => {
      const textSpan = btn.querySelector('.rtl-badge') || btn.querySelector('.rtl-text');
      const isRTL = direction === DIR_RTL;
      const label = isRTL ? 'LTR' : 'RTL';
      
      if (textSpan) {
        textSpan.textContent = label;
      } else {
        btn.innerHTML = `<span class="rtl-badge fw-bold">${label}</span>`;
      }
      
      btn.setAttribute('title', isRTL ? 'Switch to Left-to-Right (LTR)' : 'Switch to Right-to-Left (RTL)');
      btn.setAttribute('aria-label', isRTL ? 'Switch to Left-to-Right' : 'Switch to Right-to-Left');
    });
  }

  // Apply direction immediately before render
  const initialDir = getPreferredDirection();
  document.documentElement.setAttribute('dir', initialDir);

  document.addEventListener('DOMContentLoaded', function () {
    applyDirection(getPreferredDirection());

    document.addEventListener('click', function (e) {
      const toggleBtn = e.target.closest('.rtl-toggle-btn');
      if (toggleBtn) {
        e.preventDefault();
        const activeDir = document.documentElement.getAttribute('dir') || DIR_LTR;
        const newDir = activeDir === DIR_RTL ? DIR_LTR : DIR_RTL;
        applyDirection(newDir);
      }
    });
  });

  window.PawHavenRTL = {
    getDirection: getPreferredDirection,
    setDirection: applyDirection
  };
})();
