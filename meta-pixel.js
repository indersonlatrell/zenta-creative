/* ============================================================
   Zenta Creative — Meta Pixel + CAPI Lead tracking (single source)
   PIXEL_ID and CAPI_ENDPOINT are set below.
   Browser pixel + server (CAPI) both fire each event with a shared
   event_id, so Meta de-duplicates them automatically.
   ============================================================ */
(function () {
  var PIXEL_ID     = "965321093221156";
  var CAPI_ENDPOINT = "https://zenta-capi.indersonlatrell7.workers.dev";

  // --- Base pixel -------------------------------------------------------
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window,document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');

  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');

  // --- Helpers ----------------------------------------------------------
  function uuid() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : 'e' + Date.now() + Math.random().toString(16).slice(2);
  }
  function cookie(name) {
    var m = document.cookie.match('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)');
    return m ? m.pop() : '';
  }
  function sendCapi(eventName, eventId, custom) {
    if (!CAPI_ENDPOINT || CAPI_ENDPOINT.indexOf('__') === 0) return;
    var body = {
      event_name: eventName,
      event_id: eventId,
      event_source_url: location.origin + location.pathname,
      fbp: cookie('_fbp'),
      fbc: cookie('_fbc'),
      custom_data: custom || {}
    };
    try {
      fetch(CAPI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true
      });
    } catch (e) {}
  }
  function fireLead(source) {
    var id = uuid();
    if (typeof fbq === 'function') {
      fbq('track', 'Lead', { content_name: source }, { eventID: id });
    }
    sendCapi('Lead', id, { content_name: source });
  }

  // --- Lead events ------------------------------------------------------
  document.addEventListener('DOMContentLoaded', function () {
    var forms = [
      'contactForm', 'projectForm'
    ];
    forms.forEach(function (formId) {
      var form = document.getElementById(formId);
      if (!form) return;
      form.addEventListener('submit', function () {
        if (!form.checkValidity()) return;
        fireLead('Contact form - ' + formId);
      });
    });

    document.querySelectorAll(
      'a[href*="wa.me"], a[href*="api.whatsapp.com"], a[href*="whatsapp://"]'
    ).forEach(function (el) {
      el.addEventListener('click', function () { fireLead('WhatsApp click'); });
    });

    document.querySelectorAll('a[href^="mailto:"]').forEach(function (el) {
      el.addEventListener('click', function () {
        fireLead('Email click');
      });
    });
  });
})();
