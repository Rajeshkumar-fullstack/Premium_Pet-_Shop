/**
 * PAW HAVEN - Theme Manager (Dark / Light Mode)
 * File: assets/js/theme.js
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'pawhaven_theme';
  const THEME_DARK = 'dark';
  const THEME_LIGHT = 'light';

  // Get current stored theme or system preference
  function getPreferredTheme() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return stored;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? THEME_DARK : THEME_LIGHT;
  }

  // Apply theme to HTML tag and sync UI
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    updateThemeToggleIcons(theme);
    updateLogos(theme);
  }

  // Update theme toggle icons across all pages
  function updateThemeToggleIcons(theme) {
    const toggles = document.querySelectorAll('.theme-toggle-btn');
    toggles.forEach(btn => {
      const icon = btn.querySelector('i');
      if (icon) {
        if (theme === THEME_DARK) {
          icon.className = 'bi bi-sun-fill text-warning';
          btn.setAttribute('title', 'Switch to Light Mode');
          btn.setAttribute('aria-label', 'Switch to Light Mode');
        } else {
          icon.className = 'bi bi-moon-stars-fill';
          btn.setAttribute('title', 'Switch to Dark Mode');
          btn.setAttribute('aria-label', 'Switch to Dark Mode');
        }
      }
    });
  }

  // Update logo images for dark mode if applicable
  function updateLogos(theme) {
    const brandLogos = document.querySelectorAll('.navbar-brand-logo:not([data-static-logo])');
    brandLogos.forEach(img => {
      const currentSrc = img.getAttribute('src');
      if (!currentSrc) return;
      if (theme === THEME_DARK) {
        if (currentSrc.includes('logo.svg')) {
          img.setAttribute('src', currentSrc.replace('logo.svg', 'logo-white.svg'));
        }
      } else {
        if (currentSrc.includes('logo-white.svg')) {
          img.setAttribute('src', currentSrc.replace('logo-white.svg', 'logo.svg'));
        }
      }
    });
  }

  // Apply theme immediately before render to avoid flash of light theme
  const initialTheme = getPreferredTheme();
  document.documentElement.setAttribute('data-bs-theme', initialTheme);

  // Initialize theme on DOM ready
  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(getPreferredTheme());

    // Bind click events on all theme toggle buttons
    document.addEventListener('click', function (e) {
      const toggleBtn = e.target.closest('.theme-toggle-btn');
      if (toggleBtn) {
        e.preventDefault();
        const activeTheme = document.documentElement.getAttribute('data-bs-theme') || THEME_LIGHT;
        const newTheme = activeTheme === THEME_DARK ? THEME_LIGHT : THEME_DARK;
        applyTheme(newTheme);
      }
    });
  });

  // Export for global access if needed
  window.PawHavenTheme = {
    getTheme: getPreferredTheme,
    setTheme: applyTheme
  };
})();
