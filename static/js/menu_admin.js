    // Cerrar dropdown del admin al tocar fuera (móvil)
    (function() {
      var dropdown = document.querySelector('.admin-dropdown');
      if (!dropdown) return;
      document.addEventListener('click', function(e) {
        if (dropdown.open && !dropdown.contains(e.target)) {
          dropdown.open = false;
        }
      });
    })();
