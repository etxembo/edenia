(function () {
  'use strict';

  var WA_PHONE = '34638143388';
  var THEME_STORAGE_KEY = 'edenia_selected_theme';
  var VALID_THEMES = ['theme-v1', 'theme-v2', 'theme-v3', 'theme-v4'];

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  function buildWhatsAppUrl(message) {
    var encoded = encodeURIComponent(message);
    if (isMobileDevice()) {
      return 'https://wa.me/' + WA_PHONE + '?text=' + encoded;
    }
    return 'https://web.whatsapp.com/send?phone=' + WA_PHONE + '&text=' + encoded;
  }

  function openWhatsApp(message) {
    window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
  }

  function formatDateEs(isoDate) {
    if (!isoDate) return '';
    var parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  /* ------------------------------------------------------------------------
     1. Switcher de versiones (#version-switcher)
     ------------------------------------------------------------------------ */
  var switcherButtons = document.querySelectorAll('.switcher-btn');

  function applyTheme(themeName) {
    if (VALID_THEMES.indexOf(themeName) === -1) {
      themeName = 'theme-v1';
    }

    VALID_THEMES.forEach(function (cls) {
      document.body.classList.remove(cls);
    });
    document.body.classList.add(themeName);

    switcherButtons.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-theme') === themeName;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeName);
    } catch (err) {
      // Ignorar si el almacenamiento local está bloqueado
    }
  }

  switcherButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(btn.getAttribute('data-theme'));
    });
  });

  try {
    var savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme && VALID_THEMES.indexOf(savedTheme) !== -1) {
      applyTheme(savedTheme);
    }
  } catch (err) {
    // Mantener theme-v1 por defecto
  }

  /* ------------------------------------------------------------------------
     2. Integración directa con WhatsApp (Hero, servicios, footer, flotante)
     ------------------------------------------------------------------------ */
  var directWaLinks = document.querySelectorAll('.js-wa-direct');
  directWaLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      var baseMsg =
        'Hola, me gustaría solicitar disponibilidad y presupuesto sin compromiso para celebrar un evento en Edenia (Torre de la Garena).';
      openWhatsApp(baseMsg);
    });
  });

  /* ------------------------------------------------------------------------
     3. Formulario de reserva rápida por WhatsApp
     ------------------------------------------------------------------------ */
  var bookingForm = document.getElementById('whatsapp-booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var dateValue = document.getElementById('event-date').value;
      var typeValue = document.getElementById('event-type').value;
      var guestsValue = document.getElementById('guest-count').value;

      var checkedExtras = [];
      bookingForm.querySelectorAll('input[name="extras"]:checked').forEach(function (cb) {
        checkedExtras.push(cb.value);
      });

      var extrasText = checkedExtras.length > 0 ? checkedExtras.join(', ') : 'Solo alquiler de sala';

      var message =
        'Hola, quiero solicitar disponibilidad y presupuesto para Edenia:\n' +
        '- Fecha del evento: ' + formatDateEs(dateValue) + '\n' +
        '- Tipo de evento: ' + typeValue + '\n' +
        '- Número estimado de invitados: ' + guestsValue + ' personas\n' +
        '- Servicios: ' + extrasText;

      openWhatsApp(message);
    });
  }
})();
