/**
 * PAW HAVEN - Admin Dashboard JavaScript & Chart.js Integration
 * File: assets/js/dashboard.js
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Sidebar Toggle & Mobile Backdrop
  // --------------------------------------------------------------------------
  function initSidebar() {
    const sidebarToggleBtn = document.getElementById('adminSidebarToggle');
    const sidebar = document.querySelector('.admin-sidebar');
    let backdrop = document.querySelector('.sidebar-backdrop');

    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'sidebar-backdrop';
      document.body.appendChild(backdrop);
    }

    if (sidebarToggleBtn && sidebar) {
      sidebarToggleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (window.innerWidth < 992) {
          sidebar.classList.toggle('show');
          backdrop.classList.toggle('show');
        } else {
          sidebar.classList.toggle('collapsed');
        }
      });

      backdrop.addEventListener('click', function () {
        sidebar.classList.remove('show');
        backdrop.classList.remove('show');
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. Chart.js Analytics Initializations
  // --------------------------------------------------------------------------
  function initCharts() {
    if (typeof Chart === 'undefined') return;

    // Default typography & styling for Chart.js
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
    Chart.defaults.color = '#64748B';

    // 1. Revenue Chart
    const revenueCanvas = document.getElementById('revenueChart');
    if (revenueCanvas) {
      const ctx = revenueCanvas.getContext('2d');
      const gradient = ctx.createLinearGradient(0, 0, 0, 300);
      gradient.addColorStop(0, 'rgba(255, 107, 53, 0.35)');
      gradient.addColorStop(1, 'rgba(255, 107, 53, 0.0)');

      new Chart(revenueCanvas, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [{
            label: 'Revenue (₹)',
            data: [420000, 510000, 480000, 620000, 590000, 750000, 810000, 790000, 845000, 920000, 980000, 1150000],
            borderColor: '#FF6B35',
            backgroundColor: gradient,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#FF6B35',
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (context) {
                  return ' ₹' + context.raw.toLocaleString();
                }
              }
            }
          },
          scales: {
            y: {
              grid: { color: 'rgba(226, 232, 240, 0.5)' },
              ticks: {
                callback: function (val) {
                  return '₹' + (val / 1000) + 'k';
                }
              }
            },
            x: {
              grid: { display: false }
            }
          }
        }
      });
    }

    // 2. Monthly Orders Chart
    const ordersCanvas = document.getElementById('ordersChart');
    if (ordersCanvas) {
      new Chart(ordersCanvas, {
        type: 'bar',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [{
            label: 'Orders',
            data: [140, 185, 160, 220, 210, 280, 310, 290, 340, 390, 420, 485],
            backgroundColor: '#2A9D8F',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              grid: { color: 'rgba(226, 232, 240, 0.5)' }
            },
            x: {
              grid: { display: false }
            }
          }
        }
      });
    }

    // 3. Customer Growth Chart
    const customerCanvas = document.getElementById('customerGrowthChart');
    if (customerCanvas) {
      new Chart(customerCanvas, {
        type: 'line',
        data: {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
          datasets: [{
            label: 'New Customers',
            data: [320, 450, 580, 710, 890, 1140],
            borderColor: '#3B82F6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: true,
            tension: 0.3,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } }
        }
      });
    }

    // 4. Category Sales Doughnut Chart
    const categoryCanvas = document.getElementById('categorySalesChart');
    if (categoryCanvas) {
      new Chart(categoryCanvas, {
        type: 'doughnut',
        data: {
          labels: ['Dog Food & Toys', 'Cat Essentials', 'Veterinary Services', 'Grooming Spa', 'Accessories'],
          datasets: [{
            data: [42, 28, 15, 10, 5],
            backgroundColor: ['#FF6B35', '#2A9D8F', '#F4A261', '#3B82F6', '#8B5CF6'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 12, padding: 15 }
            }
          },
          cutout: '70%'
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // 3. Table Search & Filtering Helper
  // --------------------------------------------------------------------------
  function initTableSearch() {
    const searchInputs = document.querySelectorAll('[data-table-search]');
    searchInputs.forEach(input => {
      const targetTableId = input.getAttribute('data-table-search');
      const table = document.getElementById(targetTableId);
      if (!table) return;

      input.addEventListener('input', function () {
        const term = this.value.toLowerCase().trim();
        const rows = table.querySelectorAll('tbody tr');

        rows.forEach(row => {
          const text = row.textContent.toLowerCase();
          row.style.display = text.includes(term) ? '' : 'none';
        });
      });
    });
  }

  // --------------------------------------------------------------------------
  // 4. Interactive Simulation Action Handlers
  // --------------------------------------------------------------------------
  function initAdminActions() {
    // Delete simulation
    document.addEventListener('click', function (e) {
      const deleteBtn = e.target.closest('[data-delete-row]');
      if (deleteBtn) {
        e.preventDefault();
        if (confirm('Are you sure you want to delete this record?')) {
          const row = deleteBtn.closest('tr');
          if (row) {
            row.style.transition = 'all 0.3s ease';
            row.style.opacity = '0';
            setTimeout(() => row.remove(), 300);
          }
        }
      }
    });
  }

  // Initialize on load
  document.addEventListener('DOMContentLoaded', function () {
    initSidebar();
    initCharts();
    initTableSearch();
    initAdminActions();
  });

  window.PawHavenAdmin = {
    initCharts
  };
})();
