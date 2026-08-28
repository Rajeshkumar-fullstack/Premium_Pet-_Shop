/**
 * PAW HAVEN - Form Validation & Feedback System
 * File: assets/js/validation.js
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // Select all forms with needs-validation class
    const forms = document.querySelectorAll('.needs-validation');

    Array.from(forms).forEach(form => {
      // Skip forms that have custom dedicated controllers
      if (form.id === 'hero-appointment-form' || form.id === 'sd-booking-form' || form.hasAttribute('data-custom-submit')) {
        return;
      }

      form.addEventListener('submit', event => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        } else {
          event.preventDefault();
          
          // Form is valid - display a success message or trigger action
          const formAlert = form.querySelector('.form-alert');
          if (formAlert) {
            formAlert.classList.remove('d-none');
            formAlert.className = 'alert alert-success mt-3';
            formAlert.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i> Thank you! Your submission was successful.';
          } else {
            // Default toast or alert notification
            if (window.PawHaven && window.PawHaven.showToast) {
              window.PawHaven.showToast('Success! Form submitted successfully.', 'success');
            } else {
              alert('Form submitted successfully!');
            }
          }
          
          // Reset form fields
          form.reset();
          form.classList.remove('was-validated');
          return;
        }

        form.classList.add('was-validated');
      }, false);
    });
  });
})();
